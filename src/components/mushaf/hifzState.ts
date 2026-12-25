export type HifzRule = 'none' | 'all' | 'openings' | 'endings' | 'marked';

export interface PersistentHifzState {
  rule: HifzRule;
  lastActiveRule: Exclude<HifzRule, 'none'>;
  revealedOverrides: Set<string>;
  hiddenOverrides: Set<string>;
}

export function createInitialHifzState(): PersistentHifzState {
  return {
    rule: 'none',
    lastActiveRule: 'all',
    revealedOverrides: new Set(),
    hiddenOverrides: new Set(),
  };
}

/**
 * Evaluates whether a word (or whole verse when totalWords === 1) is hidden under
 * the active cross-page Hifz rule + user tap overrides.
 * Because this is rule-based rather than snapshotting a single page, scrolling or
 * flipping to any next page automatically keeps subsequent pages hidden!
 */
export function computeWordHidden(
  state: PersistentHifzState,
  wordKey: string,
  wordOrderInVerse: number, // 0-based index among searchable words in this verse
  totalWordsInVerse: number,
  isWordMarked: boolean,
): boolean {
  let baseHidden = false;
  if (state.rule === 'all') {
    baseHidden = true;
  } else if (state.rule === 'openings') {
    const keepCount = totalWordsInVerse > 3 ? 2 : 1;
    baseHidden = wordOrderInVerse >= keepCount;
  } else if (state.rule === 'endings') {
    const hideCount = totalWordsInVerse > 4 ? 3 : Math.min(2, totalWordsInVerse);
    baseHidden = wordOrderInVerse >= totalWordsInVerse - hideCount;
  } else if (state.rule === 'marked') {
    baseHidden = isWordMarked;
  }

  if (baseHidden) {
    return !state.revealedOverrides.has(wordKey);
  }
  return state.hiddenOverrides.has(wordKey);
}

export function computeSvgVerseHidden(
  state: PersistentHifzState,
  verseKey: string,
  isVerseMarked: boolean,
): boolean {
  const baseHidden =
    state.rule === 'all' ||
    state.rule === 'openings' ||
    state.rule === 'endings' ||
    (state.rule === 'marked' && isVerseMarked);
  if (baseHidden) {
    return !state.revealedOverrides.has(verseKey);
  }
  return state.hiddenOverrides.has(verseKey);
}

export interface OrderedHifzWord {
  key: string;
  verseKey: string;
  orderInVerse: number;
  totalInVerse: number;
  isMarked: boolean;
}

/**
 * Reveals ONLY the first 1–2 words (verse opening hint) of the next hidden verse,
 * leaving the rest of that verse and all following verses hidden!
 */
export function revealNextOpeningInList(
  state: PersistentHifzState,
  orderedWords: readonly OrderedHifzWord[],
): PersistentHifzState {
  // Group words by verseKey preserving reading order
  const byVerse = new Map<string, OrderedHifzWord[]>();
  const verseOrder: string[] = [];
  for (const w of orderedWords) {
    let arr = byVerse.get(w.verseKey);
    if (!arr) {
      arr = [];
      byVerse.set(w.verseKey, arr);
      verseOrder.push(w.verseKey);
    }
    arr.push(w);
  }

  // Find the first verse whose opening word(s) are still hidden
  for (const vk of verseOrder) {
    const list = byVerse.get(vk)!;
    const openingCount = list.length > 3 ? 2 : 1;
    const openingWords = list.slice(0, openingCount);
    const anyOpeningHidden = openingWords.some((w) =>
      computeWordHidden(state, w.key, w.orderInVerse, w.totalInVerse, w.isMarked),
    );
    if (anyOpeningHidden) {
      const nextRev = new Set(state.revealedOverrides);
      const nextHid = new Set(state.hiddenOverrides);
      for (const ow of openingWords) {
        nextRev.add(ow.key);
        nextHid.delete(ow.key);
      }
      return { ...state, revealedOverrides: nextRev, hiddenOverrides: nextHid };
    }
  }
  return state;
}

export function revealNextWordInList(
  state: PersistentHifzState,
  orderedWords: readonly OrderedHifzWord[],
): PersistentHifzState {
  const firstHidden = orderedWords.find((w) =>
    computeWordHidden(state, w.key, w.orderInVerse, w.totalInVerse, w.isMarked),
  );
  if (!firstHidden) return state;
  const nextRev = new Set(state.revealedOverrides);
  const nextHid = new Set(state.hiddenOverrides);
  nextRev.add(firstHidden.key);
  nextHid.delete(firstHidden.key);
  return { ...state, revealedOverrides: nextRev, hiddenOverrides: nextHid };
}

export function revealNextVerseInList(
  state: PersistentHifzState,
  orderedWords: readonly OrderedHifzWord[],
): PersistentHifzState {
  const firstHidden = orderedWords.find((w) =>
    computeWordHidden(state, w.key, w.orderInVerse, w.totalInVerse, w.isMarked),
  );
  if (!firstHidden) return state;
  const nextRev = new Set(state.revealedOverrides);
  const nextHid = new Set(state.hiddenOverrides);
  for (const w of orderedWords) {
    if (w.verseKey === firstHidden.verseKey) {
      nextRev.add(w.key);
      nextHid.delete(w.key);
    }
  }
  return { ...state, revealedOverrides: nextRev, hiddenOverrides: nextHid };
}
