/**
 * Transparent, rule-based Latin & Maghreb/Arabizi -> Arabic query interpreter.
 * Uses an explicit, user-inspectable mapping table (supporting digraphs like gh/kh/sh/ch/ou,
 * Maghreb/Arabizi digits like 3/5/7/8/9, sun-letter prefixes like ar-/as-/ash-,
 * and optional short vowels) matched directly against the active Riwaya's vocabulary.
 */

export interface LatinMappingRow {
  arabic: string;
  nameEn: string;
  nameAr: string;
  accepted: string[];
  exampleLatin: string;
  exampleArabic: string;
}

export const LATIN_MAPPING_TABLE: LatinMappingRow[] = [
  { arabic: 'ا / أ / ء', nameEn: 'Alif / Hamza', nameAr: 'ألف / همزة', accepted: ['a', 'aa', '2', "'"], exampleLatin: 'allah, 2amanu', exampleArabic: 'الله، آمنوا' },
  { arabic: 'ب', nameEn: 'Ba', nameAr: 'باء', accepted: ['b'], exampleLatin: 'bismi', exampleArabic: 'بسم' },
  { arabic: 'ت / ة', nameEn: 'Ta / Ta Marbuta', nameAr: 'تاء / تاء مربوطة', accepted: ['t', 'h (end)'], exampleLatin: 'salah / salat', exampleArabic: 'الصلاة' },
  { arabic: 'ث', nameEn: 'Tha', nameAr: 'ثاء', accepted: ['th', 's', '4'], exampleLatin: 'thumma', exampleArabic: 'ثم' },
  { arabic: 'ج', nameEn: 'Jim', nameAr: 'جيم', accepted: ['j', 'dj', 'g'], exampleLatin: 'jannah, djannah', exampleArabic: 'جنة' },
  { arabic: 'ح', nameEn: 'Ha (emphatic)', nameAr: 'حاء', accepted: ['7', 'h'], exampleLatin: '7akim, rahim', exampleArabic: 'حكيم، رحيم' },
  { arabic: 'خ', nameEn: 'Kha', nameAr: 'خاء', accepted: ['kh', '5', "7'"], exampleLatin: '5ala9a, khalid', exampleArabic: 'خلق، خالد' },
  { arabic: 'د', nameEn: 'Dal', nameAr: 'دال', accepted: ['d'], exampleLatin: 'dunya', exampleArabic: 'الدنيا' },
  { arabic: 'ذ', nameEn: 'Dhal', nameAr: 'ذال', accepted: ['dh', 'th', 'z', 'd'], exampleLatin: 'dhalika, zalika', exampleArabic: 'ذلك' },
  { arabic: 'ر', nameEn: 'Ra', nameAr: 'راء', accepted: ['r'], exampleLatin: 'rahman', exampleArabic: 'الرحمن' },
  { arabic: 'ز', nameEn: 'Zay', nameAr: 'زاي', accepted: ['z'], exampleLatin: 'zakah, zakat', exampleArabic: 'الزكاة' },
  { arabic: 'س', nameEn: 'Sin', nameAr: 'سين', accepted: ['s', 'c'], exampleLatin: 'samawat', exampleArabic: 'السماوات' },
  { arabic: 'ش', nameEn: 'Shin', nameAr: 'شين', accepted: ['sh', 'ch'], exampleLatin: 'shams, chams', exampleArabic: 'الشمس' },
  { arabic: 'ص', nameEn: 'Sad', nameAr: 'صاد', accepted: ['s', '9s'], exampleLatin: 'salah, sabr', exampleArabic: 'الصلاة، الصبر' },
  { arabic: 'ض', nameEn: 'Dad', nameAr: 'ضاد', accepted: ['d', 'dh'], exampleLatin: 'ard', exampleArabic: 'الأرض' },
  { arabic: 'ط', nameEn: 'Ta (emphatic)', nameAr: 'طاء', accepted: ['t', '6'], exampleLatin: 'sirat, 6ayyib', exampleArabic: 'الصراط، طيب' },
  { arabic: 'ظ', nameEn: 'Za (emphatic)', nameAr: 'ظاء', accepted: ['z', 'dh', "6'"], exampleLatin: 'zalim', exampleArabic: 'ظالم' },
  { arabic: 'ع', nameEn: 'Ayn', nameAr: 'عين', accepted: ['3', 'a', "'"], exampleLatin: '3alim, alamin', exampleArabic: 'عليم، العالمين' },
  { arabic: 'غ', nameEn: 'Ghayn', nameAr: 'غين', accepted: ['gh', '8', '4', "3'"], exampleLatin: 'ghafur, 8afour', exampleArabic: 'غفور' },
  { arabic: 'ف', nameEn: 'Fa', nameAr: 'فاء', accepted: ['f', 'ph'], exampleLatin: 'ghafur', exampleArabic: 'غفور' },
  { arabic: 'ق', nameEn: 'Qaf', nameAr: 'قاف', accepted: ['q', '9', 'k', '8'], exampleLatin: '9ul, qalb', exampleArabic: 'قل، قلب' },
  { arabic: 'ك', nameEn: 'Kaf', nameAr: 'كاف', accepted: ['k'], exampleLatin: 'kitab', exampleArabic: 'الكتاب' },
  { arabic: 'ل', nameEn: 'Lam', nameAr: 'لام', accepted: ['l'], exampleLatin: 'layl', exampleArabic: 'الليل' },
  { arabic: 'م', nameEn: 'Mim', nameAr: 'ميم', accepted: ['m'], exampleLatin: 'musa, moussa', exampleArabic: 'موسى' },
  { arabic: 'ن', nameEn: 'Nun', nameAr: 'نون', accepted: ['n'], exampleLatin: 'nas, an-nas', exampleArabic: 'الناس' },
  { arabic: 'ه', nameEn: 'Ha', nameAr: 'هاء', accepted: ['h'], exampleLatin: 'huwa, huda', exampleArabic: 'هو، هدى' },
  { arabic: 'و', nameEn: 'Waw / Long u', nameAr: 'واو', accepted: ['w', 'u', 'uu', 'oo', 'ou'], exampleLatin: 'ghafour, moussa', exampleArabic: 'غفور، موسى' },
  { arabic: 'ي / ى', nameEn: 'Ya / Long i', nameAr: 'ياء / ألف مقصورة', accepted: ['y', 'i', 'ii', 'ee'], exampleLatin: 'ibrahim, rahim', exampleArabic: 'إبراهيم، رحيم' },
];

export const LATIN_QUICK_EXAMPLES = [
  { latin: 'ghafur rahim', arabicHint: 'غفور رحيم' },
  { latin: 'ar-rahman', arabicHint: 'الرحمن' },
  { latin: '3alim 7akim', arabicHint: 'عليم حكيم' },
  { latin: '9ul huwa', arabicHint: 'قل هو' },
  { latin: 'as-salat', arabicHint: 'الصلاة' },
  { latin: 'ya ayyuha', arabicHint: 'يا أيها' },
  { latin: 'moussa', arabicHint: 'موسى' },
  { latin: '5alidin', arabicHint: 'خالدين' },
];

export interface VocabEntry {
  normalized: string; // Tolerant normalized Arabic form (e.g. "غفور")
  display: string; // Clean readable Arabic form (e.g. "غفور", "الصلاة", "الرحمن")
  freq: number; // Occurrences in active Riwaya
}

export interface LatinPhraseSuggestion {
  arabicQuery: string; // Clean Arabic query to run directly
  score: number;
}

export function isLatinQuery(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  // Contains Latin letters and NO Arabic letters
  return /[a-zA-Z]/.test(trimmed) && !/[\u0600-\u06FF]/.test(trimmed);
}

// Sun-letter hyphenated prefixes: ar-rahman, as-salat, ash-shams, an-nas, ad-din...
const SUN_PREFIX_RE = /^(a[rsztdnl]|ash|ath|adh|ach)-(.+)$/;

interface CompiledUnit {
  pattern: string;
  isVowel: boolean;
}

interface CompiledPatterns {
  primaryExact: RegExp[];
  broadExact: RegExp[];
  primaryPrefix: RegExp[];
  broadPrefix: RegExp[];
}

/**
 * Compiles a single Latin/Arabizi token into tiered Arabic tolerant-form RegExps:
 * 1. primaryExact  (prefers direct letters like z -> ز, d -> د, s -> س, t -> ت)
 * 2. broadExact    (allows emphatic/secondary variants like z -> ذ/ظ, s -> ص, d -> ض/ذ)
 * 3. primaryPrefix (prefix matches like "zu" -> "زخرف", "زكاة" while typing!)
 * 4. broadPrefix   (broader prefix matches)
 */
function compileLatinTokenPatterns(rawToken: string): CompiledPatterns {
  const clean = rawToken
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’`ʻʿʾ]/g, "'")
    .trim();

  const out: CompiledPatterns = {
    primaryExact: [],
    broadExact: [],
    primaryPrefix: [],
    broadPrefix: [],
  };
  if (!clean) return out;

  const formsToCompile = new Set<string>();
  const sunMatch = clean.match(SUN_PREFIX_RE);
  if (sunMatch) {
    formsToCompile.add('al' + sunMatch[2]);
    formsToCompile.add(sunMatch[2]);
  }
  if (clean.startsWith('al-')) {
    formsToCompile.add('al' + clean.slice(3));
  }
  const unhyphenSun = clean.match(/^a([rsztdnl])\1(.{2,})$/);
  if (unhyphenSun) {
    formsToCompile.add('al' + unhyphenSun[1] + unhyphenSun[2]);
  }
  const unhyphenSh = clean.match(/^a(sh|ch)\1(.{2,})$/);
  if (unhyphenSh) {
    formsToCompile.add('al' + unhyphenSh[1] + unhyphenSh[2]);
  }
  formsToCompile.add(clean.replace(/-/g, ''));

  const buildBody = (form: string, strictPrimary: boolean): { body: string; unitCount: number } => {
    const units: CompiledUnit[] = [];
    let i = 0;
    while (i < form.length) {
      const two = form.slice(i, i + 2);
      const ch = form[i];

      if (two === 'gh' || two === "3'") {
        units.push({ pattern: 'غ', isVowel: false });
        i += 2;
        continue;
      }
      if (two === 'kh' || two === "7'") {
        units.push({ pattern: 'خ', isVowel: false });
        i += 2;
        continue;
      }
      if (two === 'sh' || two === 'ch') {
        units.push({ pattern: 'ش', isVowel: false });
        i += 2;
        continue;
      }
      if (two === 'th') {
        units.push({ pattern: strictPrimary ? 'ث' : '[ثذت]', isVowel: false });
        i += 2;
        continue;
      }
      if (two === 'dh') {
        units.push({ pattern: strictPrimary ? '[ذض]' : '[ذضظد]', isVowel: false });
        i += 2;
        continue;
      }
      if (two === 'dj') {
        units.push({ pattern: 'ج', isVowel: false });
        i += 2;
        continue;
      }
      if (two === 'ph') {
        units.push({ pattern: 'ف', isVowel: false });
        i += 2;
        continue;
      }
      if (two === "6'") {
        units.push({ pattern: strictPrimary ? 'ظ' : '[ظط]', isVowel: false });
        i += 2;
        continue;
      }
      if (two === 'aa') {
        units.push({ pattern: 'ا?', isVowel: true });
        i += 2;
        continue;
      }
      if (two === 'oo' || two === 'uu' || two === 'ou') {
        units.push({ pattern: 'و?', isVowel: true });
        i += 2;
        continue;
      }
      if (two === 'ee' || two === 'ii') {
        units.push({ pattern: 'ي?', isVowel: true });
        i += 2;
        continue;
      }
      if (two === 'ay' || two === 'ai' || two === 'ei') {
        units.push({ pattern: 'ا?ي?', isVowel: true });
        i += 2;
        continue;
      }
      if (two === 'aw') {
        units.push({ pattern: 'ا?و?', isVowel: true });
        i += 2;
        continue;
      }

      if (ch === form[i + 1] && !'aeiou'.includes(ch) && ch !== 'l') {
        i += 1;
        continue;
      }

      switch (ch) {
        case '2':
          units.push({ pattern: '[اءوي]?', isVowel: false });
          break;
        case '3':
          units.push({ pattern: 'ع', isVowel: false });
          break;
        case '4':
          units.push({ pattern: strictPrimary ? 'غ' : '[غثذ]', isVowel: false });
          break;
        case '5':
          units.push({ pattern: 'خ', isVowel: false });
          break;
        case '6':
          units.push({ pattern: strictPrimary ? 'ط' : '[طظ]', isVowel: false });
          break;
        case '7':
          units.push({ pattern: 'ح', isVowel: false });
          break;
        case '8':
          units.push({ pattern: '[غق]', isVowel: false });
          break;
        case '9':
          units.push({ pattern: strictPrimary ? 'ق' : '[قص]', isVowel: false });
          break;
        case "'":
          units.push({ pattern: '[عءاوي]?', isVowel: true });
          break;
        case 'a':
          if (i === 0) units.push({ pattern: '[اع]?', isVowel: true });
          else if (i === form.length - 1) units.push({ pattern: '[ايه]?', isVowel: true });
          else units.push({ pattern: 'ا?', isVowel: true });
          break;
        case 'e':
          if (i === 0) units.push({ pattern: '[اع]?', isVowel: true });
          else units.push({ pattern: '[يايه]?', isVowel: true });
          break;
        case 'i':
          if (i === 0) units.push({ pattern: '[اي]?', isVowel: true });
          else units.push({ pattern: 'ي?', isVowel: true });
          break;
        case 'u':
        case 'o':
          if (i === 0) units.push({ pattern: '[او]?', isVowel: true });
          else units.push({ pattern: 'و?', isVowel: true });
          break;
        case 'b':
          units.push({ pattern: 'ب', isVowel: false });
          break;
        case 't':
          if (i === form.length - 1) units.push({ pattern: strictPrimary ? '[ته]' : '[تطه]', isVowel: false });
          else units.push({ pattern: strictPrimary ? 'ت' : '[تط]', isVowel: false });
          break;
        case 'j':
          units.push({ pattern: 'ج', isVowel: false });
          break;
        case 'g':
          units.push({ pattern: strictPrimary ? 'ج' : '[جغ]', isVowel: false });
          break;
        case 'h':
          if (i === form.length - 1) units.push({ pattern: '[هح]?', isVowel: false });
          else units.push({ pattern: '[هح]', isVowel: false });
          break;
        case 'd':
          units.push({ pattern: strictPrimary ? 'د' : '[دضذ]', isVowel: false });
          break;
        case 'r':
          units.push({ pattern: 'ر', isVowel: false });
          break;
        case 'z':
          units.push({ pattern: strictPrimary ? 'ز' : '[زظذ]', isVowel: false });
          break;
        case 's':
          units.push({ pattern: strictPrimary ? '[سص]' : '[سصث]', isVowel: false });
          break;
        case 'c':
          units.push({ pattern: strictPrimary ? 'س' : '[سصك]', isVowel: false });
          break;
        case 'f':
        case 'v':
          units.push({ pattern: 'ف', isVowel: false });
          break;
        case 'q':
          units.push({ pattern: 'ق', isVowel: false });
          break;
        case 'k':
          units.push({ pattern: strictPrimary ? 'ك' : '[كق]', isVowel: false });
          break;
        case 'l':
          units.push({ pattern: 'ل', isVowel: false });
          break;
        case 'm':
          units.push({ pattern: 'م', isVowel: false });
          break;
        case 'n':
          units.push({ pattern: 'ن', isVowel: false });
          break;
        case 'w':
          units.push({ pattern: 'و', isVowel: false });
          break;
        case 'y':
          units.push({ pattern: 'ي', isVowel: false });
          break;
        default:
          break;
      }
      i += 1;
    }
    return { body: units.map((u) => u.pattern).join(''), unitCount: units.length };
  };

  for (const form of formsToCompile) {
    const p = buildBody(form, true);
    const b = buildBody(form, false);
    if (!p.body) continue;
    try {
      out.primaryExact.push(new RegExp(`^${p.body}$`));
      out.broadExact.push(new RegExp(`^${b.body}$`));
      if (!form.startsWith('al') && p.unitCount >= 2) {
        out.primaryExact.push(new RegExp(`^ال${p.body}$`));
        out.broadExact.push(new RegExp(`^ال${b.body}$`));
      }
      // Prefix matching for live-as-you-type (e.g. "zu" -> "زخرف", "زكاة"; "zukh" -> "زخرف")
      if (form.length >= 2) {
        out.primaryPrefix.push(new RegExp(`^(?:ال)?${p.body}`));
        out.broadPrefix.push(new RegExp(`^(?:ال)?${b.body}`));
      }
    } catch {
      // Ignore malformed pattern
    }
  }

  return out;
}

/**
 * Resolves a single Latin/Arabizi token against the active Riwaya vocabulary,
 * prioritizing exact primary-letter matches, then broad exact matches, then prefix completions.
 */
export function resolveLatinWord(
  latinToken: string,
  vocab: readonly VocabEntry[],
  maxCandidates = 6,
): VocabEntry[] {
  const patterns = compileLatinTokenPatterns(latinToken);
  if (patterns.primaryExact.length === 0) return [];

  const tier1: VocabEntry[] = []; // Primary exact
  const tier2: VocabEntry[] = []; // Broad exact
  const tier3: VocabEntry[] = []; // Primary prefix (e.g. "zu" -> "زكاة", "زخرف")
  const tier4: VocabEntry[] = []; // Broad prefix
  const seen = new Set<string>();

  for (const entry of vocab) {
    if (seen.has(entry.normalized)) continue;
    if (patterns.primaryExact.some((re) => re.test(entry.normalized))) {
      seen.add(entry.normalized);
      tier1.push(entry);
    } else if (patterns.broadExact.some((re) => re.test(entry.normalized))) {
      seen.add(entry.normalized);
      tier2.push(entry);
    }
  }

  // Always collect primary prefix completions when fewer than maxCandidates exact primary matches exist
  // (so typing "zu" suggests زكاة/زخرف alongside ذو, and "zukh" immediately suggests زخرف!)
  if (tier1.length < maxCandidates) {
    for (const entry of vocab) {
      if (seen.has(entry.normalized)) continue;
      if (patterns.primaryPrefix.some((re) => re.test(entry.normalized))) {
        seen.add(entry.normalized);
        tier3.push(entry);
      } else if (tier1.length + tier2.length === 0 && patterns.broadPrefix.some((re) => re.test(entry.normalized))) {
        seen.add(entry.normalized);
        tier4.push(entry);
      }
    }
  }

  const sortByFreq = (a: VocabEntry, b: VocabEntry) =>
    b.freq - a.freq || a.normalized.length - b.normalized.length;
  tier1.sort(sortByFreq);
  tier2.sort(sortByFreq);
  tier3.sort((a, b) => a.normalized.length - b.normalized.length || b.freq - a.freq);
  tier4.sort((a, b) => a.normalized.length - b.normalized.length || b.freq - a.freq);

  // Interleave primary exact + top primary prefix when user is typing a partial word like "zu"
  if (tier1.length === 0 && tier3.length > 0) {
    return [...tier3.slice(0, Math.max(3, maxCandidates - 2)), ...tier2, ...tier4].slice(
      0,
      maxCandidates,
    );
  }
  return [...tier1, ...tier2, ...tier3, ...tier4].slice(0, maxCandidates);
}

/**
 * Resolves a full Latin/Arabizi search phrase (1 or more words) into ranked Arabic query suggestions
 * using the active Riwaya's actual vocabulary.
 */
export function resolveLatinPhrase(
  rawQuery: string,
  vocab: readonly VocabEntry[],
  maxSuggestions = 6,
): LatinPhraseSuggestion[] {
  const rawTokens = rawQuery.trim().split(/\s+/).filter(Boolean);
  if (rawTokens.length === 0) return [];

  // Special common multi-word vocative: "ya ..." -> handle "ya" cleanly
  const perTokenCandidates = rawTokens.map((tok) => {
    const lc = tok.toLowerCase();
    if (lc === 'ya' || lc === 'yaa') {
      return [{ normalized: 'يا', display: 'يا', freq: 500 }];
    }
    return resolveLatinWord(tok, vocab, rawTokens.length === 1 ? maxSuggestions : 3);
  });

  if (perTokenCandidates.some((list) => list.length === 0)) {
    return [];
  }

  // Combine top candidates cleanly (capped to avoid explosion)
  let combos: Array<{ words: string[]; score: number }> = [{ words: [], score: 0 }];
  for (const list of perTokenCandidates) {
    const next: Array<{ words: string[]; score: number }> = [];
    for (const c of combos) {
      for (let i = 0; i < list.length; i++) {
        // Favor higher-ranked match & higher frequency
        const boost = (list.length - i) * 50 + Math.log10(list[i].freq + 1) * 10;
        next.push({
          words: [...c.words, list[i].display],
          score: c.score + boost,
        });
      }
    }
    next.sort((a, b) => b.score - a.score);
    combos = next.slice(0, maxSuggestions * 2);
  }

  const seen = new Set<string>();
  const out: LatinPhraseSuggestion[] = [];
  for (const c of combos) {
    const arabicQuery = c.words.join(' ');
    if (seen.has(arabicQuery)) continue;
    seen.add(arabicQuery);
    out.push({ arabicQuery, score: c.score });
    if (out.length >= maxSuggestions) break;
  }

  return out;
}
