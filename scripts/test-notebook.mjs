import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  addVersesWithDuplicateGuard,
  applyBackupImport,
  buildBackupPayload,
  createDefaultCategories,
  EMPTY_NOTEBOOK_FILTERS,
  filterNotebookEntries,
  getCategoryDisplayName,
} from '../src/notebook/notebookLogic.ts';
import { computeMatchedTokenIndices } from '../src/search/highlightHelper.ts';
import { compareVersesDeterministic } from '../src/search/verseDiff.ts';
import {
  buildAlignedRiwayaBlocks,
  buildHafsSpanLookup,
  resolveSavedEntryInDataset,
} from '../src/search/riwayaAlign.ts';
import { CURATED_THEMES, migrateLegacyTheme } from '../src/styles/themes.ts';
import { DeterministicQuranSearchIndex } from '../src/search/searchEngine.ts';
import { isLatinQuery, resolveLatinPhrase } from '../src/search/latinTransliteration.ts';
import {
  buildRestoredSyncPayload,
  createEmptyTombstones,
  mergeSyncPayloads,
} from '../src/sync/syncMerge.ts';
import {
  computeWordHidden,
  createInitialHifzState,
  revealNextOpeningInList,
  revealNextVerseInList,
  revealNextWordInList,
} from '../src/components/mushaf/hifzState.ts';
import {
  analyzeTrackProgress,
  applyRecoveryStrategy,
  buildRecoveryStrategies,
  collectUnifiedCatchUpQueue,
  completeBacklogSegment,
  computePlanEstimate,
  getEligibleTracksForPage,
  logPagesOnTrack,
  markPlanReachedPage,
  parkTodayRemainderToCatchUp,
  sanitizeEditedTrack,
  spinOffBacklogAsTrack,
} from '../src/planner/plannerEngine.ts';
import { compareSemver } from '../src/utils/updateChecker.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const hafs = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'riwayat', 'hafs.json'), 'utf8'));
const warsh = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'riwayat', 'warsh.json'), 'utf8'));
const getVerse = (ds, s, a) => ds.verses.find((v) => v.surah === s && v.ayah === a);

console.log('=== Tathbit — Notebook, Categories, Diff, Transliteration & Sync Test Suite ===\n');

// 1. Default 5 streamlined categories across ALL 17 languages + Preloaded Mutashabihat static JSON audit
const defaultCats = createDefaultCategories(1000);
assert.equal(defaultCats.length, 5, 'Must create 5 default categories');
for (const c of defaultCats) {
  for (const l of ['en', 'ar', 'de', 'fr', 'es', 'it', 'nl', 'tr', 'ru', 'uk', 'bs', 'id', 'ms', 'zh', 'ur', 'bn', 'fa']) {
    assert.ok(getCategoryDisplayName(c, l).length > 0, `Category ${c.id} missing name for ${l}`);
  }
  assert.notEqual(getCategoryDisplayName(c, 'de'), getCategoryDisplayName(c, 'en'), 'German category name must differ from English');
  assert.notEqual(getCategoryDisplayName(c, 'zh'), getCategoryDisplayName(c, 'en'), 'Chinese category name must differ from English');
  assert.match(c.color, /^#[0-9a-f]{6}$/i);
}
for (const rid of ['hafs', 'warsh', 'qalun', 'shubah', 'duri', 'susi', 'bazzi', 'qunbul']) {
  const preloadedJson = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'data', 'preloaded-mutashabihat', `${rid}.json`), 'utf8'),
  );
  assert.equal(preloadedJson.generatedFrom, rid, `Preloaded JSON must match ${rid}`);
  assert.equal(preloadedJson.categories.length, 4, `${rid} Preloaded JSON must populate 4 categories`);
  assert.ok(preloadedJson.subgroups.length >= 180, `${rid} Preloaded JSON must include >= 180 parent groups`);
  assert.ok(preloadedJson.entries.length >= 2900, `${rid} Preloaded JSON must include >= 2900 verse references`);
  const ghafur = preloadedJson.subgroups.find((s) => s.nameAr === 'غفور رحيم');
  assert.ok(ghafur && Array.isArray(ghafur.children) && ghafur.children.length >= 4, `${rid} غفور رحيم must have 2nd-level sub-variants`);
  assert.ok(ghafur.children.some((c) => c.nameAr === 'الرحيم الغفور'), `${rid} غفور رحيم must include الرحيم الغفور sub-variant`);
  assert.ok(ghafur.children.some((c) => c.nameAr === 'غفورا رحيما'), `${rid} غفور رحيم must include غفورا رحيما sub-variant`);
}
console.log(
  '  ✓ 5 harmonized default categories (17 langs) & 2-level hierarchical per-Riwaya Mutashabihat JSONs (all 8 Riwayat) verified',
);

// 2. Canonical Quran ordering (surah ASC, ayah ASC) regardless of insertion order
const v114 = getVerse(hafs, 114, 1);
const v2_142 = getVerse(hafs, 2, 142);
const v2_3 = getVerse(hafs, 2, 3);
const v33_73 = getVerse(hafs, 33, 73);
const v4_23 = getVerse(hafs, 4, 23);

const add1 = addVersesWithDuplicateGuard(
  [],
  [
    { verse: v114, riwayaId: 'hafs', note: 'Last surah', matchedTerm: 'الناس' },
    { verse: v33_73, riwayaId: 'hafs', note: 'Al-Ahzab closing', matchedTerm: 'غفور رحيم' },
    { verse: v2_142, riwayaId: 'hafs', note: 'Qiblah transition' },
    { verse: v4_23, riwayaId: 'hafs', note: 'An-Nisa closing', matchedTerm: 'غفور رحيم' },
    { verse: v2_3, riwayaId: 'hafs', note: 'Salat verse', matchedTerm: 'الصلاة' },
  ],
  defaultCats[0].id,
  null,
);

assert.equal(add1.addedCount, 5);
assert.equal(add1.skippedCount, 0);
const orderedRefs = add1.nextEntries.map((e) => `${e.surah}:${e.ayah}`);
assert.deepEqual(
  orderedRefs,
  ['2:3', '2:142', '4:23', '33:73', '114:1'],
  'Entries MUST always be sorted canonically (surah ASC, ayah ASC), never by insertion order',
);
console.log(`  ✓ Canonical sorting verified: ${orderedRefs.join(' → ')}`);

// 3. Duplicate protection (same category/subgroup skipped; different subgroup/category allowed)
const addDup = addVersesWithDuplicateGuard(
  add1.nextEntries,
  [
    { verse: v4_23, riwayaId: 'hafs' }, // duplicate in cat[0]/null
    { verse: v2_3, riwayaId: 'hafs' }, // duplicate in cat[0]/null
    { verse: getVerse(hafs, 2, 255), riwayaId: 'hafs', note: 'Ayat al-Kursi' }, // new
  ],
  defaultCats[0].id,
  null,
);
assert.equal(addDup.addedCount, 1);
assert.equal(addDup.skippedCount, 2);

// Same verse in a different category is allowed
const addDiffCat = addVersesWithDuplicateGuard(
  addDup.nextEntries,
  [{ verse: v4_23, riwayaId: 'hafs', matchedTerm: 'غفور رحيم' }],
  defaultCats[4].id,
  null,
);
assert.equal(addDiffCat.addedCount, 1);
assert.equal(addDiffCat.skippedCount, 0);
console.log('  ✓ Duplicate guard verified (2 skipped in same bucket, allowed across distinct categories)');

// 4. Notebook filtering by Madani page range, Hizb, and Surah multi-select
const page1To100 = filterNotebookEntries(
  addDiffCat.nextEntries,
  defaultCats[0].id,
  'ALL',
  { ...EMPTY_NOTEBOOK_FILTERS, pageFrom: 1, pageTo: 100 },
);
assert.deepEqual(
  page1To100.map((e) => `${e.surah}:${e.ayah}`),
  ['2:3', '2:142', '2:255', '4:23'],
);

const hizb1To4 = filterNotebookEntries(
  addDiffCat.nextEntries,
  defaultCats[0].id,
  'ALL',
  { ...EMPTY_NOTEBOOK_FILTERS, hizbFrom: 1, hizbTo: 4 },
);
assert.deepEqual(
  hizb1To4.map((e) => `${e.surah}:${e.ayah}`),
  ['2:3', '2:142'],
);

const surah4Only = filterNotebookEntries(
  addDiffCat.nextEntries,
  'ALL',
  'ALL',
  { ...EMPTY_NOTEBOOK_FILTERS, surahs: [4] },
);
assert.equal(surah4Only.length, 2); // 4:23 in two categories
console.log('  ✓ Notebook filters verified (Madani Page 1–100, Hizb 1–4, Surah multi-select)');

// 5. Backup JSON export canonical ordering + Merge & Replace All import
const subgroups = [
  {
    id: 'sg-musa',
    categoryId: defaultCats[2].id,
    name: 'Musa & Pharaoh / موسى وفرعون',
    description: 'Recurring dialogues',
    createdAt: 1000,
    updatedAt: 1000,
  },
];
const backup = buildBackupPayload(defaultCats, subgroups, addDiffCat.nextEntries);
assert.equal(backup.schemaVersion, 2);
for (let i = 1; i < backup.entries.length; i++) {
  const prev = backup.entries[i - 1];
  const cur = backup.entries[i];
  assert.ok(
    cur.surah > prev.surah || (cur.surah === prev.surah && cur.ayah >= prev.ayah),
    'Exported backup entries must be strictly canonically ordered',
  );
}

// Merge import against existing state with 1 new entry + duplicates
const extraBackup = {
  ...backup,
  entries: [
    ...backup.entries,
    {
      id: 'ext-1',
      surah: 1,
      ayah: 1,
      riwayaId: 'hafs',
      verseTextSnapshot: getVerse(hafs, 1, 1).text,
      page: 1,
      juz: 1,
      hizb: 1,
      hizbQuarter: 1,
      categoryId: defaultCats[0].id,
      subgroupId: null,
      note: 'Imported from mobile',
      createdAt: 2000,
      updatedAt: 2000,
    },
  ],
};

const merged = applyBackupImport(extraBackup, 'merge', {
  categories: defaultCats,
  subgroups,
  entries: addDiffCat.nextEntries,
});
assert.equal(merged.stats.addedEntries, 1);
assert.equal(merged.stats.skippedDuplicates, addDiffCat.nextEntries.length);
assert.equal(`${merged.entries[0].surah}:${merged.entries[0].ayah}`, '1:1');

const replaced = applyBackupImport(backup, 'replace', {
  categories: defaultCats,
  subgroups,
  entries: merged.entries,
});
assert.equal(replaced.entries.length, backup.entries.length);
console.log('  ✓ Backup JSON Export + Merge (duplicate-safe) & Replace All verified');

// 6. Matched-term highlight rehydration across Hafs AND Warsh
const hafsTokens = computeMatchedTokenIndices(v2_3.text, 'الصلاة');
assert.ok(hafsTokens.length > 0, 'Expected matchedTerm "الصلاة" to highlight in Hafs 2:3');
const warsh2_2 = getVerse(warsh, 2, 2); // Warsh 2:2 contains الصلاة
const warshTokens = computeMatchedTokenIndices(warsh2_2.text, 'الصلاة');
assert.ok(warshTokens.length > 0, 'Expected matchedTerm "الصلاة" to highlight in Warsh 2:2');
console.log('  ✓ Saved matchedTerm ligature-safe highlighting verified across Hafs & Warsh');

// 7. Phase 3: Curated 8 Themes & Legacy Migration
assert.equal(CURATED_THEMES.length, 8, 'Must provide 8 curated themes');
assert.equal(migrateLegacyTheme('paper'), 'warm-parchment');
assert.equal(migrateLegacyTheme('light'), 'pure-ivory');
assert.equal(migrateLegacyTheme('dark'), 'midnight-slate');
console.log('  ✓ 8 curated themes & legacy theme migration verified');

// 8. Phase 3: Deterministic Multi-Verse LCS Token Diff
const v2_47 = getVerse(hafs, 2, 47);
const v2_122 = getVerse(hafs, 2, 122);
const identicalDiff = compareVersesDeterministic([v2_47, v2_122], 'words');
assert.equal(identicalDiff.length, 2);
assert.equal(identicalDiff[0].diffCount, 0, 'Identical Mutashabihat 2:47 & 2:122 must have 0 word diffs');
assert.equal(identicalDiff[1].diffCount, 0);

const v2_48 = getVerse(hafs, 2, 48);
const v2_123 = getVerse(hafs, 2, 123);
const subtleDiff = compareVersesDeterministic([v2_48, v2_123], 'words');
assert.ok(subtleDiff[0].commonCount >= 10, '2:48 & 2:123 share most words');
assert.ok(subtleDiff[0].diffCount >= 2 && subtleDiff[1].diffCount >= 2, '2:48 & 2:123 have distinct wording');

// 3-verse diff (partial + common + unique)
const v2_5 = getVerse(hafs, 2, 5);
const v31_5 = getVerse(hafs, 31, 5);
const v2_2 = getVerse(hafs, 2, 2);
const triDiff = compareVersesDeterministic([v2_5, v31_5, v2_2], 'words');
assert.equal(triDiff.length, 3);
assert.ok(
  triDiff[0].tokens.some((tk) => tk.status === 'partial'),
  '3-verse diff must distinguish words shared by a subset as partial',
);
console.log(
  `  ✓ Deterministic LCS Diff verified (2:47 vs 2:122: 0 diffs | 2:48 vs 2:123: ${subtleDiff[0].commonCount} shared, ${subtleDiff[0].diffCount}/${subtleDiff[1].diffCount} unique)`,
);

// 9. Phase 3: PWA manifest & PNG icons present
const pwaManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'manifest.json'), 'utf8'));
assert.ok(pwaManifest.icons.some((i) => i.sizes === '192x192'));
assert.ok(pwaManifest.icons.some((i) => i.sizes === '512x512'));
assert.ok(fs.existsSync(path.join(ROOT, 'public', 'icons', 'icon-192.png')));
assert.ok(fs.existsSync(path.join(ROOT, 'public', 'icons', 'icon-512.png')));
assert.ok(fs.existsSync(path.join(ROOT, 'public', 'fonts', 'moroccan-muhammadi.otf')));
console.log('  ✓ PWA manifest.json, PNG icons & Moroccan Mushaf Al-Muhammadi font verified');

// 10. Phase 4: Latin & Maghreb/Arabizi Transliteration Search
const hafsIdx = new DeterministicQuranSearchIndex(hafs);
const latinChecks = [
  { latin: 'ghafur rahim', expectedSub: 'غفور' },
  { latin: 'ar-rahman', expectedSub: 'الرحمن' },
  { latin: '3alim 7akim', expectedSub: 'عليم' },
  { latin: '9ul huwa', expectedSub: 'قل' },
  { latin: '5alidin', expectedSub: 'خالدين' },
  { latin: 'moussa', expectedSub: 'موسى' },
  { latin: 'as-salat', expectedSub: 'الصلاة' },
  { latin: 'ya ayyuha', expectedSub: 'يا' },
  { latin: 'zukhruf', expectedSub: 'زخرف' },
  { latin: 'zukh', expectedSub: 'زخرف' },
  { latin: 'zu', expectedSub: 'ز' },
];
for (const lc of latinChecks) {
  assert.equal(isLatinQuery(lc.latin), true);
  const suggestions = resolveLatinPhrase(lc.latin, hafsIdx.vocabulary, 6);
  assert.ok(suggestions.length > 0, `Expected Latin suggestions for "${lc.latin}"`);
  assert.ok(
    suggestions.some((s) => s.arabicQuery.includes(lc.expectedSub)),
    `Expected "${lc.latin}" -> suggestions containing "${lc.expectedSub}", got: ${suggestions.map((s) => s.arabicQuery).join(', ')}`,
  );
}
const zuFirst = resolveLatinPhrase('zu', hafsIdx.vocabulary, 5)[0]?.arabicQuery ?? '';
assert.ok(
  zuFirst.startsWith('ز'),
  `Expected primary "z" suggestion for "zu" to start with ز, got "${zuFirst}"`,
);
console.log(
  `  ✓ Latin & Maghreb/Arabizi transliteration verified (${latinChecks.map((x) => `${x.latin}→${resolveLatinPhrase(x.latin, hafsIdx.vocabulary, 1)[0]?.arabicQuery}`).join(' | ')})`,
);

// 11. Cross-Riwaya comparison without vowels: KFGQPC Warsh Yeh Barree (U+06D2) vs Hafs Ya must NOT false-diff
const hafs2_21 = getVerse(hafs, 2, 21);
const warsh2_20 = getVerse(warsh, 2, 20);
const crossRiwayaDiff = compareVersesDeterministic([hafs2_21, warsh2_20], 'words');
assert.equal(
  crossRiwayaDiff[0].diffCount,
  0,
  `Hafs 2:21 vs Warsh 2:20 should have 0 word diffs in no-vowel mode (got ${crossRiwayaDiff[0].diffCount})`,
);
assert.equal(
  crossRiwayaDiff[1].diffCount,
  0,
  `Warsh 2:20 vs Hafs 2:21 should have 0 word diffs in no-vowel mode (got ${crossRiwayaDiff[1].diffCount})`,
);
console.log('  ✓ Cross-Riwaya diff (Hafs 2:21 vs Warsh 2:20, U+06D2 Yeh Barree normalization) verified: 0 false diffs');

// 12. Hamzat al-Wasl in Exact Vowels (tashkeel) mode must NOT be flagged as a Riwaya difference
const duri = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'riwayat', 'duri.json'), 'utf8'));
const waslChecks = [
  ['Hafs 1:3 vs Warsh 1:2 (اَ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ)', getVerse(hafs, 1, 3), getVerse(warsh, 1, 2)],
  ['Hafs 1:6 vs Warsh 1:5 (اُ۪هْدِنَا)', getVerse(hafs, 1, 6), getVerse(warsh, 1, 5)],
  ['Hafs 1:3 vs Duri 1:2', getVerse(hafs, 1, 3), getVerse(duri, 1, 2)],
];
for (const [label, v1, v2] of waslChecks) {
  const res = compareVersesDeterministic([v1, v2], 'tashkeel');
  assert.equal(res[0].diffCount, 0, `${label} must have 0 diffs in tashkeel mode (got ${res[0].diffCount})`);
  assert.equal(res[1].diffCount, 0, `${label} must have 0 diffs in tashkeel mode (got ${res[1].diffCount})`);
}
console.log('  ✓ Hamzat al-Wasl cross-Riwaya normalization (exact tashkeel mode) verified: 0 false diffs');

// 13. Cross-Riwaya verse-boundary alignment (merged & split verses + Bismillah) + Waqf diff toggle
const s1Blocks = buildAlignedRiwayaBlocks(
  hafs.verses.filter((v) => v.surah === 1),
  true,
  [hafs, warsh],
);
assert.equal(s1Blocks.length, 7, 'Al-Fatiha should yield 7 aligned span blocks');
assert.equal(s1Blocks[0].entries[1].verses.length, 0, 'Bismillah 1:1 is not counted as a separate verse in Warsh');
assert.equal(s1Blocks[6].entries[1].verses.length, 2, 'Hafs 1:7 must align with Warsh 1:6–7 combined');

const s2StartBlocks = buildAlignedRiwayaBlocks(
  hafs.verses.filter((v) => v.surah === 2 && v.ayah <= 2),
  true,
  [hafs, warsh],
);
assert.equal(s2StartBlocks.length, 1, 'Hafs 2:1 + 2:2 must merge into ONE aligned span block with Warsh 2:1');
const alignedInputs = s2StartBlocks[0].entries.map((e) => ({
  id: e.riwayaId,
  surah: 2,
  ayah: e.verses[0].ayah,
  text: e.combinedText,
}));
const alignedWordsDiff = compareVersesDeterministic(alignedInputs, 'words', { includeWaqf: false });
assert.equal(alignedWordsDiff[0].diffCount, 0, 'Aligned Hafs 2:1-2 vs Warsh 2:1 must have 0 word diffs');
const alignedWaqfDiff = compareVersesDeterministic(alignedInputs, 'words', { includeWaqf: true });
assert.ok(alignedWaqfDiff[0].diffCount >= 2, 'With includeWaqf=true, differing Hafs/Warsh stop signs must be flagged');
console.log('  ✓ Cross-Riwaya verse-boundary alignment & Waqf stop-sign diffing verified');

// 14. GitHub Gist Sync: Deterministic Smart Merge, Tombstones, Canonical Order & Restore Epoch
const baseEntry1 = {
  id: 'e-1',
  surah: 33,
  ayah: 73,
  riwayaId: 'hafs',
  verseTextSnapshot: v33_73.text,
  page: v33_73.page,
  juz: v33_73.juz,
  hizb: v33_73.hizb,
  hizbQuarter: v33_73.hizbQuarter,
  categoryId: defaultCats[0].id,
  subgroupId: null,
  note: 'Old note',
  createdAt: 1000,
  updatedAt: 1000,
};
const baseEntry2 = {
  ...baseEntry1,
  id: 'e-2',
  surah: 2,
  ayah: 3,
  verseTextSnapshot: v2_3.text,
  page: v2_3.page,
  juz: v2_3.juz,
  hizb: v2_3.hizb,
  hizbQuarter: v2_3.hizbQuarter,
  note: 'Will be deleted on remote',
  createdAt: 1000,
  updatedAt: 1000,
};
const localSync = {
  schemaVersion: 3,
  app: 'Tathbit',
  updatedAt: 2000,
  restoreEpoch: 0,
  categories: defaultCats,
  subgroups: [],
  entries: [
    { ...baseEntry1, note: 'Newer local note', updatedAt: 2000 },
    baseEntry2,
  ],
  quizSessions: [],
  tombstones: createEmptyTombstones(),
  mushafHighlights: [
    {
      id: '2:255',
      surah: 2,
      ayah: 255,
      riwayaId: 'hafs',
      wordColors: { 0: 'gold', 3: 'emerald' },
      updatedAt: 2000,
    },
  ],
  preferences: {
    language: 'de',
    theme: 'warm-parchment',
    accentPreset: 'emerald',
    activeRiwayaId: 'hafs',
    quranFontChoice: 'auto-kfgqpc',
    preferredFilterUnits: ['surah', 'page', 'juz', 'hizb'],
    displayName: 'Ilias',
    updatedAt: 2000,
  },
};
const remoteSync = {
  schemaVersion: 3,
  app: 'Tathbit',
  updatedAt: 2500,
  restoreEpoch: 0,
  categories: defaultCats,
  subgroups: [],
  entries: [
    baseEntry1,
    {
      ...baseEntry1,
      id: 'e-3',
      surah: 2,
      ayah: 142,
      verseTextSnapshot: v2_142.text,
      page: v2_142.page,
      juz: v2_142.juz,
      hizb: v2_142.hizb,
      hizbQuarter: v2_142.hizbQuarter,
      note: 'Added on phone',
      createdAt: 2500,
      updatedAt: 2500,
    },
  ],
  quizSessions: [],
  tombstones: {
    ...createEmptyTombstones(),
    entries: { 'e-2': 2200 },
  },
  preferences: {
    language: 'ar',
    theme: 'deep-emerald-night',
    accentPreset: 'gold',
    activeRiwayaId: 'warsh',
    quranFontChoice: 'moroccan-muhammadi',
    preferredFilterUnits: ['surah', 'hizb'],
    displayName: 'Ilias',
    updatedAt: 2600,
  },
};
const smartMerged = mergeSyncPayloads(localSync, remoteSync);
assert.deepEqual(
  smartMerged.entries.map((e) => `${e.surah}:${e.ayah}`),
  ['2:142', '33:73'],
  'Smart merge must delete tombstoned entry e-2, merge remote e-3, and preserve canonical Quran order',
);
assert.equal(
  smartMerged.entries.find((e) => e.id === 'e-1')?.note,
  'Newer local note',
  'Smart merge must keep newer updatedAt edit',
);
assert.equal(smartMerged.preferences?.theme, 'deep-emerald-night', 'Newer remote preferences must win');
assert.equal(smartMerged.preferences?.activeRiwayaId, 'warsh');
assert.equal(smartMerged.preferences?.quranFontChoice, 'moroccan-muhammadi');
assert.deepEqual(smartMerged.preferences?.preferredFilterUnits, ['surah', 'hizb']);
assert.equal(smartMerged.mushafHighlights?.length, 1);
assert.equal(smartMerged.mushafHighlights?.[0]?.wordColors?.[0], 'gold');

// Restore epoch must beat stale remote payload
const restoredSnap = buildRestoredSyncPayload(
  { ...localSync, entries: [baseEntry2] },
  smartMerged.restoreEpoch,
  5000,
);
assert.equal(restoredSnap.restoreEpoch, 1);
const afterRestoreMerge = mergeSyncPayloads(remoteSync, restoredSnap);
assert.deepEqual(
  afterRestoreMerge.entries.map((e) => `${e.surah}:${e.ayah}`),
  ['2:3'],
  'Higher restoreEpoch must take precedence so other devices adopt the restored version cleanly',
);
console.log('  ✓ GitHub Gist Smart Merge (updatedAt, tombstones, canonical ordering & restoreEpoch) verified');

// 15. Cross-Riwaya saved verse span resolution (1->2 and 2->1, never dropping half a verse!)
const hafsLookup = new Map(hafs.verses.map((v) => [`${v.surah}:${v.ayah}`, v]));
const warshLookup = new Map(warsh.verses.map((v) => [`${v.surah}:${v.ayah}`, v]));
const hafsSpanMap = buildHafsSpanLookup(hafs);
const warshSpanMap = buildHafsSpanLookup(warsh);

// 15a. Surah 7:137 in Hafs == Warsh 7:136 + 7:137
const hafs7_137 = getVerse(hafs, 7, 137);
const savedHafs7_137 = {
  id: 's-h7-137',
  surah: 7,
  ayah: 137,
  riwayaId: 'hafs',
  verseTextSnapshot: hafs7_137.text,
  page: hafs7_137.page,
  juz: hafs7_137.juz,
  hizb: hafs7_137.hizb,
  hizbQuarter: hafs7_137.hizbQuarter,
  categoryId: defaultCats[0].id,
  subgroupId: null,
  note: '',
  createdAt: 1000,
  updatedAt: 1000,
};
const resolvedInWarsh7 = resolveSavedEntryInDataset(savedHafs7_137, warsh, warshLookup, warshSpanMap);
assert.equal(resolvedInWarsh7.verses.length, 2, 'Hafs 7:137 must map to BOTH Warsh 7:136 and 7:137');
assert.equal(resolvedInWarsh7.displayAyah, 136);
assert.equal(resolvedInWarsh7.displayAyahEnd, 137);

// 15b. Warsh 7:136 (first half) saved -> viewed in Hafs must map to complete larger Hafs 7:137
const warsh7_136 = getVerse(warsh, 7, 136);
const savedWarsh7_136 = {
  ...savedHafs7_137,
  id: 's-w7-136',
  ayah: 136,
  riwayaId: 'warsh',
  verseTextSnapshot: warsh7_136.text,
  hafsRef: warsh7_136.hafsRef,
};
const resolvedInHafs7 = resolveSavedEntryInDataset(savedWarsh7_136, hafs, hafsLookup, hafsSpanMap);
assert.equal(resolvedInHafs7.verses.length, 1);
assert.equal(resolvedInHafs7.displayAyah, 137, 'Warsh 7:136 must map to Hafs 7:137 (NOT Hafs 7:136)');

// 15c. Warsh 2:1 (hafsRef 2:1-2) saved -> viewed in Hafs must show BOTH Hafs 2:1 and 2:2
const warsh2_1 = getVerse(warsh, 2, 1);
const savedWarsh2_1 = {
  ...savedHafs7_137,
  id: 's-w2-1',
  surah: 2,
  ayah: 1,
  riwayaId: 'warsh',
  verseTextSnapshot: warsh2_1.text,
  hafsRef: warsh2_1.hafsRef,
};
const resolvedInHafs2 = resolveSavedEntryInDataset(savedWarsh2_1, hafs, hafsLookup, hafsSpanMap);
assert.equal(resolvedInHafs2.verses.length, 2, 'Warsh 2:1 must map to BOTH Hafs 2:1 and 2:2');
assert.equal(resolvedInHafs2.displayAyah, 1);
assert.equal(resolvedInHafs2.displayAyahEnd, 2);

// 15d. Hafs 2:255 (Ayat al-Kursi) -> Warsh 2:253-254
const hafs2_255 = getVerse(hafs, 2, 255);
const savedHafs2_255 = {
  ...savedHafs7_137,
  id: 's-h2-255',
  surah: 2,
  ayah: 255,
  riwayaId: 'hafs',
  verseTextSnapshot: hafs2_255.text,
};
const resolvedKursiWarsh = resolveSavedEntryInDataset(savedHafs2_255, warsh, warshLookup, warshSpanMap);
assert.equal(resolvedKursiWarsh.verses.length, 2);
assert.equal(resolvedKursiWarsh.displayAyah, 253);
assert.equal(resolvedKursiWarsh.displayAyahEnd, 254);

// 15e. Hafs 1:1 (Bismillah) -> Warsh must NOT mis-map to Warsh 1:1 (Al-Hamd)
const hafs1_1 = getVerse(hafs, 1, 1);
const savedHafs1_1 = {
  ...savedHafs7_137,
  id: 's-h1-1',
  surah: 1,
  ayah: 1,
  riwayaId: 'hafs',
  verseTextSnapshot: hafs1_1.text,
};
const resolvedBismillahWarsh = resolveSavedEntryInDataset(savedHafs1_1, warsh, warshLookup, warshSpanMap);
assert.equal(resolvedBismillahWarsh.verses.length, 0);
assert.equal(resolvedBismillahWarsh.text, hafs1_1.text, 'Bismillah must fall back to saved snapshot, not Warsh 1:1');
console.log('  ✓ Cross-Riwaya saved verse full-span resolution verified (7:136–137, 2:1–2, 2:253–254 & 1:1 Bismillah)');

// 16. Persistent cross-page Mushaf Hifz state + on-demand Next Opening / Next Word / Next Verse
let hifz = { ...createInitialHifzState(), rule: 'all', lastActiveRule: 'all' };
const page2And3Words = [
  // Page 2, verse 2:2 (5 words)
  { key: '2:2:0', verseKey: '2:2', orderInVerse: 0, totalInVerse: 5, isMarked: false },
  { key: '2:2:1', verseKey: '2:2', orderInVerse: 1, totalInVerse: 5, isMarked: false },
  { key: '2:2:2', verseKey: '2:2', orderInVerse: 2, totalInVerse: 5, isMarked: false },
  { key: '2:2:3', verseKey: '2:2', orderInVerse: 3, totalInVerse: 5, isMarked: false },
  { key: '2:2:4', verseKey: '2:2', orderInVerse: 4, totalInVerse: 5, isMarked: false },
  // Page 3, verse 2:6 (4 words — on the NEXT page!)
  { key: '2:6:0', verseKey: '2:6', orderInVerse: 0, totalInVerse: 4, isMarked: false },
  { key: '2:6:1', verseKey: '2:6', orderInVerse: 1, totalInVerse: 4, isMarked: false },
  { key: '2:6:2', verseKey: '2:6', orderInVerse: 2, totalInVerse: 4, isMarked: false },
  { key: '2:6:3', verseKey: '2:6', orderInVerse: 3, totalInVerse: 4, isMarked: false },
];
// Both Page 2 AND newly loaded Page 3 must be automatically hidden under rule='all'
for (const w of page2And3Words) {
  assert.equal(
    computeWordHidden(hifz, w.key, w.orderInVerse, w.totalInVerse, w.isMarked),
    true,
    `Expected ${w.key} to be hidden across pages under rule='all'`,
  );
}
// Clicking "+ Opening" reveals ONLY the first 2 words of 2:2, leaving rest of 2:2 AND all of 2:6 hidden!
hifz = revealNextOpeningInList(hifz, page2And3Words);
assert.equal(computeWordHidden(hifz, '2:2:0', 0, 5, false), false, 'Opening word 0 of 2:2 must be revealed');
assert.equal(computeWordHidden(hifz, '2:2:1', 1, 5, false), false, 'Opening word 1 of 2:2 must be revealed');
assert.equal(computeWordHidden(hifz, '2:2:2', 2, 5, false), true, 'Rest of 2:2 must stay hidden');
assert.equal(computeWordHidden(hifz, '2:6:0', 0, 4, false), true, 'Next verse opening (2:6) must NOT be spoiled!');

// Clicking "+ Word" reveals word 2 of 2:2
hifz = revealNextWordInList(hifz, page2And3Words);
assert.equal(computeWordHidden(hifz, '2:2:2', 2, 5, false), false, '+ Word must reveal word 2 of 2:2');
assert.equal(computeWordHidden(hifz, '2:2:3', 3, 5, false), true, 'Word 3 of 2:2 must stay hidden');

// Clicking "+ Verse" reveals the remainder of 2:2 while keeping Page 3 (2:6) hidden!
hifz = revealNextVerseInList(hifz, page2And3Words);
assert.equal(computeWordHidden(hifz, '2:2:4', 4, 5, false), false, '+ Verse must reveal all of 2:2');
assert.equal(computeWordHidden(hifz, '2:6:0', 0, 4, false), true, 'Page 3 verse 2:6 must STILL stay hidden!');

// Clicking "+ Opening" again reveals ONLY the first 2 words of Page 3 (2:6)
hifz = revealNextOpeningInList(hifz, page2And3Words);
assert.equal(computeWordHidden(hifz, '2:6:0', 0, 4, false), false, 'Second + Opening reveals 2:6 word 0');
assert.equal(computeWordHidden(hifz, '2:6:1', 1, 4, false), false, 'Second + Opening reveals 2:6 word 1');
assert.equal(computeWordHidden(hifz, '2:6:2', 2, 4, false), true, '2:6 word 2 stays hidden');
console.log('  ✓ Persistent cross-page Hifz hiding & on-demand +Opening/+Word/+Verse verified');

// 17. Smart Quran Planner: Bi-directional calculator, behind-schedule recovery strategies, backlog & Gist sync merge
const est30 = computePlanEstimate({
  kind: 'tilawah',
  startPage: 1,
  endPage: 604,
  startDateKey: '2026-03-01',
  activeWeekdays: [0, 1, 2, 3, 4, 5, 6],
  mode: 'by_days',
  targetDays: 30,
});
assert.equal(est30.totalPages, 604);
assert.ok(est30.dailyPages >= 20 && est30.dailyPages <= 20.5, `Expected ~20.1 p/day, got ${est30.dailyPages}`);
assert.ok(est30.prayerSplitPages !== null && est30.prayerSplitPages >= 4, 'Must suggest ~4 pages per prayer');

// Simulate a track started 5 days ago with 4 pages/day where user only logged 4 pages (so 16 pages / 4 days behind!)
const sampleTrack = {
  id: 'plan-test-1',
  title: 'Daily Tilawah',
  kind: 'tilawah',
  color: '#059669',
  startPage: 1,
  endPage: 100,
  direction: 'forward',
  startDateKey: '2026-03-01',
  targetDateKey: '2026-03-25',
  activeWeekdays: [0, 1, 2, 3, 4, 5, 6],
  dailyTargetPages: 4,
  currentOffsetPages: 4,
  backlog: [],
  logs: [{ dateKey: '2026-03-01', pagesDone: 4, fromPage: 1, toPage: 4, loggedAt: 1000 }],
  createdAt: 1000,
  updatedAt: 1000,
};
const behindAnalysis = analyzeTrackProgress(sampleTrack, '2026-03-06'); // 5 elapsed days = 20 expected, 4 done -> 16 behind
assert.equal(behindAnalysis.status, 'behind');
assert.equal(behindAnalysis.behindPages, 16);
assert.equal(behindAnalysis.daysBehind, 4);

const strategies = buildRecoveryStrategies(sampleTrack, '2026-03-06');
assert.equal(strategies.length, 4, 'Must offer all 4 recovery strategies');
const stayOnTrackStrat = strategies.find((s) => s.id === 'stay_on_track_backlog');
assert.ok(stayOnTrackStrat && stayOnTrackStrat.recommended, 'When 4 days behind, Stay on Track + Backlog should be recommended');
assert.equal(stayOnTrackStrat.backlogFromPage, 5);
assert.equal(stayOnTrackStrat.backlogToPage, 20);
assert.equal(stayOnTrackStrat.resumeFromPage, 21);

// Apply "Stay on Track + Park Backlog" -> user immediately resumes at Page 21 with Pages 5–20 cleanly parked!
const recovered = applyRecoveryStrategy(sampleTrack, 'stay_on_track_backlog', '2026-03-06', 2000);
const afterRecovery = analyzeTrackProgress(recovered, '2026-03-06');
assert.equal(afterRecovery.status, 'on_track', 'Track must immediately return to on_track after parking backlog');
assert.equal(afterRecovery.todaySpan.fromPage, 21);
assert.equal(afterRecovery.backlogPages, 16);

// Complete 4 pages of backlog, then spin off the remaining 12 pages into a separate Catch-up Track
const chipped = completeBacklogSegment(recovered, recovered.backlog[0].id, 4, '2026-03-06', 3000);
assert.equal(chipped.backlog[0].startPage, 9);
assert.equal(chipped.backlog[0].endPage, 20);

const spun = spinOffBacklogAsTrack(chipped, 'Catch-up: Daily Tilawah', 4, '2026-03-06', 4000);
assert.ok(spun && spun.updatedSource.backlog.length === 0 && spun.catchupTrack.startPage === 9 && spun.catchupTrack.endPage === 20);

// Log today's 4 pages on main track -> advances cursor cleanly
const loggedTrack = logPagesOnTrack(spun.updatedSource, 4, '2026-03-06', undefined, 5000);
assert.equal(loggedTrack.currentOffsetPages, 24);

// Verify plannerTracks sync cleanly through mergeSyncPayloads (including tombstones!)
const syncA = {
  schemaVersion: 3,
  app: 'Tathbit',
  updatedAt: 5000,
  restoreEpoch: 0,
  categories: defaultCats,
  subgroups: [],
  entries: [],
  quizSessions: [],
  tombstones: createEmptyTombstones(),
  plannerTracks: [loggedTrack],
};
const syncB = {
  ...syncA,
  updatedAt: 6000,
  plannerTracks: [loggedTrack, spun.catchupTrack],
};
const mergedPlannerSync = mergeSyncPayloads(syncA, syncB);
assert.equal(mergedPlannerSync.plannerTracks?.length, 2, 'Gist Smart Merge must sync parallel planner tracks across devices');

// 17b. Unified Catch-Up Hub: parkTodayRemainderToCatchUp + smallest-first ordering across tracks
const partialTrack = parkTodayRemainderToCatchUp(
  { ...sampleTrack, id: 'plan-small', title: 'Short Hifz', startPage: 582, endPage: 604, dailyTargetPages: 2, currentOffsetPages: 0, startDateKey: '2026-03-06', logs: [] },
  '2026-03-06',
  7000,
);
const unifiedQueue = collectUnifiedCatchUpQueue([recovered, partialTrack]);
assert.equal(unifiedQueue.length, 2, 'Unified Catch-Up queue must collect segments across multiple tracks');
assert.equal(unifiedQueue[0].trackId, 'plan-small', 'Smallest Catch-Up portion (2p) must be suggested FIRST before larger 16p portion');
assert.equal(unifiedQueue[0].pageCount, 2);

// 17c. Edge Cases: Catch-Up plan cannot park recursively, stays synced with unified queue, Browse "Reached in Plan" (forward & reverse), sanitizeEditedTrack & semver
const catchupTrack = spun.catchupTrack; // Pages 9..20 (12 pages)
// Cannot park on catchup track
assert.deepEqual(
  parkTodayRemainderToCatchUp(catchupTrack, '2026-03-06', 8000),
  catchupTrack,
  'Catch-up plan must NEVER allow recursive parking',
);
// Behind-schedule catchup track must ONLY offer shift_deadline (recommended!) & spread_gently (never recursive parking)
const catchupStrats = buildRecoveryStrategies({ ...catchupTrack, startDateKey: '2026-03-01' }, '2026-03-06');
assert.deepEqual(
  catchupStrats.map((s) => s.id),
  ['shift_deadline', 'spread_gently'],
  'Catch-up recovery must recommend shift_deadline and never offer recursive parking',
);
assert.equal(catchupStrats[0].recommended, true, 'shift_deadline must be recommended on Catch-Up tracks');

// Parent Khatmah progress MUST live-sync with linked Catch-Up track (never falsely counting un-read spun-off pages!)
const parentBeforeCatchup = analyzeTrackProgress(spun.updatedSource, '2026-03-06', [spun.updatedSource, catchupTrack]);
assert.equal(parentBeforeCatchup.completedPages, 8, 'Parent Khatmah must deduct the 12 un-read pages in linked Catch-Up track (20 - 12 = 8)');
const partialCatchup = logPagesOnTrack(catchupTrack, 5, '2026-03-06', undefined, 8050);
const parentAfterPartialCatchup = analyzeTrackProgress(spun.updatedSource, '2026-03-06', [spun.updatedSource, partialCatchup]);
assert.equal(parentAfterPartialCatchup.completedPages, 13, 'Completing +5p in Catch-Up must live-update parent Khatmah from 8 -> 13!');

// Unified Catch-Up queue includes active catchup track remaining pages (no double-counting!)
const queueWithCatchup = collectUnifiedCatchUpQueue([spun.updatedSource, catchupTrack]);
assert.equal(queueWithCatchup.length, 1);
assert.equal(queueWithCatchup[0].entryKind, 'catchup_track');
assert.equal(queueWithCatchup[0].pageCount, 12);
// Completing catchup track removes it cleanly from the queue AND clamps overflow safely
const finishedCatchup = logPagesOnTrack(catchupTrack, 99, '2026-03-06', undefined, 8100);
assert.equal(finishedCatchup.currentOffsetPages, 12, 'Must clamp offset strictly to totalPages (never >100%)');
assert.equal(collectUnifiedCatchUpQueue([spun.updatedSource, finishedCatchup]).length, 0);
const parentAfterDoneCatchup = analyzeTrackProgress(spun.updatedSource, '2026-03-06', [spun.updatedSource, finishedCatchup]);
assert.equal(parentAfterDoneCatchup.completedPages, 20, 'Once linked Catch-Up is finished, parent Khatmah reaches full 20 completed pages!');

// Browse "Reached in Plan" — Forward & Reverse + rejecting behind-progress pages
const fwdEligiblePage10 = getEligibleTracksForPage([loggedTrack], 10, '2026-03-06'); // loggedTrack offset=24 (at Page 24)
assert.equal(fwdEligiblePage10.length, 0, 'Must NOT allow marking Page 10 when forward progress is already at Page 24');
const fwdEligiblePage30 = getEligibleTracksForPage([loggedTrack], 30, '2026-03-06');
assert.equal(fwdEligiblePage30.length, 1);
assert.equal(fwdEligiblePage30[0].pagesToAdvance, 6);
const reachedFwd = markPlanReachedPage(loggedTrack, 30, '2026-03-06', 8200);
assert.equal(reachedFwd.currentOffsetPages, 30);

const reverseHifz = {
  ...sampleTrack,
  id: 'rev-hifz',
  kind: 'hifz',
  startPage: 582,
  endPage: 604,
  direction: 'reverse',
  currentOffsetPages: 3, // already covered 604, 603, 602
  backlog: [],
  logs: [],
};
assert.equal(getEligibleTracksForPage([reverseHifz], 603, '2026-03-06').length, 0, 'Reverse track must reject already-passed Page 603');
const revElig600 = getEligibleTracksForPage([reverseHifz], 600, '2026-03-06');
assert.equal(revElig600.length, 1);
assert.equal(revElig600[0].pagesToAdvance, 2, '604->600 is offset 5, minus current offset 3 = +2 pages');
const reachedRev = markPlanReachedPage(reverseHifz, 600, '2026-03-06', 8300);
assert.equal(reachedRev.currentOffsetPages, 5);

// Editing track range shrinks safely without >100% overflow
const sanitized = sanitizeEditedTrack({ ...reachedFwd, startPage: 1, endPage: 20 });
assert.equal(sanitized.currentOffsetPages, 20, 'sanitizeEditedTrack must clamp offset to new totalPages');

// Update checker semver comparison
assert.ok(compareSemver('v1.5.2', '1.5.1') > 0);
assert.ok(compareSemver('2.0.0', '1.9.9') > 0);
assert.equal(compareSemver('v1.5.2', '1.5.2'), 0);
assert.ok(compareSemver('1.5.1', '1.5.2') < 0);

// 17d. Same-day Adjustment Options (all 4 strategies available TODAY when user can't finish today's portion!)
const day1Khatmah = {
  id: 'day1-khatmah',
  title: '30-Day Khatmah',
  kind: 'tilawah',
  color: '#059669',
  startPage: 1,
  endPage: 604,
  direction: 'forward',
  startDateKey: '2026-03-01',
  targetDateKey: '2026-03-30',
  activeWeekdays: [0, 1, 2, 3, 4, 5, 6],
  dailyTargetPages: 20.1,
  currentOffsetPages: 0,
  backlog: [],
  logs: [],
  createdAt: 1000,
  updatedAt: 1000,
};
const sameDayStrats = buildRecoveryStrategies(day1Khatmah, '2026-03-01', { includeTodayRemainder: true });
assert.equal(sameDayStrats.length, 4, 'All 4 strategies must be offered same-day via Adjust Today');
assert.equal(sameDayStrats[0].id, 'stay_on_track_backlog');
assert.equal(sameDayStrats[0].recommended, true, 'Stay on Track + Catch-Up must be recommended on main plans');
const sameDaySpread = sameDayStrats.find((s) => s.id === 'spread_gently');
assert.ok(sameDaySpread && sameDaySpread.newDailyPages >= 20.8 && sameDaySpread.newDailyPages <= 21, 'Must spread across ALL 29 remaining days (604/29 ≈ 20.8)');
const appliedSameDaySpread = applyRecoveryStrategy(day1Khatmah, 'spread_gently', '2026-03-01', 9000, { includeTodayRemainder: true });
assert.equal(analyzeTrackProgress(appliedSameDaySpread, '2026-03-01').todayRemainingPages, 0, 'After spreading today across remaining days, today must be calmly cleared');
assert.equal(analyzeTrackProgress(appliedSameDaySpread, '2026-03-02').todayRemainingPages, appliedSameDaySpread.dailyTargetPages, 'Tomorrow starts smoothly with the new spread daily target');

const appliedSameDayPark = applyRecoveryStrategy(day1Khatmah, 'stay_on_track_backlog', '2026-03-01', 9100, { includeTodayRemainder: true });
assert.equal(analyzeTrackProgress(appliedSameDayPark, '2026-03-01').todayRemainingPages, 0, 'After parking today remainder into Catch-Up, today must show completed');
assert.equal(appliedSameDayPark.backlog.length, 1);

console.log('  ✓ Smart Planner (bi-directional pace, same-day & behind recovery, Catch-Up sync, Browse Reached-in-Plan, edge cases & semver) verified');

console.log('\nALL TATHBIT TESTS PASSED SUCCESSFULLY!');
