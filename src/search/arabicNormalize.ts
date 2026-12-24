/**
 * Deterministic Arabic & Quranic Uthmani Normalization Engine.
 * Zero AI / zero heuristics that drop matches: every transformation is explicit and repeatable
 * across all canonical Riwayat (Hafs, Warsh, Qalun, Shu'bah, Al-Duri, As-Susi).
 */

export interface TolerantNormConfig {
  normalizeTaMarbuta: boolean; // ة -> ه
  normalizeAlifMaqsura: boolean; // ى -> ي
}

// Harakat, Tanween, Shadda, Sukun, Maddah, Hamza marks, honorifics (EXCLUDING \u0670 dagger alif)
const HARAKAT_WITHOUT_DAGGER_RE = /[\u0610-\u061A\u064B-\u065F\u06E1]/g;

// Tatweel, Waqf/pause signs, Tajweed marks, Sajdah, Rub el Hizb, End of Ayah, invisible marks
// (EXCLUDING \u0670 dagger alif, \u06DF silent zero, \u06E5 small waw, \u06E6/\u06E7 small ya, \u06E8 small noon)
const ORNAMENT_AND_WAQF_RE =
  /[\u0640\u06D6-\u06DE\u06E0\u06E2-\u06E4\u06E9-\u06ED\u061C\u200B-\u200F\uFEFF\u00A0]/g;

// All diacritics & Quranic annotation marks for Strict Rasm (strips everything except base Rasm letters)
const STRICT_RASM_STRIP_RE =
  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06ED\u061C\u200B-\u200F\uFEFF\u00A0]/g;

// Marks stripped in Exact Tashkeel mode (ONLY Tatweel, Waqf/pause/sajdah/hizb ornaments, silent zeros)
// Preserves all Harakat, Tanween, Shadda, Sukun, Maddah, Dagger Alif, Small Waw/Ya/Noon
const EXACT_TASHKEEL_STRIP_RE =
  /[\u0610-\u061A\u0640\u06D6-\u06E0\u06E2-\u06E4\u06E9-\u06ED\u061C\u200B-\u200F\uFEFF\u00A0]/g;

// Same as above, EXCEPT preserves Quranic Waqf / Pause signs (\u06D6-\u06DC: ۖ ۗ ۘ ۙ ۚ ۛ ۜ)
const EXACT_TASHKEEL_KEEP_WAQF_STRIP_RE =
  /[\u0610-\u061A\u0640\u06DD-\u06E0\u06E2-\u06E4\u06E9-\u06ED\u061C\u200B-\u200F\uFEFF\u00A0]/g;

const WAQF_SIGNS_ONLY_RE = /[\u06D6-\u06DC]/g;

const MAX_VARIANTS_PER_TOKEN = 32;

function applyFinalTolerantMap(text: string, cfg: TolerantNormConfig): string {
  let out = text
    // Strip any leftover silent circle / small marks not expanded
    .replace(/[\u0670\u06DF\u06E5-\u06E8]/g, '')
    // Harmonize KFGQPC Warsh/Qalun trailing dotless Yeh Barree (U+06D2 ے) & Farsi Yeh (U+06CC ی)
    .replace(/[\u06D2\u06CC]/g, 'ى')
    // Standard Alif normalization
    .replace(/[أإآٱ]/g, 'ا')
    // Tolerant Hamza carriers (helps cross-Riwaya e.g. Warsh/Susi يومنون <-> Hafs يؤمنون)
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي');

  if (cfg.normalizeTaMarbuta) {
    out = out.replace(/ة/g, 'ه');
  }
  if (cfg.normalizeAlifMaqsura) {
    out = out.replace(/ى/g, 'ي');
  }
  return out;
}

/**
 * Generates deterministic Uthmani-to-Imla'i spelling variants for a single Arabic word token
 * in Tolerant (No Tashkeel / Modern Arabic) mode.
 *
 * Returns an array of "token paths":
 * - Normal word: [ [variant1, variant2, ...] ] (length-1 path)
 * - Contracted vocative / tanbih (e.g. يَـٰٓأَيُّهَا -> يٰأيها):
 *   returns BOTH the 1-token path [ [unsplit variants] ] AND the 2-token split path [ ['يا'], [rest variants] ]
 */
export function expandTolerantToken(rawToken: string, cfg: TolerantNormConfig): string[][][] {
  // Detect Uthmani single-lam assimilation with shadda (e.g. ٱلَّيْلِ -> الليل, ٱلَّـٰتِى -> اللاتي)
  const hasAlLamShadda = /^[وفبكل]*[اٱ]ل\u0651/.test(rawToken.replace(/[\u0640\u064E-\u0650]/g, ''));

  // Step 1: Strip Harakat (keep \u0670, \u06DF, \u06E5, \u06E6, \u06E7, \u06E8) & Waqf/Tatweel
  const cleaned = rawToken
    .replace(ORNAMENT_AND_WAQF_RE, '')
    .replace(HARAKAT_WITHOUT_DAGGER_RE, '')
    // Normalize Alif forms early so pattern checks like ءا / يٰ / وٰ are uniform
    .replace(/[أإآٱ]/g, 'ا');

  if (!cleaned || /^[\u0660-\u0669\u06F0-\u06F9]+$/.test(cleaned)) {
    return [];
  }

  const expandSingleWord = (word: string, allowDoubleLam: boolean): string[] => {
    const outSet = new Set<string>();

    // Recursive deterministic rule expansion with strict cap
    const dfs = (pos: number, acc: string) => {
      if (outSet.size >= MAX_VARIANTS_PER_TOKEN) return;
      if (pos >= word.length) {
        const finalForm = applyFinalTolerantMap(acc, cfg);
        if (finalForm) outSet.add(finalForm);
        return;
      }

      const ch = word[pos];
      const next = word[pos + 1];
      const next2 = word[pos + 2];

      // Rule A: وٰا (e.g. الربوٰا -> الربا / الربوا / الربو)
      if (ch === 'و' && next === '\u0670' && next2 === 'ا') {
        dfs(pos + 3, acc + 'ا');
        dfs(pos + 3, acc + 'وا');
        dfs(pos + 3, acc + 'و');
        return;
      }

      // Rule B: وٰ (Waw + Dagger Alif):
      // - 'ا'  for الصلوٰة -> الصلاة, الزكوٰة -> الزكاة, الحيوٰة -> الحياة
      // - 'وا' for السمٰوٰت -> السماوات, صلوٰت -> صلوات, أموٰل -> أموال, أبوٰب -> أبواب
      // - 'و'  for Uthmani/compact forms (الصلوة, السموت)
      if (ch === 'و' && next === '\u0670') {
        dfs(pos + 2, acc + 'ا');
        dfs(pos + 2, acc + 'وا');
        dfs(pos + 2, acc + 'و');
        return;
      }

      // Rule C: ىٰ (Alif Maqsura + Dagger Alif: موسىٰ -> موسى, أتىٰكم -> أتاكم, هدىٰنا -> هدانا)
      if (ch === 'ى' && next === '\u0670') {
        dfs(pos + 2, acc + 'ى');
        dfs(pos + 2, acc + 'ا');
        return;
      }

      // Rule D: Dagger Alif (\u0670): BOTH replaced with 'ا' (السماوات، العالمين) AND removed (الرحمن، ذلك، هذا)
      if (ch === '\u0670') {
        dfs(pos + 1, acc + 'ا');
        dfs(pos + 1, acc);
        return;
      }

      // Rule E: Small Ya (\u06E6 ۦ / \u06E7 ۧ, e.g. إبرٰهۧم -> إبراهيم & إبرهم)
      if (ch === '\u06E6' || ch === '\u06E7') {
        dfs(pos + 1, acc + 'ي');
        dfs(pos + 1, acc);
        return;
      }

      // Rule F: Small Waw (\u06E5 ۥ, e.g. داوۥد -> داوود & داود, يستوۥن -> يستوون)
      if (ch === '\u06E5') {
        dfs(pos + 1, acc + 'و');
        dfs(pos + 1, acc);
        return;
      }

      // Rule G: Small High Noon (\u06E8 ۨ, e.g. نۨجي -> ننجي & نجي)
      if (ch === '\u06E8') {
        dfs(pos + 1, acc + 'ن');
        dfs(pos + 1, acc);
        return;
      }

      // Rule H: Silent circle (\u06DF ۟) after ا or و (e.g. ما۟ئة -> مائة & مئة, لشايء -> لشيء, أو۟لئك -> أولئك)
      if ((ch === 'ا' || ch === 'و') && next === '\u06DF') {
        dfs(pos + 2, acc + ch);
        dfs(pos + 2, acc);
        return;
      }

      if (ch === '\u06DF') {
        dfs(pos + 1, acc);
        return;
      }

      // Rule I: Standalone Hamza + Alif (ءا, e.g. ءامنوا -> امنوا/آمنوا, قرءان -> قرآن, ءايات -> آيات)
      if (ch === 'ء' && next === 'ا') {
        dfs(pos + 2, acc + 'ا');
        dfs(pos + 2, acc + 'ءا');
        return;
      }

      // Rule J: Standalone Hamza + Waw / Ya (e.g. رءوف -> رؤوف/روف, مستهزءون -> مستهزئون)
      if (ch === 'ء' && (next === 'و' || next === 'ي')) {
        dfs(pos + 1, acc + next);
        dfs(pos + 1, acc + 'ء');
        return;
      }

      dfs(pos + 1, acc + ch);
    };

    dfs(0, '');

    // Optional Uthmani single-lam to Imla'i double-lam variant (ٱلَّيْل -> الليل)
    if (allowDoubleLam) {
      const snapshot = [...outSet];
      for (const v of snapshot) {
        const idx = v.indexOf('ال');
        if (idx !== -1 && v[idx + 2] && v[idx + 2] !== 'ل' && outSet.size < MAX_VARIANTS_PER_TOKEN) {
          outSet.add(v.slice(0, idx + 2) + 'ل' + v.slice(idx + 2));
        }
      }
    }

    return [...outSet];
  };

  const paths: string[][][] = [];
  const baseVariants = expandSingleWord(cleaned, hasAlLamShadda);
  if (baseVariants.length > 0) {
    paths.push([baseVariants]);
  }

  // Rule K: Contracted Vocative Ya (يٰأ / يٰموسى / يٰقوم / يٰبني / يٰإبراهيم ...)
  // and prefixed ويٰ... (ويا قوم) and Tanbih هٰا... (ها أنتم / ها هؤلاء)
  if (cleaned.startsWith('ي\u0670') && cleaned.length > 2) {
    const rest = cleaned.slice(2);
    const restVariants = expandSingleWord(rest, false);
    if (restVariants.length > 0) {
      paths.push([['يا'], restVariants]);
    }
  } else if (cleaned.startsWith('وي\u0670') && cleaned.length > 3) {
    const rest = cleaned.slice(3);
    const restVariants = expandSingleWord(rest, false);
    if (restVariants.length > 0) {
      paths.push([['ويا'], restVariants]);
    }
  } else if (cleaned.startsWith('ه\u0670ا') && cleaned.length > 3) {
    const rest = cleaned.slice(2);
    const restVariants = expandSingleWord(rest, false);
    if (restVariants.length > 0) {
      paths.push([['ها'], restVariants]);
    }
  }

  return paths;
}

/**
 * Normalizes a single query token in Tolerant (No Tashkeel / Modern Arabic) mode.
 * Applies the exact same normalization rules to user input.
 */
export function normalizeTolerantQueryToken(rawToken: string, cfg: TolerantNormConfig): string[] {
  const paths = expandTolerantToken(rawToken, cfg);
  const forms = new Set<string>();
  for (const path of paths) {
    if (path.length === 1) {
      for (const v of path[0]) forms.add(v);
    }
  }
  if (forms.size === 0) {
    const fallback = applyFinalTolerantMap(
      rawToken.replace(ORNAMENT_AND_WAQF_RE, '').replace(HARAKAT_WITHOUT_DAGGER_RE, ''),
      cfg,
    );
    if (fallback) forms.add(fallback);
  }
  return [...forms];
}

/**
 * Strict Rasm normalization (Mode 2):
 * Strips all Harakat/Tashkeel, Tatweel, Waqf/Tajweed marks, and converts Alif Wasla (ٱ -> ا),
 * preserving the exact consonant Rasm of the selected Riwaya (ة != ه, ى != ي, و != ا, أ != ا).
 */
export function normalizeStrictRasm(text: string): string {
  return text
    .replace(STRICT_RASM_STRIP_RE, '')
    .replace(/\u0671/g, 'ا')
    .replace(/[\u06D2\u06CC]/g, 'ى')
    .trim();
}

/**
 * Exact Tashkeel normalization (Mode 3):
 * Preserves all Harakat, Tanween, Shadda, Sukun, Maddah, and Dagger Alif,
 * while harmonizing KFGQPC Sukun (\u06E1 -> \u0652), Alif Wasla (\u0671 -> ا),
 * Shadda+Haraka canonical ordering, and removing Tatweel & Waqf ornaments.
 */
export function normalizeExactTashkeel(text: string, includeWaqf = false): string {
  return (
    text
      // Harmonize Hamzat al-Wasl across all KFGQPC Riwayat BEFORE stripping annotation marks:
      // Warsh/Qalun/Duri/Susi encode Hamzat al-Wasl as ا + optional vowel + Wasl dot/circle (۬ U+06EC, ۪ U+06EA, ۟ U+06DF),
      // while Hafs/Shu'bah/Bazzi/Qunbul encode it as bare ٱ (U+0671). Both normalize identically to plain ا
      // (while preserving real Warsh Naql bare اَ/اِ/اُ and Hamzat Qat' أ/إ).
      .replace(/\u0627[\u064E\u064F\u0650]?[\u06DF\u06EA\u06EC]/g, 'ا')
      .replace(/\u0671[\u064E\u064F\u0650]?/g, 'ا')
      .replace(includeWaqf ? EXACT_TASHKEEL_KEEP_WAQF_STRIP_RE : EXACT_TASHKEEL_STRIP_RE, '')
      // Harmonize KFGQPC Open/Staggered Tanween (Idgham/Ikhfa) & Unicode Extended Tanween to standard Tanween
      .replace(/[\u0657\u08F0]/g, '\u064B')
      .replace(/[\u065E\u08F1]/g, '\u064C')
      .replace(/[\u0656\u08F2]/g, '\u064D')
      // Canonicalize Fathatan placement around trailing Alif / Alif Maqsura (Warsh/Qalun اً/ىً <-> Hafs ًا/ًى)
      .replace(/([\u0627\u0649])\u064B/g, '\u064B$1')
      // Harmonize KFGQPC Sukun (U+06E1) to standard Unicode Sukun (U+0652)
      .replace(/\u06E1/g, '\u0652')
      // Harmonize Warsh/Qalun dotless Yeh Barree (U+06D2) & Farsi Yeh (U+06CC) to standard Ya
      .replace(/[\u06D2\u06CC]/g, 'ي')
      // Canonicalize Shadda + vowel order (always Shadda U+0651 first)
      .replace(/([\u064B-\u0650\u0652\u0670])\u0651/g, '\u0651$1')
      .trim()
  );
}

/**
 * Extracts Quranic Waqf / stop signs (\u06D6-\u06DC: ۖ ۗ ۘ ۙ ۚ ۛ ۜ) present in a raw token.
 */
export function extractWaqfSigns(rawToken: string): string {
  const matches = rawToken.match(WAQF_SIGNS_ONLY_RE);
  return matches ? matches.join('') : '';
}

/**
 * Splits a raw verse string into raw whitespace-separated word tokens
 * while preserving the exact original strings for clean ligature-safe rendering.
 */
export function tokenizeVerse(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

/**
 * Checks whether a raw token contains actual searchable Arabic letters
 * (filters out standalone ornament tokens like ۞ or ۩).
 */
export function isSearchableToken(rawToken: string): boolean {
  return /[\u0621-\u063A\u0641-\u064A\u0671\u06CC\u06D2]/.test(rawToken);
}
