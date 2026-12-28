#!/usr/bin/env node
/**
 * Tathbit (تثبيت) — Deterministic 2-Level Hierarchical Per-Riwaya Mutashabihat Generator
 *
 * Parses ALL 8 authentic Riwayat JSON files in data/riwayat/ (ZERO AI-generated Quran text)
 * and deterministically builds hierarchical Parent -> Exact-Form Sub-Variant Mutashabihat:
 *   data/preloaded-mutashabihat/{hafs,warsh,qalun,shubah,duri,susi,bazzi,qunbul}.json
 *
 * Example hierarchy:
 *   Parent: غفور رحيم (72)
 *     ├─ غفور رحيم (36)
 *     ├─ غفورا رحيما (28)
 *     ├─ الغفور الرحيم (5)
 *     ├─ لغفور رحيم (2)
 *     └─ الرحيم الغفور (1)  <-- exact reversed form in 34:2!
 *
 * Every entry highlights ONLY the exact matched phrase words (`highlightedWordIndices`).
 * Titles are crisp pure Arabic (no bulky transliteration); concise English meaning stored for tooltip.
 */

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = process.cwd();
const RIWAYAT_DIR = path.join(ROOT, 'data', 'riwayat');
const OUT_DIR = path.join(ROOT, 'data', 'preloaded-mutashabihat');

const RIWAYA_IDS = ['hafs', 'warsh', 'qalun', 'shubah', 'duri', 'susi', 'bazzi', 'qunbul'];

const STOP_MARK_ONLY_RE = /^[\u06D6-\u06ED\u0640\u064B-\u065F\u0670\u08F0-\u08F2\s]+$/;

function isWordToken(tok) {
  return Boolean(tok) && !STOP_MARK_ONLY_RE.test(tok) && /[\u0621-\u064A\u0671\u06CC\u06D2]/.test(tok);
}

/**
 * Clean readable Arabic preserving exact form distinctions (الـ, accusative ا, لَـ, و/ف, word order, ي/ت)
 * while stripping tashkeel & Uthmani stop marks — used for automatic exact-form sub-variant labels!
 */
function cleanReadable(raw) {
  return raw
    .replace(/[ى\u06CC\u06D2]\u0670/g, 'ى')
    .replace(/[\u0640\u064B-\u065F\u06D6-\u06ED\u08F0-\u08F2]/g, '')
    .replace(/\u0671/g, 'ا')
    .replace(/\u0670/g, 'ا')
    .replace(/[\u06CC\u06D2]/g, 'ى')
    .replace(/اا+/g, 'ا')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalizes a clean Arabic form label for exact sub-variant bucketing
 * (keeps الـ, accusative ا, لَـ, word order, ي/ت distinct; strips only trivial leading و/ف on first word
 *  EXCEPT when the opening itself relies on وإذ / وإذا / أولم / أفلم / فويل / فأما)
 */
function makeSubVariantLabel(rawWords, keepLeadingConj = false) {
  const cleaned = rawWords.map((r) => cleanReadable(r)).filter(Boolean);
  if (cleaned.length === 0) return '';
  if (!keepLeadingConj && cleaned[0].length >= 4 && (cleaned[0].startsWith('و') || cleaned[0].startsWith('ف'))) {
    // Only strip leading conjunction و/ف on Divine Names/endings (e.g. "والغفور الرحيم" -> "الغفور الرحيم"), NOT "واسع" / "واحد" / "ولي" / "فتاح" / "فوز"!
    const keepStarts = ['واسع', 'واحد', 'ولي', 'وكيل', 'ودود', 'وهاب', 'فتاح', 'فوز', 'فضل', 'فيها', 'في', 'فاسق'];
    if (!keepStarts.some((ks) => cleaned[0].startsWith(ks))) {
      cleaned[0] = cleaned[0].slice(1);
    }
  }
  return cleaned.join(' ');
}

function normToken(raw) {
  let s = raw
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
    const protect = ['واسع', 'واحد', 'ولي', 'وكيل', 'ودود', 'وهاب', 'فتاح', 'فوز', 'فضل', 'لطيف', 'بصير', 'بر'];
    if (!protect.some((p) => out.startsWith(p))) {
      out = out.slice(1);
    }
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
// Divine Names Canon (unifies BOTH orders A+B and B+A under one Parent Family,
// then splits into exact sub-variant children like غفور رحيم / غفورا رحيما / الغفور الرحيم / الرحيم الغفور!)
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
  ['مومن', ['مؤمن', 'Giver of Security']],
  ['مهيمن', ['مهيمن', 'Overseer']],
  ['حافظ', ['حافظ', 'Protector']],
  ['مولي', ['مولى', 'Master & Protector']],
  ['متعال', ['متعال', 'Most Exalted']],
  ['خالق', ['خالق', 'Creator']],
  ['باري', ['بارئ', 'Inventor']],
  ['مصور', ['مصور', 'Fashioner']],
  ['قدوس', ['قدوس', 'Most Holy']],
  ['ملك', ['ملك', 'Sovereign']],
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
      if (
        (key === 'مومن' || key === 'ملك' || key === 'سلام' || key === 'حافظ') &&
        !word.raw.includes('ٱل') &&
        !word.raw.includes('ال')
      ) {
        return null;
      }
      return DIVINE_NAME_CANON.get(key);
    }
  }
  return null;
}

// ============================================================================
// Pattern Tables (Crisp Arabic Parent Titles + Automatic Sub-Variant Splitting!)
// ============================================================================

const DIVINE_CLAUSES = [
  {
    id: 'pre-names-kulli-shayin',
    nameAr: 'على كل شيء …',
    meaningEn: 'Over all things Competent / Witness / Guardian',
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
    id: 'pre-names-bikulli-shayin',
    nameAr: 'بكل شيء …',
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
    nameAr: 'بما تعملون / يعملون …',
    meaningEn: 'Aware / Seeing / Knowing / Not unaware of what you or they do (both word orders)',
    match: (ws) => {
      const attrs = ['خبير', 'بصير', 'عليم', 'محيط', 'غافل', 'شهيد'];
      const verbs = ['يعملون', 'يصنعون', 'يفعلون', 'يكسبون', 'يمكرون', 'يصفون', 'ينفقون', 'يكتمون', 'يقولون'];
      for (let i = 0; i <= ws.length - 3; i++) {
        const w0 = ws[i].bare;
        const w1 = morphFold(ws[i + 1].bare);
        const w2 = ws[i + 2].root;
        // Order A: بما/عما تعملون خبير/بصير/عليم...
        if ((w0 === 'بما' || w0 === 'عما') && verbs.includes(w1) && attrs.includes(w2)) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
        // Order B: خبير/بصير/عليم/غافل بما/عما تعملون...
        if (attrs.includes(ws[i].root) && (ws[i + 1].bare === 'بما' || ws[i + 1].bare === 'عما') && verbs.includes(morphFold(ws[i + 2].bare))) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
        // Order C: خبير/عليم بما كانوا يعملون
        if (
          i + 3 < ws.length &&
          attrs.includes(ws[i].root) &&
          (ws[i + 1].bare === 'بما' || ws[i + 1].bare === 'عما') &&
          (ws[i + 2].bare === 'كانوا' || ws[i + 2].bare === 'كنتم') &&
          verbs.includes(morphFold(ws[i + 3].bare))
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-kafa-billahi',
    nameAr: 'وكفى بالله …',
    meaningEn: 'Sufficient is Allah as Disposer / Witness / Knower / Reckoner / Protector',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (stripConj(ws[i].norm) === 'كفي' && ws[i + 1].norm === 'بالله') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-names-inna-allaha-la',
    nameAr: 'إن الله لا يهدي · لا يحب · لا يظلم · لا يضيع',
    meaningEn: 'Indeed Allah does not guide / love / wrong / waste / fail His promise',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (
          (ws[i].norm === 'ان' || ws[i].norm === 'فان' || ws[i].norm === 'وان') &&
          ws[i + 1].norm === 'الله' &&
          ws[i + 2].norm === 'لا' &&
          ['يهدي', 'يحب', 'يظلم', 'يضيع', 'يخلف', 'يصلح', 'يغير', 'يغفر', 'يستحيي', 'يستحي', 'يخفي'].includes(ws[i + 3].norm)
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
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
    nameAr: 'سريع الحساب',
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
    id: 'pre-names-dhu-al-fadl',
    nameAr: 'ذو الفضل · الرحمة · الانتقام',
    meaningEn: 'Possessor of bounty / mercy / retribution',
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
      for (let i = 0; i <= ws.length - 2; i++) {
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
    nameAr: 'خير … · أحكم · أرحم',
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
    nameAr: 'بصير · رءوف · خبير بالعباد',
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
    nameAr: 'رب العرش …',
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
  {
    id: 'pre-names-rabb-samawat',
    nameAr: 'رب السماوات والأرض',
    meaningEn: 'Lord of the heavens and the earth',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].root === 'رب' && ws[i + 1].norm === 'السماوات' && ws[i + 2].norm === 'والارض') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
];

const OPENING_PATTERNS = [
  {
    id: 'pre-open-ya-ayyuha',
    nameAr: 'يا أيها …',
    meaningEn: 'O you who believe / O mankind / O Prophet',
    keepConj: true,
    match: (ws) => {
      if (ws.length >= 3 && ws[0].norm === 'يايها' && ws[1].norm === 'الذين' && ws[2].norm.startsWith('امن')) {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      if (ws.length >= 4 && ws[0].norm === 'يا' && ws[1].norm === 'ايها' && ws[2].norm === 'الذين' && ws[3].norm.startsWith('امن')) {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx, ws[3].rawIdx];
      }
      if (ws.length >= 2 && ws[0].norm === 'يايها') {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-ya-bani-ahl-qawm',
    nameAr: 'يا بني إسرائيل · يا أهل الكتاب · يا قوم · يا عباد',
    meaningEn: 'O Children of Israel / People of the Book / O my people / O My servants',
    keepConj: true,
    match: (ws) => {
      const w0 = stripConj(ws[0]?.norm ?? '');
      if (ws.length >= 2 && (w0 === 'يبني' || w0 === 'يابني') && ws[1].norm.startsWith('اسرا')) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      if (ws.length >= 2 && (w0 === 'ياهل' || w0 === 'يااهل') && ws[1].norm === 'الكتاب') {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      if (ws.length >= 1 && (w0 === 'يقوم' || w0 === 'ياقوم' || w0 === 'يعباد' || w0 === 'ياعباد' || w0 === 'يعبادي' || w0 === 'ياعبادي')) {
        return [ws[0].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-idh-qala',
    nameAr: 'وإذ … · إذ …',
    meaningEn: 'And when he said / We said / We took / We saved (all Wa-idh openings)',
    keepConj: true,
    match: (ws) =>
      ws.length >= 2 && (ws[0].norm === 'واذ' || ws[0].norm === 'اذ')
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-idha-qila',
    nameAr: 'وإذا … · إذا …',
    meaningEn: 'And when it is said / recited / they see / meet / adversity touches (all Wa-idha openings)',
    keepConj: true,
    match: (ws) =>
      ws.length >= 2 && (ws[0].norm === 'واذا' || ws[0].norm === 'اذا')
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-alam-tara',
    nameAr: 'ألم تر …',
    meaningEn: 'Have you not seen / considered',
    keepConj: true,
    match: (ws) =>
      ws.length >= 3 && ws[0].norm === 'الم' && ws[1].norm === 'تر' && ['الي', 'ان', 'كيف'].includes(ws[2].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-awalam-afalam',
    nameAr: 'أولم · أفلم …',
    meaningEn: 'Have they not seen / traveled / observed',
    keepConj: true,
    match: (ws) =>
      ws.length >= 2 &&
      ['اولم', 'افلم', 'الم'].includes(ws[0].norm) &&
      ['يروا', 'يسيروا', 'ينظروا', 'يعلموا', 'يهد', 'تاتكم', 'ياتهم', 'يتفكروا', 'يكفهم'].includes(ws[1].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-walaqad',
    nameAr: 'ولقد … · لقد …',
    meaningEn: 'And We have certainly sent / given / created / come (all Wa-laqad openings)',
    keepConj: true,
    match: (ws) =>
      ws.length >= 2 && (ws[0].norm === 'ولقد' || ws[0].norm === 'لقد')
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-inna-alladhina',
    nameAr: 'إن الذين …',
    meaningEn: 'Indeed, those who believed / disbelieved / said / fear (all Inna alladhina openings)',
    keepConj: true,
    match: (ws) =>
      ws.length >= 3 && ws[0].norm === 'ان' && ws[1].norm === 'الذين'
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-alladhina',
    nameAr: 'والذين …',
    meaningEn: 'And those who believed / disbelieved / strive / are patient (all Walladhina openings)',
    keepConj: true,
    match: (ws) =>
      ws.length >= 2 && ws[0].norm === 'والذين'
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-qala-alladhina',
    nameAr: 'وقال الذين …',
    meaningEn: 'And those who disbelieved / believed said',
    keepConj: true,
    match: (ws) =>
      ws.length >= 3 && stripConj(ws[0].norm) === 'قال' && ws[1].norm === 'الذين'
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-qul-openings',
    nameAr: 'قل أرأيتم · إن · يا أيها · هل · من · لو · إنما',
    meaningEn: 'Say: Indeed / Have you considered / O mankind / Who / Is it / If',
    keepConj: true,
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'قل') {
        if (['ارايتكم', 'ارايتم', 'يايها', 'ياهل', 'ياعبادي', 'يعبادي', 'انما', 'لو', 'هل', 'من', 'لا', 'ان', 'اني', 'انا', 'الله'].includes(ws[1].norm)) {
          return [ws[0].rawIdx, ws[1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-open-wa-yaquluna-mata',
    nameAr: 'ويقولون متى هذا الوعد',
    meaningEn: 'And they say: When is this promise?',
    keepConj: true,
    match: (ws) =>
      ws.length >= 3 && stripConj(ws[0].norm) === 'يقولون' && ws[1].norm === 'متي' && (ws[2].norm === 'هاذا' || ws[2].bare === 'هذا')
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-yasalunaka',
    nameAr: 'يسألونك عن …',
    meaningEn: 'They ask you about…',
    keepConj: true,
    match: (ws) =>
      ws.length >= 1 && stripConj(ws[0].norm) === 'يسالونك'
        ? ws.length >= 2 && ws[1].norm === 'عن'
          ? [ws[0].rawIdx, ws[1].rawIdx]
          : [ws[0].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-min',
    nameAr: 'ومن آياته · ومن الناس من · ومن أظلم',
    meaningEn: 'And of His signs / of the people / who is more unjust',
    keepConj: true,
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'ومن' && ws[1].norm === 'اياته') return [ws[0].rawIdx, ws[1].rawIdx];
      if (ws.length >= 3 && ws[0].norm === 'ومن' && ws[1].norm === 'الناس' && ws[2].norm === 'من') return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      if (ws.length >= 3 && (ws[0].norm === 'ومن' || ws[0].norm === 'فمن') && ws[1].norm === 'اظلم' && ws[2].norm === 'ممن') return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      return null;
    },
  },
  {
    id: 'pre-open-falamma',
    nameAr: 'فلما · ولما جاء · رأى · بلغ',
    meaningEn: 'So when there came / he saw / he reached',
    keepConj: true,
    match: (ws) => {
      if (ws.length >= 2 && (ws[0].norm === 'فلما' || ws[0].norm === 'ولما')) {
        if (ws[1].norm.startsWith('جا') || ['راي', 'راها', 'بلغ', 'دخلوا', 'فصل', 'نسوا', 'كشفنا'].includes(ws[1].norm)) {
          return [ws[0].rawIdx, ws[1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-open-ulaika-alladhina',
    nameAr: 'أولئك الذين',
    meaningEn: 'Those are the ones who…',
    keepConj: true,
    match: (ws) =>
      ws.length >= 2 && ['اوليك', 'اولئك'].includes(ws[0].bare) && ws[1].norm === 'الذين'
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-tilka-ayat',
    nameAr: 'تلك آيات …',
    meaningEn: 'These are the verses of the Book / Quran / Allah',
    keepConj: true,
    match: (ws) =>
      ws.length >= 3 && ws[0].norm === 'تلك' && ws[1].norm === 'ايات' && ['الكتاب', 'القران', 'الله'].includes(ws[2].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-fa-amma',
    nameAr: 'فأما · وأما …',
    meaningEn: 'Then as for those who…',
    keepConj: true,
    match: (ws) =>
      ws.length >= 2 && (ws[0].norm === 'فاما' || ws[0].norm === 'واما') && (ws[1].norm === 'الذين' || ws[1].norm === 'من')
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-wa-ma-kana',
    nameAr: 'وما كان … · ما كان …',
    meaningEn: 'And it was not for Allah / a believer / a prophet / their answer',
    keepConj: true,
    match: (ws) =>
      ws.length >= 3 && (ws[0].norm === 'وما' || ws[0].norm === 'ما') && ws[1].norm === 'كان'
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-inna-arsalna-anzalna',
    nameAr: 'إنا أرسلنا · أنزلنا · نحن',
    meaningEn: 'Indeed We sent / revealed / We ourselves',
    keepConj: true,
    match: (ws) =>
      ws.length >= 2 && ws[0].norm === 'انا' && ['ارسلنا', 'ارسلناك', 'انزلنا', 'انزلناه', 'نحن', 'خلقنا', 'فتحنا', 'اعطيناك'].includes(ws[1].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-yawma',
    nameAr: 'يوم ترى · يدعو · ينفخ · نحشر · يجمع',
    meaningEn: 'The Day you see / the trumpet is blown / We gather',
    keepConj: true,
    match: (ws) =>
      ws.length >= 2 &&
      (ws[0].norm === 'يوم' || ws[0].norm === 'ويوم') &&
      ['تري', 'يدع', 'يدعو', 'ينفخ', 'نحشر', 'يحشرهم', 'يجمع', 'يجمعكم', 'نقول', 'يقول', 'لا', 'تبيض', 'تبلي', 'يفر', 'يقوم'].includes(ws[1].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-alhamdu-subhan',
    nameAr: 'الحمد لله الذي · سبحان الذي',
    meaningEn: 'Praise be to Allah who / Exalted is He who',
    keepConj: true,
    match: (ws) => {
      if (ws.length >= 3 && ws[0].norm === 'الحمد' && ws[1].norm === 'لله' && ws[2].norm === 'الذي') return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      if (ws.length >= 2 && stripConj(ws[0].norm) === 'سبحان' && ws[1].norm === 'الذي') return [ws[0].rawIdx, ws[1].rawIdx];
      return null;
    },
  },
  {
    id: 'pre-open-kadhhabat',
    nameAr: 'كذبت قبلهم · كذبت قوم',
    meaningEn: 'Denied before them / The people of… denied',
    keepConj: true,
    match: (ws) =>
      ws.length >= 2 && ws[0].norm === 'كذبت' && ['قبلهم', 'قوم', 'عاد', 'ثمود'].includes(ws[1].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-waylun',
    nameAr: 'ويل يومئذ · فويل للذين',
    meaningEn: 'Woe that Day / Woe to those who…',
    keepConj: true,
    match: (ws) => {
      if (ws.length >= 3 && ws[0].norm === 'ويل' && ws[1].norm.startsWith('يوم') && ws[2].norm === 'للمكذبين') {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx];
      }
      if (ws.length >= 2 && stripConj(ws[0].norm) === 'ويل' && (ws[1].norm === 'للذين' || ws[1].norm.startsWith('لل'))) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-mathalu-huwa',
    nameAr: 'مثل الذين · وهو الذي · الله الذي',
    meaningEn: 'The example of those / It is He who / Allah who',
    keepConj: true,
    match: (ws) => {
      if (ws.length >= 2 && stripConj(ws[0].norm) === 'مثل' && ws[1].norm === 'الذين') return [ws[0].rawIdx, ws[1].rawIdx];
      if (ws.length >= 2 && (ws[0].norm === 'وهو' || ws[0].norm === 'الله') && ws[1].norm === 'الذي') return [ws[0].rawIdx, ws[1].rawIdx];
      return null;
    },
  },
  {
    id: 'pre-open-wa-ma-arsalna',
    nameAr: 'وما أرسلنا …',
    meaningEn: 'And We did not send before you…',
    keepConj: true,
    match: (ws) =>
      ws.length >= 3 && (ws[0].norm === 'وما' || ws[0].norm === 'ما') && ws[1].norm === 'ارسلنا' && ['من', 'في', 'قبلك', 'الا'].includes(ws[2].norm)
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-am-bal',
    nameAr: 'أم يقولون · بل كذبوا · بل قالوا',
    meaningEn: 'Or do they say / Rather they denied / said',
    keepConj: true,
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'ام' && ws[1].norm === 'يقولون') return [ws[0].rawIdx, ws[1].rawIdx];
      if (ws.length >= 2 && ws[0].norm === 'بل' && ['كذبوا', 'قالوا', 'هم', 'عجبوا'].includes(ws[1].norm)) return [ws[0].rawIdx, ws[1].rawIdx];
      return null;
    },
  },
  {
    id: 'pre-open-inna-fi-dhalika',
    nameAr: 'إن في ذلك لآية · لآيات',
    meaningEn: 'Indeed in that is a sign / signs',
    keepConj: true,
    match: (ws) =>
      ws.length >= 4 && ws[0].norm === 'ان' && ws[1].norm === 'في' && (ws[2].bare === 'ذلك' || ws[2].norm === 'ذالك') && ws[3].norm.startsWith('لاي')
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx, ws[3].rawIdx]
        : null,
  },
  {
    id: 'pre-open-fa-in-wa-la',
    nameAr: 'فإن تولوا · كذبوك · ولا تحسبن',
    meaningEn: 'If they turn away / deny you / Never think',
    keepConj: true,
    match: (ws) => {
      if (ws.length >= 2 && (ws[0].norm === 'فان' || ws[0].norm === 'وان') && ['تولوا', 'كذبوك', 'اعرضوا'].includes(ws[1].norm)) return [ws[0].rawIdx, ws[1].rawIdx];
      if (ws.length >= 2 && ws[0].norm === 'ولا' && ws[1].norm.startsWith('تحسب')) return [ws[0].rawIdx, ws[1].rawIdx];
      return null;
    },
  },
  {
    id: 'pre-open-afaman-fa-idha',
    nameAr: 'أفمن … · فإذا جاءت · نفخ',
    meaningEn: 'Then is one who… / Then when there comes…',
    keepConj: true,
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'افمن' && ['كان', 'يهدي', 'زين', 'حق', 'يعلم', 'يمشي', 'يتقي', 'يلقي', 'اسس'].includes(ws[1].norm)) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      if (ws.length >= 2 && ws[0].norm === 'فاذا' && ['جات', 'جاءت', 'نفخ', 'نقر', 'فرغت', 'قضيت', 'قضي'].includes(ws[1].norm)) {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-open-hatta-idha',
    nameAr: 'حتى إذا …',
    meaningEn: 'Until, when they came / reached / despaired',
    keepConj: true,
    match: (ws) =>
      ws.length >= 3 && ws[0].norm === 'حتي' && ws[1].norm === 'اذا'
        ? [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx]
        : null,
  },
  {
    id: 'pre-open-walain',
    nameAr: 'ولئن …',
    meaningEn: 'And if you ask them / We give them a taste / We send',
    keepConj: true,
    match: (ws) =>
      ws.length >= 2 && (ws[0].norm === 'ولين' || ws[0].norm === 'ولئن' || ws[0].norm === 'لين')
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-kadhalika',
    nameAr: 'كذلك … · وكذلك …',
    meaningEn: 'Thus does Allah make clear / Thus We made / Thus was decreed',
    keepConj: true,
    match: (ws) =>
      ws.length >= 2 && (ws[0].norm === 'كذلك' || ws[0].norm === 'وكذلك')
        ? [ws[0].rawIdx, ws[1].rawIdx]
        : null,
  },
  {
    id: 'pre-open-qala-rabbi',
    nameAr: 'قال رب … · ربنا …',
    meaningEn: 'He said: My Lord… / Our Lord… (supplication openings)',
    keepConj: true,
    match: (ws) => {
      if (ws.length >= 2 && ws[0].norm === 'قال' && ws[1].norm === 'رب') {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      if (ws.length >= 2 && ws[0].norm === 'ربنا') {
        return [ws[0].rawIdx, ws[1].rawIdx];
      }
      return null;
    },
  },
];

const ENDING_PATTERNS = [
  {
    id: 'pre-end-la-yalamun',
    nameAr: 'لا يعلمون · لا تعلمون',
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
    nameAr: 'لعلكم · لعلهم …',
    meaningEn: 'That you/they may be righteous / reason / be grateful (all forms incl. ولعلكم)',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 && (stripConj(ws[n - 2].norm) === 'لعلكم' || stripConj(ws[n - 2].norm) === 'لعلهم')
        ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-afala',
    nameAr: 'أفلا …',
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
    nameAr: 'لقوم …',
    meaningEn: 'For a people who know / reason / reflect / believe',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 && ws[n - 2].norm === 'لقوم' ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx] : null;
    },
  },
  {
    id: 'pre-end-in-kuntum',
    nameAr: 'إن كنتم …',
    meaningEn: 'If you should be truthful / believers / knowing',
    match: (ws) => {
      const n = ws.length;
      return n >= 3 && ws[n - 3].norm === 'ان' && ws[n - 2].norm === 'كنتم'
        ? [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-bima-kanu',
    nameAr: 'بما كانوا …',
    meaningEn: 'For what they used to do / earn / fabricate',
    match: (ws) => {
      const n = ws.length;
      return n >= 3 && ['بما', 'ما', 'مما'].includes(ws[n - 3].norm) && (ws[n - 2].norm === 'كانوا' || ws[n - 2].norm === 'كنتم')
        ? [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-adhab',
    nameAr: 'عذاب …',
    meaningEn: 'Painful / Great / Humiliating / Severe / Burning punishment (all positions)',
    match: (ws) => {
      const adjs = ['اليم', 'عظيم', 'مهين', 'شديد', 'مقيم', 'غليظ', 'كبير', 'نكر', 'حريق', 'سعير', 'خزي', 'هون', 'سموم', 'خلد', 'جحيم', 'واصب'];
      for (let i = 0; i <= ws.length - 2; i++) {
        if (ws[i].root === 'عذاب' && adjs.includes(ws[i + 1].root)) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-end-mubin',
    nameAr: '… مبين',
    meaningEn: 'Clear enemy / magic / warner / error / authority',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 && ws[n - 1].root === 'مبين' ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx] : null;
    },
  },
  {
    id: 'pre-end-fawz-dalal',
    nameAr: 'الفوز … · الضلال …',
    meaningEn: 'The great / clear attainment / manifest error',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && ws[n - 2].root === 'فوز' && ['عظيم', 'مبين', 'كبير'].includes(ws[n - 1].root)) return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      if (n >= 2 && ws[n - 2].root === 'ضلال' && ['مبين', 'بعيد', 'قديم', 'كبير'].includes(ws[n - 1].root)) return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      return null;
    },
  },
  {
    id: 'pre-end-ajr-rizq',
    nameAr: 'أجر … · رزق كريم',
    meaningEn: 'Great / Noble / Uninterrupted reward & provision',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && ws[n - 2].root === 'اجر' && ['عظيم', 'كريم', 'كبير'].includes(ws[n - 1].root)) return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      if (n >= 3 && ws[n - 3].root === 'اجر' && ws[n - 2].norm === 'غير' && ws[n - 1].root === 'ممنون') return [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      if (n >= 2 && ws[n - 2].root === 'رزق' && ['كريم', 'حسن'].includes(ws[n - 1].root)) return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      return null;
    },
  },
  {
    id: 'pre-end-la-yahdi',
    nameAr: 'لا يهدي القوم …',
    meaningEn: 'Does not guide the wrongdoing / disobedient / disbelieving people',
    match: (ws) => {
      const n = ws.length;
      return n >= 4 && ws[n - 4].norm === 'لا' && ws[n - 3].norm === 'يهدي' && ws[n - 2].norm === 'القوم'
        ? [ws[n - 4].rawIdx, ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-ilayhi',
    nameAr: 'إليه ترجعون · يرجعون · تحشرون',
    meaningEn: 'To Him you/they will be returned / gathered',
    match: (ws) => {
      const n = ws.length;
      return n >= 2 && ['اليه', 'واليه', 'الي'].includes(ws[n - 2].norm) && ['يرجعون', 'يحشرون', 'المصير', 'ماب'].includes(morphFold(ws[n - 1].bare))
        ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-ulaika-hum',
    nameAr: 'أولئك هم …',
    meaningEn: 'It is those who are the successful / losers / wrongdoers',
    match: (ws) => {
      const n = ws.length;
      return n >= 3 && ['اوليك', 'واوليك', 'فاوليك'].includes(ws[n - 3].bare) && ws[n - 2].norm === 'هم'
        ? [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-sirat-mustaqim',
    nameAr: 'صراط مستقيم',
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
    nameAr: 'بئس المصير · ساءت مصيرا',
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
    meaningEn: 'Abiding eternally therein (all positions & forms)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (morphFold(ws[i].bare) === 'خالدون' && (ws[i + 1].norm === 'فيها' || ws[i + 1].norm === 'فيه')) {
          if (i + 2 < ws.length && ws[i + 2].root === 'ابد') {
            return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
          }
          return [ws[i].rawIdx, ws[i + 1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-end-la-verbs',
    nameAr: 'لا يشعرون · يفقهون · يشكرون · يؤمنون · يظلمون · …',
    meaningEn: 'Do not perceive / understand / give thanks / believe / see / succeed',
    match: (ws) => {
      const n = ws.length;
      const verbs = [
        'يشعرون',
        'يفقهون',
        'يشكرون',
        'يومنون',
        'يوقنون',
        'يظلمون',
        'ينصرون',
        'يرجعون',
        'يبصرون',
        'يسمعون',
        'يتفكرون',
        'ينظرون',
        'يرحمون',
        'يفلحون',
        'يهتدون',
        'يتقون',
        'يتذكرون',
        'يذكرون',
        'يشاوون',
        'يستطيعون',
        'يقدرون',
        'يملكون',
        'يسالون',
        'يموتون',
        'يحزنون',
        'يخافون',
        'يشركون',
        'يعقلون',
      ];
      return n >= 2 &&
        ['لا', 'ولا', 'فلا', 'وما'].includes(ws[n - 2].norm) &&
        verbs.includes(morphFold(ws[n - 1].bare))
        ? [ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-la-yuhibbu',
    nameAr: 'لا يحب …',
    meaningEn: 'Allah does not like the transgressors / wrongdoers',
    match: (ws) => {
      const n = ws.length;
      return n >= 3 && ws[n - 3].norm === 'لا' && ws[n - 2].norm === 'يحب'
        ? [ws[n - 3].rawIdx, ws[n - 2].rawIdx, ws[n - 1].rawIdx]
        : null;
    },
  },
  {
    id: 'pre-end-min-al',
    nameAr: 'من الصالحين · الظالمين · الخاسرين · المؤمنين · …',
    meaningEn: 'Among the righteous / wrongdoers / losers / believers / grateful',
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
          'مومنين',
          'مسلمين',
          'مفلحين',
          'مقربين',
          'منذرين',
          'مرسلين',
          'مكذبين',
          'مشركين',
          'معتدين',
          'مستكبرين',
          'مستغفرين',
          'مخلصين',
          'قانتين',
          'ساجدين',
          'راكعين',
          'شاهدين',
          'عالمين',
          'جاهلين',
          'كاذبين',
          'نادمين',
          'ضالين',
          'غاوين',
          'امنين',
          'فايزين',
          'مكرمين',
        ].includes(ws[n - 1].root)
      ) {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-ulul-albab',
    nameAr: 'أولو الألباب · أولي الألباب',
    meaningEn: 'Those of understanding',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (['اولوا', 'اولو', 'اولي', 'ياولي'].includes(stripConj(ws[i].norm)) && ws[i + 1].root === 'الباب') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-end-qalilan-ma',
    nameAr: 'قليلا ما …',
    meaningEn: 'Little is it that you give thanks / remember / believe',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].root === 'قليل' && ws[i + 1].norm === 'ما') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-end-falyatawakkal',
    nameAr: 'وعلى الله فليتوكل …',
    meaningEn: 'And upon Allah let the believers / reliant rely',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (stripConj(ws[i].norm) === 'علي' && ws[i + 1].norm === 'الله' && ws[i + 2].norm.includes('توكل')) {
          return ws.slice(i, Math.min(ws.length, i + 4)).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-end-ghafil-amma',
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
    id: 'pre-end-sawfa-talamun',
    nameAr: 'فسوف تعلمون · فستعلمون · فسيعلمون',
    meaningEn: 'Then you / they will come to know',
    match: (ws) => {
      const n = ws.length;
      if (n >= 2 && stripConj(ws[n - 2].norm) === 'سوف' && morphFold(ws[n - 1].bare) === 'يعلمون') {
        return [ws[n - 2].rawIdx, ws[n - 1].rawIdx];
      }
      if (n >= 1 && ['ستعلمون', 'فستعلمون', 'سيعلمون', 'فسيعلمون'].includes(ws[n - 1].bare)) {
        return [ws[n - 1].rawIdx];
      }
      return null;
    },
  },
  {
    id: 'pre-end-hamdu-lillahi',
    nameAr: 'الحمد لله رب العالمين',
    meaningEn: 'All praise is due to Allah, Lord of the worlds',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (stripConj(ws[i].norm) === 'الحمد' && ws[i + 1].norm === 'لله' && ws[i + 2].norm === 'رب' && ws[i + 3].root === 'عالمين') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
];

const MID_VERSE_PATTERNS = [
  {
    id: 'pre-mid-aqibat',
    nameAr: 'عاقبة …',
    meaningEn: 'How was the end of those before them / deniers / wrongdoers / the good outcome',
    match: (ws) => {
      for (let i = 0; i < ws.length; i++) {
        const w = ws[i].root;
        if (w === 'عاقبه' || w === 'عاقبت' || w.startsWith('عاقبت')) {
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
    nameAr: 'سيروا في الأرض …',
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
        if (ws[i].norm === 'تجري' && ws[i + 1].norm === 'من' && (ws[i + 2].norm === 'تحتها' || ws[i + 2].norm === 'تحتهم') && ws[i + 3].norm === 'الانهار') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-salah-zakah',
    nameAr: 'الصلاة والزكاة',
    meaningEn: 'Establish prayer and give zakah (all forms)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        const w0 = stripConj(ws[i].norm);
        const w1 = ws[i + 1].norm;
        const w2 = stripConj(ws[i + 2].norm);
        const w3 = ws[i + 3].norm;
        if (
          (w0.includes('قيم') || w0.includes('قام')) &&
          (w1.includes('صلا') || w1.includes('صلو')) &&
          (w2.includes('اتو') || w2.includes('اتي') || w2.includes('وتو') || w2.includes('وتي') || w2.includes('يتا')) &&
          (w3.includes('زكا') || w3.includes('زكو'))
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-la-khawfun',
    nameAr: 'لا خوف عليهم ولا هم يحزنون',
    meaningEn: 'No fear upon them, nor shall they grieve (all forms incl. 3:170 & 43:68)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 5; i++) {
        const w0 = stripConj(ws[i].norm);
        if ((w0 === 'لا' || w0 === 'الا') && ws[i + 1].norm === 'خوف' && ['عليهم', 'عليكم'].includes(ws[i + 2].norm)) {
          // Handle optional "اليوم" before "ولا" (43:68)
          const idxWala = ws[i + 3].norm === 'ولا' ? i + 3 : i + 4 < ws.length && ws[i + 4].norm === 'ولا' ? i + 4 : -1;
          if (idxWala !== -1 && idxWala + 1 < ws.length && ['هم', 'انتم'].includes(ws[idxWala + 1].norm)) {
            return ws.slice(i, Math.min(ws.length, idxWala + 3)).map((w) => w.rawIdx);
          }
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-amanu-salihat',
    nameAr: 'آمنوا وعملوا الصالحات',
    meaningEn: 'Believed and did righteous deeds (all forms)',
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
    id: 'pre-mid-maruf-munkar',
    nameAr: 'بالمعروف … عن المنكر',
    meaningEn: 'Enjoin what is right and forbid what is wrong (all 8 verses)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].norm.includes('معروف')) {
          for (let j = i + 1; j <= Math.min(ws.length - 1, i + 4); j++) {
            if (ws[j].norm.includes('منكر')) {
              return ws.slice(Math.max(0, i - 1), j + 1).map((w) => w.rawIdx);
            }
          }
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-jannat-adn',
    nameAr: 'جنات عدن · جنات النعيم',
    meaningEn: 'Gardens of perpetual residence / Gardens of Pleasure',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (ws[i].root === 'جنات' && ['عدن', 'نعيم', 'فردوس', 'ماوي'].includes(ws[i + 1].root)) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-billahi-yawm-akhir',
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
    id: 'pre-mid-mulk-samawat',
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
    id: 'pre-mid-sittati-ayyam',
    nameAr: 'خلق السماوات والأرض في ستة أيام',
    meaningEn: 'Created the heavens and the earth in six days',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 5; i++) {
        if ((ws[i].norm === 'خلق' || ws[i].norm === 'خلقنا') && ws[i + 1].norm === 'السماوات' && ws[i + 2].norm === 'والارض') {
          for (let j = i + 3; j <= Math.min(ws.length - 2, i + 6); j++) {
            if (ws[j].norm === 'في' && ws[j + 1].norm === 'سته') {
              return ws.slice(i, Math.min(ws.length, j + 3)).map((w) => w.rawIdx);
            }
          }
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-ma-fi-samawat',
    nameAr: 'ما في السماوات والأرض',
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
    id: 'pre-mid-wali-nasir',
    nameAr: 'من ولي ولا نصير · شفيع',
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
    id: 'pre-mid-atiu-allah',
    nameAr: 'أطيعوا الله والرسول',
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
    id: 'pre-mid-la-ilaha',
    nameAr: 'لا إله إلا …',
    meaningEn: 'There is no deity except Him / Allah / Me',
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
    id: 'pre-mid-ubudu-allah',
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
    id: 'pre-mid-akhafu-adhab',
    nameAr: 'أخاف عليكم عذاب يوم …',
    meaningEn: 'I fear for you the punishment of a great / painful Day',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (ws[i].norm === 'اخاف' && ws[i + 1].norm === 'عليكم' && ws[i + 2].root === 'عذاب' && ws[i + 3].norm === 'يوم') {
          return ws.slice(i, Math.min(ws.length, i + 5)).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-dunya-akhirah',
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
    id: 'pre-mid-sama-maan',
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
    id: 'pre-mid-yuhyi',
    nameAr: 'يحيي الأرض · يحيي ويميت',
    meaningEn: 'Gives life to the earth / gives life and causes death (handles Uthmani يُحْيِۦ)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        const w0 = stripConj(ws[i].norm);
        if (['يحيي', 'يحي', 'نحيي', 'نحي', 'احيا', 'احيينا'].includes(w0)) {
          if (ws[i + 1].norm === 'ويميت' || ws[i + 1].norm === 'ونميت') return [ws[i].rawIdx, ws[i + 1].rawIdx];
          if (i + 3 < ws.length && ws[i + 1].norm === 'الارض' && ws[i + 2].norm === 'بعد') return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-zulumat-nur',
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
    id: 'pre-mid-layl-nahar',
    nameAr: 'اختلاف الليل والنهار · يولج الليل',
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
    id: 'pre-mid-sama-absar',
    nameAr: 'السمع والأبصار والأفئدة',
    meaningEn: 'Hearing, sight, and hearts',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].root === 'سمع' && ws[i + 1].root === 'ابصار' && ws[i + 2].root === 'افده') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-shams-qamar',
    nameAr: 'الشمس والقمر',
    meaningEn: 'The sun and the moon',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (ws[i].root === 'شمس' && ws[i + 1].root === 'قمر') {
          const start = i > 0 && ws[i - 1].norm.includes('سخر') ? i - 1 : i;
          return ws.slice(start, i + 2).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-musaddiqan',
    nameAr: 'مصدقا لما …',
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
    nameAr: 'ذوقوا عذاب …',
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
    id: 'pre-mid-la-sharik',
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
    id: 'pre-mid-la-yadurru',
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
    id: 'pre-mid-ashab-jannah-nar',
    nameAr: 'أصحاب الجنة · أصحاب النار',
    meaningEn: 'Companions of Paradise / Companions of the Fire (all occurrences)',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (ws[i].root === 'اصحاب' && (ws[i + 1].norm === 'الجنه' || ws[i + 1].norm === 'النار')) {
          const end =
            i + 4 < ws.length && ws[i + 2].norm === 'هم' && ws[i + 3].norm === 'فيها'
              ? i + 5
              : i + 2;
          return ws.slice(i, end).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-samawat-baynahuma',
    nameAr: 'السماوات والأرض وما بينهما',
    meaningEn: 'The heavens and the earth and whatever is between them',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (ws[i].norm === 'السماوات' && ws[i + 1].norm === 'والارض' && ws[i + 2].norm === 'وما' && ws[i + 3].norm === 'بينهما') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-saaltahum-man-khalaqa',
    nameAr: 'ولئن سألتهم من خلق …',
    meaningEn: 'And if you asked them who created the heavens and earth…',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].norm.includes('سالتهم') && ws[i + 1].norm === 'من') {
          return ws.slice(Math.max(0, i - 1), Math.min(ws.length, i + 4)).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-muminin-muminat',
    nameAr: 'المؤمنين والمؤمنات · المسلمين والمسلمات',
    meaningEn: 'Believing men and believing women / Muslim men and women',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (
          (ws[i].root === 'مومنين' && ws[i + 1].root === 'مومنات') ||
          (ws[i].root === 'مسلمين' && ws[i + 1].root === 'مسلمات') ||
          (ws[i].root === 'منافقين' && ws[i + 1].root === 'منافقات')
        ) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-hayat-dunya',
    nameAr: 'وما الحياة الدنيا إلا …',
    meaningEn: 'And the worldly life is nothing but…',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 3; i++) {
        if (ws[i].norm === 'الحياه' && ws[i + 1].norm === 'الدنيا' && ws[i + 2].norm === 'الا') {
          return ws.slice(i > 0 ? i - 1 : i, Math.min(ws.length, i + 4)).map((w) => w.rawIdx);
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-yasuddun',
    nameAr: 'يصدون عن سبيل الله',
    meaningEn: 'Avert from the way of Allah',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (ws[i].norm.includes('صد') && ws[i + 1].norm === 'عن' && ws[i + 2].norm === 'سبيل' && ws[i + 3].norm === 'الله') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-yaftarun-kadhib',
    nameAr: 'يفترون على الله الكذب',
    meaningEn: 'Invent falsehood about Allah',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (ws[i].norm.includes('فتر') && ws[i + 1].norm === 'علي' && ws[i + 2].norm === 'الله' && ws[i + 3].root === 'كذب') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-thamanan-qalilan',
    nameAr: 'ثمنا قليلا',
    meaningEn: 'Exchange for a small price',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 2; i++) {
        if (ws[i].root === 'ثمن' && ws[i + 1].root === 'قليل') {
          return [ws[i].rawIdx, ws[i + 1].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-bada-ma-jaahum',
    nameAr: 'من بعد ما جاءهم العلم · البينات',
    meaningEn: 'After knowledge / clear proofs had come to them',
    match: (ws) => {
      for (let i = 0; i <= ws.length - 4; i++) {
        if (ws[i].norm === 'بعد' && ws[i + 1].norm === 'ما' && ws[i + 2].norm.startsWith('جا') && ['العلم', 'البينات', 'الهدي'].includes(ws[i + 3].norm)) {
          return [ws[i].rawIdx, ws[i + 1].rawIdx, ws[i + 2].rawIdx, ws[i + 3].rawIdx];
        }
      }
      return null;
    },
  },
  {
    id: 'pre-mid-ma-wajadna',
    nameAr: 'ما وجدنا عليه آباءنا',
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
    id: 'pre-mid-fattaqu-rasul-amin',
    nameAr: 'فاتقوا الله وأطيعون · رسول أمين',
    meaningEn: 'Fear Allah and obey me / Trustworthy messenger',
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
    id: 'pre-mid-la-asalukum',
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
  {
    id: 'pre-mid-fabiayyi-ala',
    nameAr: 'فبأي آلاء ربكما تكذبان',
    meaningEn: 'So which of the favors of your Lord would you deny?',
    match: (ws) => {
      if (ws.length === 4 && ws[0].norm === 'فباي' && ws[1].norm === 'الا' && ws[2].norm === 'ربكما' && ws[3].norm === 'تكذبان') {
        return [ws[0].rawIdx, ws[1].rawIdx, ws[2].rawIdx, ws[3].rawIdx];
      }
      return null;
    },
  },
];

// ============================================================================
// Per-Riwaya Hierarchical Builder Function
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

  /**
   * Emits a Parent Subgroup AND automatically computes exact-form child subcategories
   * whenever >= 2 distinct Arabic forms occur inside that parent group!
   */
  function addSubgroupWithEntries(categoryId, id, nameAr, meaningEn, matchedItems, keepConj = false) {
    if (matchedItems.length < 2) return;
    const byVerse = new Map();
    for (const item of matchedItems) {
      const key = `${item.verse.surah}:${item.verse.ayah}`;
      if (!byVerse.has(key)) {
        byVerse.set(key, {
          verse: item.verse,
          rawTokens: item.rawTokens,
          indices: [...item.indices],
        });
      } else {
        const prev = byVerse.get(key);
        prev.indices = Array.from(new Set([...prev.indices, ...item.indices])).sort((a, b) => a - b);
      }
    }
    const unique = [...byVerse.values()].sort((a, b) =>
      a.verse.surah !== b.verse.surah ? a.verse.surah - b.verse.surah : a.verse.ayah - b.verse.ayah,
    );
    if (unique.length < 2) return;

    // Automatically bucket exact matched Arabic forms into child subcategories!
    const variantCounts = new Map();
    const itemVariantLabel = new Map();
    for (const item of unique) {
      if (item.indices.length === 0) continue;
      const matchedRaw = item.indices.map((idx) => item.rawTokens[idx]).filter(Boolean);
      const label = makeSubVariantLabel(matchedRaw, keepConj);
      if (!label) continue;
      itemVariantLabel.set(`${item.verse.surah}:${item.verse.ayah}`, label);
      variantCounts.set(label, (variantCounts.get(label) ?? 0) + 1);
    }

    // Only attach `children` when there are >= 2 distinct exact forms (e.g. غفور رحيم, غفورا رحيما, الغفور الرحيم, الرحيم الغفور)
    let children;
    const labelToChildId = new Map();
    if (variantCounts.size >= 2) {
      const sortedVariants = [...variantCounts.entries()].sort((a, b) =>
        b[1] !== a[1] ? b[1] - a[1] : a[0].localeCompare(b[0], 'ar'),
      );
      children = sortedVariants.map(([label, cnt], idx) => {
        const cid = `${id}::v${idx + 1}`;
        labelToChildId.set(label, cid);
        return { id: cid, nameAr: label, count: cnt };
      });
    }

    subgroups.push({
      id,
      categoryId,
      nameAr,
      meaningEn,
      count: unique.length,
      ...(children ? { children } : {}),
    });

    for (const item of unique) {
      const vk = `${item.verse.surah}:${item.verse.ayah}`;
      const ek = `${categoryId}|${id}|${vk}`;
      if (seenEntryKey.has(ek)) continue;
      seenEntryKey.add(ek);
      const label = itemVariantLabel.get(vk);
      const subVariantId = label ? labelToChildId.get(label) : undefined;
      entries.push({
        surah: item.verse.surah,
        ayah: item.verse.ayah,
        categoryId,
        subgroupId: id,
        ...(subVariantId ? { subVariantId } : {}),
        highlightedWordIndices: item.indices,
      });
    }
  }

  // 1. Names & Attributes of Allah — Unify BOTH orders (A+B and B+A) into ONE family parent!
  //    e.g. غفور رحيم (parent) -> children: غفور رحيم, غفورا رحيما, الغفور الرحيم, لغفور رحيم, الرحيم الغفور!
  const divineFamilyBuckets = new Map();
  const divineCoveredVerseEnd = new Set();

  for (const pv of parsedVerses) {
    const ws = pv.words;
    for (let i = 0; i < ws.length - 1; i++) {
      const a = matchDivineStem(ws[i]);
      if (!a) continue;
      const b = matchDivineStem(ws[i + 1]);
      if (!b || a[0] === b[0]) continue;
      if ((a[0] === 'كبير' || a[0] === 'عظيم' || a[0] === 'كريم') && b[0] === 'واحد') continue;

      // Order-independent canonical family key so "الرحيم الغفور" lives right under "غفور رحيم"
      // and "حكيم عليم" lives right under "عليم حكيم"!
      const unorderedKey = [a[0], b[0]].sort((x, y) => x.localeCompare(y, 'ar')).join('__');
      if (!divineFamilyBuckets.has(unorderedKey)) {
        divineFamilyBuckets.set(unorderedKey, {
          orderCounts: new Map(),
          pairMeta: new Map(),
          items: [],
        });
      }
      const fam = divineFamilyBuckets.get(unorderedKey);
      const dirKey = `${a[0]} ${b[0]}`;
      fam.orderCounts.set(dirKey, (fam.orderCounts.get(dirKey) ?? 0) + 1);
      fam.pairMeta.set(dirKey, `${a[1]}, ${b[1]}`);
      fam.items.push({
        verse: pv.verse,
        rawTokens: pv.rawTokens,
        indices: [ws[i].rawIdx, ws[i + 1].rawIdx],
      });
      if (i >= ws.length - 3) {
        divineCoveredVerseEnd.add(`${pv.verse.surah}:${pv.verse.ayah}`);
      }
    }
  }

  const sortedDivineFamilies = [...divineFamilyBuckets.entries()]
    .filter(([, f]) => f.items.length >= 2)
    .sort((a, b) => b[1].items.length - a[1].items.length);

  for (const [key, fam] of sortedDivineFamilies) {
    // Dominant order becomes the crisp Arabic parent title (e.g. "غفور رحيم", "عليم حكيم", "عزيز حكيم")
    const dominantOrder = [...fam.orderCounts.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const meaningEn = fam.pairMeta.get(dominantOrder) ?? '';
    addSubgroupWithEntries(
      'cat-names-attributes',
      `pre-names-fam-${key}`,
      dominantOrder,
      meaningEn,
      fam.items,
      false,
    );
  }

  for (const clause of DIVINE_CLAUSES) {
    const matched = [];
    for (const pv of parsedVerses) {
      const idx = clause.match(pv.words);
      if (idx) {
        matched.push({ verse: pv.verse, rawTokens: pv.rawTokens, indices: idx });
        if (idx[idx.length - 1] >= pv.rawTokens.length - 3) {
          divineCoveredVerseEnd.add(`${pv.verse.surah}:${pv.verse.ayah}`);
        }
      }
    }
    addSubgroupWithEntries('cat-names-attributes', clause.id, clause.nameAr, clause.meaningEn, matched, false);
  }

  // 2. Verse Openings
  for (const pat of OPENING_PATTERNS) {
    const matched = [];
    for (const pv of parsedVerses) {
      const idx = pat.match(pv.words);
      if (idx) matched.push({ verse: pv.verse, rawTokens: pv.rawTokens, indices: idx });
    }
    addSubgroupWithEntries('cat-openings-transitions', pat.id, pat.nameAr, pat.meaningEn, matched, Boolean(pat.keepConj));
  }

  // 3. Verse Endings (do NOT suppress legitimate endings just because a Divine Name appeared earlier!)
  for (const pat of ENDING_PATTERNS) {
    const matched = [];
    for (const pv of parsedVerses) {
      const idx = pat.match(pv.words);
      if (idx) matched.push({ verse: pv.verse, rawTokens: pv.rawTokens, indices: idx });
    }
    addSubgroupWithEntries('cat-verse-endings', pat.id, pat.nameAr, pat.meaningEn, matched, false);
  }

  // 4a. Mid-Verse Recurring Clauses
  for (const pat of MID_VERSE_PATTERNS) {
    const matched = [];
    for (const pv of parsedVerses) {
      const idx = pat.match(pv.words);
      if (idx) matched.push({ verse: pv.verse, rawTokens: pv.rawTokens, indices: idx });
    }
    addSubgroupWithEntries('cat-high-confusion', pat.id, pat.nameAr, pat.meaningEn, matched, false);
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
    .slice(0, 90);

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
      sorted.map((pv) => ({ verse: pv.verse, rawTokens: pv.rawTokens, indices: [] })),
      false,
    );
  });

  // Audit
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
    schemaVersion: 4,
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

console.log('=== Tathbit 2-Level Hierarchical Per-Riwaya Mutashabihat Builder (All 8 Riwayat) ===\n');
for (const rid of RIWAYA_IDS) {
  const payload = buildForRiwaya(rid);
  const outPath = path.join(OUT_DIR, `${rid}.json`);
  fs.writeFileSync(outPath, JSON.stringify(payload), 'utf8');
  const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
  const totalChildren = payload.subgroups.reduce((acc, s) => acc + (s.children?.length ?? 0), 0);
  console.log(
    `  ✓ [${rid.padEnd(6)}] ${payload.subgroups.length} parents | ${totalChildren} sub-variants | ${payload.entries.length} refs | ${sizeKb} KB`,
  );
  if (rid === 'hafs') {
    const ghafur = payload.subgroups.find((s) => s.nameAr === 'غفور رحيم');
    const alim = payload.subgroups.find((s) => s.nameAr === 'عليم حكيم');
    const aqibah = payload.subgroups.find((s) => s.id === 'pre-mid-aqibat');
    console.log('     Sample Hafs hierarchy:');
    for (const sample of [ghafur, alim, aqibah].filter(Boolean)) {
      const ch = (sample.children ?? []).slice(0, 7).map((c) => `${c.nameAr}(${c.count})`).join(' · ');
      console.log(`       ▸ ${sample.nameAr} (${sample.count}) => ${ch}`);
    }
  }
}
