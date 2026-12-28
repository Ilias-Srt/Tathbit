#!/usr/bin/env node
/**
 * Tathbit (تثبيت) — Deterministic Preloaded Mutashabihat Generator
 *
 * Parses data/riwayat/hafs.json (all 6,236 authentic verses — ZERO AI-generated Quran text)
 * and deterministically extracts & verifies recurring Mutashabihat across 4 core areas:
 *   1. Names & Attributes of Allah (cat-names-attributes): ALL inflected/prefixed forms of paired Divine Names & clauses
 *   2. Verse Openings (cat-openings-transitions): recurring multi-word openings with prefix & 1-letter inflection merging
 *   3. Verse Endings (cat-verse-endings): recurring Fawasil & verb-ending Mutashabihat with 1-letter (ي/ت, هم/كم) merging
 *   4. High-Confusion & Mid-Verse Clauses (cat-high-confusion): recurring mid-verse clauses (ALL forms) + near-identical verse groups
 *
 * Output: data/preloaded-mutashabihat.json (static asset copied to dist/data/, NEVER recomputed at runtime).
 */

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = process.cwd();
const HAFS_PATH = path.join(ROOT, 'data', 'riwayat', 'hafs.json');
const OUT_PATH = path.join(ROOT, 'data', 'preloaded-mutashabihat.json');

const hafs = JSON.parse(fs.readFileSync(HAFS_PATH, 'utf8'));
const verses = [...hafs.verses].sort((a, b) =>
  a.surah !== b.surah ? a.surah - b.surah : a.ayah - b.ayah,
);

// --- Deterministic Arabic Normalization Helpers ---

const STOP_MARK_ONLY_RE = /^[\u06D6-\u06ED\u0640\u064B-\u065F\u0670\s]+$/;

function isWordToken(tok) {
  return Boolean(tok) && !STOP_MARK_ONLY_RE.test(tok) && /[\u0621-\u064A\u0671]/.test(tok);
}

/**
 * Clean readable Arabic (no tashkeel, Uthmani sukun stripped cleanly, Alif Wasla -> Alif)
 */
function cleanReadable(raw) {
  return raw
    .replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F2]/g, '')
    .replace(/\u0671/g, 'ا')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Deep Imla'i-normalized skeleton for matching ALL morphological/orthographic spellings
 * (normalizes Alif variants, Ta Marbuta, Alif Maqsura, Hamza carriers, open tanwin U+08F0..U+08F2,
 * and expands Uthmani dagger alif safely without turning ىٰ into يا!)
 */
function normToken(raw) {
  let s = raw
    // Strip U+0670 dagger alif directly attached to Alif Maqsura (ىٰ -> ى) BEFORE dagger-alif expansion
    .replace(/ى\u0670/g, 'ى')
    .replace(/[\u0640\u064B-\u065F\u06D6-\u06ED\u08F0-\u08F2]/g, '')
    .replace(/\u0671/g, 'ا')
    .replace(/[أإآ]/g, 'ا')
    .replace(/\u0670/g, 'ا') // Dagger alif -> alif (e.g. الرحمن -> الرحمان, العالمين, الصلاة)
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ء/g, '');

  // Collapse double alif produced by dagger alif next to existing alif
  s = s.replace(/اا+/g, 'ا');
  // Normalize Uthmani الصلواة/الزكواة/الحيواة -> الصلاه/الزكاه/الحياه
  s = s.replace(/واة$/g, 'اه').replace(/واه$/g, 'اه');
  return s.trim();
}

/**
 * Bare consonant stem (strips all diacritics including open tanwin U+08F0..U+08F2 AND accusative tanwin alif)
 * so ALL forms (غفور / غفورا / الغفور / وغفور / فغفور / لغفور) unify cleanly!
 */
function bareStem(raw) {
  let s = raw
    .replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F2]/g, '')
    .replace(/\u0671/g, 'ا')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ء/g, '');
  // Strip accusative tanwin alif on indefinite adjectives/nouns (U+064B, U+08F0, AND KFGQPC U+0657!)
  const hasFathatan = raw.includes('\u064B') || raw.includes('\u08F0') || raw.includes('\u0657');
  if (s.length >= 4 && s.endsWith('ا') && hasFathatan) {
    s = s.slice(0, -1);
  }
  return s;
}

function stripLeadingPrefix(s) {
  let out = s;
  if (out.length >= 4 && (out.startsWith('و') || out.startsWith('ف') || out.startsWith('ل') || out.startsWith('ب'))) {
    out = out.slice(1);
  }
  if (out.length >= 4 && out.startsWith('ال')) {
    out = out.slice(2);
  }
  return out;
}

/**
 * Strip ONLY leading conjunction و/ف for opening/clause clustering
 */
function stripConj(s) {
  if (s.length >= 3 && (s.startsWith('و') || s.startsWith('ف'))) {
    const rest = s.slice(1);
    if (rest.length >= 2) return rest;
  }
  return s;
}

/**
 * Morphologically fold 1-letter imperfect verb person prefixes (ي/ت -> ي) and plural suffixes (ون/ين -> ون)
 * AND pronoun suffixes (كم/هم -> هم) so close Mutashabihat twins cluster together!
 */
function morphFold(s) {
  let out = s;
  if (out.length >= 5 && (out.startsWith('ت') || out.startsWith('ي')) && (out.endsWith('ون') || out.endsWith('ين'))) {
    out = 'ي' + out.slice(1, -2) + 'ون';
  } else if (out.length >= 5 && out.endsWith('ين')) {
    out = out.slice(0, -2) + 'ون';
  }
  if (out.length >= 4 && out.endsWith('كم')) {
    out = out.slice(0, -2) + 'هم';
  }
  return out;
}

function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = new Array(n + 1);
  let curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

// Pre-tokenize all 6,236 Hafs verses with exact raw token indices (for highlightedWordIndices!)
const parsedVerses = verses.map((v) => {
  const rawTokens = v.text.trim().split(/\s+/);
  const words = [];
  for (let i = 0; i < rawTokens.length; i++) {
    if (!isWordToken(rawTokens[i])) continue;
    const raw = rawTokens[i];
    const clean = cleanReadable(raw);
    const norm = normToken(raw);
    const bare = bareStem(raw);
    const root = stripLeadingPrefix(bare);
    words.push({ rawIdx: i, raw, clean, norm, bare, root });
  }
  return { verse: v, rawTokens, words };
});

// Helper container for deterministic subgroups & entries
const subgroups = [];
const entries = [];
const seenEntryKey = new Set(); // prevent duplicate verse inside same (categoryId, subgroupId)

function addSubgroupWithEntries(categoryId, id, nameEn, nameAr, matchedItems) {
  if (matchedItems.length < 2) return;
  // Canonical Quran order (surah ASC, ayah ASC) + deduplicate by verse
  const byVerse = new Map();
  for (const item of matchedItems) {
    const key = `${item.verse.surah}:${item.verse.ayah}`;
    if (!byVerse.has(key)) {
      byVerse.set(key, item);
    } else {
      // Merge highlightedWordIndices if same verse matched twice
      const prev = byVerse.get(key);
      const merged = Array.from(new Set([...prev.indices, ...item.indices])).sort((a, b) => a - b);
      prev.indices = merged;
    }
  }
  const unique = [...byVerse.values()].sort((a, b) =>
    a.verse.surah !== b.verse.surah ? a.verse.surah - b.verse.surah : a.verse.ayah - b.verse.ayah,
  );
  if (unique.length < 2) return;

  subgroups.push({
    id,
    categoryId,
    name: nameAr,
    nameEn,
    nameAr,
    count: unique.length,
  });

  for (const item of unique) {
    const ek = `${categoryId}|${id}|${item.verse.surah}:${item.verse.ayah}`;
    if (seenEntryKey.has(ek)) continue;
    seenEntryKey.add(ek);
    entries.push({
      surah: item.verse.surah,
      ayah: item.verse.ayah,
      categoryId,
      subgroupId: id,
      highlightedWordIndices: item.indices,
    });
  }
}

// ============================================================================
// 1. NAMES & ATTRIBUTES OF ALLAH (cat-names-attributes)
//    Deterministic extraction of ALL recurring Divine Name pairs & formulas
//    covering ALL inflected, definite/indefinite, and prefixed forms — NEVER single "الله"!
// ============================================================================

const DIVINE_NAME_CANON = new Map([
  // stem -> [canonicalAr, canonicalEn]
  ['عليم', ['عليم', 'Alim']],
  ['عالم', ['عالم', 'Alim']],
  ['حكيم', ['حكيم', 'Hakim']],
  ['غفور', ['غفور', 'Ghafur']],
  ['غفار', ['غفار', 'Ghaffar']],
  ['رحيم', ['رحيم', 'Rahim']],
  ['رحمن', ['رحمن', 'Rahman']],
  ['رحمان', ['رحمن', 'Rahman']],
  ['عزيز', ['عزيز', 'Aziz']],
  ['سميع', ['سميع', 'Sami']],
  ['بصير', ['بصير', 'Basir']],
  ['خبير', ['خبير', 'Khabir']],
  ['حليم', ['حليم', 'Halim']],
  ['حميد', ['حميد', 'Hamid']],
  ['غني', ['غني', 'Ghani']],
  ['قوي', ['قوي', 'Qawi']],
  ['تواب', ['تواب', 'Tawwab']],
  ['روف', ['رءوف', 'Rauf']],
  ['رءوف', ['رءوف', 'Rauf']],
  ['رؤوف', ['رءوف', 'Rauf']],
  ['شكور', ['شكور', 'Shakur']],
  ['شاكر', ['شاكر', 'Shakir']],
  ['عفو', ['عفو', 'Afuww']],
  ['لطيف', ['لطيف', 'Latif']],
  ['كريم', ['كريم', 'Karim']],
  ['عظيم', ['عظيم', 'Azim']],
  ['كبير', ['كبير', 'Kabir']],
  ['علي', ['علي', 'Ali']],
  ['مجيد', ['مجيد', 'Majid']],
  ['واسع', ['واسع', 'Wasi']],
  ['شهيد', ['شهيد', 'Shahid']],
  ['وكيل', ['وكيل', 'Wakil']],
  ['حسيب', ['حسيب', 'Hasib']],
  ['رقيب', ['رقيب', 'Raqib']],
  ['حفيظ', ['حفيظ', 'Hafiz']],
  ['ولي', ['ولي', 'Wali']],
  ['نصير', ['نصير', 'Nasir']],
  ['قدير', ['قدير', 'Qadir']],
  ['قادر', ['قادر', 'Qadir']],
  ['مقتدر', ['مقتدر', 'Muqtadir']],
  ['محيط', ['محيط', 'Muhit']],
  ['حي', ['حي', 'Hayy']],
  ['قيوم', ['قيوم', 'Qayyum']],
  ['واحد', ['واحد', 'Wahid']],
  ['قهار', ['قهار', 'Qahhar']],
  ['ودود', ['ودود', 'Wadud']],
  ['وهاب', ['وهاب', 'Wahhab']],
  ['فتاح', ['فتاح', 'Fattah']],
  ['قريب', ['قريب', 'Qarib']],
  ['مجيب', ['مجيب', 'Mujib']],
  ['بر', ['بر', 'Barr']],
  ['حفي', ['حفي', 'Hafi']],
  ['مبين', ['مبين', 'Mubin']],
  ['متين', ['متين', 'Matin']],
]);

function matchDivineStem(word) {
  // Exact root check (handles الـ, و/ف/ب/ل, accusative tanwin ا)
  const candidates = [word.root, stripLeadingPrefix(word.norm)];
  for (const c of candidates) {
    const key = DIVINE_NAME_CANON.has(c)
      ? c
      : c.length >= 4 && c.endsWith('ا') && DIVINE_NAME_CANON.has(c.slice(0, -1))
        ? c.slice(0, -1)
        : null;
    if (key) {
      // Avoid preposition "على" (ala) being mistaken for Divine Name "العلي / عليا"
      if (key === 'علي') {
        const hasAlOrTanwin =
          word.raw.includes('ٱل') ||
          word.raw.includes('ال') ||
          word.raw.includes('\u064B') ||
          word.raw.includes('\u064C') ||
          word.raw.includes('\u064D') ||
          word.raw.includes('\u0657') ||
          word.raw.includes('\u08F0') ||
          word.raw.includes('\u08F1') ||
          word.raw.includes('\u08F2') ||
          word.raw.includes('\u0651');
        if (!hasAlOrTanwin) return null;
      }
      return DIVINE_NAME_CANON.get(key);
    }
  }
  return null;
}

// 1a) Automatic deterministic extraction of ALL adjacent Divine Name pairs (e.g. عليم حكيم, غفور رحيم, عزيز حكيم...)
const divinePairBuckets = new Map();
const divineCoveredVerseEnd = new Set(); // track verses whose ending is a Divine Name pair/formula

for (const pv of parsedVerses) {
  const ws = pv.words;
  for (let i = 0; i < ws.length - 1; i++) {
    const a = matchDivineStem(ws[i]);
    if (!a) continue;
    // Allow direct adjacency (i, i+1) OR separated only by "و" (already prefixed onto i+1 in Arabic, e.g. "الغفور والرحيم" -> "والرحيم")
    const b = matchDivineStem(ws[i + 1]);
    if (!b) continue;
    if (a[0] === b[0]) continue;
    // Exclude non-divine noun phrases like "عذاب عظيم", "أجر كريم", "كتاب مبين" (those aren't in DIVINE_NAME_CANON anyway),
    // and exclude "حي ... قيوم" false positives or "واحد ... مبين" if any:
    if (a[0] === 'مبين' || b[0] === 'مبين') continue;
    if ((a[0] === 'كبير' || a[0] === 'عظيم' || a[0] === 'كريم') && b[0] === 'واحد') continue;

    const key = `${a[0]}_${b[0]}`;
    if (!divinePairBuckets.has(key)) {
      divinePairBuckets.set(key, {
        nameAr: `${a[0]} ${b[0]}`,
        nameEn: `${a[1]} ${b[1]}`,
        items: [],
      });
    }
    divinePairBuckets.get(key).items.push({
      verse: pv.verse,
      indices: [ws[i].rawIdx, ws[i + 1].rawIdx],
    });
    if (i >= ws.length - 3) {
      divineCoveredVerseEnd.add(`${pv.verse.surah}:${pv.verse.ayah}`);
    }
  }
}

// 1b) Recurring Divine Attribute Clauses (formulaic endings/clauses with ALL morphological variants!)
const DIVINE_CLAUSES = [
  {
    id: 'pre-names-kulli-shayin-qadir',
    nameEn: 'Over all things Competent (ʿAlā kulli shayʾin Qadīr)',
    nameAr: 'على كل شيء قدير',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (
          ws[i].bare === 'علي' &&
          ws[i + 1].bare === 'كل' &&
          (ws[i + 2].bare === 'شي' || ws[i + 2].bare === 'شيء') &&
          (ws[i + 3].root === 'قدير' || ws[i + 3].root === 'قادر')
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-bikulli-shayin-alim',
    nameEn: 'Knowing of all things (Bi-kulli shayʾin ʿAlīm)',
    nameAr: 'بكل شيء عليم',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (
          (ws[i].bare === 'بكل' || ws[i].bare === 'لكل') &&
          (ws[i + 1].bare === 'شي' || ws[i + 1].bare === 'شيء') &&
          (ws[i + 2].root === 'عليم' || ws[i + 2].root === 'محيط' || ws[i + 2].root === 'شهيد')
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-bima-tamalun-khabir-basir-alim',
    nameEn: 'All-Aware / Seeing / Knowing of what you/they do (Bimā taʿmalūn / yaʿmalūn)',
    nameAr: 'بما تعملون / يعملون (خبير · بصير · عليم · محيط)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        const w0 = ws[i].bare;
        const w1 = morphFold(ws[i + 1].bare);
        const w2 = ws[i + 2].root;
        if (
          (w0 === 'بما' || w0 === 'عما') &&
          (w1 === 'يعملون' || w1 === 'يصنعون' || w1 === 'يفعلون') &&
          (w2 === 'خبير' || w2 === 'بصير' || w2 === 'عليم' || w2 === 'محيط' || w2 === 'غافل')
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-shadid-al-iqab',
    nameEn: 'Severe in penalty (Shadīd al-ʿiqāb)',
    nameAr: 'شديد العقاب',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (ws[i].root === 'شديد' && (ws[i + 1].root === 'عقاب' || ws[i + 1].root === 'عذاب')) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-sari-al-hisab',
    nameEn: 'Swift in account (Sarīʿ al-ḥisāb)',
    nameAr: 'سريع الحساب',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (ws[i].root === 'سريع' && ws[i + 1].root === 'حساب') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-dhu-al-fadl-al-azim',
    nameEn: 'Possessor of great bounty (Dhū al-faḍl al-ʿaẓīm)',
    nameAr: 'ذو الفضل العظيم',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (
          (ws[i].root === 'ذو' || ws[i].root === 'ذي') &&
          ws[i + 1].root === 'فضل' &&
          ws[i + 2].root === 'عظيم'
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-alim-bidhat-as-sudur',
    nameEn: 'Knowing of that within the breasts (ʿAlīm bi-dhāt aṣ-ṣudūr)',
    nameAr: 'عليم بذات الصدور',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (
          ws[i].root === 'عليم' &&
          ws[i + 1].bare === 'بذات' &&
          ws[i + 2].root === 'صدور'
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
];

// Sort Divine Name pairs by frequency descending and emit all pairs with >= 2 occurrences
const sortedDivinePairs = [...divinePairBuckets.entries()]
  .filter(([, b]) => b.items.length >= 2)
  .sort((a, b) => b[1].items.length - a[1].items.length);

for (const [key, bucket] of sortedDivinePairs) {
  addSubgroupWithEntries(
    'cat-names-attributes',
    `pre-names-pair-${key}`,
    `${bucket.nameEn} (All Forms)`,
    `${bucket.nameAr} (جميع الصيغ)`,
    bucket.items,
  );
}

for (const clause of DIVINE_CLAUSES) {
  const matched = [];
  for (const pv of parsedVerses) {
    const idx = clause.match(pv.words);
    if (idx) {
      matched.push({ verse: pv.verse, indices: idx });
      if (idx[idx.length - 1] >= pv.rawTokens.length - 3) {
        divineCoveredVerseEnd.add(`${pv.verse.surah}:${pv.verse.ayah}`);
      }
    }
  }
  addSubgroupWithEntries('cat-names-attributes', clause.id, clause.nameEn, clause.nameAr, matched);
}

// ============================================================================
// 2. VERSE OPENINGS (cat-openings-transitions)
//    Deterministically clusters recurring multi-word verse openings (ALL forms,
//    tolerating leading و/ف and 1-letter inflectional shifts) across all 6,236 verses!
// ============================================================================

const OPENING_PATTERNS = [
  {
    id: 'pre-open-ya-ayyuha-alladhina-amanu',
    nameEn: 'O you who have believed (Yā ayyuhā alladhīna āmanū)',
    nameAr: 'يا أيها الذين آمنوا',
    match: (ws) => {
      // Uthmani contracts يا أيها into 1 token (يأيها) OR 2 tokens
      if (ws.length >= 3 && ws[0].norm === 'يايها' && ws[1].norm === 'الذين' && ws[2].norm.startsWith('امن')) {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      if (ws.length >= 4 && ws[0].norm === 'يا' && ws[1].norm === 'ايها' && ws[2].norm === 'الذين' && ws[3].norm.startsWith('امن')) {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx, ws[3].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-ya-ayyuha-an-nas',
    nameEn: 'O mankind (Yā ayyuhā an-nās)',
    nameAr: 'يا أيها الناس',
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'يايها' && ws[1].norm === 'الناس') {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-ya-ayyuha-an-nabi',
    nameEn: 'O Prophet / O Messenger (Yā ayyuhā an-Nabī / ar-Rasūl)',
    nameAr: 'يا أيها النبي / الرسول',
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'يايها' && (ws[1].norm === 'النبي' || ws[1].norm === 'الرسول')) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-ya-bani-israil',
    nameEn: 'O Children of Israel (Yā Banī Isrāʾīl)',
    nameAr: 'يا بني إسرائيل',
    match: (ws) => {
      if (ws.length >= 2 && (ws[0].norm === 'يبني' || ws[0].norm === 'يابني') && ws[1].norm.startsWith('اسرا')) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-idh-qala',
    nameEn: 'And [mention] when he/We said (Wa idh qāla / qulnā / qālat)',
    nameAr: 'وإذ قال / وإذ قلنا / إذ قال (جميع الصيغ)',
    match: (ws) => {
      if (ws.length >= 2 && (ws[0].norm === 'واذ' || ws[0].norm === 'اذ') && (ws[1].norm === 'قال' || ws[1].norm === 'قلنا' || ws[1].norm === 'قالت' || ws[1].norm === 'قالوا')) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-idha-qila-lahum',
    nameEn: 'And when it is said to them (Wa idhā qīla lahum)',
    nameAr: 'وإذا قيل لهم / إذا قيل لهم',
    match: (ws) => {
      if (ws.length >= 3 && (ws[0].norm === 'واذا' || ws[0].norm === 'اذا') && ws[1].norm === 'قيل' && (ws[2].norm === 'لهم' || ws[2].norm === 'له')) {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-idha-tutla',
    nameEn: 'And when Our verses are recited to them (Wa idhā tutlā ʿalayhim)',
    nameAr: 'وإذا تتلى عليهم آياتنا',
    match: (ws) => {
      if (ws.length >= 3 && (ws[0].norm === 'واذا' || ws[0].norm === 'اذا') && ws[1].norm === 'تتلي' && ws[2].norm === 'عليهم') {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-alam-tara',
    nameEn: 'Have you not seen / considered (A-lam tara ilā / anna)',
    nameAr: 'ألم تر إلى / ألم تر أن',
    match: (ws) => {
      if (ws.length >= 3 && ws[0].norm === 'الم' && ws[1].norm === 'تر' && (ws[2].norm === 'الي' || ws[2].norm === 'ان' || ws[2].norm === 'كيف')) {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-awalam-yaraw-yasiru',
    nameEn: 'Have they not seen / traveled (A-wa-lam / A-fa-lam yaraw / yasīrū)',
    nameAr: 'أولم يروا / أفلم يسيروا / أولم يسيروا',
    match: (ws) => {
      if (
        ws.length >= 2 &&
        (ws[0].norm === 'اولم' || ws[0].norm === 'افلم' || ws[0].norm === 'الم') &&
        (ws[1].norm === 'يروا' || ws[1].norm === 'يسيروا' || ws[1].norm === 'ينظروا' || ws[1].norm === 'يعلموا')
      ) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-walaqad-arsalna-atayna',
    nameEn: 'And We have certainly sent / given (Wa laqad arsalnā / ātaynā)',
    nameAr: 'ولقد أرسلنا / ولقد آتينا / ولقد صرفنا',
    match: (ws) => {
      if (
        ws.length >= 2 &&
        (ws[0].norm === 'ولقد' || ws[0].norm === 'لقد') &&
        (ws[1].norm === 'ارسلنا' || ws[1].norm === 'اتينا' || ws[1].norm === 'صرفنا' || ws[1].norm === 'يسرنا' || ws[1].norm === 'خلقنا' || ws[1].norm === 'انزلنا')
      ) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-inna-alladhina-amanu',
    nameEn: 'Indeed, those who have believed (Inna alladhīna āmanū)',
    nameAr: 'إن الذين آمنوا',
    match: (ws) => {
      if (ws.length >= 3 && ws[0].norm === 'ان' && ws[1].norm === 'الذين' && ws[2].norm === 'امنوا') {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-inna-alladhina-kafaru',
    nameEn: 'Indeed, those who disbelieve (Inna alladhīna kafarū)',
    nameAr: 'إن الذين كفروا',
    match: (ws) => {
      if (ws.length >= 3 && ws[0].norm === 'ان' && ws[1].norm === 'الذين' && ws[2].norm === 'كفروا') {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-alladhina-amanu',
    nameEn: 'And those who believed / disbelieved (Wa alladhīna āmanū / kafarū)',
    nameAr: 'والذين آمنوا / والذين كفروا',
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'والذين' && (ws[1].norm === 'امنوا' || ws[1].norm === 'كفروا')) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-qala-alladhina-kafaru',
    nameEn: 'And those who disbelieve say (Wa qāla alladhīna kafarū)',
    nameAr: 'وقال الذين كفروا',
    match: (ws) => {
      if (ws.length >= 3 && stripConj(ws[0].norm) === 'قال' && ws[1].norm === 'الذين' && ws[2].norm === 'كفروا') {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-yaquluna-mata',
    nameEn: 'And they say, "When is this promise?" (Wa yaqūlūna matā hādhā al-waʿd)',
    nameAr: 'ويقولون متى هذا الوعد',
    match: (ws) => {
      if (ws.length >= 3 && stripConj(ws[0].norm) === 'يقولون' && ws[1].norm === 'متي' && ws[2].norm === 'هاذا') {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      if (ws.length >= 3 && stripConj(ws[0].norm) === 'يقولون' && ws[1].norm === 'متي' && ws[2].bare === 'هذا') {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-yasalunaka',
    nameEn: 'They ask you about… (Yasʾalūnaka ʿan)',
    nameAr: 'يسألونك عن / ويسألونك عن',
    match: (ws) => {
      if (ws.length >= 1 && stripConj(ws[0].norm) === 'يسالونك') {
        return ws.length >= 2 && ws[1].norm === 'عن' ? [ws[0].rawIdx, ws[1].rawIdx] : [ws[0].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-min-ayatihi',
    nameEn: 'And of His signs is… (Wa min āyātihi)',
    nameAr: 'ومن آياته',
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'ومن' && ws[1].norm === 'اياته') {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-min-an-nas',
    nameEn: 'And of the people is he who… (Wa min an-nās man)',
    nameAr: 'ومن الناس من',
    match: (ws) => {
      if (ws.length >= 3 && ws[0].norm === 'ومن' && ws[1].norm === 'الناس' && ws[2].norm === 'من') {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-qul-araaytum',
    nameEn: 'Say, "Have you considered…?" (Qul a-raʾaytum)',
    nameAr: 'قل أرأيتم',
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'قل' && (ws[1].norm === 'ارايتكم' || ws[1].norm === 'ارايتم')) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-qul-ya-ayyuha',
    nameEn: 'Say, "O people / O disbelievers…" (Qul yā ayyuhā / yā ahl)',
    nameAr: 'قل يا أيها / قل يا أهل الكتاب',
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'قل' && (ws[1].norm === 'يايها' || ws[1].norm === 'ياهل' || ws[1].norm === 'ياعبادي' || ws[1].norm === 'يعبادي')) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-falamma-jaahum',
    nameEn: 'So when there came to them… (Fa-lammā jāʾahum / jāʾathum)',
    nameAr: 'فلما جاءهم / فلما جاءتهم / ولما جاء',
    match: (ws) => {
      if (ws.length >= 2 && (ws[0].norm === 'فلما' || ws[0].norm === 'ولما') && ws[1].norm.startsWith('جا')) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-ulaika-alladhina',
    nameEn: 'Those are the ones who… (Ulāʾika alladhīna)',
    nameAr: 'أولئك الذين',
    match: (ws) => {
      if (ws.length >= 2 && (ws[0].bare === 'اوليك' || ws[0].norm === 'اوليك' || ws[0].norm === 'اولئك') && ws[1].norm === 'الذين') {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-tilka-ayat-al-kitab',
    nameEn: 'These are the verses of the Book (Tilka āyāt al-Kitāb)',
    nameAr: 'تلك آيات الكتاب / القرآن',
    match: (ws) => {
      if (ws.length >= 3 && ws[0].norm === 'تلك' && ws[1].norm === 'ايات' && (ws[2].norm === 'الكتاب' || ws[2].norm === 'القران' || ws[2].norm === 'الله')) {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-fa-amma-alladhina',
    nameEn: 'Then as for those who… (Fa-ammā alladhīna / man)',
    nameAr: 'فأما الذين / فأما من / وأما الذين',
    match: (ws) => {
      if (ws.length >= 2 && (ws[0].norm === 'فاما' || ws[0].norm === 'واما') && (ws[1].norm === 'الذين' || ws[1].norm === 'من')) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-ma-kana-allah',
    nameEn: 'And it is not for Allah / a believer… (Wa mā kāna Allāh / li-)',
    nameAr: 'وما كان الله / وما كان لمؤمن / وما كان لنبي',
    match: (ws) => {
      if (ws.length >= 3 && (ws[0].norm === 'وما' || ws[0].norm === 'ما') && ws[1].norm === 'كان' && (ws[2].norm === 'الله' || ws[2].norm.startsWith('ل'))) {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-alhamdu-lillah-alladhi',
    nameEn: 'All praise is due to Allah, who… (Al-ḥamdu lillāh alladhī)',
    nameAr: 'الحمد لله الذي',
    match: (ws) => {
      if (ws.length >= 3 && ws[0].norm === 'الحمد' && ws[1].norm === 'لله' && ws[2].norm === 'الذي') {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-kadhhabat-qablahum',
    nameEn: 'Denied before them… (Kadhdhabat qablahum / qawm)',
    nameAr: 'كذبت قبلهم / كذبت قوم',
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'كذبت' && (ws[1].norm === 'قبلهم' || ws[1].norm === 'قوم' || ws[1].norm === 'عاد' || ws[1].norm === 'ثمود')) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-waylun-yawmaidhin',
    nameEn: 'Woe, that Day, to the deniers (Waylun yawmaʾidhin lil-mukadhdhibīn)',
    nameAr: 'ويل يومئذ للمكذبين',
    match: (ws) => {
      if (ws.length >= 3 && ws[0].norm === 'ويل' && ws[1].norm === 'يومذ' && ws[2].norm === 'للمكذبين') {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      if (ws.length >= 3 && ws[0].norm === 'ويل' && ws[1].norm.startsWith('يوم') && ws[2].norm === 'للمكذبين') {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-mathalu-alladhina',
    nameEn: 'The example of those who… (Mathalu alladhīna)',
    nameAr: 'مثل الذين',
    match: (ws) => {
      if (ws.length >= 2 && stripConj(ws[0].norm) === 'مثل' && ws[1].norm === 'الذين') {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-huwa-alladhi',
    nameEn: 'And it is He who… (Wa Huwa alladhī)',
    nameAr: 'وهو الذي',
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'وهو' && ws[1].norm === 'الذي') {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
];

for (const pat of OPENING_PATTERNS) {
  const matched = [];
  for (const pv of parsedVerses) {
    const idx = pat.match(pv.words);
    if (idx) matched.push({ verse: pv.verse, indices: idx });
  }
  addSubgroupWithEntries('cat-openings-transitions', pat.id, pat.nameEn, pat.nameAr, matched);
}

// ============================================================================
// 3. VERSE ENDINGS / FAWASIL (cat-verse-endings)
//    ALL recurring confusable verse endings with 1-letter inflectional twins
//    (ي/ت, ون/ين, هم/كم) and ALL morphological forms!
// ============================================================================

const ENDING_PATTERNS = [
  {
    id: 'pre-end-la-yalamun-talamun',
    nameEn: 'Most of them / people do not know (Lā yaʿlamūn / taʿlamūn)',
    nameAr: 'أكثرهم / أكثر الناس لا يعلمون · لا تعلمون',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && ws[n - 2].norm === 'لا' && morphFold(ws[n - 1].bare) === 'يعلمون') {
        const start = n >= 3 && (ws[n - 3].bare.includes('اكثر') || ws[n - 3].bare === 'الناس') ? n - 3 : n - 2;
        return ws.slice(start, n).map((w) => w.rawIdx);
      }
      return null;
    },
  },
  {
    id: 'pre-end-laallakum',
    nameEn: 'That you may… (Laʿallakum tattaqūn / taʿqilūn / tashkurūn / tufliḥūn / tadhdhakkarūn)',
    nameAr: 'لعلكم تتقون · تعقلون · تشكرون · تفلحون · تذكرون · تهتدون',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && (ws[n - 2].norm === 'لعلكم' || ws[n - 2].norm === 'لعلهم')) {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-afala',
    nameEn: 'Then will you/they not…? (A-fa-lā taʿqilūn / tatafakkarūn / tubṣirūn / tasmaʿūn)',
    nameAr: 'أفلا تعقلون · تتفكرون · تبصرون · تسمعون · تشكرون · تذكرون',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && (ws[n - 2].norm === 'افلا' || ws[n - 2].norm === 'فلا') && morphFold(ws[n - 1].bare).endsWith('ون')) {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-liqawmin',
    nameEn: 'For a people who… (Li-qawmin yaʿlamūn / yaʿqilūn / yatafakkarūn / yuʾminūn / yūqinūn)',
    nameAr: 'لقوم يعلمون · يعقلون · يتفكرون · يؤمنون · يوقنون · يشكرون',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && ws[n - 2].norm === 'لقوم') {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-in-kuntum',
    nameEn: 'If you should be… (In kuntum ṣādiqīn / muʾminīn / taʿlamūn)',
    nameAr: 'إن كنتم صادقين · مؤمنين · تعلمون · تعقلون',
    match: (ws) => {
      const n = ws.length;
      if (n >= 3 && ws[n - 3].norm === 'ان' && ws[n - 2].norm === 'كنتم') {
        return [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-bima-kanu-yamalun',
    nameEn: 'For what they used to do / earn / fabricate (Bimā kānū yaʿmalūn / yaksibūn / yaṣnaʿūn / yafsuqūn)',
    nameAr: 'بما كانوا يعملون · يكسبون · يصنعون · يفسقون · يكذبون · يظلمون',
    match: (ws) => {
      const n = ws.length;
      if (n >= 3 && (ws[n - 3].norm === 'بما' || ws[n - 3].norm === 'ما' || ws[n - 3].norm === 'مما') && (ws[n - 2].norm === 'كانوا' || ws[n - 2].norm === 'كنتم')) {
        return [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-adhab-alim-azim-muhin',
    nameEn: 'Painful / Great / Humiliating / Severe punishment (ʿAdhāb alīm / ʿaẓīm / muhīn / shadīd)',
    nameAr: 'عذاب أليم · عظيم · مهين · شديد · مقيم · غليظ',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && ws[n - 2].root === 'عذاب' && ['اليم', 'عظيم', 'مهين', 'شديد', 'مقيم', 'غليظ', 'كبير', 'نكر'].includes(ws[n - 1].root)) {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-mubin-pair',
    nameEn: 'Clear enemy / magic / warner / authority / error (ʿAdūw / Siḥr / Nadhīr / Ḍalāl / Sulṭān Mubīn)',
    nameAr: 'عدو · سحر · نذير · ضلال · سلطان · كتاب · بلاغ مبين',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && ws[n - 1].root === 'مبين') {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-al-fawz-al-azim',
    nameEn: 'The great / clear attainment (Al-fawz al-ʿaẓīm / al-mubīn / al-kabīr)',
    nameAr: 'الفوز العظيم · الفوز المبين · الفوز الكبير',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && ws[n - 2].root === 'فوز' && ['عظيم', 'مبين', 'كبير'].includes(ws[n - 1].root)) {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-ajr-azim-karim',
    nameEn: 'Great / Noble / Large reward (Ajr ʿaẓīm / karīm / kabīr)',
    nameAr: 'أجر عظيم · أجر كريم · أجر كبير',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && ws[n - 2].root === 'اجر' && ['عظيم', 'كريم', 'كبير'].includes(ws[n - 1].root)) {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-la-yahdi-al-qawm',
    nameEn: 'Allah does not guide the wrongdoing / defiantly disobedient / disbelieving people',
    nameAr: 'لا يهدي القوم الظالمين · الفاسقين · الكافرين',
    match: (ws) => {
      const n = ws.length;
      if (n >= 4 && ws[n - 4].norm === 'لا' && ws[n - 3].norm === 'يهدي' && ws[n - 2].norm === 'القوم') {
        return [ws[n - 4].rawIdx, ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-ilayhi-turjaun',
    nameEn: 'To Him you/they will be returned / gathered (Ilayhi turjaʿūn / yurjaʿūn / tuḥsharūn)',
    nameAr: 'إليه ترجعون · يرجعون · تحشرون · المصير',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && (ws[n - 2].norm === 'اليه' || ws[n - 2].norm === 'واليه' || ws[n - 2].norm === 'الي') && ['يرجعون', 'يحشرون', 'المصير', 'ماب'].includes(morphFold(ws[n - 1].bare))) {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-ulaika-hum',
    nameEn: 'It is those who are the… (Ulāʾika hum al-mufliḥūn / al-khāsirūn / aṣ-ṣādiqūn / aẓ-ẓālimūn)',
    nameAr: 'أولئك هم المفلحون · الخاسرون · الصادقون · الظالمون · الفاسقون · المهتدون',
    match: (ws) => {
      const n = ws.length;
      if (n >= 3 && (ws[n - 3].norm === 'اوليك' || ws[n - 3].norm === 'واوليك' || ws[n - 3].norm === 'فاوليك') && ws[n - 2].norm === 'هم') {
        return [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-sirat-mustaqim',
    nameEn: 'A straight path (Ṣirāṭ mustaqīm)',
    nameAr: 'صراط مستقيم · الصراط المستقيم',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && (ws[n - 2].root === 'صراط' || ws[n - 2].root === 'صرط') && ws[n - 1].root === 'مستقيم') {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-bisa-wa-saat',
    nameEn: 'And wretched is the destination / resting place (Wa biʾsa al-maṣīr / al-mihād / Wa sāʾat maṣīrā)',
    nameAr: 'وبئس المصير · المهاد · القرار / وساءت مصيرا · سبيلا',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && (stripConj(ws[n - 2].norm) === 'بيس' || stripConj(ws[n - 2].norm) === 'سات' || stripConj(ws[n - 2].norm) === 'سا')) {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-khalidin-fiha',
    nameEn: 'Abiding eternally therein (Khālidīn fīhā [abadā])',
    nameAr: 'خالدين فيها (أبدا)',
    match: (ws) => {
      const n = ws.length;
      if (n >= 3 && morphFold(ws[n - 3].bare) === 'خالدون' && ws[n - 2].norm === 'فيها' && ws[n - 1].root === 'ابد') {
        return [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      if (n >= 2 && morphFold(ws[n - 2].bare) === 'خالدون' && ws[n - 1].norm === 'فيها') {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-wa-ma-hum-bi-muminin',
    nameEn: 'And they are not believers / aware (Wa mā hum bi-muʾminīn / yashʿurūn)',
    nameAr: 'وما هم بمؤمنين · وما يشعرون · لا يشعرون',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && (ws[n - 2].norm === 'لا' || ws[n - 2].norm === 'وما') && morphFold(ws[n - 1].bare) === 'يشعرون') {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-allah-la-yuhibbu',
    nameEn: 'Indeed, Allah does not like the… (Inna Allāh lā yuḥibbu al-muʿtadīn / aẓ-ẓālimīn / al-musrifīn)',
    nameAr: 'إن الله لا يحب المعتدين · الظالمين · المسرفين · المفسدين · المستكبرين',
    match: (ws) => {
      const n = ws.length;
      if (n >= 3 && ws[n - 3].norm === 'لا' && ws[n - 2].norm === 'يحب') {
        return [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-hamdu-lillahi-rabbil-alamin',
    nameEn: 'Praise to Allah, Lord of the worlds (Al-ḥamdu lillāh Rabb al-ʿālamīn)',
    nameAr: 'الحمد لله رب العالمين',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (
          stripConj(ws[i].norm) === 'الحمد' &&
          ws[i + 1].norm === 'لله' &&
          ws[i + 2].norm === 'رب' &&
          ws[i + 3].root === 'عالمين'
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
];

for (const pat of ENDING_PATTERNS) {
  const matched = [];
  for (const pv of parsedVerses) {
    // Skip endings already covered by Divine Names category unless specifically Hamdu Lillahi
    if (pat.id !== 'pre-end-hamdu-lillahi-rabbil-alamin' && divineCoveredVerseEnd.has(`${pv.verse.surah}:${pv.verse.ayah}`)) {
      continue;
    }
    const idx = pat.match(pv.words);
    if (idx) matched.push({ verse: pv.verse, indices: idx });
  }
  addSubgroupWithEntries('cat-verse-endings', pat.id, pat.nameEn, pat.nameAr, matched);
}

// ============================================================================
// 4. HIGH-CONFUSION & RECURRING MID-VERSE CLAUSES (cat-high-confusion)
//    (a) Recurring mid-verse Mutashabihat clauses (ALL morphological forms,
//        including clauses appearing INSIDE verses — not just start or end!)
//    (b) Deterministic near-identical verse clusters (word Jaccard/LCS >= 0.78
//        with 1-letter token tolerance) across ALL 6,236 verses!
// ============================================================================

const MID_VERSE_PATTERNS = [
  {
    id: 'pre-mid-tajri-min-tahtiha',
    nameEn: 'Gardens beneath which rivers flow (Tajrī min taḥtihā al-anhār)',
    nameAr: 'تجري من تحتها الأنهار (وسط الآيات)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (
          ws[i].norm === 'تجري' &&
          ws[i + 1].norm === 'من' &&
          (ws[i + 2].norm === 'تحتها' || ws[i + 2].norm === 'تحتهم') &&
          ws[i + 3].norm === 'الانهار'
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-salah-zakah',
    nameEn: 'Establish prayer and give zakah (All forms: Aqīmū / Yuqīmūn aṣ-ṣalāh wa ātū / yuʾtūn az-zakāh)',
    nameAr: 'يقيمون الصلاة ويؤتون الزكاة / أقيموا الصلاة وآتوا الزكاة (جميع الصيغ)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        const w0 = stripConj(ws[i].norm);
        const w1 = ws[i + 1].norm;
        const w2 = stripConj(ws[i + 2].norm);
        const w3 = ws[i + 3].norm;
        if (
          (w0.includes('قيم') || w0.includes('قام')) &&
          w1.includes('صلا') &&
          (w2.includes('اتو') || w2.includes('وتو') || w2.includes('يتا')) &&
          w3.includes('زكا')
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-la-khawfun-alayhim',
    nameEn: 'No fear upon them, nor shall they grieve (Lā khawfun ʿalayhim wa lā hum yaḥzanūn)',
    nameAr: 'لا خوف عليهم ولا هم يحزنون (جميع الصيغ)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 5; i++) {
        if (
          stripConj(ws[i].norm) === 'لا' &&
          ws[i + 1].norm === 'خوف' &&
          (ws[i + 2].norm === 'عليهم' || ws[i + 2].norm === 'عليكم') &&
          ws[i + 3].norm === 'ولا' &&
          (ws[i + 4].norm === 'هم' || ws[i + 4].norm === 'انتم')
        ) {
          const end = Math.min(ws.length, i + 6);
          return ws.slice(i, end).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-amanu-wa-amilu-salihat',
    nameEn: 'Believed and did righteous deeds (Āmanū wa ʿamilū aṣ-ṣāliḥāt — all forms)',
    nameAr: 'آمنوا وعملوا الصالحات / آمن وعمل صالحا (جميع الصيغ)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (
          ws[i].norm.startsWith('امن') &&
          stripConj(ws[i + 1].norm).startsWith('عمل') &&
          ws[i + 2].norm.includes('صالح')
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-amr-bil-maruf',
    nameEn: 'Enjoin what is right and forbid what is wrong (Yaʾmurūn bil-maʿrūf wa yanhawn ʿan al-munkar)',
    nameAr: 'يأمرون بالمعروف وينهون عن المنكر (جميع الصيغ)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (
          ws[i].norm.includes('معروف') &&
          (ws[i + 1].norm.includes('نه') || (i + 2 < ws.length && ws[i + 2].norm.includes('منكر')))
        ) {
          const start = Math.max(0, i - 1);
          const end = Math.min(ws.length, i + 4);
          return ws.slice(start, end).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-billahi-wal-yawm-al-akhir',
    nameEn: 'Believe in Allah and the Last Day (Billāh wal-yawm al-ākhir)',
    nameAr: 'بالله واليوم الآخر',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].norm === 'بالله' && ws[i + 1].norm === 'واليوم' && ws[i + 2].norm === 'الاخر') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-mulk-samawat-wal-ard',
    nameEn: 'Dominion of the heavens and the earth (Mulk as-samāwāt wal-arḍ)',
    nameAr: 'ملك السماوات والأرض',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].norm === 'ملك' && ws[i + 1].norm === 'السماوات' && ws[i + 2].norm === 'والارض') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-khalaqa-samawat-sittati-ayyam',
    nameEn: 'Created the heavens and the earth in six days (Khalaqa / Khalaqnā as-samāwāt wal-arḍ fī sittati ayyām)',
    nameAr: 'خلق / خلقنا السماوات والأرض (وما بينهما) في ستة أيام',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 5; i++) {
        if ((ws[i].norm === 'خلق' || ws[i].norm === 'خلقنا') && ws[i + 1].norm === 'السماوات' && ws[i + 2].norm === 'والارض') {
          for (let j = i + 3; j <= Math.min(ws.length - 2, i + 6); j++) {
            if (ws[j].norm === 'في' && ws[j + 1].norm === 'سته') {
              const end = Math.min(ws.length, j + 3);
              return ws.slice(i, end).map((w) => w.rawIdx);
            }
          }
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-ma-fi-samawat-wal-ard',
    nameEn: 'Whatever is in the heavens and the earth (Mā fī as-samāwāt wa [mā fī] al-arḍ)',
    nameAr: 'ما في السماوات وما في الأرض / ما في السماوات والأرض',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (ws[i].norm === 'ما' && ws[i + 1].norm === 'في' && ws[i + 2].norm === 'السماوات') {
          if (ws[i + 3].norm === 'والارض') {
            return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
          }
          if (i + 5 < ws.length && ws[i + 3].norm === 'وما' && ws[i + 4].norm === 'في' && ws[i + 5].norm === 'الارض') {
            return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx, ws[i + 4].rawIdx, ws[i + 5].rawIdx];
          }
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-wali-wa-la-nasir',
    nameEn: 'Neither protector nor helper (Min walī wa lā naṣīr / shafīʿ)',
    nameAr: 'من ولي ولا نصير / ولا شفيع',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (
          ws[i].root === 'ولي' &&
          ws[i + 1].norm === 'ولا' &&
          (ws[i + 2].root === 'نصير' || ws[i + 2].root === 'شفيع' || ws[i + 2].root === 'واق')
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-atiu-allah-war-rasul',
    nameEn: 'Obey Allah and obey the Messenger (Aṭīʿū Allāh wa [aṭīʿū] ar-Rasūl)',
    nameAr: 'أطيعوا الله وأطيعوا الرسول / أطيعوا الله والرسول',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (stripConj(ws[i].norm) === 'اطيعوا' && ws[i + 1].norm === 'الله') {
          if (ws[i + 2].norm === 'والرسول') {
            return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
          }
          if (i + 3 < ws.length && stripConj(ws[i + 2].norm) === 'اطيعوا' && ws[i + 3].norm === 'الرسول') {
            return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
          }
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-la-ilaha-illa-huwa',
    nameEn: 'There is no deity except Him / Allah / Me (Lā ilāha illā Huwa / Allāh / Anā)',
    nameAr: 'لا إله إلا هو / لا إله إلا الله / لا إله إلا أنا',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (
          ws[i].norm === 'لا' &&
          ws[i + 1].norm === 'اله' &&
          ws[i + 2].norm === 'الا' &&
          ['هو', 'الله', 'انا', 'انت'].includes(ws[i + 3].norm)
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-ubudu-allah-ma-lakum',
    nameEn: 'Worship Allah; you have no deity other than Him (Uʿbudū Allāh mā lakum min ilāhin ghayruhu)',
    nameAr: 'اعبدوا الله ما لكم من إله غيره',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 5; i++) {
        if (
          ws[i].norm === 'اعبدوا' &&
          ws[i + 1].norm === 'الله' &&
          ws[i + 2].norm === 'ما' &&
          ws[i + 3].norm === 'لكم' &&
          ws[i + 4].norm === 'من'
        ) {
          const end = Math.min(ws.length, i + 7);
          return ws.slice(i, end).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-aqibat-alladhina-min-qablihim',
    nameEn: 'How was the end of those before them (Kayfa kāna ʿāqibat alladhīna min qablihim)',
    nameAr: 'كيف كان عاقبة الذين من قبلهم / المكذبين / المفسدين',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].norm === 'كيف' && ws[i + 1].norm === 'كان' && ws[i + 2].norm === 'عاقبه') {
          const end = Math.min(ws.length, i + 4);
          return ws.slice(i, end).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-fi-ad-dunya-wal-akhirah',
    nameEn: 'In this world and the Hereafter (Fī ad-dunyā wal-ākhirah)',
    nameAr: 'في الدنيا والآخرة',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].norm === 'في' && ws[i + 1].norm === 'الدنيا' && ws[i + 2].norm === 'والاخره') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-anzala-min-as-sama-maan',
    nameEn: 'Sent down rain from the sky (Anzala min as-samāʾ māʾan — all forms)',
    nameAr: 'أنزل من السماء ماء / ينزل من السماء ماء (جميع الصيغ)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        const w0 = stripConj(ws[i].norm);
        if (
          (w0 === 'انزل' || w0 === 'انزلنا' || w0 === 'ينزل' || w0 === 'نزل') &&
          ws[i + 1].norm === 'من' &&
          ws[i + 2].norm === 'السما' &&
          ws[i + 3].root === 'ما'
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-musaddiqan-lima',
    nameEn: 'Confirming what was before it / with them (Muṣaddiqan limā bayna yadayhi / maʿahum)',
    nameAr: 'مصدقا لما بين يديه / لما معهم / لما معكم',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (ws[i].root === 'مصدق' && ws[i + 1].norm === 'لما') {
          const end = Math.min(ws.length, i + 4);
          return ws.slice(i, end).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-dhuqu-adhab',
    nameEn: 'Taste the punishment of… (Dhūqū ʿadhāb al-ḥarīq / al-khuld / al-hūn)',
    nameAr: 'ذوقوا عذاب الحريق · الخلد · الهون · السعير',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (stripConj(ws[i].norm) === 'ذوقوا' && ws[i + 1].root === 'عذاب') {
          const end = Math.min(ws.length, i + 3);
          return ws.slice(i, end).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-la-sharik-lahu',
    nameEn: 'No partner has He (Lā sharīka lahu)',
    nameAr: 'لا شريك له',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].norm === 'لا' && ws[i + 1].norm === 'شريك' && ws[i + 2].norm === 'له') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-la-yadurru-wala-yanfau',
    nameEn: 'Neither harms nor benefits (Lā yaḍurruhum wa lā yanfaʿuhum — all forms)',
    nameAr: 'لا يضرهم ولا ينفعهم / ضرا ولا نفعا (جميع الصيغ)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        const w0 = ws[i].norm;
        const w1 = ws[i + 1].norm;
        const w2 = ws[i + 2].norm;
        if (
          ((w0.includes('ضر') && w1 === 'ولا' && w2.includes('نفع')) ||
            (w0.includes('نفع') && w1 === 'ولا' && w2.includes('ضر')))
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
];

for (const pat of MID_VERSE_PATTERNS) {
  const matched = [];
  for (const pv of parsedVerses) {
    const idx = pat.match(pv.words);
    if (idx) matched.push({ verse: pv.verse, indices: idx });
  }
  addSubgroupWithEntries('cat-high-confusion', pat.id, pat.nameEn, pat.nameAr, matched);
}

// 4b) Deterministic High-Confusion Near-Identical Verse Clustering (with 1-letter token tolerance!)
// Finds pairs/clusters of verses (length >= 4 words) across the entire Quran with >= 78% fuzzy token similarity
// (excluding exact 1-word/2-word refrains or Surahs with identical 100% repeats already covered)
const longVerses = parsedVerses.filter((pv) => pv.words.length >= 4 && pv.words.length <= 28);

// Inverted index of rare/content words (docFreq <= 120) for fast O(N) candidate pair generation
const docFreq = new Map();
for (const pv of longVerses) {
  const uniq = new Set(pv.words.map((w) => morphFold(stripConj(w.norm))));
  for (const t of uniq) docFreq.set(t, (docFreq.get(t) ?? 0) + 1);
}

const inverted = new Map();
longVerses.forEach((pv, idx) => {
  const uniq = new Set(pv.words.map((w) => morphFold(stripConj(w.norm))));
  for (const t of uniq) {
    const df = docFreq.get(t) ?? 9999;
    if (df >= 2 && df <= 90 && t.length >= 3) {
      if (!inverted.has(t)) inverted.set(t, []);
      inverted.get(t).push(idx);
    }
  }
});

// Candidate pair co-occurrence counter
const pairCounts = new Map();
for (const posting of inverted.values()) {
  if (posting.length > 60) continue;
  for (let i = 0; i < posting.length; i++) {
    for (let j = i + 1; j < posting.length; j++) {
      const a = posting[i];
      const b = posting[j];
      const key = `${a}:${b}`;
      pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
    }
  }
}

function fuzzyWordArraySimilarity(wordsA, wordsB) {
  const a = wordsA.map((w) => morphFold(stripConj(w.norm)));
  const b = wordsB.map((w) => morphFold(stripConj(w.norm)));
  const maxLen = Math.max(a.length, b.length);
  const minLen = Math.min(a.length, b.length);
  if (minLen / maxLen < 0.72) return { sim: 0, exactDiffs: 0 };

  // LCS with 1-letter edit tolerance for words of length >= 4
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const wa = a[i - 1];
      const wb = b[j - 1];
      const match =
        wa === wb ||
        (wa.length >= 4 && wb.length >= 4 && Math.abs(wa.length - wb.length) <= 1 && levenshtein(wa, wb) <= 1);
      if (match) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = dp[i - 1][j] >= dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
      }
    }
  }
  const lcs = dp[m][n];
  const sim = lcs / maxLen;
  // Also count raw clean differences so we can highlight the subtle difference (and skip exact 100% identical refrains handled elsewhere)
  const rawA = wordsA.map((w) => w.clean).join(' ');
  const rawB = wordsB.map((w) => w.clean).join(' ');
  return { sim, identical: rawA === rawB };
}

// Union-Find to cluster near-identical Mutashabihat verses
const parent = longVerses.map((_, i) => i);
const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
const union = (a, b) => {
  const ra = find(a);
  const rb = find(b);
  if (ra !== rb) parent[rb] = ra;
};

const matchedPairs = new Set();
for (const [key, shared] of pairCounts.entries()) {
  if (shared < 3) continue;
  const [ai, bi] = key.split(':').map(Number);
  const pvA = longVerses[ai];
  const pvB = longVerses[bi];
  // Must be from DIFFERENT surahs OR non-adjacent in same surah (prevents trivial refrain noise)
  if (pvA.verse.surah === pvB.verse.surah && Math.abs(pvA.verse.ayah - pvB.verse.ayah) <= 2) continue;
  const { sim, identical } = fuzzyWordArraySimilarity(pvA.words, pvB.words);
  // Keep near-identical Mutashabihat (sim >= 0.78 and NOT 100% identical verbatim refrains)
  if (sim >= 0.78 && !identical) {
    union(ai, bi);
    matchedPairs.add(ai);
    matchedPairs.add(bi);
  }
}

const nearIdenticalClusters = new Map();
for (const idx of matchedPairs) {
  const root = find(idx);
  if (!nearIdenticalClusters.has(root)) nearIdenticalClusters.set(root, []);
  nearIdenticalClusters.get(root).push(longVerses[idx]);
}

// Sort clusters by cluster size (desc) then canonical verse order, keep top 28 cleanest high-confusion verse sets
const rankedClusters = [...nearIdenticalClusters.values()]
  .filter((c) => c.length >= 2 && c.length <= 12)
  .sort((a, b) => {
    if (b.length !== a.length) return b.length - a.length;
    const fa = a[0].verse;
    const fb = b[0].verse;
    return fa.surah !== fb.surah ? fa.surah - fb.surah : fa.ayah - fb.ayah;
  })
  .slice(0, 28);

rankedClusters.forEach((cluster, idx) => {
  const sorted = [...cluster].sort((a, b) =>
    a.verse.surah !== b.verse.surah ? a.verse.surah - b.verse.surah : a.verse.ayah - b.verse.ayah,
  );
  const lead = sorted[0];
  const snippetWords = lead.words.slice(0, 4).map((w) => w.clean).join(' ');
  const refs = sorted.map((x) => `${x.verse.surah}:${x.verse.ayah}`).slice(0, 3).join(' · ');
  const suffix = sorted.length > 3 ? ` +${sorted.length - 3}` : '';

  addSubgroupWithEntries(
    'cat-high-confusion',
    `pre-conf-cluster-${idx + 1}`,
    `Similar Verses (${refs}${suffix})`,
    `آيات متشابهة: ${snippetWords}… (${refs}${suffix})`,
    sorted.map((pv) => ({ verse: pv.verse, indices: [] })),
  );
});

// ============================================================================
// Verification Audit (deterministic sanity checks before writing JSON!)
// ============================================================================

const verseSet = new Set(verses.map((v) => `${v.surah}:${v.ayah}`));
for (const e of entries) {
  assert.ok(verseSet.has(`${e.surah}:${e.ayah}`), `Invalid verse ${e.surah}:${e.ayah}`);
}

// Verify canonical order inside every subgroup
const entriesBySg = new Map();
for (const e of entries) {
  if (!entriesBySg.has(e.subgroupId)) entriesBySg.set(e.subgroupId, []);
  entriesBySg.get(e.subgroupId).push(e);
}
for (const [sgId, list] of entriesBySg.entries()) {
  for (let i = 1; i < list.length; i++) {
    const prev = list[i - 1];
    const curr = list[i];
    const ordered =
      prev.surah < curr.surah || (prev.surah === curr.surah && prev.ayah < curr.ayah);
    assert.ok(ordered, `Subgroup ${sgId} not in strict canonical order at ${curr.surah}:${curr.ayah}`);
  }
}

const payload = {
  schemaVersion: 1,
  generatedFrom: 'hafs',
  categories: [
    'cat-names-attributes',
    'cat-openings-transitions',
    'cat-verse-endings',
    'cat-high-confusion',
  ],
  subgroups,
  entries,
};

fs.writeFileSync(OUT_PATH, JSON.stringify(payload), 'utf8');
const sizeKb = (fs.statSync(OUT_PATH).size / 1024).toFixed(1);

// Print clean summary report
const byCat = new Map();
for (const sg of subgroups) {
  if (!byCat.has(sg.categoryId)) byCat.set(sg.categoryId, { subgroups: 0, entries: 0, samples: [] });
  const c = byCat.get(sg.categoryId);
  c.subgroups++;
  c.entries += sg.count;
  if (c.samples.length < 8) c.samples.push(`${sg.nameAr} (${sg.count})`);
}

console.log(`=== Tathbit Preloaded Mutashabihat Built & Verified ===`);
console.log(`Output: ${OUT_PATH} (${sizeKb} KB)`);
console.log(`Total Subgroups: ${subgroups.length} | Total Verse References: ${entries.length}\n`);
for (const [catId, info] of byCat.entries()) {
  console.log(`[${catId}] ${info.subgroups} subgroups, ${info.entries} verse refs`);
  for (const s of info.samples) console.log(`   • ${s}`);
}
