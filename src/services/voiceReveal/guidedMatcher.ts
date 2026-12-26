import {
  expandTolerantToken,
  normalizeTolerantQueryToken,
  type TolerantNormConfig,
} from '../../search/arabicNormalize.ts';
import type { VoiceRevealWordItem } from './types.ts';

const VOICE_NORM_CFG: TolerantNormConfig = {
  normalizeTaMarbuta: true,
  normalizeAlifMaqsura: true,
};

const LOOKAHEAD_WINDOW = 4; // Compare against next 4 hidden words (offsets 0, 1, 2, 3)

// Strip punctuation, Latin letters, numerals, and Quranic stop marks from ASR transcript
const NON_ARABIC_SEP_RE = /[^\u0621-\u064A\u064B-\u065F\u0670\u0671\u06CC\u06D2\u06E5-\u06E8\s]+/g;

export interface PreparedTargetWord {
  key: string;
  verseKey: string;
  rawText: string;
  /** Single-token normalized variants (e.g. ['الصلاه', 'الصلوه', 'الصلواه']) */
  singleVariants: string[];
  /** Optional 2-token split variants for Uthmani contractions (e.g. يَـٰٓأَيُّهَا -> [['يا'], ['ايها']]) */
  splitVariants: Array<[string[], string[]]>;
}

export interface GuidedMatchResult {
  /** Keys of hidden words to reveal (including auto-catchup skipped words) */
  revealedKeys: string[];
  /** Number of hidden words consumed from the front of the hidden list */
  consumedHiddenCount: number;
  /** Last matched word key (for smooth auto-scroll) */
  lastRevealedKey: string | null;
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
 * Adds a hamza-elided variant (e.g. سماء -> سما, شيء -> شي, هؤلاء -> هولا)
 * which frequently occurs in Warsh recitation and Arabic ASR outputs.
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
    // Common trailing silent alif after plural waw (e.g. امنوا <-> امنو)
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

  return {
    key: item.key,
    verseKey: item.verseKey,
    rawText: item.rawText,
    singleVariants: addPhoneticVariants(singles),
    splitVariants: splits,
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

/**
 * Returns the best normalized similarity between any spoken variant and any target variant,
 * along with the effective maxLen of the best-matching pair.
 */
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

/**
 * Decides whether a spoken word matches a target word at a given lookahead offset.
 * - Direct next word (offset = 0):
 *     len <= 2 -> exact (1.0)
 *     len === 3 -> >= 0.75 (exact for 3-vs-3, allows 3-vs-4 like ملك <-> مالك)
 *     len >= 4 -> >= 0.70 (tolerates Warsh/Tajweed/ASR minor consonant differences)
 * - Lookahead jump (offset = 1..2):
 *     len <= 2 -> blocked alone (requires 2-word confirmation to avoid skipping on في/من/لا)
 *     len === 3 -> >= 0.80
 *     len >= 4 -> >= 0.74
 * - Far lookahead (offset = 3):
 *     len >= 4 and >= 0.78
 */
function isAcceptableWordMatch(
  score: number,
  maxLen: number,
  offset: number,
): boolean {
  if (offset === 0) {
    if (maxLen <= 2) return score >= 1.0;
    if (maxLen === 3) return score >= 0.75;
    return score >= 0.7;
  }
  if (offset <= 2) {
    if (maxLen <= 2) return false;
    if (maxLen === 3) return score >= 0.8;
    return score >= 0.74;
  }
  // offset === 3
  return maxLen >= 4 && score >= 0.78;
}

/**
 * Checks if two consecutive spoken tokens match a contracted Uthmani target word
 * (e.g. spoken "يا أيها" -> target "يَـٰٓأَيُّهَا" or spoken "و ما" -> target "وَمَا").
 */
function matchesTwoSpokenToOneTarget(
  spoken1: readonly string[],
  spoken2: readonly string[],
  target: PreparedTargetWord,
  offset: number,
): boolean {
  // Check explicit Uthmani split paths (e.g. ['يا'] + ['ايها'])
  for (const [partA, partB] of target.splitVariants) {
    const a = bestVariantPairScore(spoken1, partA);
    const b = bestVariantPairScore(spoken2, partB);
    if (a.score >= 0.85 && isAcceptableWordMatch(b.score, b.maxLen, offset)) {
      return true;
    }
  }

  // Check direct concatenation (e.g. spoken "و" + "الذين" -> target "والذين")
  const combined: string[] = [];
  for (const s1 of spoken1) {
    for (const s2 of spoken2) {
      if (combined.length < 16) combined.push(s1 + s2);
    }
  }
  const combScore = bestVariantPairScore(combined, target.singleVariants);
  return combScore.maxLen >= 4 && isAcceptableWordMatch(combScore.score, combScore.maxLen, offset);
}

/**
 * Checks if one spoken token matches two consecutive target words merged by ASR
 * (e.g. spoken "ألا" -> target "أَن" + "لَّا", spoken "فيما" -> target "فِي" + "مَا").
 */
function matchesOneSpokenToTwoTargets(
  spoken: readonly string[],
  target1: PreparedTargetWord,
  target2: PreparedTargetWord,
  offset: number,
): boolean {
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
 * Deterministic Guided-Alignment Matcher.
 *
 * Given an ASR transcript string and the ordered list of currently HIDDEN Mushaf words
 * starting from the user's current position, determines which words should be revealed.
 *
 * Features:
 * - Tolerant no-tashkeel Imla'i normalization (shared with Tathbit's deterministic search)
 * - 3–4 word lookahead with automatic catchup of skipped words
 * - 2-to-1 and 1-to-2 Uthmani contraction alignment (e.g., يا أيها ↔ يَـٰٓأَيُّهَا)
 * - Strict short-word protection against accidental jumps
 * - Zero error marking: unmatched speech is simply ignored gracefully
 */
export function matchSpokenAgainstHidden(
  transcript: string,
  hiddenWords: readonly PreparedTargetWord[],
  lookahead: number = LOOKAHEAD_WINDOW,
): GuidedMatchResult {
  if (!transcript || hiddenWords.length === 0) {
    return { revealedKeys: [], consumedHiddenCount: 0, lastRevealedKey: null };
  }

  const spokenTokens = tokenizeSpokenArabic(transcript);
  if (spokenTokens.length === 0) {
    return { revealedKeys: [], consumedHiddenCount: 0, lastRevealedKey: null };
  }

  const maxLookahead = Math.max(1, Math.min(lookahead, 5));
  const revealedKeys: string[] = [];
  let hiddenCursor = 0;

  const revealUpTo = (targetIdx: number) => {
    for (let k = hiddenCursor; k <= targetIdx && k < hiddenWords.length; k++) {
      revealedKeys.push(hiddenWords[k].key);
    }
    hiddenCursor = Math.min(hiddenWords.length, targetIdx + 1);
  };

  for (let sIdx = 0; sIdx < spokenTokens.length && hiddenCursor < hiddenWords.length; sIdx++) {
    const sForms = spokenTokens[sIdx];
    const nextSForms = sIdx + 1 < spokenTokens.length ? spokenTokens[sIdx + 1] : null;
    const windowEnd = Math.min(hiddenWords.length, hiddenCursor + maxLookahead);

    let matched = false;

    // 1. Check offsets 0 .. maxLookahead-1 in strict nearest-first priority
    for (let hIdx = hiddenCursor; hIdx < windowEnd; hIdx++) {
      const offset = hIdx - hiddenCursor;
      const target = hiddenWords[hIdx];

      // 1a. Check 2-spoken -> 1-target contraction first (e.g. "يا أيها" -> "يَـٰٓأَيُّهَا")
      if (nextSForms && matchesTwoSpokenToOneTarget(sForms, nextSForms, target, offset)) {
        revealUpTo(hIdx);
        sIdx += 1; // Consume both spoken tokens
        matched = true;
        break;
      }

      // 1b. Standard 1-spoken -> 1-target match
      const { score, maxLen } = bestVariantPairScore(sForms, target.singleVariants);
      if (isAcceptableWordMatch(score, maxLen, offset)) {
        revealUpTo(hIdx);
        matched = true;
        break;
      }

      // 1c. Short-word lookahead confirmation (offset 1..2): if len <= 2 matches EXACTLY
      //     AND the following spoken token also matches the following target word, accept both!
      if (
        offset >= 1 &&
        offset <= 2 &&
        maxLen <= 2 &&
        score === 1.0 &&
        nextSForms &&
        hIdx + 1 < hiddenWords.length
      ) {
        const nextCheck = bestVariantPairScore(nextSForms, hiddenWords[hIdx + 1].singleVariants);
        if (isAcceptableWordMatch(nextCheck.score, nextCheck.maxLen, 0)) {
          revealUpTo(hIdx + 1);
          sIdx += 1;
          matched = true;
          break;
        }
      }

      // 1d. Check 1-spoken -> 2-targets merged ASR token (e.g. "فيما" -> "فِي" + "مَا")
      if (
        hIdx + 1 < hiddenWords.length &&
        matchesOneSpokenToTwoTargets(sForms, target, hiddenWords[hIdx + 1], offset)
      ) {
        revealUpTo(hIdx + 1);
        matched = true;
        break;
      }
    }

    // If unmatched, silently ignore this spoken token (may be an overlap repeat, breathing, or noise)
    if (!matched) continue;
  }

  return {
    revealedKeys,
    consumedHiddenCount: hiddenCursor,
    lastRevealedKey: revealedKeys.length > 0 ? revealedKeys[revealedKeys.length - 1] : null,
  };
}
