import {
  expandTolerantToken,
  isSearchableToken,
  normalizeTolerantQueryToken,
  tokenizeVerse,
  type TolerantNormConfig,
} from './arabicNormalize.ts';

const DEFAULT_CFG: TolerantNormConfig = {
  normalizeTaMarbuta: true,
  normalizeAlifMaqsura: true,
};

/**
 * Deterministically computes matched raw token indices for a saved `matchedTerm`
 * against any verse text (whether in the active Riwaya or saved snapshot),
 * preserving ligature-safe whole-token highlighting in the Notebook & Print view.
 */
export function computeMatchedTokenIndices(verseText: string, matchedTerm?: string): number[] {
  const trimmed = matchedTerm?.trim();
  if (!trimmed) return [];

  const queryRawTokens = trimmed.split(/\s+/).filter(Boolean);
  const queryVariants = queryRawTokens
    .map((qt) => normalizeTolerantQueryToken(qt, DEFAULT_CFG))
    .filter((v) => v.length > 0);
  if (queryVariants.length === 0) return [];

  const rawTokens = tokenizeVerse(verseText);
  const indexed: Array<{ rawIndex: number; paths: string[][][] }> = [];
  for (let i = 0; i < rawTokens.length; i++) {
    if (!isSearchableToken(rawTokens[i])) continue;
    indexed.push({
      rawIndex: i,
      paths: expandTolerantToken(rawTokens[i], DEFAULT_CFG),
    });
  }

  const qLen = queryVariants.length;
  const matchedRawSet = new Set<number>();

  const matchesSet = (
    cands: string[],
    queries: string[],
    rel: 'contains' | 'exact' | 'starts_with' | 'ends_with',
  ): boolean => {
    for (const q of queries) {
      for (const c of cands) {
        if (rel === 'exact' && c === q) return true;
        if (rel === 'contains' && c.includes(q)) return true;
        if (rel === 'starts_with' && c.startsWith(q)) return true;
        if (rel === 'ends_with' && c.endsWith(q)) return true;
      }
    }
    return false;
  };

  const getRel = (isFirst: boolean, isLast: boolean): 'contains' | 'exact' | 'starts_with' | 'ends_with' => {
    if (qLen === 1) return 'contains';
    if (!isFirst && !isLast) return 'exact';
    return isFirst ? 'ends_with' : 'starts_with';
  };

  const tryFrom = (
    tIdx: number,
    qIdx: number,
    isFirst: boolean,
    acc: number[],
  ): number[] | null => {
    if (qIdx >= qLen) return acc;
    if (tIdx >= indexed.length) return null;

    const tok = indexed[tIdx];
    for (const path of tok.paths) {
      if (path.length === 1) {
        const isLast = qIdx === qLen - 1;
        if (matchesSet(path[0], queryVariants[qIdx], getRel(isFirst, isLast))) {
          const res = tryFrom(tIdx + 1, qIdx + 1, false, [...acc, tok.rawIndex]);
          if (res) return res;
        }
      } else {
        if (qIdx + path.length <= qLen) {
          let ok = true;
          for (let k = 0; k < path.length; k++) {
            const rel = getRel(isFirst && k === 0, qIdx + k === qLen - 1);
            if (!matchesSet(path[k], queryVariants[qIdx + k], rel)) {
              ok = false;
              break;
            }
          }
          if (ok) {
            const res = tryFrom(tIdx + 1, qIdx + path.length, false, [...acc, tok.rawIndex]);
            if (res) return res;
          }
        }
        if (qIdx === qLen - 1 && matchesSet(path[0], queryVariants[qIdx], getRel(isFirst, true))) {
          const res = tryFrom(tIdx + 1, qIdx + 1, false, [...acc, tok.rawIndex]);
          if (res) return res;
        }
        if (isFirst && matchesSet(path[1], queryVariants[qIdx], getRel(true, qIdx === qLen - 1))) {
          const res = tryFrom(tIdx + 1, qIdx + 1, false, [...acc, tok.rawIndex]);
          if (res) return res;
        }
      }
    }
    return null;
  };

  for (let i = 0; i < indexed.length; i++) {
    const matched = tryFrom(i, 0, true, []);
    if (matched) {
      for (const rIdx of matched) matchedRawSet.add(rIdx);
    }
  }

  return [...matchedRawSet].sort((a, b) => a - b);
}
