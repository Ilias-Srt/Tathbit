import {
  expandTolerantToken,
  extractWaqfSigns,
  isSearchableToken,
  normalizeExactTashkeel,
  tokenizeVerse,
} from './arabicNormalize.ts';

export type DiffPrecision = 'words' | 'tashkeel';
export type DiffTokenStatus = 'common' | 'partial' | 'unique';

export interface DiffOptions {
  includeWaqf?: boolean;
}

export interface DiffToken {
  raw: string; // Untouched original Uthmani token (preserves ligatures & Tashkeel)
  status: DiffTokenStatus;
}

export interface DiffVerseInput {
  id: string;
  surah: number;
  ayah: number;
  text: string;
}

export interface DiffVerseResult {
  id: string;
  surah: number;
  ayah: number;
  tokens: DiffToken[];
  commonCount: number;
  diffCount: number;
}

function canonicalKey(rawToken: string, precision: DiffPrecision, includeWaqf: boolean): string {
  // Standalone Waqf / pause token (e.g. "ۖ" or "ۛ" separated by space)
  if (!isSearchableToken(rawToken)) {
    if (includeWaqf) {
      const waqf = extractWaqfSigns(rawToken);
      if (waqf) return `WAQF:${waqf}`;
    }
    return '';
  }
  if (precision === 'tashkeel') {
    return normalizeExactTashkeel(rawToken, includeWaqf);
  }
  const paths = expandTolerantToken(rawToken, {
    normalizeTaMarbuta: true,
    normalizeAlifMaqsura: true,
  });
  const base = paths[0]?.[0]?.[0] ?? rawToken;
  if (includeWaqf) {
    const waqf = extractWaqfSigns(rawToken);
    if (waqf) return `${base}|W:${waqf}`;
  }
  return base;
}

/**
 * Standard exact LCS (Longest Common Subsequence) on two string-key arrays.
 */
function computeLcs(a: string[], b: string[]): string[] {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const seq: string[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      seq.push(a[i]);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }
  return seq;
}

/**
 * Finds the exact aligned indices in `seq` that match the `backbone` subsequence
 * (using DP to prefer tight, natural alignment).
 */
function alignToBackbone(seq: string[], backbone: string[]): Set<number> {
  const matched = new Set<number>();
  if (backbone.length === 0) return matched;

  const m = seq.length;
  const n = backbone.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (seq[i] === backbone[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (seq[i] === backbone[j] && dp[i][j] === 1 + dp[i + 1][j + 1]) {
      matched.add(i);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }
  return matched;
}

/**
 * Deterministic multi-verse token diff (2 to 5 verses):
 * - Computes the exact common backbone subsequence shared across ALL verses via progressive LCS.
 * - Words on the common backbone -> 'common' (neutral).
 * - Words outside the backbone:
 *   - Present in only 1 verse -> 'unique' (strong highlight).
 *   - Present in >= 2 verses (when comparing 3..5 verses) -> 'partial' (secondary highlight).
 */
export function compareVersesDeterministic(
  verses: readonly DiffVerseInput[],
  precision: DiffPrecision = 'words',
  options: DiffOptions = {},
): DiffVerseResult[] {
  if (verses.length === 0) return [];
  const includeWaqf = Boolean(options.includeWaqf);

  const tokenized = verses.map((v) => {
    const rawTokens = tokenizeVerse(v.text);
    const searchableKeys: string[] = [];
    const searchableRawIndices: number[] = [];

    for (let i = 0; i < rawTokens.length; i++) {
      const k = canonicalKey(rawTokens[i], precision, includeWaqf);
      if (k) {
        searchableKeys.push(k);
        searchableRawIndices.push(i);
      }
    }
    return { verse: v, rawTokens, searchableKeys, searchableRawIndices };
  });

  // Progressive LCS across all selected verses to find the shared backbone
  let backbone = tokenized[0].searchableKeys;
  for (let i = 1; i < tokenized.length; i++) {
    backbone = computeLcs(backbone, tokenized[i].searchableKeys);
  }

  // Document frequency of each normalized token key across the compared verses
  const docFreq = new Map<string, number>();
  for (const item of tokenized) {
    const uniq = new Set(item.searchableKeys);
    for (const k of uniq) {
      docFreq.set(k, (docFreq.get(k) ?? 0) + 1);
    }
  }

  return tokenized.map((item) => {
    const alignedKeyIndices = alignToBackbone(item.searchableKeys, backbone);
    const statusByRawIndex = new Map<number, DiffTokenStatus>();

    let commonCount = 0;
    let diffCount = 0;

    for (let kIdx = 0; kIdx < item.searchableKeys.length; kIdx++) {
      const rawIdx = item.searchableRawIndices[kIdx];
      if (alignedKeyIndices.has(kIdx)) {
        statusByRawIndex.set(rawIdx, 'common');
        commonCount++;
      } else {
        const freq = docFreq.get(item.searchableKeys[kIdx]) ?? 1;
        const status: DiffTokenStatus =
          verses.length > 2 && freq >= 2 ? 'partial' : 'unique';
        statusByRawIndex.set(rawIdx, status);
        diffCount++;
      }
    }

    const tokens: DiffToken[] = item.rawTokens.map((raw, idx) => ({
      raw,
      status: statusByRawIndex.get(idx) ?? 'common',
    }));

    return {
      id: item.verse.id,
      surah: item.verse.surah,
      ayah: item.verse.ayah,
      tokens,
      commonCount,
      diffCount,
    };
  });
}
