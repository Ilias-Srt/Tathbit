#!/usr/bin/env node
/**
 * Tathbit (تثبيت) — Deterministic Per-Riwaya Preloaded Mutashabihat Generator
 *
 * Parses ALL 8 authentic Riwayat JSON files in data/riwayat/ (ZERO AI-generated Quran text)
 * and deterministically extracts & verifies recurring Mutashabihat for EACH Riwaya individually:
 *   data/preloaded-mutashabihat/{hafs,warsh,qalun,shubah,duri,susi,bazzi,qunbul}.json
 *
 * Categories populated:
 *   1. cat-names-attributes    — All Divine Name pairs & attribute formulas in ALL inflected/prefixed forms (never single "الله")
 *   2. cat-openings-transitions — Recurring multi-word verse openings (all morphological/prefix forms)
 *   3. cat-verse-endings       — Recurring Fawasil & verb-ending Mutashabihat with 1-letter (ي/ت, هم/كم) merging
 *   4. cat-high-confusion      — Recurring mid-verse clauses (all variations, e.g. all عاقبة forms) + near-identical verse clusters
 *
 * Subgroup titles are kept crisp in Arabic only (no bulky transliteration), with concise English meaning as optional tooltip.
 */

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = process.cwd();
const RIWAYAT_DIR = path.join(ROOT, 'data', 'riwayat');
const OUT_DIR = path.join(ROOT, 'data', 'preloaded-mutashabihat');
const LEGACY_SINGLE = path.join(ROOT, 'data', 'preloaded-mutashabihat.json');

const RIWAYA_IDS = ['hafs', 'warsh', 'qalun', 'shubah', 'duri', 'susi', 'bazzi', 'qunbul'];

// --- Deterministic Arabic Normalization Helpers (Works across ALL 8 KFGQPC Riwayat including Warsh/Qalun/Duri/Susi!) ---

const STOP_MARK_ONLY_RE = /^[\u06D6-\u06ED\u0640\u064B-\u065F\u0670\u08F0-\u08F2\s]+$/;

function isWordToken(tok) {
  return Boolean(tok) && !STOP_MARK_ONLY_RE.test(tok) && /[\u0621-\u064A\u0671\u06CC\u06D2]/.test(tok);
}

function cleanReadable(raw) {
  return raw
    .replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F2]/g, '')
    .replace(/\u0671/g, 'ا')
    .replace(/[\u06CC\u06D2]/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

function normToken(raw) {
  let s = raw
    // Strip U+0670 dagger alif directly attached to Alif Maqsura / Yeh Barree (ىٰ / ےٰ -> ى) BEFORE dagger-alif expansion
    .replace(/[ى\u06CC\u06D2]\u0670/g, 'ى')
    .replace(/[\u0640\u064B-\u065F\u06D6-\u06ED\u08F0-\u08F2]/g, '')
    .replace(/\u0671/g, 'ا')
    .replace(/[أإآ]/g, 'ا')
    .replace(/\u0670/g, 'ا')
    .replace(/[ى\u06CC\u06D2]/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ء/g, '');

  s = s.replace(/اا+/g, 'ا');
  s = s.replace(/واة$/g, 'اه').replace(/واه$/g, 'اه');
  return s.trim();
}

function bareStem(raw) {
  let s = raw
    // Preserve Alif Maqsura + dagger alif as single ى, then expand remaining Uthmani dagger alifs (عَٰقِبَةُ -> عاقبه, صَٰلِحِينَ -> صالحين)!
    .replace(/[ى\u06CC\u06D2]\u0670/g, 'ى')
    .replace(/[\u0640\u064B-\u065F\u06D6-\u06ED\u08F0-\u08F2]/g, '')
    .replace(/\u0671/g, 'ا')
    .replace(/[أإآ]/g, 'ا')
    .replace(/\u0670/g, 'ا')
    .replace(/[ى\u06CC\u06D2]/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ء/g, '');
  s = s.replace(/اا+/g, 'ا');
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

function stripConj(s) {
  if (s.length >= 3 && (s.startsWith('و') || s.startsWith('ف'))) {
    const rest = s.slice(1);
    if (rest.length >= 2) return rest;
  }
  return s;
}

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

// ============================================================================
// Divine Names Canon (covers ALL morphological/inflected forms & variations!)
// ============================================================================

const DIVINE_NAME_CANON = new Map([
  ['عليم', ['عليم', 'All-Knowing']],
  ['عالم', ['عالم', 'Knower']],
  ['حكيم', ['حكيم', 'All-Wise']],
  ['غفور', ['غفور', 'All-Forgiving']],
  ['غفار', ['غفار', 'Perpetually Forgiving']],
  ['رحيم', ['رحيم', 'Most Merciful']],
  ['رحمن', ['رحمن', 'Most Gracious']],
  ['رحمان', ['رحمن', 'Most Gracious']],
  ['عزيز', ['عزيز', 'Almighty']],
  ['سميع', ['سميع', 'All-Hearing']],
  ['بصير', ['بصير', 'All-Seeing']],
  ['خبير', ['خبير', 'All-Aware']],
  ['حليم', ['حليم', 'Forbearing']],
  ['حميد', ['حميد', 'Praiseworthy']],
  ['غني', ['غني', 'Self-Sufficient']],
  ['قوي', ['قوي', 'All-Strong']],
  ['تواب', ['تواب', 'Accepting of Repentance']],
  ['روف', ['رءوف', 'Most Compassionate']],
  ['رءوف', ['رءوف', 'Most Compassionate']],
  ['رؤوف', ['رءوف', 'Most Compassionate']],
  ['شكور', ['شكور', 'Most Appreciative']],
  ['شاكر', ['شاكر', 'Appreciative']],
  ['عفو', ['عفو', 'Pardoning']],
  ['لطيف', ['لطيف', 'Subtle']],
  ['كريم', ['كريم', 'Generous']],
  ['عظيم', ['عظيم', 'Supreme']],
  ['كبير', ['كبير', 'Grand']],
  ['علي', ['علي', 'Most High']],
  ['مجيد', ['مجيد', 'Glorious']],
  ['واسع', ['واسع', 'All-Encompassing']],
  ['شهيد', ['شهيد', 'Witness']],
  ['وكيل', ['وكيل', 'Disposer of Affairs']],
  ['حسيب', ['حسيب', 'Reckoner']],
  ['رقيب', ['رقيب', 'Observer']],
  ['حفيظ', ['حفيظ', 'Guardian']],
  ['مقيت', ['مقيت', 'Maintainer']],
  ['ولي', ['ولي', 'Protector']],
  ['نصير', ['نصير', 'Helper']],
  ['قدير', ['قدير', 'All-Capable']],
  ['قادر', ['قادر', 'Capable']],
  ['مقتدر', ['مقتدر', 'Perfect in Ability']],
  ['محيط', ['محيط', 'Encompassing']],
  ['حي', ['حي', 'Ever-Living']],
  ['قيوم', ['قيوم', 'Sustainer']],
  ['واحد', ['واحد', 'One']],
  ['قهار', ['قهار', 'Prevailing']],
  ['ودود', ['ودود', 'Most Loving']],
  ['وهاب', ['وهاب', 'Bestower']],
  ['فتاح', ['فتاح', 'Judge']],
  ['قريب', ['قريب', 'Near']],
  ['مجيب', ['مجيب', 'Responsive']],
  ['بر', ['بر', 'Most Kind']],
  ['متين', ['متين', 'Firm']],
  ['جبار', ['جبار', 'Compeller']],
  ['متكبر', ['متكبر', 'Supreme']],
  ['خلاق', ['خلاق', 'All-Creator']],
  ['رزاق', ['رزاق', 'Provider']],
  ['مؤمن', ['مؤمن', 'Giver of Security']],
  ['مهيمن', ['مهيمن', 'Overseer']],
]);

function matchDivineStem(word) {
  const candidates = [word.root, stripLeadingPrefix(word.norm)];
  for (const c of candidates) {
    const key = DIVINE_NAME_CANON.has(c)
      ? c
      : c.length >= 4 && c.endsWith('ا') && DIVINE_NAME_CANON.has(c.slice(0, -1))
        ? c.slice(0, -1)
        : null;
    if (key) {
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
      if (key === 'مؤمن') {
        if (!word.raw.includes('ٱل') && !word.raw.includes('ال')) return null;
      }
      return DIVINE_NAME_CANON.get(key);
    }
  }
  return null;
}

// ============================================================================
// Pattern Tables (NO transliteration in titles — pure Arabic + clean English meaning!)
// ============================================================================

const DIVINE_CLAUSES = [
  {
    id: 'pre-names-kulli-shayin-qadir',
    nameAr: 'على كل شيء قدير',
    meaningEn: 'Over all things Competent',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (
          ws[i].bare === 'علي' &&
          ws[i + 1].bare === 'كل' &&
          (ws[i + 2].bare === 'شي' || ws[i + 2].bare === 'شيء') &&
          ['قدير', 'قادر', 'شهيد', 'وكيل', 'حفيظ', 'مقتدر', 'رقيب', 'مقيت'].includes(ws[i + 3].root)
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-bikulli-shayin-alim',
    nameAr: 'بكل شيء عليم · محيط',
    meaningEn: 'Knowing / Encompassing of all things',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (
          (ws[i].bare === 'بكل' || ws[i].bare === 'لكل') &&
          (ws[i + 1].bare === 'شي' || ws[i + 1].bare === 'شيء') &&
          ['عليم', 'محيط', 'شهيد', 'قدير', 'بصير', 'خبير'].includes(ws[i + 2].root)
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-bima-tamalun',
    nameAr: 'بما تعملون / يعملون (خبير · بصير · عليم · محيط)',
    meaningEn: 'Aware / Seeing / Knowing of what you/they do',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        const w0 = ws[i].bare;
        const w1 = morphFold(ws[i + 1].bare);
        const w2 = ws[i + 2].root;
        if (
          (w0 === 'بما' || w0 === 'عما') &&
          (w1 === 'يعملون' || w1 === 'يصنعون' || w1 === 'يفعلون') &&
          ['خبير', 'بصير', 'عليم', 'محيط', 'غافل', 'شهيد'].includes(w2)
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-shadid-al-iqab',
    nameAr: 'شديد العقاب',
    meaningEn: 'Severe in penalty',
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
    nameAr: 'سريع الحساب · أسرع الحاسبين',
    meaningEn: 'Swift in account',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (
          (ws[i].root === 'سريع' && ws[i + 1].root === 'حساب') ||
          (ws[i].root === 'اسرع' && ws[i + 1].root === 'حاسبين')
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-dhu-al-fadl-al-azim',
    nameAr: 'ذو الفضل العظيم · ذو رحمة · ذو انتقام',
    meaningEn: 'Possessor of great bounty / mercy / retribution',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (ws[i].root === 'ذو' || ws[i].root === 'ذي') {
          if (i + 2 < ws.length && ws[i + 1].root === 'فضل' && ws[i + 2].root === 'عظيم') {
            return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
          }
          if (['رحمه', 'مغفره', 'انتقام', 'عقابه'].includes(ws[i + 1].root)) {
            return [ws[i].rawIdx, ws[i + 1].rawIdx];
          }
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-alim-bidhat-as-sudur',
    nameAr: 'عليم بذات الصدور',
    meaningEn: 'Knowing of that within the breasts',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].root === 'عليم' && ws[i + 1].bare === 'بذات' && ws[i + 2].root === 'صدور') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-alim-al-ghayb',
    nameAr: 'عالم الغيب والشهادة',
    meaningEn: 'Knower of the unseen and the witnessed',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (
          (ws[i].root === 'عالم' || ws[i].root === 'علام') &&
          (ws[i + 1].root === 'غيب' || ws[i + 1].root === 'غيوب')
        ) {
          const end = i + 2 < ws.length && ws[i + 2].root === 'شهاده' ? i + 3 : i + 2;
          return ws.slice(i, end).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-khayr-al',
    nameAr: 'خير الحاكمين · الرازقين · الغافرين · الراحمين · الماكرين',
    meaningEn: 'Best of judges / providers / forgivers / merciful',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (
          (ws[i].root === 'خير' || ws[i].root === 'احكم' || ws[i].root === 'ارحم') &&
          [
            'حاكمين',
            'رازقين',
            'غافرين',
            'راحمين',
            'فاصلين',
            'ناصرين',
            'ماكرين',
            'وارثين',
            'منزلين',
            'فاتحين',
            'خالقين',
          ].includes(ws[i + 1].root)
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-bil-ibad',
    nameAr: 'بصير بالعباد · رءوف بالعباد · خبير بعباده',
    meaningEn: 'Seeing / Compassionate / Aware of His servants',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (
          ['بصير', 'روف', 'رءوف', 'رؤوف', 'خبير', 'لطيف'].includes(ws[i].root) &&
          (ws[i + 1].bare === 'بالعباد' || ws[i + 1].bare === 'بعباده')
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-rabb-al-arsh',
    nameAr: 'رب العرش العظيم · الكريم',
    meaningEn: 'Lord of the Great / Noble Throne',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].root === 'رب' && ws[i + 1].root === 'عرش') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
];

const OPENING_PATTERNS = [
  {
    id: 'pre-open-ya-ayyuha-alladhina-amanu',
    nameAr: 'يا أيها الذين آمنوا',
    meaningEn: 'O you who have believed',
    match: (ws) => {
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
    nameAr: 'يا أيها الناس',
    meaningEn: 'O mankind',
    match: (ws) => (ws.length >= 2 && ws[0].norm === 'يايها' && ws[1].norm === 'الناس' ? [ws[0].rawIdx, ws[1].rawIdx] : null),
  },
  {
    id: 'pre-open-ya-ayyuha-an-nabi',
    nameAr: 'يا أيها النبي · الرسول',
    meaningEn: 'O Prophet / O Messenger',
    match: (ws) =>
      ws.length >= 2 && ws[0].norm === 'يايها' && (ws[1].norm === 'النبي' || ws[1].norm === 'الرسول')
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-ya-bani-israil',
    nameAr: 'يا بني إسرائيل · يا أهل الكتاب',
    meaningEn: 'O Children of Israel / People of the Book',
    match: (ws) => {
      if (ws.length >= 2 && (ws[0].norm === 'يبني' || ws[0].norm === 'يابني') && ws[1].norm.startsWith('اسرا')) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      if (ws.length >= 2 && (ws[0].norm === 'ياهل' || ws[0].norm === 'يااهل') && ws[1].norm === 'الكتاب') {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-idh-qala',
    nameAr: 'وإذ قال · وإذ قلنا · إذ قال',
    meaningEn: 'And when he / We / they said',
    match: (ws) =>
      ws.length >= 2 &&
      (ws[0].norm === 'واذ' || ws[0].norm === 'اذ') &&
      ['قال', 'قلنا', 'قالت', 'قالوا'].includes(ws[1].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-idha-qila-lahum',
    nameAr: 'وإذا قيل لهم · إذا قيل لهم',
    meaningEn: 'And when it is said to them',
    match: (ws) =>
      ws.length >= 3 &&
      (ws[0].norm === 'واذا' || ws[0].norm === 'اذا') &&
      ws[1].norm === 'قيل' &&
      (ws[2].norm === 'لهم' || ws[2].norm === 'له')
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-idha-tutla',
    nameAr: 'وإذا تتلى عليهم آياتنا',
    meaningEn: 'And when Our verses are recited to them',
    match: (ws) =>
      ws.length >= 3 && (ws[0].norm === 'واذا' || ws[0].norm === 'اذا') && ws[1].norm === 'تتلي' && ws[2].norm === 'عليهم'
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-idha-massa-al-insan',
    nameAr: 'وإذا مس الإنسان · وإذا أنعمنا على الإنسان',
    meaningEn: 'And when adversity touches / We bestow favor upon man',
    match: (ws) => {
      if (ws.length >= 3 && (ws[0].norm === 'واذا' || ws[0].norm === 'اذا')) {
        if (ws[1].norm === 'مس' && ws[2].norm === 'الانسان') return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
        if (ws[1].norm === 'انعمنا' && ws[2].norm === 'علي') return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-alam-tara',
    nameAr: 'ألم تر إلى · أن · كيف',
    meaningEn: 'Have you not seen / considered',
    match: (ws) =>
      ws.length >= 3 && ws[0].norm === 'الم' && ws[1].norm === 'تر' && ['الي', 'ان', 'كيف'].includes(ws[2].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-awalam-yaraw-yasiru',
    nameAr: 'أولم يروا · أفلم يسيروا · أولم يسيروا',
    meaningEn: 'Have they not seen / traveled',
    match: (ws) =>
      ws.length >= 2 &&
      ['اولم', 'افلم', 'الم'].includes(ws[0].norm) &&
      ['يروا', 'يسيروا', 'ينظروا', 'يعلموا'].includes(ws[1].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-walaqad-arsalna-atayna',
    nameAr: 'ولقد أرسلنا · آتينا · صرفنا · خلقنا · أنزلنا',
    meaningEn: 'And We have certainly sent / given / created',
    match: (ws) =>
      ws.length >= 2 &&
      (ws[0].norm === 'ولقد' || ws[0].norm === 'لقد') &&
      ['ارسلنا', 'اتينا', 'صرفنا', 'يسرنا', 'خلقنا', 'انزلنا', 'ضربنا', 'فتنا', 'اخذنا'].includes(ws[1].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-inna-alladhina-amanu',
    nameAr: 'إن الذين آمنوا',
    meaningEn: 'Indeed, those who have believed',
    match: (ws) =>
      ws.length >= 3 && ws[0].norm === 'ان' && ws[1].norm === 'الذين' && ws[2].norm === 'امنوا'
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-inna-alladhina-kafaru',
    nameAr: 'إن الذين كفروا',
    meaningEn: 'Indeed, those who disbelieve',
    match: (ws) =>
      ws.length >= 3 && ws[0].norm === 'ان' && ws[1].norm === 'الذين' && ws[2].norm === 'كفروا'
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-alladhina-amanu',
    nameAr: 'والذين آمنوا · والذين كفروا',
    meaningEn: 'And those who believed / disbelieved',
    match: (ws) =>
      ws.length >= 2 && ws[0].norm === 'والذين' && (ws[1].norm === 'امنوا' || ws[1].norm === 'كفروا')
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-qala-alladhina',
    nameAr: 'وقال الذين كفروا · آمنوا · أوتوا العلم',
    meaningEn: 'And those who disbelieved / believed said',
    match: (ws) =>
      ws.length >= 3 && stripConj(ws[0].norm) === 'قال' && ws[1].norm === 'الذين' && ['كفروا', 'امنوا', 'اوتوا', 'لا'].includes(ws[2].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-yaquluna-mata',
    nameAr: 'ويقولون متى هذا الوعد',
    meaningEn: 'And they say: When is this promise?',
    match: (ws) =>
      ws.length >= 3 && stripConj(ws[0].norm) === 'يقولون' && ws[1].norm === 'متي' && (ws[2].norm === 'هاذا' || ws[2].bare === 'هذا')
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-yasalunaka',
    nameAr: 'يسألونك عن · ويسألونك',
    meaningEn: 'They ask you about…',
    match: (ws) =>
      ws.length >= 1 && stripConj(ws[0].norm) === 'يسالونك'
        ? ws.length >= 2 && ws[1].norm === 'عن'
          ? [ws[0].rawIdx, ws[1].rawIdx]
          : [ws[0].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-min-ayatihi',
    nameAr: 'ومن آياته',
    meaningEn: 'And of His signs is…',
    match: (ws) => (ws.length >= 2 && ws[0].norm === 'ومن' && ws[1].norm === 'اياته' ? [ws[0].rawIdx, ws[1].rawIdx] : null),
  },
  {
    id: 'pre-open-wa-min-an-nas',
    nameAr: 'ومن الناس من',
    meaningEn: 'And of the people is he who…',
    match: (ws) =>
      ws.length >= 3 && ws[0].norm === 'ومن' && ws[1].norm === 'الناس' && ws[2].norm === 'من'
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-man-azlamu',
    nameAr: 'ومن أظلم ممن افترى · كتم · منع · ذكر',
    meaningEn: 'And who is more unjust than one who…',
    match: (ws) =>
      ws.length >= 3 && (ws[0].norm === 'ومن' || ws[0].norm === 'فمن') && ws[1].norm === 'اظلم' && ws[2].norm === 'ممن'
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-qul-araaytum',
    nameAr: 'قل أرأيتم',
    meaningEn: 'Say: Have you considered?',
    match: (ws) =>
      ws.length >= 2 && ws[0].norm === 'قل' && (ws[1].norm === 'ارايتكم' || ws[1].norm === 'ارايتم')
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-qul-ya-ayyuha',
    nameAr: 'قل يا أيها · قل يا أهل الكتاب',
    meaningEn: 'Say: O mankind / People of the Book',
    match: (ws) =>
      ws.length >= 2 && ws[0].norm === 'قل' && ['يايها', 'ياهل', 'ياعبادي', 'يعبادي', 'يقوم'].includes(ws[1].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-falamma-jaahum',
    nameAr: 'فلما جاءهم · فلما جاءتهم · ولما جاء',
    meaningEn: 'So when there came to them…',
    match: (ws) =>
      ws.length >= 2 && (ws[0].norm === 'فلما' || ws[0].norm === 'ولما') && ws[1].norm.startsWith('جا')
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-ulaika-alladhina',
    nameAr: 'أولئك الذين',
    meaningEn: 'Those are the ones who…',
    match: (ws) =>
      ws.length >= 2 && ['اوليك', 'اولئك'].includes(ws[0].bare) && ws[1].norm === 'الذين'
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-tilka-ayat-al-kitab',
    nameAr: 'تلك آيات الكتاب · القرآن · الله',
    meaningEn: 'These are the verses of the Book',
    match: (ws) =>
      ws.length >= 3 && ws[0].norm === 'تلك' && ws[1].norm === 'ايات' && ['الكتاب', 'القران', 'الله'].includes(ws[2].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-fa-amma-alladhina',
    nameAr: 'فأما الذين · فأما من · وأما الذين',
    meaningEn: 'Then as for those who…',
    match: (ws) =>
      ws.length >= 2 && (ws[0].norm === 'فاما' || ws[0].norm === 'واما') && (ws[1].norm === 'الذين' || ws[1].norm === 'من')
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-ma-kana-allah',
    nameAr: 'وما كان الله · وما كان لمؤمن · لنبي',
    meaningEn: 'And it is not for Allah / a believer…',
    match: (ws) =>
      ws.length >= 3 && (ws[0].norm === 'وما' || ws[0].norm === 'ما') && ws[1].norm === 'كان' && (ws[2].norm === 'الله' || ws[2].norm.startsWith('ل'))
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-alhamdu-lillah-alladhi',
    nameAr: 'الحمد لله الذي',
    meaningEn: 'All praise is due to Allah, who…',
    match: (ws) =>
      ws.length >= 3 && ws[0].norm === 'الحمد' && ws[1].norm === 'لله' && ws[2].norm === 'الذي'
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-kadhhabat-qablahum',
    nameAr: 'كذبت قبلهم · كذبت قوم',
    meaningEn: 'Denied before them…',
    match: (ws) =>
      ws.length >= 2 && ws[0].norm === 'كذبت' && ['قبلهم', 'قوم', 'عاد', 'ثمود'].includes(ws[1].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-waylun-yawmaidhin',
    nameAr: 'ويل يومئذ للمكذبين',
    meaningEn: 'Woe, that Day, to the deniers',
    match: (ws) =>
      ws.length >= 3 && ws[0].norm === 'ويل' && ws[1].norm.startsWith('يوم') && ws[2].norm === 'للمكذبين'
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-mathalu-alladhina',
    nameAr: 'مثل الذين',
    meaningEn: 'The example of those who…',
    match: (ws) =>
      ws.length >= 2 && stripConj(ws[0].norm) === 'مثل' && ws[1].norm === 'الذين'
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-huwa-alladhi',
    nameAr: 'وهو الذي · الله الذي',
    meaningEn: 'And it is He / Allah who…',
    match: (ws) =>
      ws.length >= 2 && (ws[0].norm === 'وهو' || ws[0].norm === 'الله') && ws[1].norm === 'الذي'
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-ma-arsalna',
    nameAr: 'وما أرسلنا من قبلك · من رسول',
    meaningEn: 'And We did not send before you…',
    match: (ws) =>
      ws.length >= 3 && (ws[0].norm === 'وما' || ws[0].norm === 'ما') && ws[1].norm === 'ارسلنا' && ['من', 'في', 'قبلك', 'الا'].includes(ws[2].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-am-yaquluna',
    nameAr: 'أم يقولون افتراه · شاعر · به جنة',
    meaningEn: 'Or do they say: He invented it?',
    match: (ws) =>
      ws.length >= 2 && ws[0].norm === 'ام' && ws[1].norm === 'يقولون'
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-inna-fi-dhalika',
    nameAr: 'إن في ذلك لآية · لآيات',
    meaningEn: 'Indeed in that is a sign / signs',
    match: (ws) =>
      ws.length >= 4 &&
      ws[0].norm === 'ان' &&
      ws[1].norm === 'في' &&
      (ws[2].bare === 'ذلك' || ws[2].norm === 'ذالك') &&
      ws[3].norm.startsWith('لاي')
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx, ws[3].rawIdx]
        : null,
  },
  {
    id: 'pre-open-fa-in-tawallaw',
    nameAr: 'فإن تولوا · فإن كذبوك · فإن أعرضوا',
    meaningEn: 'Then if they turn away / deny you',
    match: (ws) =>
      ws.length >= 2 && (ws[0].norm === 'فان' || ws[0].norm === 'وان') && ['تولوا', 'كذبوك', 'اعرضوا'].includes(ws[1].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-la-tahsaban',
    nameAr: 'ولا تحسبن الله · الذين',
    meaningEn: 'And never think that…',
    match: (ws) =>
      ws.length >= 2 && ws[0].norm === 'ولا' && ws[1].norm.startsWith('تحسب')
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
];

const ENDING_PATTERNS = [
  {
    id: 'pre-end-la-yalamun-talamun',
    nameAr: 'أكثرهم · أكثر الناس لا يعلمون · لا تعلمون',
    meaningEn: 'Most of them / people do not know',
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
    nameAr: 'لعلكم · لعلهم تتقون · تعقلون · تشكرون · تفلحون · تذكرون',
    meaningEn: 'That you/they may be righteous / reason / be grateful',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 && (ws[n - 2].norm === 'لعلكم' || ws[n - 2].norm === 'لعلهم')
        ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-afala',
    nameAr: 'أفلا تعقلون · تتفكرون · تبصرون · تسمعون · تشكرون',
    meaningEn: 'Then will you/they not reason / reflect / see?',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 && (ws[n - 2].norm === 'افلا' || ws[n - 2].norm === 'فلا') && morphFold(ws[n - 1].bare).endsWith('ون')
        ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-liqawmin',
    nameAr: 'لقوم يعلمون · يعقلون · يتفكرون · يؤمنون · يوقنون · يشكرون',
    meaningEn: 'For a people who know / reason / reflect / believe',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 && ws[n - 2].norm === 'لقوم' ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx] : null;
    },
  },
  {
    id: 'pre-end-in-kuntum',
    nameAr: 'إن كنتم صادقين · مؤمنين · تعلمون · تعقلون',
    meaningEn: 'If you should be truthful / believers / knowing',
    match: (ws) => {
      const n = ws.length;
      return n >= 3 && ws[n - 3].norm === 'ان' && ws[n - 2].norm === 'كنتم'
        ? [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-bima-kanu-yamalun',
    nameAr: 'بما كانوا يعملون · يكسبون · يصنعون · يفسقون · يكذبون',
    meaningEn: 'For what they used to do / earn / fabricate',
    match: (ws) => {
      const n = ws.length;
      return n >= 3 &&
        ['بما', 'ما', 'مما'].includes(ws[n - 3].norm) &&
        (ws[n - 2].norm === 'كانوا' || ws[n - 2].norm === 'كنتم')
        ? [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-adhab-alim-azim-muhin',
    nameAr: 'عذاب أليم · عظيم · مهين · شديد · مقيم · غليظ',
    meaningEn: 'Painful / Great / Humiliating / Severe punishment',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 && ws[n - 2].root === 'عذاب' && ['اليم', 'عظيم', 'مهين', 'شديد', 'مقيم', 'غليظ', 'كبير', 'نكر'].includes(ws[n - 1].root)
        ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-mubin-pair',
    nameAr: 'عدو · سحر · نذير · ضلال · سلطان · كتاب · بلاغ مبين',
    meaningEn: 'Clear enemy / magic / warner / error / authority',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 && ws[n - 1].root === 'مبين' ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx] : null;
    },
  },
  {
    id: 'pre-end-al-fawz-al-azim',
    nameAr: 'الفوز العظيم · المبين · الكبير',
    meaningEn: 'The great / clear attainment',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 && ws[n - 2].root === 'فوز' && ['عظيم', 'مبين', 'كبير'].includes(ws[n - 1].root)
        ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-ajr-azim-karim',
    nameAr: 'أجر عظيم · كريم · كبير · غير ممنون / رزق كريم',
    meaningEn: 'Great / Noble / Uninterrupted reward & provision',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && ws[n - 2].root === 'اجر' && ['عظيم', 'كريم', 'كبير'].includes(ws[n - 1].root)) {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      if (n >= 3 && ws[n - 3].root === 'اجر' && ws[n - 2].norm === 'غير' && ws[n - 1].root === 'ممنون') {
        return [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      if (n >= 2 && ws[n - 2].root === 'رزق' && ws[n - 1].root === 'كريم') {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-la-yahdi-al-qawm',
    nameAr: 'لا يهدي القوم الظالمين · الفاسقين · الكافرين',
    meaningEn: 'Does not guide the wrongdoing / disobedient / disbelieving people',
    match: (ws) => {
      const n = ws.length;
      return n >= 4 && ws[n - 4].norm === 'لا' && ws[n - 3].norm === 'يهدي' && ws[n - 2].norm === 'القوم'
        ? [ws[n - 4].rawIdx, ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-ilayhi-turjaun',
    nameAr: 'إليه ترجعون · يرجعون · تحشرون · المصير',
    meaningEn: 'To Him you/they will be returned / gathered',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 &&
        ['اليه', 'واليه', 'الي'].includes(ws[n - 2].norm) &&
        ['يرجعون', 'يحشرون', 'المصير', 'ماب'].includes(morphFold(ws[n - 1].bare))
        ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-ulaika-hum',
    nameAr: 'أولئك هم المفلحون · الخاسرون · الصادقون · الظالمون · الفاسقون',
    meaningEn: 'It is those who are the successful / losers / truthful',
    match: (ws) => {
      const n = ws.length;
      return n >= 3 && ['اوليك', 'واوليك', 'فاوليك'].includes(ws[n - 3].bare) && ws[n - 2].norm === 'هم'
        ? [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-sirat-mustaqim',
    nameAr: 'صراط مستقيم · الصراط المستقيم',
    meaningEn: 'A straight path',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 && (ws[n - 2].root === 'صراط' || ws[n - 2].root === 'صرط') && ws[n - 1].root === 'مستقيم'
        ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-bisa-wa-saat',
    nameAr: 'وبئس المصير · المهاد · القرار · وساءت مصيرا · سبيلا',
    meaningEn: 'Wretched is the destination / resting place',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 && ['بيس', 'سات', 'سا'].includes(stripConj(ws[n - 2].norm))
        ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-khalidin-fiha',
    nameAr: 'خالدين فيها (أبدا)',
    meaningEn: 'Abiding eternally therein',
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
    id: 'pre-end-la-yashurun-yafqahun',
    nameAr: 'لا يشعرون · لا يفقهون · لا يشكرون · لا يؤمنون',
    meaningEn: 'Do not perceive / understand / give thanks / believe',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 &&
        (ws[n - 2].norm === 'لا' || ws[n - 2].norm === 'وما') &&
        ['يشعرون', 'يفقهون', 'يشكرون', 'يومنون', 'يوقنون'].includes(morphFold(ws[n - 1].bare))
        ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-allah-la-yuhibbu',
    nameAr: 'لا يحب المعتدين · الظالمين · المسرفين · المفسدين · المستكبرين',
    meaningEn: 'Allah does not like the transgressors / wrongdoers',
    match: (ws) => {
      const n = ws.length;
      return n >= 3 && ws[n - 3].norm === 'لا' && ws[n - 2].norm === 'يحب'
        ? [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-min-as-salihin',
    nameAr: 'من الشاكرين · الصادقين · الصالحين · الظالمين · الخاسرين · المهتدين',
    meaningEn: 'Among the grateful / truthful / righteous / wrongdoers',
    match: (ws) => {
      const n = ws.length;
      if (
        n >= 2 &&
        ws[n - 2].norm === 'من' &&
        [
          'شاكرين',
          'صادقين',
          'صالحين',
          'ظالمين',
          'خاسرين',
          'مهتدين',
          'مجرمين',
          'كافرين',
          'مسرفين',
          'مفسدين',
          'غافلين',
          'مغرقين',
          'منتظرين',
          'صابرين',
          'محسنين',
          'متقين',
        ].includes(ws[n - 1].root)
      ) {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-ghafil-amma-tamalun',
    nameAr: 'بغافل عما تعملون · يعملون',
    meaningEn: 'Not unaware of what you/they do',
    match: (ws) => {
      const n = ws.length;
      return n >= 3 && ws[n - 3].root === 'غافل' && ws[n - 2].norm === 'عما'
        ? [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-hamdu-lillahi-rabbil-alamin',
    nameAr: 'الحمد لله رب العالمين',
    meaningEn: 'All praise is due to Allah, Lord of the worlds',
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

const MID_VERSE_PATTERNS = [
  {
    id: 'pre-mid-aqibat-all-forms',
    nameAr: 'كيف كان عاقبة الذين من قبلهم · المكذبين · الظالمين · المفسدين · المنذرين · والعاقبة للمتقين',
    meaningEn: 'All variations of "how was the end of…" & "the good outcome"',
    match: (ws) => {
      for (let i = 0; i < ws.length; i++) {
        const w = ws[i].root;
        if (w === 'عاقبه' || w === 'عاقبت' || w.startsWith('عاقبت')) {
          // Include preceding "كيف كان" or "فانظر كيف كان" or "والعاقبة" + following noun!
          let start = i;
          if (i >= 2 && ws[i - 2].norm === 'كيف' && ws[i - 1].norm === 'كان') start = i - 2;
          else if (i >= 1 && (ws[i - 1].norm === 'كان' || ws[i - 1].norm === 'فكان')) start = i - 1;
          const end = Math.min(ws.length, i + 2);
          return ws.slice(start, end).map((x) => x.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-siru-fil-ard',
    nameAr: 'سيروا في الأرض · أولم يسيروا · أفلم يسيروا في الأرض',
    meaningEn: 'Travel through the earth and observe',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (['سيروا', 'يسيروا'].includes(ws[i].norm) && ws[i + 1].norm === 'في' && ws[i + 2].norm === 'الارض') {
          const start = i > 0 && ['قل', 'اولم', 'افلم'].includes(ws[i - 1].norm) ? i - 1 : i;
          return ws.slice(start, i + 3).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-tajri-min-tahtiha',
    nameAr: 'تجري من تحتها الأنهار',
    meaningEn: 'Beneath which rivers flow',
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
    nameAr: 'أقيموا الصلاة وآتوا الزكاة · يقيمون الصلاة ويؤتون الزكاة',
    meaningEn: 'Establish prayer and give zakah (all forms)',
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
    nameAr: 'لا خوف عليهم ولا هم يحزنون',
    meaningEn: 'No fear upon them, nor shall they grieve',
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
    nameAr: 'آمنوا وعملوا الصالحات · آمن وعمل صالحا',
    meaningEn: 'Believed and did righteous deeds',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].norm.startsWith('امن') && stripConj(ws[i + 1].norm).startsWith('عمل') && ws[i + 2].norm.includes('صالح')) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-amr-bil-maruf',
    nameAr: 'يأمرون بالمعروف وينهون عن المنكر',
    meaningEn: 'Enjoin what is right and forbid what is wrong',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (ws[i].norm.includes('معروف') && (ws[i + 1].norm.includes('نه') || (i + 2 < ws.length && ws[i + 2].norm.includes('منكر')))) {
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
    nameAr: 'بالله واليوم الآخر',
    meaningEn: 'In Allah and the Last Day',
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
    nameAr: 'ملك السماوات والأرض',
    meaningEn: 'Dominion of the heavens and the earth',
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
    nameAr: 'خلق السماوات والأرض في ستة أيام',
    meaningEn: 'Created the heavens and the earth in six days',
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
    nameAr: 'ما في السماوات وما في الأرض',
    meaningEn: 'Whatever is in the heavens and the earth',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (ws[i].norm === 'ما' && ws[i + 1].norm === 'في' && ws[i + 2].norm === 'السماوات') {
          if (ws[i + 3].norm === 'والارض') return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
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
    nameAr: 'من ولي ولا نصير · ولا شفيع',
    meaningEn: 'Neither protector nor helper / intercessor',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].root === 'ولي' && ws[i + 1].norm === 'ولا' && ['نصير', 'شفيع', 'واق'].includes(ws[i + 2].root)) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-atiu-allah-war-rasul',
    nameAr: 'أطيعوا الله وأطيعوا الرسول',
    meaningEn: 'Obey Allah and obey the Messenger',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (stripConj(ws[i].norm) === 'اطيعوا' && ws[i + 1].norm === 'الله') {
          if (ws[i + 2].norm === 'والرسول') return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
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
    nameAr: 'لا إله إلا هو · إلا الله · إلا أنا',
    meaningEn: 'There is no deity except Him / Allah',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (ws[i].norm === 'لا' && ws[i + 1].norm === 'اله' && ws[i + 2].norm === 'الا' && ['هو', 'الله', 'انا', 'انت'].includes(ws[i + 3].norm)) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-ubudu-allah-ma-lakum',
    nameAr: 'اعبدوا الله ما لكم من إله غيره',
    meaningEn: 'Worship Allah; you have no deity other than Him',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 5; i++) {
        if (ws[i].norm === 'اعبدوا' && ws[i + 1].norm === 'الله' && ws[i + 2].norm === 'ما' && ws[i + 3].norm === 'لكم' && ws[i + 4].norm === 'من') {
          return ws.slice(i, Math.min(ws.length, i + 7)).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-fi-ad-dunya-wal-akhirah',
    nameAr: 'في الدنيا والآخرة',
    meaningEn: 'In this world and the Hereafter',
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
    nameAr: 'أنزل · ينزل من السماء ماء',
    meaningEn: 'Sent down rain from the sky',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (['انزل', 'انزلنا', 'ينزل', 'نزل'].includes(stripConj(ws[i].norm)) && ws[i + 1].norm === 'من' && ws[i + 2].norm === 'السما' && ws[i + 3].root === 'ما') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-yuhyi-al-ard',
    nameAr: 'يحيي الأرض بعد موتها · يحيي ويميت',
    meaningEn: 'Gives life to the earth after its death / gives life and causes death',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        const w0 = stripConj(ws[i].norm);
        if (w0 === 'يحيي' || w0 === 'نحيي' || w0 === 'احيا' || w0 === 'احيينا') {
          if (ws[i + 1].norm === 'ويميت' || ws[i + 1].norm === 'ونميت') return [ws[i].rawIdx, ws[i + 1].rawIdx];
          if (i + 3 < ws.length && ws[i + 1].norm === 'الارض' && ws[i + 2].norm === 'بعد') {
            return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
          }
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-zulumat-ila-an-nur',
    nameAr: 'من الظلمات إلى النور',
    meaningEn: 'From darknesses into the light',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].root === 'ظلمات' && ws[i + 1].norm === 'الي' && ws[i + 2].root === 'نور') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-ikhtilaf-al-layl',
    nameAr: 'اختلاف الليل والنهار · يولج الليل في النهار',
    meaningEn: 'Alternation / merging of the night and the day',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if ((ws[i].root === 'اختلاف' || ws[i].norm === 'يولج') && ws[i + 1].root === 'ليل') {
          return ws.slice(i, Math.min(ws.length, i + 4)).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-musaddiqan-lima',
    nameAr: 'مصدقا لما بين يديه · لما معهم',
    meaningEn: 'Confirming what was before it / with them',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (ws[i].root === 'مصدق' && ws[i + 1].norm === 'لما') {
          return ws.slice(i, Math.min(ws.length, i + 4)).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-dhuqu-adhab',
    nameAr: 'ذوقوا عذاب الحريق · الخلد · الهون · السعير',
    meaningEn: 'Taste the punishment of…',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (stripConj(ws[i].norm) === 'ذوقوا' && ws[i + 1].root === 'عذاب') {
          return ws.slice(i, Math.min(ws.length, i + 3)).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-la-sharik-lahu',
    nameAr: 'لا شريك له',
    meaningEn: 'No partner has He',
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
    nameAr: 'لا يضرهم ولا ينفعهم · ضرا ولا نفعا',
    meaningEn: 'Neither harms nor benefits',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        const w0 = ws[i].norm;
        const w1 = ws[i + 1].norm;
        const w2 = ws[i + 2].norm;
        if ((w0.includes('ضر') && w1 === 'ولا' && w2.includes('نفع')) || (w0.includes('نفع') && w1 === 'ولا' && w2.includes('ضر'))) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-ashab-al-jannah-nar',
    nameAr: 'أصحاب الجنة · أصحاب النار هم فيها خالدون',
    meaningEn: 'Companions of Paradise / Fire, abiding eternally therein',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (ws[i].norm === 'اصحاب' && (ws[i + 1].norm === 'الجنه' || ws[i + 1].norm === 'النار') && ws[i + 2].norm === 'هم' && ws[i + 3].norm === 'فيها') {
          return ws.slice(i, Math.min(ws.length, i + 5)).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-hayat-ad-dunya-illa',
    nameAr: 'وما الحياة الدنيا إلا …',
    meaningEn: 'And the worldly life is nothing but…',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].norm === 'الحياه' && ws[i + 1].norm === 'الدنيا' && ws[i + 2].norm === 'الا') {
          const start = i > 0 ? i - 1 : i;
          return ws.slice(start, Math.min(ws.length, i + 4)).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-ma-wajadna-abana',
    nameAr: 'ما وجدنا · ألفينا عليه آباءنا',
    meaningEn: 'What we found our fathers upon',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if ((ws[i].norm === 'وجدنا' || ws[i].norm === 'الفينا') && ws[i + 1].norm === 'عليه' && ws[i + 2].norm.startsWith('ابا')) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-fattaqu-allah-wa-atiun',
    nameAr: 'فاتقوا الله وأطيعون · إني لكم رسول أمين',
    meaningEn: 'So fear Allah and obey me / Indeed I am a trustworthy messenger',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (stripConj(ws[i].norm) === 'اتقوا' && ws[i + 1].norm === 'الله' && ws[i + 2].norm.startsWith('واطيعو')) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
        if (ws[i].norm === 'لكم' && ws[i + 1].norm === 'رسول' && ws[i + 2].norm === 'امين') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-la-asalukum-ajran',
    nameAr: 'وما أسألكم عليه من أجر',
    meaningEn: 'I do not ask you for any payment for it',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].norm.includes('اسالكم') && ws[i + 1].norm === 'عليه' && ws[i + 2].norm === 'من') {
          return ws.slice(i, Math.min(ws.length, i + 4)).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
];

// ============================================================================
// Per-Riwaya Builder Function
// ============================================================================

function fuzzyWordArraySimilarity(wordsA, wordsB) {
  const a = wordsA.map((w) => morphFold(stripConj(w.norm)));
  const b = wordsB.map((w) => morphFold(stripConj(w.norm)));
  const maxLen = Math.max(a.length, b.length);
  const minLen = Math.min(a.length, b.length);
  if (minLen / maxLen < 0.72) return { sim: 0, identical: false };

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
      dp[i][j] = match ? dp[i - 1][j - 1] + 1 : dp[i - 1][j] >= dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
    }
  }
  const sim = dp[m][n] / maxLen;
  const rawA = wordsA.map((w) => w.clean).join(' ');
  const rawB = wordsB.map((w) => w.clean).join(' ');
  return { sim, identical: rawA === rawB };
}

function buildForRiwaya(riwayaId) {
  const rawData = JSON.parse(fs.readFileSync(path.join(RIWAYAT_DIR, `${riwayaId}.json`), 'utf8'));
  const verses = [...rawData.verses].sort((a, b) =>
    a.surah !== b.surah ? a.surah - b.surah : a.ayah - b.ayah,
  );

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

  const subgroups = [];
  const entries = [];
  const seenEntryKey = new Set();

  function addSubgroupWithEntries(categoryId, id, nameAr, meaningEn, matchedItems) {
    if (matchedItems.length < 2) return;
    const byVerse = new Map();
    for (const item of matchedItems) {
      const key = `${item.verse.surah}:${item.verse.ayah}`;
      if (!byVerse.has(key)) {
        byVerse.set(key, { verse: item.verse, indices: [...item.indices] });
      } else {
        const prev = byVerse.get(key);
        prev.indices = Array.from(new Set([...prev.indices, ...item.indices])).sort((a, b) => a - b);
      }
    }
    const unique = [...byVerse.values()].sort((a, b) =>
      a.verse.surah !== b.verse.surah ? a.verse.surah - b.verse.surah : a.verse.ayah - b.verse.ayah,
    );
    if (unique.length < 2) return;

    subgroups.push({
      id,
      categoryId,
      nameAr,
      meaningEn,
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

  // 1. Names & Attributes of Allah
  const divinePairBuckets = new Map();
  const divineCoveredVerseEnd = new Set();

  for (const pv of parsedVerses) {
    const ws = pv.words;
    for (let i = 0; i < ws.length - 1; i++) {
      const a = matchDivineStem(ws[i]);
      if (!a) continue;
      const b = matchDivineStem(ws[i + 1]);
      if (!b || a[0] === b[0]) continue;
      if ((a[0] === 'كبير' || a[0] === 'عظيم' || a[0] === 'كريم') && b[0] === 'واحد') continue;

      const key = `${a[0]}_${b[0]}`;
      if (!divinePairBuckets.has(key)) {
        divinePairBuckets.set(key, {
          nameAr: `${a[0]} ${b[0]}`,
          meaningEn: `${a[1]}, ${b[1]}`,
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

  const sortedDivinePairs = [...divinePairBuckets.entries()]
    .filter(([, b]) => b.items.length >= 2)
    .sort((a, b) => b[1].items.length - a[1].items.length);

  for (const [key, bucket] of sortedDivinePairs) {
    addSubgroupWithEntries('cat-names-attributes', `pre-names-pair-${key}`, bucket.nameAr, bucket.meaningEn, bucket.items);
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
    addSubgroupWithEntries('cat-names-attributes', clause.id, clause.nameAr, clause.meaningEn, matched);
  }

  // 2. Verse Openings
  for (const pat of OPENING_PATTERNS) {
    const matched = [];
    for (const pv of parsedVerses) {
      const idx = pat.match(pv.words);
      if (idx) matched.push({ verse: pv.verse, indices: idx });
    }
    addSubgroupWithEntries('cat-openings-transitions', pat.id, pat.nameAr, pat.meaningEn, matched);
  }

  // 3. Verse Endings
  for (const pat of ENDING_PATTERNS) {
    const matched = [];
    for (const pv of parsedVerses) {
      if (pat.id !== 'pre-end-hamdu-lillahi-rabbil-alamin' && divineCoveredVerseEnd.has(`${pv.verse.surah}:${pv.verse.ayah}`)) {
        continue;
      }
      const idx = pat.match(pv.words);
      if (idx) matched.push({ verse: pv.verse, indices: idx });
    }
    addSubgroupWithEntries('cat-verse-endings', pat.id, pat.nameAr, pat.meaningEn, matched);
  }

  // 4a. Mid-Verse Recurring Clauses
  for (const pat of MID_VERSE_PATTERNS) {
    const matched = [];
    for (const pv of parsedVerses) {
      const idx = pat.match(pv.words);
      if (idx) matched.push({ verse: pv.verse, indices: idx });
    }
    addSubgroupWithEntries('cat-high-confusion', pat.id, pat.nameAr, pat.meaningEn, matched);
  }

  // 4b. Automatic Near-Identical High-Confusion Verse Clusters (similarity >= 0.76 with 1-letter tolerance!)
  const longVerses = parsedVerses.filter((pv) => pv.words.length >= 4 && pv.words.length <= 30);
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
      if (df >= 2 && df <= 95 && t.length >= 3) {
        if (!inverted.has(t)) inverted.set(t, []);
        inverted.get(t).push(idx);
      }
    }
  });
  const pairCounts = new Map();
  for (const posting of inverted.values()) {
    if (posting.length > 65) continue;
    for (let i = 0; i < posting.length; i++) {
      for (let j = i + 1; j < posting.length; j++) {
        const key = `${posting[i]}:${posting[j]}`;
        pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
      }
    }
  }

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
    if (pvA.verse.surah === pvB.verse.surah && Math.abs(pvA.verse.ayah - pvB.verse.ayah) <= 2) continue;
    const { sim, identical } = fuzzyWordArraySimilarity(pvA.words, pvB.words);
    if (sim >= 0.76 && !identical) {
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

  const rankedClusters = [...nearIdenticalClusters.values()]
    .filter((c) => c.length >= 2 && c.length <= 12)
    .sort((a, b) => {
      if (b.length !== a.length) return b.length - a.length;
      const fa = a[0].verse;
      const fb = b[0].verse;
      return fa.surah !== fb.surah ? fa.surah - fb.surah : fa.ayah - fb.ayah;
    })
    .slice(0, 65);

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
      `${snippetWords}… (${refs}${suffix})`,
      `Near-identical verses (${refs}${suffix})`,
      sorted.map((pv) => ({ verse: pv.verse, indices: [] })),
    );
  });

  // Deterministic audit
  const verseSet = new Set(verses.map((v) => `${v.surah}:${v.ayah}`));
  for (const e of entries) {
    assert.ok(verseSet.has(`${e.surah}:${e.ayah}`), `[${riwayaId}] Invalid verse ${e.surah}:${e.ayah}`);
  }
  const bySg = new Map();
  for (const e of entries) {
    if (!bySg.has(e.subgroupId)) bySg.set(e.subgroupId, []);
    bySg.get(e.subgroupId).push(e);
  }
  for (const [sgId, list] of bySg.entries()) {
    for (let i = 1; i < list.length; i++) {
      const prev = list[i - 1];
      const curr = list[i];
      assert.ok(
        prev.surah < curr.surah || (prev.surah === curr.surah && prev.ayah < curr.ayah),
        `[${riwayaId}] Subgroup ${sgId} not canonical`,
      );
    }
  }

  return {
    schemaVersion: 2,
    generatedFrom: riwayaId,
    categories: [
      'cat-names-attributes',
      'cat-openings-transitions',
      'cat-verse-endings',
      'cat-high-confusion',
    ],
    subgroups,
    entries,
  };
}

// Execute for ALL 8 Riwayat
fs.mkdirSync(OUT_DIR, { recursive: true });
if (fs.existsSync(LEGACY_SINGLE)) fs.unlinkSync(LEGACY_SINGLE);

console.log('=== Tathbit Per-Riwaya Preloaded Mutashabihat Builder (All 8 Riwayat) ===\n');
for (const rid of RIWAYA_IDS) {
  const payload = buildForRiwaya(rid);
  const outPath = path.join(OUT_DIR, `${rid}.json`);
  fs.writeFileSync(outPath, JSON.stringify(payload), 'utf8');
  const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
  const aqibah = payload.subgroups.find((s) => s.id === 'pre-mid-aqibat-all-forms')?.count ?? 0;
  const ghafur = payload.subgroups.find((s) => s.id === 'pre-names-pair-غفور_رحيم')?.count ?? 0;
  console.log(
    `  ✓ [${rid.padEnd(6)}] ${payload.subgroups.length} groups | ${payload.entries.length} refs | ${sizeKb} KB | غفور رحيم=${ghafur} | عاقبة=${aqibah}`,
  );
}
