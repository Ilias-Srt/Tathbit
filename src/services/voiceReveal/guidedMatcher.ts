import {
  expandTolerantToken,
  isSearchableToken,
  normalizeTolerantQueryToken,
  tokenizeVerse,
  type TolerantNormConfig,
} from '../../search/arabicNormalize.ts';
import type { QuranVerse } from '../../types/quran.ts';
import type { VoiceRevealWordItem } from './types.ts';

const VOICE_NORM_CFG: TolerantNormConfig = {
  normalizeTaMarbuta: true,
  normalizeAlifMaqsura: true,
};

// Strict Same-Ayah Lookahead: ONLY next 1..2 hidden words INSIDE the current Ayah (offsets 0 and 1)
const SAME_AYAH_LOOKAHEAD = 2;

// Strip punctuation, Latin letters, numerals, and non-Arabic separators from ASR transcript
// (keep U+06D6..U+06ED Quranic marks out of separator match so U+06E1 sukun never splits a word!)
const NON_ARABIC_SEP_RE = /[^\u0621-\u064A\u064B-\u065F\u0670\u0671\u06CC\u06D2\u06D6-\u06ED\s]+/g;

// All 29 Surahs that begin with Al-Huruf al-Muqatta'at (disconnected opening letters)
const MUQATTAAT_SURAH_SET = new Set<number>([
  2, 3, 7, 10, 11, 12, 13, 14, 15, 19, 20, 26, 27, 28, 29, 30, 31, 32, 36, 38, 40, 41, 42, 43, 44,
  45, 46, 50, 68,
]);

// Spoken Arabic letter-name forms produced by Web Speech API & Whisper for each Muqatta'at letter
const MUQATTAAT_LETTER_SPOKEN: Record<string, string[]> = {
  ا: ['الف', 'اليف', 'الاف', 'ا'],
  ل: ['لام', 'لم', 'ل'],
  م: ['ميم', 'مم', 'م'],
  ص: ['صاد', 'صاض', 'ص'],
  ر: ['را', 'راء', 'ره', 'ر'],
  ك: ['كاف', 'كف', 'ك'],
  ه: ['ها', 'هاء', 'هه', 'ه'],
  ي: ['يا', 'ياء', 'ي'],
  ع: ['عين', 'عن', 'ع'],
  ط: ['طا', 'طاء', 'طه', 'ط'],
  س: ['سين', 'سن', 'س'],
  ح: ['حا', 'حاء', 'حه', 'ح'],
  ق: ['قاف', 'قف', 'ق'],
  ن: ['نون', 'ن'],
};

// All 14 canonical Muqatta'at rasm keys -> joined spoken variants (in addition to letter-by-letter sequences)
const MUQATTAAT_JOINED_SPOKEN: Record<string, string[]> = {
  الم: ['الفلامميم', 'الاميم', 'الميم', 'الم'],
  المص: ['الفلامميمصاد', 'الفلاممصاد', 'المص'],
  الر: ['الفلامرا', 'الفلامراء', 'الرا', 'الر'],
  المر: ['الفلامميمرا', 'الفلامميمراء', 'المر'],
  كهيعص: ['كافهاياينصاد', 'كافهايااعينصاد', 'كافهايعينصاد', 'كافهاءياءعينصاد', 'كافهاعينصاد', 'كهيعص'],
  طه: ['طاها', 'طاءهاء', 'طاه', 'طه'],
  طسم: ['طاسينميم', 'طاءسينميم', 'طاسم', 'طسم'],
  طس: ['طاسين', 'طاءسين', 'طاسن', 'طس'],
  يس: ['ياسين', 'ياءسين', 'ياسن', 'يس'],
  ص: ['صاد', 'صاض', 'ص'],
  حم: ['حاميم', 'حاءميم', 'حامم', 'حم'],
  عسق: ['عينسينقاف', 'عنسينقاف', 'عسق'],
  ق: ['قاف', 'قف', 'ق'],
  ن: ['نون', 'ن'],
};

export interface PreparedTargetWord {
  key: string;
  verseKey: string;
  rawText: string;
  /** Single-token normalized variants (e.g. ['الصلاه', 'الصلوه', 'الصلواه']) */
  singleVariants: string[];
  /** Optional 2-token split variants for Uthmani contractions (e.g. يَـٰٓأَيُّهَا -> [['يا'], ['ايها']]) */
  splitVariants: Array<[string[], string[]]>;
  /** Optional Muqatta'at letter-by-letter spoken sequences (e.g. الٓمٓ -> [['الف',...], ['لام',...], ['ميم',...]]) */
  muqattaatSequence?: string[][];
  /** Optional joined spoken forms for Muqatta'at (e.g. ['الفلامميم', 'الم']) */
  muqattaatJoined?: string[];
}

export interface PageGuidedMatchOptions {
  /** Index into `pageWords` of the current voice cursor (defaults to first hidden word on page) */
  cursorIndex?: number;
  /**
   * When true (first utterance after starting mic before locking), if the spoken 2–3 word phrase
   * does not match at the current cursor, scan strictly within `pageWords` for a UNIQUE match.
   */
  allowInitialAnchor?: boolean;
}

export interface PageGuidedMatchResult {
  /** Keys of hidden words on the active page to reveal */
  revealedKeys: string[];
  /** Updated cursor index in `pageWords` (points to the next hidden word on this page) */
  nextCursorIndex: number;
  /** Key of the word the voice cursor is now sitting on (null if page finished) */
  nextCursorKey: string | null;
  /** Last word key revealed during this match (for smooth auto-scroll) */
  lastRevealedKey: string | null;
  /** True if smart initial anchoring jumped to a unique mid-page spot */
  anchoredMidPage: boolean;
  /** Index right after the last spoken token that matched (enables seamless page-boundary handoff) */
  consumedSpokenCount: number;
  /** Total normalized spoken tokens in the transcript */
  totalSpokenCount: number;
}

/**
 * Computes standard Levenshtein edit distance between two short strings.
 */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = new Uint16Array(n + 1);
  let curr = new Uint16Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const del = prev[j] + 1;
      const ins = curr[j - 1] + 1;
      const sub = prev[j - 1] + cost;
      curr[j] = del < ins ? (del < sub ? del : sub) : ins < sub ? ins : sub;
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[n];
}

/**
 * Normalized Levenshtein similarity in [0, 1].
 */
export function normalizedSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  const dist = levenshteinDistance(a, b);
  return Math.max(0, 1 - dist / maxLen);
}

/**
 * Adds hamza-elided and plural-alif variants common in Warsh recitation & Arabic ASR.
 */
function addPhoneticVariants(baseList: string[]): string[] {
  const out = new Set<string>();
  for (const raw of baseList) {
    if (!raw) continue;
    out.add(raw);
    if (raw.includes('ء')) {
      const noHamza = raw.replace(/ء/g, '');
      if (noHamza) out.add(noHamza);
    }
    if (raw.length >= 4 && raw.endsWith('وا')) {
      out.add(raw.slice(0, -1));
    }
  }
  return [...out];
}

/**
 * Prepares a Quranic word token from the active Mushaf Riwaya into normalized
 * Imla'i & Uthmani variant lists for fast deterministic comparison.
 */
export function prepareTargetWord(item: VoiceRevealWordItem): PreparedTargetWord {
  const paths = expandTolerantToken(item.rawText, VOICE_NORM_CFG);
  const singles: string[] = [];
  const splits: Array<[string[], string[]]> = [];

  for (const path of paths) {
    if (path.length === 1) {
      for (const v of path[0]) singles.push(v);
    } else if (path.length === 2) {
      splits.push([addPhoneticVariants(path[0]), addPhoneticVariants(path[1])]);
    }
  }

  const singleVariants = addPhoneticVariants(singles);

  // Detect Al-Huruf al-Muqatta'at strictly on opening verses of the 29 Muqatta'at Surahs
  let muqattaatSequence: string[][] | undefined;
  let muqattaatJoined: string[] | undefined;
  const parts = item.verseKey.split(':');
  const surahNum = Number(parts[0]);
  const ayahNum = Number(parts[1]);
  if (
    MUQATTAAT_SURAH_SET.has(surahNum) &&
    (ayahNum === 1 || (surahNum === 42 && ayahNum === 2))
  ) {
    const matchedKey = singleVariants.find((v) => Object.prototype.hasOwnProperty.call(MUQATTAAT_JOINED_SPOKEN, v));
    if (matchedKey) {
      muqattaatSequence = Array.from(matchedKey).map(
        (ch) => MUQATTAAT_LETTER_SPOKEN[ch] ?? [ch],
      );
      muqattaatJoined = MUQATTAAT_JOINED_SPOKEN[matchedKey];
      // Also allow single-word ASR outputs (e.g. "ياسين", "طاها", "قاف", "نون", "صاد", "حاميم")
      for (const jv of muqattaatJoined) {
        if (!singleVariants.includes(jv)) singleVariants.push(jv);
      }
    }
  }

  return {
    key: item.key,
    verseKey: item.verseKey,
    rawText: item.rawText,
    singleVariants,
    splitVariants: splits,
    muqattaatSequence,
    muqattaatJoined,
  };
}

/**
 * Normalizes a raw ASR transcript string into an ordered array of normalized token variant sets.
 */
export function tokenizeSpokenArabic(transcript: string): string[][] {
  const cleaned = transcript.replace(NON_ARABIC_SEP_RE, ' ').trim();
  if (!cleaned) return [];
  const rawTokens = cleaned.split(/\s+/).filter(Boolean);
  const result: string[][] = [];

  for (const raw of rawTokens) {
    const forms = addPhoneticVariants(normalizeTolerantQueryToken(raw, VOICE_NORM_CFG));
    if (forms.length > 0) {
      result.push(forms);
    }
  }
  return result;
}

function bestVariantPairScore(
  spokenForms: readonly string[],
  targetForms: readonly string[],
): { score: number; maxLen: number } {
  let bestScore = 0;
  let bestMaxLen = 0;

  for (const s of spokenForms) {
    for (const t of targetForms) {
      const score = normalizedSimilarity(s, t);
      const maxLen = Math.max(s.length, t.length);
      if (score > bestScore || (score === bestScore && maxLen > bestMaxLen)) {
        bestScore = score;
        bestMaxLen = maxLen;
      }
      if (bestScore === 1) {
        return { score: 1, maxLen: bestMaxLen };
      }
    }
  }
  return { score: bestScore, maxLen: bestMaxLen };
}

function isAcceptableWordMatch(score: number, maxLen: number, offset: number): boolean {
  if (offset === 0) {
    if (maxLen <= 2) return score >= 1.0;
    if (maxLen === 3) return score >= 0.75;
    return score >= 0.7;
  }
  // offset === 1 (skipping at most 1 word inside the SAME Ayah)
  if (maxLen <= 2) return false;
  if (maxLen === 3) return score >= 0.8;
  return score >= 0.74;
}

function matchesTwoSpokenToOneTarget(
  spoken1: readonly string[],
  spoken2: readonly string[],
  target: PreparedTargetWord,
  offset: number,
): boolean {
  for (const [partA, partB] of target.splitVariants) {
    const a = bestVariantPairScore(spoken1, partA);
    const b = bestVariantPairScore(spoken2, partB);
    if (a.score >= 0.85 && isAcceptableWordMatch(b.score, b.maxLen, offset)) {
      return true;
    }
  }

  const combined: string[] = [];
  for (const s1 of spoken1) {
    for (const s2 of spoken2) {
      if (combined.length < 16) combined.push(s1 + s2);
    }
  }
  const combScore = bestVariantPairScore(combined, target.singleVariants);
  const single1Score = bestVariantPairScore(spoken1, target.singleVariants);
  // Only merge two spoken tokens into one target when merging genuinely improves the match
  // (never swallow the next unrelated word when spoken1 already matches target on its own!)
  return (
    combScore.maxLen >= 4 &&
    combScore.score > single1Score.score + 0.1 &&
    combScore.score >= 0.82 &&
    isAcceptableWordMatch(combScore.score, combScore.maxLen, offset)
  );
}

function matchesOneSpokenToTwoTargets(
  spoken: readonly string[],
  target1: PreparedTargetWord,
  target2: PreparedTargetWord,
  offset: number,
): boolean {
  // Never merge across Ayah boundary
  if (target1.verseKey !== target2.verseKey) return false;
  const combinedTargets: string[] = [];
  for (const t1 of target1.singleVariants) {
    for (const t2 of target2.singleVariants) {
      if (combinedTargets.length < 24) combinedTargets.push(t1 + t2);
    }
  }
  const { score, maxLen } = bestVariantPairScore(spoken, combinedTargets);
  return maxLen >= 4 && isAcceptableWordMatch(score, maxLen, offset);
}

/**
 * Matches spoken Arabic letter names (e.g. "ألف لام ميم", "كاف ها يا عين صاد", "يا سين", "قاف")
 * against a Quranic Muqatta'at token (e.g. الٓمٓ, كٓهيعٓصٓ, يسٓ, قٓ).
 * Returns the number of spoken tokens consumed (>= 1) on match, or 0 if no match.
 */
function matchMuqattaatTokens(
  spokenTokens: readonly string[][],
  sIdx: number,
  target: PreparedTargetWord,
): number {
  const seq = target.muqattaatSequence;
  const joinedTargets = target.muqattaatJoined;
  if (!seq || seq.length === 0 || !joinedTargets) return 0;

  const L = seq.length;
  const maxSpan = Math.min(L, spokenTokens.length - sIdx);

  // 1. Exact/fuzzy letter-by-letter match over `L` spoken tokens (e.g. "الف" "لام" "ميم")
  if (maxSpan === L) {
    let matchedLetters = 0;
    for (let i = 0; i < L; i++) {
      const { score, maxLen } = bestVariantPairScore(spokenTokens[sIdx + i], seq[i]);
      if (score >= (maxLen <= 2 ? 1.0 : 0.75)) {
        matchedLetters++;
      }
    }
    if (matchedLetters === L) return L;
    // For long 4-5 letter Muqatta'at (المص, المر, كهيعص), tolerate 1 slightly garbled letter if >= L-1 match
    if (L >= 4 && matchedLetters >= L - 1) return L;
  }

  // 2. Partial-join or full-join match across `span` spoken tokens (from longest span down to 1)
  // Handles e.g. ["كاف","هايا","عين","صاد"] (4 tokens for 5 letters) or ["يا","سين"] or ["ياسين"]
  for (let span = maxSpan; span >= 1; span--) {
    let combined = [''];
    for (let i = 0; i < span; i++) {
      const nextCombined: string[] = [];
      const forms = spokenTokens[sIdx + i].slice(0, 3);
      for (const prefix of combined) {
        for (const f of forms) {
          if (nextCombined.length < 24) nextCombined.push(prefix + f);
        }
      }
      combined = nextCombined;
    }
    const { score, maxLen } = bestVariantPairScore(combined, joinedTargets);
    const threshold = maxLen <= 2 ? 1.0 : maxLen === 3 ? 0.85 : 0.72;
    if (score >= threshold) {
      return span;
    }
  }

  return 0;
}

/**
 * Finds the next index >= `startIdx` in `pageWords` whose word is currently hidden.
 */
function findNextHiddenIndex(
  pageWords: readonly PreparedTargetWord[],
  hiddenKeys: ReadonlySet<string>,
  startIdx: number,
): number {
  for (let i = Math.max(0, startIdx); i < pageWords.length; i++) {
    if (hiddenKeys.has(pageWords[i].key)) return i;
  }
  return pageWords.length;
}

/**
 * Checks whether a 2–3 word spoken phrase uniquely matches a single hidden starting
 * position strictly inside `pageWords` (for mid-page smart initial anchoring).
 * Returns the unique pageWord index, or -1 if 0 or >= 2 matches exist (ambiguous).
 */
function findUniqueInitialPageAnchor(
  spokenTokens: readonly string[][],
  pageWords: readonly PreparedTargetWord[],
  hiddenKeys: ReadonlySet<string>,
): number {
  if (spokenTokens.length < 2) return -1;
  const phraseLen = Math.min(3, spokenTokens.length);
  const phrase = spokenTokens.slice(0, phraseLen);

  // Require at least one substantive word (len >= 3) in the anchor phrase
  const hasSubstantive = phrase.some((forms) => forms.some((f) => f.length >= 3));
  if (!hasSubstantive) return -1;

  const candidateIndices: number[] = [];

  for (let start = 0; start < pageWords.length; start++) {
    if (!hiddenKeys.has(pageWords[start].key)) continue;

    let pIdx = start;
    let sIdx = 0;
    let ok = true;

    while (sIdx < phrase.length) {
      if (pIdx >= pageWords.length || !hiddenKeys.has(pageWords[pIdx].key)) {
        ok = false;
        break;
      }
      const target = pageWords[pIdx];
      const sForms = phrase[sIdx];
      const nextS = sIdx + 1 < phrase.length ? phrase[sIdx + 1] : null;

      const muqSpan = matchMuqattaatTokens(phrase, sIdx, target);
      if (muqSpan > 0) {
        sIdx += muqSpan;
        pIdx += 1;
        continue;
      }

      if (nextS && matchesTwoSpokenToOneTarget(sForms, nextS, target, 0)) {
        sIdx += 2;
        pIdx += 1;
        continue;
      }

      const { score, maxLen } = bestVariantPairScore(sForms, target.singleVariants);
      if (score >= (maxLen <= 2 ? 1.0 : 0.8)) {
        sIdx += 1;
        pIdx += 1;
        continue;
      }

      if (
        pIdx + 1 < pageWords.length &&
        hiddenKeys.has(pageWords[pIdx + 1].key) &&
        matchesOneSpokenToTwoTargets(sForms, target, pageWords[pIdx + 1], 0)
      ) {
        sIdx += 1;
        pIdx += 2;
        continue;
      }

      ok = false;
      break;
    }

    if (ok) {
      candidateIndices.push(start);
      if (candidateIndices.length > 1) {
        // Ambiguous (appears >= 2 times on this page, e.g. Basmala vs Ayah 3) -> abort!
        return -1;
      }
    }
  }

  return candidateIndices.length === 1 ? candidateIndices[0] : -1;
}

/**
 * Deterministic Page-Scoped, Same-Ayah-Locked Guided-Alignment Matcher.
 *
 * Guarantees:
 * 1. STRICT PAGE LIMIT: Only inspects `pageWords` (the currently displayed page/section).
 * 2. SAME-AYAH-LOCKING: Always locks onto `currentAyah = pageWords[cursor].verseKey` and ONLY
 *    compares against the next 1..2 hidden words INSIDE `currentAyah` (never jumps into future Ayahs).
 * 3. AYAH TRANSITION: Only advances to the next Ayah once the last hidden word of `currentAyah`
 *    has been revealed.
 * 4. SMART MID-PAGE START: On the first utterance (`allowInitialAnchor = true`), if the spoken
 *    2–3 word phrase does not match at the current cursor, checks for a UNIQUE match strictly on
 *    the current page; if ambiguous (>= 2 matches) or absent, stays strictly at the current cursor.
 */
export function matchSpokenOnActivePage(
  transcript: string,
  pageWords: readonly PreparedTargetWord[],
  hiddenKeySet: ReadonlySet<string>,
  options: PageGuidedMatchOptions = {},
): PageGuidedMatchResult {
  const initialCursor = findNextHiddenIndex(pageWords, hiddenKeySet, options.cursorIndex ?? 0);
  if (!transcript || pageWords.length === 0 || initialCursor >= pageWords.length) {
    return {
      revealedKeys: [],
      nextCursorIndex: initialCursor,
      nextCursorKey: initialCursor < pageWords.length ? pageWords[initialCursor].key : null,
      lastRevealedKey: null,
      anchoredMidPage: false,
      consumedSpokenCount: 0,
      totalSpokenCount: 0,
    };
  }

  const spokenTokens = tokenizeSpokenArabic(transcript);
  if (spokenTokens.length === 0) {
    return {
      revealedKeys: [],
      nextCursorIndex: initialCursor,
      nextCursorKey: pageWords[initialCursor].key,
      lastRevealedKey: null,
      anchoredMidPage: false,
      consumedSpokenCount: 0,
      totalSpokenCount: 0,
    };
  }

  // Track which spoken indices matched during direct forward scan so we can rescan earlier
  // incomplete verses on the active page if the user repeats an earlier verse to fill a missed word!
  const runFromCursor = (startIdx: number) => {
    const remainingHidden = new Set(hiddenKeySet);
    const revealedKeys: string[] = [];
    const consumedSpokenIndices = new Set<number>();
    let cursor = findNextHiddenIndex(pageWords, remainingHidden, startIdx);
    let consumedSpokenCount = 0;

    // Strict exact-word reveal (just like Quiz): ONLY reveals words that were genuinely heard!
    // Never auto-reveals skipped/unheard words in between so the learner sees exact gaps.
    const revealExactIndices = (indices: number[], advanceAfterIdx: number) => {
      for (const k of indices) {
        if (k < 0 || k >= pageWords.length) continue;
        const key = pageWords[k].key;
        if (remainingHidden.has(key)) {
          remainingHidden.delete(key);
          revealedKeys.push(key);
        }
      }
      cursor = findNextHiddenIndex(pageWords, remainingHidden, advanceAfterIdx + 1);
    };

    const markSpokenConsumed = (fromIdx: number, count: number) => {
      for (let i = fromIdx; i < fromIdx + count; i++) consumedSpokenIndices.add(i);
      consumedSpokenCount = Math.max(consumedSpokenCount, fromIdx + count);
    };

    for (let sIdx = 0; sIdx < spokenTokens.length && cursor < pageWords.length; sIdx++) {
      const sForms = spokenTokens[sIdx];
      const nextSForms = sIdx + 1 < spokenTokens.length ? spokenTokens[sIdx + 1] : null;
      const currentAyah = pageWords[cursor].verseKey;

      // Collect ONLY up to SAME_AYAH_LOOKAHEAD (2) hidden words strictly INSIDE `currentAyah`
      const ayahCandidates: number[] = [];
      for (let p = cursor; p < pageWords.length && ayahCandidates.length < SAME_AYAH_LOOKAHEAD; p++) {
        if (pageWords[p].verseKey !== currentAyah) break; // HARD STOP at Ayah boundary!
        if (remainingHidden.has(pageWords[p].key)) {
          ayahCandidates.push(p);
        }
      }

      if (ayahCandidates.length === 0) {
        cursor = findNextHiddenIndex(pageWords, remainingHidden, cursor + 1);
        continue;
      }

      for (let cIdx = 0; cIdx < ayahCandidates.length; cIdx++) {
        const targetIdx = ayahCandidates[cIdx];
        const target = pageWords[targetIdx];
        const offset = cIdx; // 0 or 1 strictly inside currentAyah

        // 0. Check Muqatta'at (Al-Huruf al-Muqatta'at) opening letters (1..5 spoken tokens -> 1 token)
        if (offset === 0 && target.muqattaatSequence) {
          const muqSpan = matchMuqattaatTokens(spokenTokens, sIdx, target);
          if (muqSpan > 0) {
            revealExactIndices([targetIdx], targetIdx);
            markSpokenConsumed(sIdx, muqSpan);
            sIdx += muqSpan - 1;
            break;
          }
        }

        // 1. Check 2-spoken -> 1-target contraction (e.g. "يا أيها" -> "يَـٰٓأَيُّهَا")
        if (nextSForms && matchesTwoSpokenToOneTarget(sForms, nextSForms, target, offset)) {
          revealExactIndices([targetIdx], targetIdx);
          markSpokenConsumed(sIdx, 2);
          sIdx += 1;
          break;
        }

        // 2. Standard 1-spoken -> 1-target match (reveals ONLY targetIdx, never skipped cursor!)
        const { score, maxLen } = bestVariantPairScore(sForms, target.singleVariants);
        if (isAcceptableWordMatch(score, maxLen, offset)) {
          revealExactIndices([targetIdx], targetIdx);
          markSpokenConsumed(sIdx, 1);
          break;
        }

        // 3. Short-word offset-1 confirmation inside the same Ayah (reveals ONLY the 2 spoken words!)
        if (
          offset === 1 &&
          maxLen <= 2 &&
          score === 1.0 &&
          nextSForms &&
          targetIdx + 1 < pageWords.length &&
          pageWords[targetIdx + 1].verseKey === currentAyah &&
          remainingHidden.has(pageWords[targetIdx + 1].key)
        ) {
          const nextCheck = bestVariantPairScore(nextSForms, pageWords[targetIdx + 1].singleVariants);
          if (isAcceptableWordMatch(nextCheck.score, nextCheck.maxLen, 0)) {
            revealExactIndices([targetIdx, targetIdx + 1], targetIdx + 1);
            markSpokenConsumed(sIdx, 2);
            sIdx += 1;
            break;
          }
        }

        // 4. 1-spoken -> 2-targets merged inside the SAME Ayah (e.g. "فيما" -> "فِى" + "مَا")
        if (
          targetIdx + 1 < pageWords.length &&
          pageWords[targetIdx + 1].verseKey === currentAyah &&
          remainingHidden.has(pageWords[targetIdx + 1].key) &&
          matchesOneSpokenToTwoTargets(sForms, target, pageWords[targetIdx + 1], offset)
        ) {
          revealExactIndices([targetIdx, targetIdx + 1], targetIdx + 1);
          markSpokenConsumed(sIdx, 1);
          break;
        }
      }
    }

    return {
      revealedKeys,
      nextCursorIndex: cursor,
      consumedSpokenCount,
      remainingHidden,
      consumedSpokenIndices,
    };
  };

  /**
   * Rescans earlier (and current) incomplete verses on the active page — strictly up through
   * `maxVerseKey` (never peeking ahead into future verses!) — when a verse still has >= 1 hidden
   * word and the learner repeats that verse (or its missed phrase) to fill the gap.
   */
  const rescanIncompleteEarlierVerses = (
    maxPageIdx: number,
    remainingHidden: Set<string>,
    alreadyConsumedSpoken: ReadonlySet<number>,
  ): { revealedKeys: string[]; consumedMax: number } => {
    // Group pageWords into ordered verses up through the verse containing `maxPageIdx`
    const maxVerseKey =
      maxPageIdx < pageWords.length
        ? pageWords[maxPageIdx].verseKey
        : pageWords[pageWords.length - 1].verseKey;

    const verseGroups: Array<{ verseKey: string; words: PreparedTargetWord[] }> = [];
    for (let i = 0; i < pageWords.length; i++) {
      const w = pageWords[i];
      if (verseGroups.length === 0 || verseGroups[verseGroups.length - 1].verseKey !== w.verseKey) {
        if (verseGroups.length > 0 && verseGroups[verseGroups.length - 1].verseKey === maxVerseKey) {
          break; // HARD STOP: never scan verses AFTER current cursor's Ayah!
        }
        verseGroups.push({ verseKey: w.verseKey, words: [w] });
      } else {
        verseGroups[verseGroups.length - 1].words.push(w);
      }
    }

    // Filter to verses that have >= 1 hidden word AND were already started (or strictly earlier than cursor)
    const latestOrderIdx = verseGroups.length - 1;
    const incompleteVerses = verseGroups
      .map((vg, orderIdx) => {
        const hasHidden = vg.words.some((w) => remainingHidden.has(w.key));
        const hasRevealed = vg.words.some((w) => !remainingHidden.has(w.key));
        return { ...vg, orderIdx, hasHidden, hasRevealed };
      })
      .filter((vg) => vg.hasHidden && (vg.hasRevealed || vg.orderIdx < latestOrderIdx));

    if (incompleteVerses.length === 0) {
      return { revealedKeys: [], consumedMax: 0 };
    }

    // Build contiguous unconsumed spoken segments so a repeat spoken before or after a direct match is checked cleanly
    const spokenSegments: Array<{ startS: number; tokens: string[][] }> = [];
    let segStart = -1;
    for (let i = 0; i <= spokenTokens.length; i++) {
      const isFree = i < spokenTokens.length && !alreadyConsumedSpoken.has(i);
      if (isFree && segStart === -1) {
        segStart = i;
      } else if (!isFree && segStart !== -1) {
        spokenSegments.push({ startS: segStart, tokens: spokenTokens.slice(segStart, i) });
        segStart = -1;
      }
    }
    if (spokenSegments.length === 0) {
      return { revealedKeys: [], consumedMax: 0 };
    }

    const revealedKeys: string[] = [];
    let consumedMax = 0;

    // Scan from most-recent incomplete verse backwards (learners usually repeat the verse just recited)
    for (let gIdx = incompleteVerses.length - 1; gIdx >= 0; gIdx--) {
      const vg = incompleteVerses[gIdx];
      const vWords = vg.words;
      const isRecentVerse = vg.orderIdx >= latestOrderIdx - 1;

      for (const seg of spokenSegments) {
        const segToks = seg.tokens;
        if (segToks.length === 0) continue;

        let bestMatchCount = 0;
        let bestHiddenHits: string[] = [];
        let bestEndS = -1;

        // Slide start position across the full verse (including already-revealed context words!)
        // If an earlier verse has 0 revealed words yet, require starting from its very first word (startW === 0).
        const maxStartW = vg.hasRevealed ? vWords.length : 1;
        for (let startW = 0; startW < maxStartW; startW++) {
          let wIdx = startW;
          let sIdx = 0;
          let matchedTotal = 0;
          let hiddenHits: string[] = [];
          let lastS = -1;
          let consecutiveMisses = 0;

          while (sIdx < segToks.length && wIdx < vWords.length) {
            const sp = segToks[sIdx];
            const nextSp = sIdx + 1 < segToks.length ? segToks[sIdx + 1] : null;
            const tw = vWords[wIdx];

            if (tw.muqattaatSequence) {
              const muq = matchMuqattaatTokens(segToks, sIdx, tw);
              if (muq > 0) {
                matchedTotal++;
                if (remainingHidden.has(tw.key)) hiddenHits.push(tw.key);
                lastS = sIdx + muq - 1;
                sIdx += muq;
                wIdx++;
                consecutiveMisses = 0;
                continue;
              }
            }

            if (nextSp && matchesTwoSpokenToOneTarget(sp, nextSp, tw, 0)) {
              matchedTotal++;
              if (remainingHidden.has(tw.key)) hiddenHits.push(tw.key);
              lastS = sIdx + 1;
              sIdx += 2;
              wIdx++;
              consecutiveMisses = 0;
              continue;
            }

            const { score, maxLen } = bestVariantPairScore(sp, tw.singleVariants);
            if (isAcceptableWordMatch(score, maxLen, 0)) {
              matchedTotal++;
              if (remainingHidden.has(tw.key)) hiddenHits.push(tw.key);
              lastS = sIdx;
              sIdx++;
              wIdx++;
              consecutiveMisses = 0;
              continue;
            }

            if (
              wIdx + 1 < vWords.length &&
              matchesOneSpokenToTwoTargets(sp, tw, vWords[wIdx + 1], 0)
            ) {
              matchedTotal += 2;
              if (remainingHidden.has(tw.key)) hiddenHits.push(tw.key);
              if (remainingHidden.has(vWords[wIdx + 1].key)) hiddenHits.push(vWords[wIdx + 1].key);
              lastS = sIdx;
              sIdx++;
              wIdx += 2;
              consecutiveMisses = 0;
              continue;
            }

            // Allow skipping 1 verse word if the next verse word matches strongly (without unlocking skipped word)
            if (matchedTotal > 0 && wIdx + 1 < vWords.length) {
              const la = bestVariantPairScore(sp, vWords[wIdx + 1].singleVariants);
              if (isAcceptableWordMatch(la.score, la.maxLen, 1)) {
                matchedTotal++;
                if (remainingHidden.has(vWords[wIdx + 1].key)) hiddenHits.push(vWords[wIdx + 1].key);
                lastS = sIdx;
                sIdx++;
                wIdx += 2;
                consecutiveMisses = 0;
                continue;
              }
            }

            if (matchedTotal === 0) {
              break;
            }
            consecutiveMisses++;
            if (consecutiveMisses > 1) break;
            sIdx++;
          }

          if (
            hiddenHits.length > 0 &&
            (hiddenHits.length > bestHiddenHits.length ||
              (hiddenHits.length === bestHiddenHits.length && matchedTotal > bestMatchCount))
          ) {
            bestMatchCount = matchedTotal;
            bestHiddenHits = hiddenHits;
            bestEndS = lastS;
          }
        }

        // Strict verification: require either a genuine >=2-word repeat of the verse/phrase
        // OR (when user spoke just 1 isolated correction word for a recent verse) a very strict single-word match.
        let accept = bestHiddenHits.length > 0 && bestMatchCount >= 2;
        if (!accept && bestHiddenHits.length === 1 && segToks.length === 1 && isRecentVerse) {
          const targetWord = vWords.find((w) => w.key === bestHiddenHits[0]);
          if (targetWord) {
            const check = bestVariantPairScore(segToks[0], targetWord.singleVariants);
            if (check.maxLen >= 3 && check.score >= 0.85) {
              accept = true;
            }
          }
        }

        if (accept) {
          for (const k of bestHiddenHits) {
            if (remainingHidden.has(k)) {
              remainingHidden.delete(k);
              revealedKeys.push(k);
            }
          }
          if (bestEndS >= 0) {
            consumedMax = Math.max(consumedMax, seg.startS + bestEndS + 1);
          }
        }
      }
    }

    return { revealedKeys, consumedMax };
  };

  // Attempt 1: Match strictly from the active cursor
  const direct = runFromCursor(initialCursor);
  // Also rescan earlier/current incomplete verses on the active page in case the learner repeated
  // an earlier verse to fill a skipped/hidden word (respecting strict Same-Ayah-Locking: never scans future verses!)
  const repeatRescan = rescanIncompleteEarlierVerses(
    initialCursor,
    direct.remainingHidden,
    direct.consumedSpokenIndices,
  );

  const combinedRevealed = [...repeatRescan.revealedKeys, ...direct.revealedKeys];
  if (combinedRevealed.length > 0) {
    const finalCursor =
      direct.revealedKeys.length > 0
        ? direct.nextCursorIndex
        : findNextHiddenIndex(pageWords, direct.remainingHidden, initialCursor);
    return {
      revealedKeys: combinedRevealed,
      nextCursorIndex: finalCursor,
      nextCursorKey: finalCursor < pageWords.length ? pageWords[finalCursor].key : null,
      lastRevealedKey:
        direct.revealedKeys.length > 0
          ? direct.revealedKeys[direct.revealedKeys.length - 1]
          : repeatRescan.revealedKeys[repeatRescan.revealedKeys.length - 1],
      anchoredMidPage: false,
      consumedSpokenCount: Math.max(direct.consumedSpokenCount, repeatRescan.consumedMax),
      totalSpokenCount: spokenTokens.length,
    };
  }

  // Attempt 2: Smart First-Phrase Mid-Page Anchor (ONLY before first lock & strictly within active page)
  if (options.allowInitialAnchor) {
    const uniqueAnchor = findUniqueInitialPageAnchor(spokenTokens, pageWords, hiddenKeySet);
    if (uniqueAnchor !== -1 && uniqueAnchor !== initialCursor) {
      const anchored = runFromCursor(uniqueAnchor);
      if (anchored.revealedKeys.length > 0) {
        return {
          revealedKeys: anchored.revealedKeys,
          nextCursorIndex: anchored.nextCursorIndex,
          nextCursorKey:
            anchored.nextCursorIndex < pageWords.length
              ? pageWords[anchored.nextCursorIndex].key
              : null,
          lastRevealedKey: anchored.revealedKeys[anchored.revealedKeys.length - 1],
          anchoredMidPage: true,
          consumedSpokenCount: anchored.consumedSpokenCount,
          totalSpokenCount: spokenTokens.length,
        };
      }
    }
  }

  return {
    revealedKeys: [],
    nextCursorIndex: initialCursor,
    nextCursorKey: pageWords[initialCursor].key,
    lastRevealedKey: null,
    anchoredMidPage: false,
    consumedSpokenCount: 0,
    totalSpokenCount: spokenTokens.length,
  };
}

/**
 * Convenience wrapper for backwards compatibility in tests & simple callers:
 * treats `hiddenWords` as all hidden words on the active page.
 */
export function matchSpokenAgainstHidden(
  transcript: string,
  hiddenWords: readonly PreparedTargetWord[],
): { revealedKeys: string[]; consumedHiddenCount: number; lastRevealedKey: string | null } {
  const hiddenSet = new Set(hiddenWords.map((w) => w.key));
  const res = matchSpokenOnActivePage(transcript, hiddenWords, hiddenSet, {
    cursorIndex: 0,
    allowInitialAnchor: false,
  });
  return {
    revealedKeys: res.revealedKeys,
    consumedHiddenCount: res.revealedKeys.length,
    lastRevealedKey: res.lastRevealedKey,
  };
}

/**
 * Strips stray punctuation, Latin characters, digits, and tashkeel from Web Speech Arabic
 * so the output drops cleanly into the deterministic no-tashkeel Search input.
 */
export function cleanSpokenArabicForSearch(transcript: string): string {
  const cleaned = transcript
    // Strip tashkeel, tatweel, dagger alif, and Uthmani annotation marks (including U+06E1 sukun)
    // BEFORE replacing non-Arabic separators so words are never split on Uthmani marks!
    .replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/\u0671/g, '\u0627')
    .replace(NON_ARABIC_SEP_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned;
}

export interface PreparedVerseSearchEntry {
  verse: QuranVerse;
  words: PreparedTargetWord[];
  /** Fast inverted lookup set of primary normalized token stems for pre-filtering */
  fastTokenSet: Set<string>;
}

export interface RecitedVerseMatch {
  verse: QuranVerse;
  matchedWords: number;
  spokenLength: number;
  avgSimilarity: number;
  score: number;
  /** Clean no-tashkeel matched phrase from the verse (ideal for Voice Search "Did you mean...?" chips) */
  matchedPhrase: string;
}

/**
 * Pre-builds a fast, deterministic Tashkeel-free phonetic index for all ~6,236 verses
 * of the active Riwaya so Recite-to-Find runs in ~2ms per utterance.
 */
export function buildDatasetVerseSearchIndex(
  verses: readonly QuranVerse[],
): PreparedVerseSearchEntry[] {
  const index: PreparedVerseSearchEntry[] = [];
  for (const verse of verses) {
    const rawToks = tokenizeVerse(verse.text);
    const words: PreparedTargetWord[] = [];
    const fastTokenSet = new Set<string>();
    const vk = `${verse.surah}:${verse.ayah}`;
    let order = 0;
    for (let i = 0; i < rawToks.length; i++) {
      if (!isSearchableToken(rawToks[i])) continue;
      const prepared = prepareTargetWord({
        key: `${vk}:${order}`,
        verseKey: vk,
        rawText: rawToks[i],
      });
      words.push(prepared);
      for (const v of prepared.singleVariants) {
        fastTokenSet.add(v);
        if (v.length >= 3) fastTokenSet.add(v.slice(0, 3));
      }
      for (const [partA, partB] of prepared.splitVariants) {
        for (const a of partA) fastTokenSet.add(a);
        for (const b of partB) fastTokenSet.add(b);
      }
      if (prepared.muqattaatSequence) {
        for (const step of prepared.muqattaatSequence) {
          for (const f of step) fastTokenSet.add(f);
        }
      }
      order++;
    }
    index.push({ verse, words, fastTokenSet });
  }
  return index;
}

function scoreSequentialPhraseInVerse(
  spokenTokens: readonly string[][],
  targetWords: readonly PreparedTargetWord[],
): {
  matchedWords: number;
  avgSimilarity: number;
  spanCoverage: number;
  startTargetIdx: number;
  endTargetIdx: number;
} {
  if (spokenTokens.length === 0 || targetWords.length === 0) {
    return { matchedWords: 0, avgSimilarity: 0, spanCoverage: 0, startTargetIdx: 0, endTargetIdx: 0 };
  }

  let bestMatched = 0;
  let bestAvgSim = 0;
  let bestSpanCov = 0;
  let bestStartT = 0;
  let bestEndT = 0;

  // Slide starting position across target verse words to allow starting mid-verse OR at verse start
  for (let startT = 0; startT < targetWords.length; startT++) {
    let sIdx = 0;
    let tIdx = startT;
    let matched = 0;
    let simSum = 0;
    let consecutiveMisses = 0;
    let lastT = startT;

    while (sIdx < spokenTokens.length && tIdx < targetWords.length) {
      const sp = spokenTokens[sIdx];
      const tw = targetWords[tIdx];
      const single = bestVariantPairScore(sp, tw.singleVariants);
      if (isAcceptableWordMatch(single.score, single.maxLen, 0)) {
        matched++;
        simSum += single.score;
        lastT = tIdx;
        sIdx++;
        tIdx++;
        consecutiveMisses = 0;
        continue;
      }
      // 2 spoken -> 1 Uthmani contraction (e.g. يا ايها -> يأيها)
      if (
        sIdx + 1 < spokenTokens.length &&
        matchesTwoSpokenToOneTarget(sp, spokenTokens[sIdx + 1], tw, 0)
      ) {
        matched++;
        simSum += 0.9;
        lastT = tIdx;
        sIdx += 2;
        tIdx++;
        consecutiveMisses = 0;
        continue;
      }
      // Allow skipping 1 target word if the next target word matches strongly (ASR swallow tolerance)
      if (tIdx + 1 < targetWords.length && matched > 0) {
        const nextSingle = bestVariantPairScore(sp, targetWords[tIdx + 1].singleVariants);
        if (isAcceptableWordMatch(nextSingle.score, nextSingle.maxLen, 1)) {
          matched++;
          simSum += nextSingle.score;
          lastT = tIdx + 1;
          sIdx++;
          tIdx += 2;
          consecutiveMisses = 0;
          continue;
        }
      }
      // Allow skipping 1 noisy spoken token before locking or between words
      consecutiveMisses++;
      if (matched === 0) {
        break;
      }
      if (consecutiveMisses > 1) break;
      sIdx++;
    }

    if (matched > 0) {
      const avgSim = simSum / matched;
      const spanCov = matched / Math.min(spokenTokens.length, targetWords.length);
      if (matched > bestMatched || (matched === bestMatched && avgSim > bestAvgSim)) {
        bestMatched = matched;
        bestAvgSim = avgSim;
        bestSpanCov = spanCov;
        bestStartT = startT;
        bestEndT = lastT;
      }
    }
  }

  return {
    matchedWords: bestMatched,
    avgSimilarity: bestAvgSim,
    spanCoverage: bestSpanCov,
    startTargetIdx: bestStartT,
    endTargetIdx: bestEndT,
  };
}

/**
 * Parses ALL ~6,236 verses of the active Riwaya and returns the top close verse matches
 * for a spoken Arabic phrase — enabling "Did you mean...?" disambiguation when multiple
 * Mutashabihat verses match (in Hifz Recite-to-Find) or when Voice Search returns 0 exact hits!
 */
export function findTopRecitedVersesInDataset(
  transcript: string,
  index: readonly PreparedVerseSearchEntry[],
  preferredPage?: number,
  maxResults = 6,
  options?: { allowRelaxedTwoWord?: boolean },
): RecitedVerseMatch[] {
  const spoken = tokenizeSpokenArabic(transcript);
  if (spoken.length < 2) return [];

  const windowSpoken = spoken.length > 10 ? spoken.slice(-10) : spoken;
  const spokenStems = new Set<string>();
  for (const forms of windowSpoken) {
    for (const f of forms) {
      spokenStems.add(f);
      if (f.length >= 3) spokenStems.add(f.slice(0, 3));
    }
  }

  const rawCandidates: Array<{ match: RecitedVerseMatch; dist: number }> = [];

  for (const entry of index) {
    let stemHits = 0;
    for (const st of spokenStems) {
      if (entry.fastTokenSet.has(st)) {
        stemHits++;
        if (stemHits >= 2) break;
      }
    }
    if (stemHits < 2) continue;

    let bestLocal = scoreSequentialPhraseInVerse(windowSpoken, entry.words);
    if (windowSpoken.length >= 5) {
      const tail = windowSpoken.slice(-4);
      const tailRes = scoreSequentialPhraseInVerse(tail, entry.words);
      if (tailRes.matchedWords >= 3 && tailRes.avgSimilarity > bestLocal.avgSimilarity) {
        bestLocal = tailRes;
      }
    }

    const isShortFullVerse =
      entry.words.length <= 3 &&
      bestLocal.matchedWords === entry.words.length &&
      bestLocal.avgSimilarity >= 0.88 &&
      windowSpoken.length >= 2;
    const isStrongPhrase = bestLocal.matchedWords >= 3 && bestLocal.avgSimilarity >= 0.78;
    const isRelaxedTwoWord =
      Boolean(options?.allowRelaxedTwoWord) &&
      bestLocal.matchedWords >= 2 &&
      bestLocal.avgSimilarity >= 0.8;

    if (!isShortFullVerse && !isStrongPhrase && !isRelaxedTwoWord) continue;

    // Pure phrase-match score (no large short-verse bias so Mutashabihat in longer verses stay on equal footing!)
    const score = bestLocal.matchedWords * 1.0 + bestLocal.avgSimilarity * 1.2;
    const exactFullBonus = bestLocal.matchedWords === entry.words.length ? 1 : 0;

    const slice = entry.words.slice(bestLocal.startTargetIdx, bestLocal.endTargetIdx + 1);
    const matchedPhrase = cleanSpokenArabicForSearch(slice.map((w) => w.rawText).join(' '));
    const dist =
      preferredPage !== undefined ? Math.abs(entry.verse.page - preferredPage) : 0;

    rawCandidates.push({
      match: {
        verse: entry.verse,
        matchedWords: bestLocal.matchedWords,
        spokenLength: windowSpoken.length,
        avgSimilarity: bestLocal.avgSimilarity,
        score,
        matchedPhrase,
      },
      dist,
      exactFullBonus,
    } as { match: RecitedVerseMatch; dist: number; exactFullBonus: number });
  }

  if (rawCandidates.length === 0) return [];

  const typedCandidates = rawCandidates as Array<{
    match: RecitedVerseMatch;
    dist: number;
    exactFullBonus: number;
  }>;

  typedCandidates.sort((a, b) => {
    if (Math.abs(b.match.score - a.match.score) > 0.08) {
      return b.match.score - a.match.score;
    }
    if (b.exactFullBonus !== a.exactFullBonus) return b.exactFullBonus - a.exactFullBonus;
    if (preferredPage !== undefined && a.dist !== b.dist) return a.dist - b.dist;
    if (a.match.verse.surah !== b.match.verse.surah) {
      return a.match.verse.surah - b.match.verse.surah;
    }
    return a.match.verse.ayah - b.match.verse.ayah;
  });

  const topScore = typedCandidates[0].match.score;
  const filtered = typedCandidates
    .filter((c) => c.match.score >= topScore - 0.55)
    .map((c) => c.match);

  return maxResults > 0 ? filtered.slice(0, maxResults) : filtered;
}

/**
 * Finds the single best matching Quranic verse anywhere in the active Riwaya from a spoken phrase.
 */
export function findRecitedVerseInDataset(
  transcript: string,
  index: readonly PreparedVerseSearchEntry[],
  preferredPage?: number,
): RecitedVerseMatch | null {
  const top = findTopRecitedVersesInDataset(transcript, index, preferredPage, 1);
  return top[0] ?? null;
}

const vocabCacheByIndex = new WeakMap<
  readonly PreparedVerseSearchEntry[],
  Array<{ norm: string; clean: string; freq: number }>
>();

function getIndexVocabulary(
  index: readonly PreparedVerseSearchEntry[],
): Array<{ norm: string; clean: string; freq: number }> {
  const cached = vocabCacheByIndex.get(index);
  if (cached) return cached;
  const map = new Map<string, { norm: string; clean: string; freq: number }>();
  for (const entry of index) {
    for (const w of entry.words) {
      const norm = w.singleVariants[0];
      if (!norm || norm.length < 2) continue;
      const clean = cleanSpokenArabicForSearch(w.rawText);
      if (!clean) continue;
      const existing = map.get(norm);
      if (existing) {
        existing.freq++;
      } else {
        map.set(norm, { norm, clean, freq: 1 });
      }
    }
  }
  const list = [...map.values()];
  vocabCacheByIndex.set(index, list);
  return list;
}

/**
 * Extrapolates approximate Quranic search suggestions across ALL ~6,236 verses when a normal
 * or voice Search returns 0 exact hits (handles both 1-word typos and multi-word fuzzy phrases).
 */
export function findApproximateSearchSuggestions(
  rawQuery: string,
  index: readonly PreparedVerseSearchEntry[],
  maxResults = 6,
): string[] {
  const spoken = tokenizeSpokenArabic(rawQuery);
  if (spoken.length === 0) return [];

  // Case 1: Single Arabic word with a typo or ASR slip -> fuzzy Levenshtein lookup over Quran vocabulary
  if (spoken.length === 1) {
    const queryForms = spoken[0];
    if (!queryForms || queryForms.length === 0) return [];
    const qLen = queryForms[0].length;
    if (qLen < 2) return [];
    const vocab = getIndexVocabulary(index);
    const scored: Array<{ clean: string; score: number; freq: number }> = [];
    const minSim = qLen <= 3 ? 0.66 : 0.7;

    for (const item of vocab) {
      if (Math.abs(item.norm.length - qLen) > 2) continue;
      let bestSim = 0;
      for (const qf of queryForms) {
        const s = normalizedSimilarity(qf, item.norm);
        if (s > bestSim) bestSim = s;
      }
      if (bestSim >= minSim && bestSim < 1.0) {
        scored.push({ clean: item.clean, score: bestSim, freq: item.freq });
      } else if (bestSim === 1.0) {
        scored.push({ clean: item.clean, score: 1.0, freq: item.freq });
      }
    }

    scored.sort((a, b) =>
      Math.abs(b.score - a.score) > 0.04 ? b.score - a.score : b.freq - a.freq,
    );
    const seen = new Set<string>();
    const out: string[] = [];
    for (const s of scored) {
      if (seen.has(s.clean)) continue;
      seen.add(s.clean);
      out.push(s.clean);
      if (maxResults > 0 && out.length >= maxResults) break;
    }
    return out;
  }

  // Case 2: Multi-word phrase with 0 exact hits -> relaxed approximate scan across ALL 6,236 verses
  const windowSpoken = spoken.length > 8 ? spoken.slice(0, 8) : spoken;
  const spokenStems = new Set<string>();
  for (const forms of windowSpoken) {
    for (const f of forms) {
      spokenStems.add(f);
      if (f.length >= 3) spokenStems.add(f.slice(0, 3));
    }
  }

  const phraseCandidates: Array<{ phrase: string; score: number }> = [];
  const minMatched = Math.max(2, Math.ceil(windowSpoken.length * 0.6));

  for (const entry of index) {
    let stemHits = 0;
    for (const st of spokenStems) {
      if (entry.fastTokenSet.has(st)) {
        stemHits++;
        if (stemHits >= 1) break;
      }
    }
    if (stemHits < 1) continue;

    const local = scoreSequentialPhraseInVerse(windowSpoken, entry.words);
    if (local.matchedWords < minMatched || local.avgSimilarity < 0.72) continue;

    const slice = entry.words.slice(local.startTargetIdx, local.endTargetIdx + 1);
    const phrase = cleanSpokenArabicForSearch(slice.map((w) => w.rawText).join(' '));
    if (!phrase) continue;
    const score = local.matchedWords * 1.0 + local.avgSimilarity * 1.2;
    phraseCandidates.push({ phrase, score });
  }

  phraseCandidates.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const out: string[] = [];
  const cleanRaw = cleanSpokenArabicForSearch(rawQuery);
  for (const c of phraseCandidates) {
    if (c.phrase === cleanRaw || seen.has(c.phrase)) continue;
    seen.add(c.phrase);
    out.push(c.phrase);
    if (maxResults > 0 && out.length >= maxResults) break;
  }
  return out;
}

export interface QuizVoiceEvalResult {
  matched: boolean;
  matchedWords: number;
  totalWords: number;
  coverage: number;
  avgSimilarity: number;
  /** Exact token indices in `tokenizeVerse(targetVerse.text)` that were strictly recognized */
  revealedTokenIndices: number[];
}

function isStrictQuizWordMatch(score: number, maxLen: number, isLookahead: boolean): boolean {
  if (isLookahead) {
    if (maxLen <= 2) return false;
    if (maxLen === 3) return score >= 0.9;
    return score >= 0.85;
  }
  if (maxLen <= 2) return score >= 1.0;
  if (maxLen === 3) return score >= 0.85;
  return score >= 0.8;
}

function runOrderedQuizPass(
  spokenTokens: readonly string[][],
  startS: number,
  targetEntries: ReadonlyArray<{ prepared: PreparedTargetWord; rawTokenIdx: number }>,
  startT: number,
): {
  matchedTargets: Map<number, number>; // targetIndex -> best similarity
  consumedSpoken: Set<number>;
  lastMatchedTargetIdx: number;
} {
  const total = targetEntries.length;
  const matchedTargets = new Map<number, number>();
  const consumedSpoken = new Set<number>();
  let sIdx = startS;
  let tIdx = startT;
  let lastMatchedTargetIdx = -1;

  while (sIdx < spokenTokens.length && tIdx < total) {
    const sp = spokenTokens[sIdx];
    const { prepared: tw } = targetEntries[tIdx];

    // 0. Muqatta'at sequence check (e.g. الم -> ألف لام ميم)
    if (tw.muqattaatSequence) {
      const muq = matchMuqattaatTokens(spokenTokens, sIdx, tw);
      if (muq > 0) {
        matchedTargets.set(tIdx, Math.max(matchedTargets.get(tIdx) ?? 0, 0.95));
        for (let k = sIdx; k < sIdx + muq; k++) consumedSpoken.add(k);
        lastMatchedTargetIdx = tIdx;
        sIdx += muq;
        tIdx++;
        continue;
      }
    }

    // 1. Direct 1-to-1 strict match at tIdx
    const direct = bestVariantPairScore(sp, tw.singleVariants);
    if (isStrictQuizWordMatch(direct.score, direct.maxLen, false)) {
      matchedTargets.set(tIdx, Math.max(matchedTargets.get(tIdx) ?? 0, direct.score));
      consumedSpoken.add(sIdx);
      lastMatchedTargetIdx = tIdx;
      sIdx++;
      tIdx++;
      continue;
    }

    // 2. 2 spoken -> 1 Uthmani contraction (e.g. يا ايها -> يأيها)
    if (
      sIdx + 1 < spokenTokens.length &&
      matchesTwoSpokenToOneTarget(sp, spokenTokens[sIdx + 1], tw, 0)
    ) {
      matchedTargets.set(tIdx, Math.max(matchedTargets.get(tIdx) ?? 0, 0.9));
      consumedSpoken.add(sIdx);
      consumedSpoken.add(sIdx + 1);
      lastMatchedTargetIdx = tIdx;
      sIdx += 2;
      tIdx++;
      continue;
    }

    // 3. 1 spoken -> 2 adjacent targets (e.g. يايها -> يا ايها)
    if (
      tIdx + 1 < total &&
      matchesOneSpokenToTwoTargets(sp, tw, targetEntries[tIdx + 1].prepared, 0)
    ) {
      matchedTargets.set(tIdx, Math.max(matchedTargets.get(tIdx) ?? 0, 0.9));
      matchedTargets.set(tIdx + 1, Math.max(matchedTargets.get(tIdx + 1) ?? 0, 0.9));
      consumedSpoken.add(sIdx);
      lastMatchedTargetIdx = tIdx + 1;
      sIdx++;
      tIdx += 2;
      continue;
    }

    // 4. Strict 1-word lookahead (allows skipping a single missed word WITHOUT revealing the skipped word!)
    if (tIdx + 1 < total) {
      const nextEntry = targetEntries[tIdx + 1];
      const la = bestVariantPairScore(sp, nextEntry.prepared.singleVariants);
      if (isStrictQuizWordMatch(la.score, la.maxLen, true)) {
        matchedTargets.set(tIdx + 1, Math.max(matchedTargets.get(tIdx + 1) ?? 0, la.score));
        consumedSpoken.add(sIdx);
        lastMatchedTargetIdx = tIdx + 1;
        sIdx++;
        tIdx += 2;
        continue;
      }
    }

    // Otherwise skip this noisy spoken token
    sIdx++;
  }

  return { matchedTargets, consumedSpoken, lastMatchedTargetIdx };
}

function evaluateQuizAgainstSlice(
  spokenTokens: readonly string[][],
  targetEntries: ReadonlyArray<{ prepared: PreparedTargetWord; rawTokenIdx: number }>,
): QuizVoiceEvalResult {
  const total = targetEntries.length;
  if (total === 0 || spokenTokens.length === 0) {
    return {
      matched: false,
      matchedWords: 0,
      totalWords: total,
      coverage: 0,
      avgSimilarity: 0,
      revealedTokenIndices: [],
    };
  }

  // Pass 1: Strict ordered word-by-word alignment from start of verse
  const pass1 = runOrderedQuizPass(spokenTokens, 0, targetEntries, 0);
  const mergedTargets = new Map<number, number>(pass1.matchedTargets);
  const allConsumed = new Set<number>(pass1.consumedSpoken);
  let lastMatchedTargetIdx = pass1.lastMatchedTargetIdx;

  // Pass 2 (Repeat Rescan): If >= 1 word was missed and the learner repeated the verse
  // (either full repeat from word 0 or repeating a phrase containing the missed word),
  // rescan unconsumed spoken tokens and merge newly heard words!
  if (mergedTargets.size < total && allConsumed.size < spokenTokens.length) {
    // 2a. Check for full-verse repeat starting at any unconsumed spoken token that matches targetEntries[0]
    for (let s = 0; s < spokenTokens.length && mergedTargets.size < total; s++) {
      if (allConsumed.has(s)) continue;
      const firstCheck = bestVariantPairScore(spokenTokens[s], targetEntries[0].prepared.singleVariants);
      const isMuqStart =
        Boolean(targetEntries[0].prepared.muqattaatSequence) &&
        matchMuqattaatTokens(spokenTokens, s, targetEntries[0].prepared) > 0;
      if (isMuqStart || isStrictQuizWordMatch(firstCheck.score, firstCheck.maxLen, false)) {
        const repeatPass = runOrderedQuizPass(spokenTokens, s, targetEntries, 0);
        if (repeatPass.matchedTargets.size >= 2 || repeatPass.matchedTargets.size === total) {
          for (const [ti, sc] of repeatPass.matchedTargets) {
            mergedTargets.set(ti, Math.max(mergedTargets.get(ti) ?? 0, sc));
            if (ti > lastMatchedTargetIdx) lastMatchedTargetIdx = ti;
          }
          for (const ci of repeatPass.consumedSpoken) allConsumed.add(ci);
        }
      }
    }

    // 2b. Check for partial-phrase or isolated-word repeat of any still-missing word(s)
    if (mergedTargets.size < total) {
      const missingIndices: number[] = [];
      for (let ti = 0; ti < total; ti++) {
        if (!mergedTargets.has(ti)) missingIndices.push(ti);
      }

      for (let s = 0; s < spokenTokens.length && mergedTargets.size < total; s++) {
        if (allConsumed.has(s)) continue;
        for (const mIdx of missingIndices) {
          if (mergedTargets.has(mIdx)) continue;
          const anchorT = Math.max(0, mIdx - 1);
          const subPass = runOrderedQuizPass(spokenTokens, s, targetEntries, anchorT);
          if (subPass.matchedTargets.has(mIdx)) {
            const unlocksWithContext = subPass.matchedTargets.size >= 2;
            const singleScore = subPass.matchedTargets.get(mIdx) ?? 0;
            const targetMaxLen = targetEntries[mIdx].prepared.singleVariants[0]?.length ?? 0;
            const isStrictSingleTail =
              s >= spokenTokens.length - 2 && targetMaxLen >= 3 && singleScore >= 0.85;
            if (unlocksWithContext || isStrictSingleTail) {
              for (const [ti, sc] of subPass.matchedTargets) {
                mergedTargets.set(ti, Math.max(mergedTargets.get(ti) ?? 0, sc));
                if (ti > lastMatchedTargetIdx) lastMatchedTargetIdx = ti;
              }
              for (const ci of subPass.consumedSpoken) allConsumed.add(ci);
            }
          }
        }
      }
    }
  }

  const matchedWords = mergedTargets.size;
  let simSum = 0;
  const revealedTokenIndices: number[] = [];
  for (let ti = 0; ti < total; ti++) {
    const sc = mergedTargets.get(ti);
    if (sc !== undefined) {
      simSum += sc;
      revealedTokenIndices.push(targetEntries[ti].rawTokenIdx);
    }
  }

  const coverage = matchedWords / total;
  const avgSimilarity = matchedWords > 0 ? simSum / matchedWords : 0;
  const reachedEnding = total < 4 || lastMatchedTargetIdx >= total - 2;

  // Strict full-verse completion check: every word (or >= 90% on long 10+ word verses) must be recognized!
  const matched =
    total < 10
      ? matchedWords === total && avgSimilarity >= 0.82
      : coverage >= 0.9 && avgSimilarity >= 0.8 && reachedEnding;

  return {
    matched,
    matchedWords,
    totalWords: total,
    coverage,
    avgSimilarity,
    revealedTokenIndices,
  };
}

// Well-known alternate Arabic Surah names & Muqatta'at spoken forms for Surah Order Voice Quiz
const SURAH_SPOKEN_ALIASES: Record<number, string[]> = {
  1: ['الفاتحه', 'فاتحه', 'ام الكتاب'],
  9: ['التوبه', 'براءه', 'براه'],
  17: ['الاسراء', 'اسراء', 'بني اسرائيل'],
  20: ['طه', 'طاها', 'طا ها', 'طاء هاء'],
  36: ['يس', 'ياسين', 'يا سين', 'ياء سين'],
  38: ['ص', 'صاد', 'صاض'],
  40: ['غافر', 'المؤمن'],
  41: ['فصلت'],
  50: ['ق', 'قاف'],
  94: ['الشرح', 'الانشراح', 'الم نشرح'],
  111: ['المسد', 'اللهب', 'تبت'],
  112: ['الاخلاص', 'اخلاص', 'التوحيد'],
};

function normalizeSurahNameTokens(raw: string): string[] {
  const toks = tokenizeSpokenArabic(raw);
  const primaries = toks.map((forms) => forms[0] ?? '').filter(Boolean);
  // Drop optional spoken prefix "سورة" / "سوره"
  if (primaries.length > 1 && (primaries[0] === 'سوره' || primaries[0] === 'سورة')) {
    return primaries.slice(1);
  }
  return primaries;
}

/**
 * Deterministically checks whether a spoken Arabic transcript names the target Surah
 * (strips optional "سورة", handles Alif/Hamza/Ta-Marbuta/Alif-Maqsura, Muqatta'at names
 * like يس/طه/ص/ق, and classic Surah aliases like الشرح/الانشراح, المسد/اللهب).
 */
export function matchSpokenSurahName(
  transcript: string,
  surahNumber: number,
  nameAr: string,
): boolean {
  const spoken = normalizeSurahNameTokens(transcript);
  if (spoken.length === 0) return false;

  const candidatePhrases: string[][] = [];
  const canonical = normalizeSurahNameTokens(nameAr);
  if (canonical.length > 0) {
    candidatePhrases.push(canonical);
    // Also accept dropping leading definite article "ال" (e.g. "بقرة" for "البقرة")
    if (canonical.length === 1 && canonical[0].startsWith('ال') && canonical[0].length >= 4) {
      candidatePhrases.push([canonical[0].slice(2)]);
    }
  }
  for (const alias of SURAH_SPOKEN_ALIASES[surahNumber] ?? []) {
    const norm = normalizeSurahNameTokens(alias);
    if (norm.length > 0) candidatePhrases.push(norm);
  }

  for (const cand of candidatePhrases) {
    const len = cand.length;
    if (len === 0) continue;

    // 1. Sliding window match over spoken tokens (handles "سورة البقرة", "امم سورة آل عمران", etc.)
    for (let i = 0; i + len <= spoken.length; i++) {
      let ok = true;
      for (let j = 0; j < len; j++) {
        const s = spoken[i + j];
        const c = cand[j];
        const maxLen = Math.max(s.length, c.length);
        const sim = normalizedSimilarity(s, c);
        const minSim = maxLen <= 2 ? 1.0 : maxLen === 3 ? 0.85 : 0.78;
        if (sim < minSim) {
          ok = false;
          break;
        }
      }
      if (ok) return true;
    }

    // 2. Joined comparison (e.g. "ال عمران" vs "العمران" or "يا سين" vs "ياسين")
    const joinedCand = cand.join('');
    if (joinedCand.length >= 3) {
      const tailWindow = spoken.slice(-Math.min(3, spoken.length)).join('');
      const sim = normalizedSimilarity(tailWindow, joinedCand);
      if (sim >= (joinedCand.length <= 3 ? 0.9 : 0.8)) return true;
      for (const tok of spoken) {
        if (normalizedSimilarity(tok, joinedCand) >= (joinedCand.length <= 3 ? 0.9 : 0.8)) {
          return true;
        }
      }
    }
  }

  return false;
}

/**
 * Verifies a spoken Quiz recitation word-by-word against the expected target verse.
 * Strictly reveals ONLY words closely matching the recitation, leaving missed/mispronounced
 * words covered so the learner sees exact gaps before deciding "Got it" vs "Practice Again".
 */
export function evaluateQuizVoiceRecitation(
  transcript: string,
  targetVerse: QuranVerse,
  starterSkipCount = 0,
): QuizVoiceEvalResult {
  const spoken = tokenizeSpokenArabic(transcript);
  const rawToks = tokenizeVerse(targetVerse.text);
  const vk = `${targetVerse.surah}:${targetVerse.ayah}`;
  const targetEntries: Array<{ prepared: PreparedTargetWord; rawTokenIdx: number }> = [];
  let order = 0;
  for (let i = 0; i < rawToks.length; i++) {
    if (!isSearchableToken(rawToks[i])) continue;
    targetEntries.push({
      rawTokenIdx: i,
      prepared: prepareTargetWord({
        key: `${vk}:${order}`,
        verseKey: vk,
        rawText: rawToks[i],
      }),
    });
    order++;
  }

  const fullRes = evaluateQuizAgainstSlice(spoken, targetEntries);
  if (fullRes.matched) return fullRes;

  // In "From Start" mode when a starter hint is shown, the user may continue right after the hint words
  if (starterSkipCount > 0 && targetEntries.length - starterSkipCount >= 2) {
    const starterIndices = targetEntries.slice(0, starterSkipCount).map((e) => e.rawTokenIdx);
    const tailRes = evaluateQuizAgainstSlice(spoken, targetEntries.slice(starterSkipCount));
    if (tailRes.matched || tailRes.matchedWords > fullRes.matchedWords) {
      return {
        ...tailRes,
        revealedTokenIndices: Array.from(
          new Set([...starterIndices, ...tailRes.revealedTokenIndices]),
        ).sort((a, b) => a - b),
      };
    }
  }

  return fullRes;
}
