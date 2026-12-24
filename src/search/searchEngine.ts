import type {
  MatchPosition,
  QuranVerse,
  RiwayaDataset,
  SearchHit,
  SearchOptions,
  SearchResult,
  SurahMeta,
} from '../types/quran.ts';
import {
  expandTolerantToken,
  isSearchableToken,
  normalizeExactTashkeel,
  normalizeStrictRasm,
  normalizeTolerantQueryToken,
  tokenizeVerse,
  type TolerantNormConfig,
} from './arabicNormalize.ts';
import type { VocabEntry } from './latinTransliteration.ts';

interface IndexedToken {
  rawIndex: number; // Index in verse.text.trim().split(/\s+/)
  rasm: string;
  exact: string;
  // Tolerant paths cached per (taMarbuta, alifMaqsura) toggle key ("11", "10", "01", "00")
  tolerantPathsByKey: Record<string, string[][][]>;
}

interface IndexedVerse {
  verse: QuranVerse;
  surah: SurahMeta;
  tokens: IndexedToken[];
}

export class DeterministicQuranSearchIndex {
  public readonly riwayaId: string;
  public readonly vocabulary: VocabEntry[];
  private readonly indexedVerses: IndexedVerse[];
  private readonly surahMap: Map<number, SurahMeta>;

  constructor(dataset: RiwayaDataset) {
    this.riwayaId = dataset.meta.id;
    this.surahMap = new Map(dataset.surahs.map((s) => [s.number, s]));

    // Ensure canonical order (surah ASC, ayah ASC)
    const sortedVerses = [...dataset.verses].sort((a, b) =>
      a.surah !== b.surah ? a.surah - b.surah : a.ayah - b.ayah,
    );

    // Pre-compute Rasm, Exact, and default Tolerant ("11") variants upfront for instant search
    const defaultCfg: TolerantNormConfig = {
      normalizeTaMarbuta: true,
      normalizeAlifMaqsura: true,
    };
    const displayCfg: TolerantNormConfig = {
      normalizeTaMarbuta: false,
      normalizeAlifMaqsura: false,
    };
    const vocabMap = new Map<string, { display: string; freq: number }>();

    this.indexedVerses = sortedVerses.map((verse) => {
      const rawTokens = tokenizeVerse(verse.text);
      const tokens: IndexedToken[] = [];

      for (let i = 0; i < rawTokens.length; i++) {
        const raw = rawTokens[i];
        if (!isSearchableToken(raw)) continue;

        const rasm = normalizeStrictRasm(raw);
        const exact = normalizeExactTashkeel(raw);
        const tolerantDefault = expandTolerantToken(raw, defaultCfg);

        // Record vocabulary entries for instant Latin/Arabizi resolution
        const displayPaths = expandTolerantToken(raw, displayCfg);
        for (let pIdx = 0; pIdx < tolerantDefault.length; pIdx++) {
          const path = tolerantDefault[pIdx];
          const dPath = displayPaths[pIdx];
          for (let sIdx = 0; sIdx < path.length; sIdx++) {
            const normList = path[sIdx];
            const dispList = dPath?.[sIdx] ?? normList;
            for (let vIdx = 0; vIdx < normList.length; vIdx++) {
              const norm = normList[vIdx];
              if (!norm) continue;
              const disp = dispList[vIdx] ?? dispList[0] ?? norm;
              const prev = vocabMap.get(norm);
              if (prev) {
                prev.freq += 1;
              } else {
                vocabMap.set(norm, { display: disp, freq: 1 });
              }
            }
          }
        }

        tokens.push({
          rawIndex: i,
          rasm,
          exact,
          tolerantPathsByKey: {
            '11': tolerantDefault,
          },
        });
      }

      const surah = this.surahMap.get(verse.surah) ?? {
        number: verse.surah,
        nameAr: `سورة ${verse.surah}`,
        nameEn: `Surah ${verse.surah}`,
        englishMeaning: '',
        revelationType: '',
        ayahCount: 0,
        hafsAyahCount: 0,
      };

      return { verse, surah, tokens };
    });

    this.vocabulary = [...vocabMap.entries()].map(([normalized, info]) => ({
      normalized,
      display: info.display,
      freq: info.freq,
    }));
  }

  private getTolerantKey(cfg: TolerantNormConfig): string {
    return `${cfg.normalizeTaMarbuta ? '1' : '0'}${cfg.normalizeAlifMaqsura ? '1' : '0'}`;
  }

  private ensureTolerantKey(key: string, cfg: TolerantNormConfig): void {
    if (this.indexedVerses.length === 0) return;
    const firstNonEmpty = this.indexedVerses.find((v) => v.tokens.length > 0);
    if (!firstNonEmpty || key in firstNonEmpty.tokens[0].tolerantPathsByKey) {
      return;
    }

    for (const iv of this.indexedVerses) {
      const rawTokens = tokenizeVerse(iv.verse.text);
      for (const tok of iv.tokens) {
        tok.tolerantPathsByKey[key] = expandTolerantToken(rawTokens[tok.rawIndex], cfg);
      }
    }
  }

  private passesScope(verse: QuranVerse, scope: SearchOptions['scope']): boolean {
    if (scope.surahs.length > 0 && !scope.surahs.includes(verse.surah)) {
      return false;
    }
    if (scope.juzFrom !== null && verse.juz < scope.juzFrom) {
      return false;
    }
    if (scope.juzTo !== null && verse.juz > scope.juzTo) {
      return false;
    }
    if (scope.hizbFrom !== null && verse.hizb < scope.hizbFrom) {
      return false;
    }
    if (scope.hizbTo !== null && verse.hizb > scope.hizbTo) {
      return false;
    }
    if (scope.pageFrom !== null && (verse.pageEnd ?? verse.page) < scope.pageFrom) {
      return false;
    }
    if (scope.pageTo !== null && verse.page > scope.pageTo) {
      return false;
    }
    return true;
  }

  public search(rawQuery: string, options: SearchOptions): SearchResult {
    const startMs = performance.now();
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      return {
        query: rawQuery,
        totalVerses: 0,
        totalOccurrences: 0,
        elapsedMs: 0,
        hits: [],
      };
    }

    const queryRawTokens = trimmed.split(/\s+/).filter(Boolean);
    const { mode, matchPosition, scope } = options;

    const tolerantCfg: TolerantNormConfig = {
      normalizeTaMarbuta: options.normalizeTaMarbuta,
      normalizeAlifMaqsura: options.normalizeAlifMaqsura,
    };
    const tolerantKey = this.getTolerantKey(tolerantCfg);

    let queryTokenVariants: string[][] = [];

    if (mode === 'tolerant') {
      this.ensureTolerantKey(tolerantKey, tolerantCfg);
      // Also expand contracted vocative if user typed يٰأيها directly
      for (const qt of queryRawTokens) {
        const variants = normalizeTolerantQueryToken(qt, tolerantCfg);
        if (variants.length > 0) queryTokenVariants.push(variants);
      }
    } else if (mode === 'rasm') {
      queryTokenVariants = queryRawTokens
        .map((qt) => normalizeStrictRasm(qt))
        .filter(Boolean)
        .map((s) => [s]);
    } else {
      queryTokenVariants = queryRawTokens
        .map((qt) => normalizeExactTashkeel(qt))
        .filter(Boolean)
        .map((s) => [s]);
    }

    if (queryTokenVariants.length === 0) {
      return {
        query: rawQuery,
        totalVerses: 0,
        totalOccurrences: 0,
        elapsedMs: Number((performance.now() - startMs).toFixed(2)),
        hits: [],
      };
    }

    const hits: SearchHit[] = [];
    let totalOccurrences = 0;

    for (const iv of this.indexedVerses) {
      if (!this.passesScope(iv.verse, scope)) continue;
      if (iv.tokens.length === 0) continue;

      const matchResult = this.matchVerse(iv, queryTokenVariants, mode, matchPosition, tolerantKey);
      if (matchResult.occurrenceCount > 0) {
        totalOccurrences += matchResult.occurrenceCount;
        hits.push({
          verse: iv.verse,
          surah: iv.surah,
          matchedTokenIndices: matchResult.matchedRawIndices,
          occurrenceCount: matchResult.occurrenceCount,
        });
      }
    }

    return {
      query: rawQuery,
      totalVerses: hits.length,
      totalOccurrences,
      elapsedMs: Number((performance.now() - startMs).toFixed(2)),
      hits,
    };
  }

  private matchSingleString(
    candidate: string,
    query: string,
    relation: 'contains' | 'exact' | 'starts_with' | 'ends_with',
  ): boolean {
    switch (relation) {
      case 'exact':
        return candidate === query;
      case 'starts_with':
        return candidate.startsWith(query);
      case 'ends_with':
        return candidate.endsWith(query);
      case 'contains':
        return candidate.includes(query);
    }
  }

  private matchVariantSet(
    candidates: string[],
    queries: string[],
    relation: 'contains' | 'exact' | 'starts_with' | 'ends_with',
  ): boolean {
    for (const q of queries) {
      for (const c of candidates) {
        if (this.matchSingleString(c, q, relation)) return true;
      }
    }
    return false;
  }

  /**
   * Matches a multi-word or single-word query deterministically against an indexed verse.
   * Handles virtual split tokens (e.g. يَـٰٓأَيُّهَا matching "يا أيها") and maps every match
   * cleanly back to original rawTokenIndices so highlighting never breaks Arabic ligatures.
   */
  private matchVerse(
    iv: IndexedVerse,
    queryTokens: string[][],
    mode: SearchOptions['mode'],
    matchPosition: MatchPosition,
    tolerantKey: string,
  ): { matchedRawIndices: number[]; occurrenceCount: number } {
    const tokens = iv.tokens;
    const qLen = queryTokens.length;
    const matchedRawSet = new Set<number>();
    let occurrenceCount = 0;

    // Determine allowed start positions in `tokens`
    const maxStart = tokens.length - 1;
    const startLoopFrom = 0;
    const startLoopTo = matchPosition === 'verse_start' ? 0 : maxStart;

    /**
     * Recursive matcher starting at verse token `tIdx`, currently matching query token `qIdx`.
     * Returns matched rawIndices arrays if a complete match succeeds from (tIdx, qIdx).
     */
    const tryMatchFrom = (
      tIdx: number,
      qIdx: number,
      isFirstQueryToken: boolean,
      collected: number[],
    ): number[] | null => {
      if (qIdx >= qLen) {
        if (matchPosition === 'verse_end' && tIdx !== tokens.length) {
          return null;
        }
        return collected;
      }
      if (tIdx >= tokens.length) return null;

      const tok = tokens[tIdx];
      const paths: string[][][] =
        mode === 'tolerant'
          ? tok.tolerantPathsByKey[tolerantKey] || []
          : [[[mode === 'rasm' ? tok.rasm : tok.exact]]];

      for (const path of paths) {
        // `path` has length 1 (normal word) or 2 (split vocative like ['يا', 'ايها'])
        if (path.length === 1) {
          const isLastQueryToken = qIdx === qLen - 1;
          const rel = this.getTokenRelation(
            qLen,
            isFirstQueryToken,
            isLastQueryToken,
            matchPosition,
          );
          if (this.matchVariantSet(path[0], queryTokens[qIdx], rel)) {
            const nextRes = tryMatchFrom(tIdx + 1, qIdx + 1, false, [...collected, tok.rawIndex]);
            if (nextRes) return nextRes;
          }
        } else {
          // Virtual split token (e.g. path = [ ['يا'], ['ايها', ...] ] mapped to single rawIndex)
          const pLen = path.length;
          // Case 1: Match starting from the beginning of the split path (e.g. "يا أيها", "يا")
          if (qIdx + pLen <= qLen) {
            let allOk = true;
            for (let k = 0; k < pLen; k++) {
              const isFirst = isFirstQueryToken && k === 0;
              const isLast = qIdx + k === qLen - 1;
              const rel = this.getTokenRelation(qLen, isFirst, isLast, matchPosition);
              if (!this.matchVariantSet(path[k], queryTokens[qIdx + k], rel)) {
                allOk = false;
                break;
              }
            }
            if (allOk) {
              const nextRes = tryMatchFrom(tIdx + 1, qIdx + pLen, false, [...collected, tok.rawIndex]);
              if (nextRes) return nextRes;
            }
          }

          // Case 2: Query ends on the first sub-token of the split (e.g. single query "يا" or phrase ending with "يا")
          if (qIdx === qLen - 1 && matchPosition !== 'verse_end') {
            const rel = this.getTokenRelation(qLen, isFirstQueryToken, true, matchPosition);
            if (this.matchVariantSet(path[0], queryTokens[qIdx], rel)) {
              const nextRes = tryMatchFrom(tIdx + 1, qIdx + 1, false, [...collected, tok.rawIndex]);
              if (nextRes) return nextRes;
            }
          }

          // Case 3: Query starts on the second sub-token of the split (e.g. searching "أيها" inside يَـٰٓأَيُّهَا)
          if (isFirstQueryToken && matchPosition !== 'verse_start') {
            const isLast = qIdx === qLen - 1;
            const rel = this.getTokenRelation(qLen, true, isLast, matchPosition);
            if (this.matchVariantSet(path[1], queryTokens[qIdx], rel)) {
              const nextRes = tryMatchFrom(tIdx + 1, qIdx + 1, false, [...collected, tok.rawIndex]);
              if (nextRes) return nextRes;
            }
          }
        }
      }

      return null;
    };

    for (let t = startLoopFrom; t <= startLoopTo; t++) {
      const matched = tryMatchFrom(t, 0, true, []);
      if (matched && matched.length > 0) {
        occurrenceCount++;
        for (const rIdx of matched) matchedRawSet.add(rIdx);
        // Advance past single-token match or avoid double-counting overlapping start on same token
      }
    }

    return {
      matchedRawIndices: [...matchedRawSet].sort((a, b) => a - b),
      occurrenceCount,
    };
  }

  private getTokenRelation(
    queryLength: number,
    isFirst: boolean,
    isLast: boolean,
    matchPosition: MatchPosition,
  ): 'contains' | 'exact' | 'starts_with' | 'ends_with' {
    if (queryLength === 1) {
      switch (matchPosition) {
        case 'contains':
          return 'contains';
        case 'whole_word':
          return 'exact';
        case 'word_start':
        case 'verse_start':
          return 'starts_with';
        case 'word_end':
        case 'verse_end':
          return 'ends_with';
      }
    }

    // Multi-word phrase rules:
    // Middle tokens must match exact; boundary tokens respect matchPosition
    if (!isFirst && !isLast) return 'exact';

    switch (matchPosition) {
      case 'contains':
        if (isFirst) return 'ends_with'; // e.g. "الله رحيم" can match "إن الله رحيم" or "والله رحيم"
        return 'starts_with';
      case 'whole_word':
        return 'exact';
      case 'word_start':
      case 'verse_start':
        if (isFirst) return 'exact';
        return 'starts_with';
      case 'word_end':
      case 'verse_end':
        if (isFirst) return 'ends_with';
        return 'exact';
    }
  }
}
