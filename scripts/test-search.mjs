import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DeterministicQuranSearchIndex } from '../src/search/searchEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const RIWAYAT_DIR = path.join(ROOT, 'data', 'riwayat');

const EMPTY_SCOPE = {
  surahs: [],
  juzFrom: null,
  juzTo: null,
  hizbFrom: null,
  hizbTo: null,
  pageFrom: null,
  pageTo: null,
};

const TOLERANT_OPTIONS = {
  mode: 'tolerant',
  matchPosition: 'contains',
  normalizeTaMarbuta: true,
  normalizeAlifMaqsura: true,
  scope: EMPTY_SCOPE,
};

const STRICT_RASM_OPTIONS = {
  mode: 'rasm',
  matchPosition: 'contains',
  normalizeTaMarbuta: false,
  normalizeAlifMaqsura: false,
  scope: EMPTY_SCOPE,
};

const EXACT_TASHKEEL_OPTIONS = {
  mode: 'exact_tashkeel',
  matchPosition: 'contains',
  normalizeTaMarbuta: false,
  normalizeAlifMaqsura: false,
  scope: EMPTY_SCOPE,
};

const manifest = JSON.parse(fs.readFileSync(path.join(RIWAYAT_DIR, 'manifest.json'), 'utf8'));
const datasets = new Map();
const indices = new Map();

console.log('=== Tathbit — Phase 1 Deterministic Search & Metadata Test Suite ===\n');

for (const entry of manifest.riwayat) {
  const ds = JSON.parse(fs.readFileSync(path.join(RIWAYAT_DIR, `${entry.id}.json`), 'utf8'));
  datasets.set(entry.id, ds);
  indices.set(entry.id, new DeterministicQuranSearchIndex(ds));
  console.log(
    `Loaded [${entry.id.padEnd(6)}] ${entry.nameEn.padEnd(22)} | ${ds.verses.length} verses | 114 surahs | ${entry.numberingSystem}`,
  );
}

console.log('\n--- Test 1: No-Tashkeel Tolerant Search (Modern Arabic -> Uthmani) across ALL 6 Riwayat ---');
const modernQueries = ['الصلاة', 'الرحمن', 'السماوات', 'يا أيها', 'ذلك', 'إبراهيم'];

const tableRows = [];
for (const query of modernQueries) {
  const row = { query };
  for (const entry of manifest.riwayat) {
    const idx = indices.get(entry.id);
    const res = idx.search(query, TOLERANT_OPTIONS);
    row[entry.id] = `${res.totalVerses}v/${res.totalOccurrences}m`;
    assert.ok(
      res.totalVerses > 0,
      `Expected >0 hits for "${query}" in ${entry.id}, got ${res.totalVerses}`,
    );

    // Verify strict canonical ordering (surah ASC, ayah ASC)
    for (let i = 1; i < res.hits.length; i++) {
      const prev = res.hits[i - 1].verse;
      const cur = res.hits[i].verse;
      const ordered = cur.surah > prev.surah || (cur.surah === prev.surah && cur.ayah > prev.ayah);
      assert.ok(
        ordered,
        `Non-canonical order in ${entry.id} for "${query}": ${prev.id} followed by ${cur.id}`,
      );
    }

    // Verify highlight token mapping points to valid tokens
    for (const hit of res.hits) {
      const rawTokens = hit.verse.text.trim().split(/\s+/);
      assert.ok(hit.matchedTokenIndices.length > 0, `No matched tokens for ${entry.id} ${hit.verse.id}`);
      for (const ti of hit.matchedTokenIndices) {
        assert.ok(
          ti >= 0 && ti < rawTokens.length,
          `Out-of-bounds token index ${ti} at ${entry.id} ${hit.verse.id}`,
        );
      }
    }
  }
  tableRows.push(row);
}
console.table(tableRows);

console.log('\n--- Test 2: Exact Search with Tashkeel (Verb endings & vocalization-sensitive) ---');
const tashkeelQueries = [
  { query: 'يَعْلَمُونَ', desc: '3rd-person plural imperfect (يَعْلَمُونَ)' },
  { query: 'تَعْلَمُونَ', desc: '2nd-person plural imperfect (تَعْلَمُونَ)' },
  { query: 'غَفُورًا رَّحِيمًا', desc: 'Accusative verse ending (غَفُورًا رَّحِيمًا)' },
];

for (const tq of tashkeelQueries) {
  const counts = [];
  for (const entry of manifest.riwayat) {
    const res = indices.get(entry.id).search(tq.query, EXACT_TASHKEEL_OPTIONS);
    counts.push(`${entry.id}:${res.totalVerses}`);
    assert.ok(res.totalVerses > 0, `Expected >0 exact-tashkeel hits for "${tq.query}" in ${entry.id}`);
  }
  console.log(`  ✓ ${tq.desc} -> ${counts.join(' | ')}`);
}

// Confirm vocalization sensitivity: يَعْلَمُونَ != تَعْلَمُونَ in Hafs
const hafsYa = indices.get('hafs').search('يَعْلَمُونَ', EXACT_TASHKEEL_OPTIONS);
const hafsTa = indices.get('hafs').search('تَعْلَمُونَ', EXACT_TASHKEEL_OPTIONS);
assert.notEqual(hafsYa.totalVerses, hafsTa.totalVerses, 'Exact Tashkeel search must distinguish vocalized forms');

// Confirm Strict Rasm distinguishes Uthmani الصلوة from modern الصلاة
const hafsRasmSalatModern = indices.get('hafs').search('الصلاة', STRICT_RASM_OPTIONS);
const hafsRasmSalatUthmani = indices.get('hafs').search('الصلوة', STRICT_RASM_OPTIONS);
assert.equal(hafsRasmSalatModern.totalVerses, 0, 'Strict Rasm must NOT match modern الصلاة');
assert.ok(hafsRasmSalatUthmani.totalVerses > 50, 'Strict Rasm must match Uthmani الصلوة');
console.log(
  `  ✓ Strict Rasm check (Hafs): "الصلاة"=${hafsRasmSalatModern.totalVerses} vs "الصلوة"=${hafsRasmSalatUthmani.totalVerses}`,
);

// Confirm Match Position: Verse End ("غفور رحيم")
const hafsVerseEnd = indices.get('hafs').search('غفور رحيم', {
  ...TOLERANT_OPTIONS,
  matchPosition: 'verse_end',
});
assert.ok(hafsVerseEnd.totalVerses > 30, `Expected >30 verse_end hits for "غفور رحيم", got ${hafsVerseEnd.totalVerses}`);
console.log(`  ✓ Verse End ("غفور رحيم", Hafs): ${hafsVerseEnd.totalVerses} verses`);

// Confirm Scope Filters (Surah + Juz + Hizb + Page range)
const hafsBaqarahOnly = indices.get('hafs').search('الصلاة', {
  ...TOLERANT_OPTIONS,
  scope: { ...EMPTY_SCOPE, surahs: [2] },
});
assert.ok(hafsBaqarahOnly.totalVerses > 0 && hafsBaqarahOnly.hits.every((h) => h.verse.surah === 2));
const hafsPages1To50 = indices.get('hafs').search('الرحمن', {
  ...TOLERANT_OPTIONS,
  scope: { ...EMPTY_SCOPE, pageFrom: 1, pageTo: 50 },
});
assert.ok(hafsPages1To50.totalVerses > 0 && hafsPages1To50.hits.every((h) => h.verse.page <= 50));
console.log(
  `  ✓ Scope filters verified (Surah 2 "الصلاة": ${hafsBaqarahOnly.totalVerses}v, Pages 1–50 "الرحمن": ${hafsPages1To50.totalVerses}v)`,
);

console.log('\n--- Test 3: Madani-604 Page, Juz, and Hizb Metadata Spot Checks ---');
const hafs = datasets.get('hafs');
const findVerse = (ds, surah, ayah) => ds.verses.find((v) => v.surah === surah && v.ayah === ayah);

const spotChecks = [
  { surah: 2, ayah: 1, page: 2, juz: 1, hizb: 1, hizbQuarter: 1 },
  { surah: 2, ayah: 142, page: 22, juz: 2, hizb: 3, hizbQuarter: 1 },
  { surah: 114, ayah: 1, page: 604, juz: 30, hizb: 60, hizbQuarter: 4 },
];

for (const sc of spotChecks) {
  const v = findVerse(hafs, sc.surah, sc.ayah);
  assert.ok(v, `Missing Hafs ${sc.surah}:${sc.ayah}`);
  assert.equal(v.page, sc.page, `Hafs ${sc.surah}:${sc.ayah} page mismatch`);
  assert.equal(v.juz, sc.juz, `Hafs ${sc.surah}:${sc.ayah} juz mismatch`);
  assert.equal(v.hizb, sc.hizb, `Hafs ${sc.surah}:${sc.ayah} hizb mismatch`);
  assert.equal(v.hizbQuarter, sc.hizbQuarter, `Hafs ${sc.surah}:${sc.ayah} hizbQuarter mismatch`);
  console.log(
    `  ✓ Hafs ${sc.surah}:${sc.ayah} -> Page ${v.page}/604 · Juz ${v.juz} · Hizb ${v.hizb} (Q${v.hizbQuarter})`,
  );
}

// Verify Warsh 2:1 differsFromHafs tooltip reference & Madani-604 page/hizb
const warsh21 = findVerse(datasets.get('warsh'), 2, 1);
assert.equal(warsh21.page, 2);
assert.equal(warsh21.juz, 1);
assert.equal(warsh21.hizb, 1);
assert.ok(warsh21.hafsRef, 'Expected Warsh 2:1 to carry hafsRef tooltip metadata');
console.log(
  `  ✓ Warsh 2:1 -> Page ${warsh21.page}/604 · Juz ${warsh21.juz} · Hizb ${warsh21.hizb} (hafsRef: ${warsh21.hafsRef})`,
);

const warsh1141 = findVerse(datasets.get('warsh'), 114, 1);
assert.equal(warsh1141.page, 604);
assert.equal(warsh1141.juz, 30);
assert.equal(warsh1141.hizb, 60);
console.log(
  `  ✓ Warsh 114:1 -> Page ${warsh1141.page}/604 · Juz ${warsh1141.juz} · Hizb ${warsh1141.hizb}`,
);

console.log('\nALL PHASE 1 TESTS PASSED SUCCESSFULLY!');
