import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronUp } from 'lucide-react';
import type {
  Language,
  MushafHighlightRecord,
  MushafMarkerColor,
  MushafToolMode,
  QuranVerse,
  RiwayaDataset,
  SurahMeta,
} from '../../types/quran';
import type { TranslationDict } from '../../i18n/en';
import type { AssignedCategoryBadge } from '../ResultCard';
import {
  computeWordHidden,
  revealNextOpeningInList,
  revealNextVerseInList,
  revealNextWordInList,
  type OrderedHifzWord,
  type PersistentHifzState,
} from './hifzState';
import { formatNumber, formatTemplate, toArabicDigits } from '../../i18n';
import { isSearchableToken, tokenizeVerse } from '../../search/arabicNormalize';
import {
  matchSpokenOnActivePage,
  prepareTargetWord,
  type PreparedTargetWord,
} from '../../services/voiceReveal';

const BISMILLAH_TEXT = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const MAX_DOM_PAGES = 120;

interface ContinuousMushafViewProps {
  activeDataset: RiwayaDataset;
  anchorPage: number;
  jumpToken: number;
  continuousScroll?: boolean;
  toolMode: MushafToolMode;
  markerColor: MushafMarkerColor;
  markScope: 'word' | 'verse';
  hifzScope: 'word' | 'verse';
  hifzState: PersistentHifzState;
  hifzActionCmd: { seq: number; kind: 'next-opening' | 'next-word' | 'next-verse' } | null;
  showNotebookIndicators: boolean;
  selectedVerseKey: string | null;
  assignedByVerseKey: Map<string, AssignedCategoryBadge[]>;
  highlightsByVerseKey: Map<string, MushafHighlightRecord>;
  clearMarksSeq: number;
  lang: Language;
  t: TranslationDict;
  onUpdateHifzState: (updater: (prev: PersistentHifzState) => PersistentHifzState) => void;
  onSelectVerse: (verse: QuranVerse) => void;
  onToggleWordMark: (verse: QuranVerse, wordIndex: number, color: MushafMarkerColor) => void;
  onToggleVerseMark: (verse: QuranVerse, color: MushafMarkerColor) => void;
  onClearMarksForVerses: (verseKeys: string[]) => void;
  onVisiblePageChange: (info: {
    page: number;
    surah: number;
    juz: number;
    hizb: number;
    hizbQuarter: number;
  }) => void;
  onRegisterVoiceTranscriptHandler?: (handler: ((text: string) => void) | null) => void;
  voiceRevealActive?: boolean;
  voiceSessionSeq?: number;
}

export function ContinuousMushafView({
  activeDataset,
  anchorPage,
  jumpToken,
  continuousScroll = true,
  toolMode,
  markerColor,
  markScope,
  hifzScope,
  hifzState,
  hifzActionCmd,
  showNotebookIndicators,
  selectedVerseKey,
  assignedByVerseKey,
  highlightsByVerseKey,
  clearMarksSeq,
  lang,
  t,
  onUpdateHifzState,
  onSelectVerse,
  onToggleWordMark,
  onToggleVerseMark,
  onClearMarksForVerses,
  onVisiblePageChange,
  onRegisterVoiceTranscriptHandler,
  voiceRevealActive = false,
  voiceSessionSeq = 0,
}: ContinuousMushafViewProps) {
  const [pageWindow, setPageWindow] = useState<{ start: number; end: number }>(() =>
    continuousScroll
      ? {
          start: Math.max(1, anchorPage - 3),
          end: Math.min(604, anchorPage + 4),
        }
      : {
          start: Math.max(1, anchorPage),
          end: Math.max(1, anchorPage),
        },
  );
  const [activeVisiblePage, setActiveVisiblePage] = useState<number>(anchorPage);
  const [voiceCursorKey, setVoiceCursorKey] = useState<string | null>(null);

  const topSentinelRef = useRef<HTMLDivElement | null>(null);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastCmdSeqRef = useRef<number>(0);
  const lastClearSeqRef = useRef<number>(clearMarksSeq);
  const activeVisiblePageRef = useRef<number>(activeVisiblePage);
  activeVisiblePageRef.current = activeVisiblePage;
  const autoAdvanceLockUntilRef = useRef<number>(0);
  const prependHeightBeforeRef = useRef<number | null>(null);
  const pendingJumpTargetPageRef = useRef<number | null>(anchorPage > 1 ? anchorPage : null);

  const surahMap = useMemo<Map<number, SurahMeta>>(
    () => new Map(activeDataset.surahs.map((s) => [s.number, s])),
    [activeDataset],
  );

  // Group all verses of active Riwaya by Madani page (1..604)
  const pagesMap = useMemo(() => {
    const map = new Map<number, QuranVerse[]>();
    for (const v of activeDataset.verses) {
      const p = Math.min(604, Math.max(1, v.page));
      const list = map.get(p);
      if (list) list.push(v);
      else map.set(p, [v]);
    }
    return map;
  }, [activeDataset]);

  // Reset window cleanly ONLY on explicit jump via Surah / Page / Juz / Hizb selector, Riwaya or continuousScroll change.
  // When continuousScroll is ON, pre-load 3 pages BEFORE and 4 pages AFTER the target page so scrolling UP works immediately!
  useEffect(() => {
    const safeStart = Math.min(604, Math.max(1, anchorPage));
    prependHeightBeforeRef.current = null;
    if (continuousScroll) {
      pendingJumpTargetPageRef.current = safeStart;
      autoAdvanceLockUntilRef.current = Date.now() + 900;
      setPageWindow({
        start: Math.max(1, safeStart - 3),
        end: Math.min(604, safeStart + 4),
      });
    } else {
      pendingJumpTargetPageRef.current = null;
      setPageWindow({ start: safeStart, end: safeStart });
    }
    setActiveVisiblePage(safeStart);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpToken, activeDataset.meta.id, continuousScroll]);

  // Preserve visual scroll position seamlessly when prepending previous pages OR landing on an explicit jump target
  useLayoutEffect(() => {
    if (pendingJumpTargetPageRef.current !== null) {
      const target = pendingJumpTargetPageRef.current;
      const el = containerRef.current?.querySelector<HTMLElement>(`[data-mushaf-page="${target}"]`);
      if (el) {
        pendingJumpTargetPageRef.current = null;
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
      return;
    }
    if (prependHeightBeforeRef.current !== null) {
      const delta = document.documentElement.scrollHeight - prependHeightBeforeRef.current;
      prependHeightBeforeRef.current = null;
      if (delta > 0) {
        window.scrollBy(0, delta);
      }
    }
  }, [jumpToken, pageWindow.start, pageWindow.end]);

  // Seamless upward infinite scroll via top sentinel (automatically loads previous pages all the way to Page 1!)
  useEffect(() => {
    if (!continuousScroll) return;
    const el = topSentinelRef.current;
    if (!el || pageWindow.start <= 1) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        if (Date.now() < autoAdvanceLockUntilRef.current) return;
        setPageWindow((prev) => {
          if (prev.start <= 1) return prev;
          prependHeightBeforeRef.current = document.documentElement.scrollHeight;
          const nextStart = Math.max(1, prev.start - 3);
          const nextEnd =
            prev.end - nextStart + 1 > MAX_DOM_PAGES
              ? Math.min(604, nextStart + MAX_DOM_PAGES - 1)
              : prev.end;
          return { start: nextStart, end: nextEnd };
        });
      },
      { rootMargin: '500px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [pageWindow.start, continuousScroll]);

  // Infinite scroll downwards via IntersectionObserver
  useEffect(() => {
    if (!continuousScroll) return;
    const el = bottomSentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setPageWindow((prev) => {
          if (prev.end >= 604) return prev;
          const nextEnd = Math.min(604, prev.end + 3);
          const nextStart =
            nextEnd - prev.start + 1 > MAX_DOM_PAGES
              ? Math.max(1, nextEnd - MAX_DOM_PAGES + 1)
              : prev.start;
          return { start: nextStart, end: nextEnd };
        });
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [continuousScroll]);

  // Track which page is currently centered in viewport to update live header metadata
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-mushaf-page]'));
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Do not let IntersectionObserver snap back while Voice Reveal is smoothly advancing to next page
        if (Date.now() < autoAdvanceLockUntilRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top - 120) - Math.abs(b.boundingClientRect.top - 120),
          );
        if (visible.length === 0) return;
        const pageNum = Number(visible[0].target.getAttribute('data-mushaf-page'));
        if (!Number.isInteger(pageNum)) return;
        setActiveVisiblePage(pageNum);
        const versesOnP = pagesMap.get(pageNum);
        if (versesOnP && versesOnP.length > 0) {
          const first = versesOnP[0];
          onVisiblePageChange({
            page: pageNum,
            surah: first.surah,
            juz: first.juz,
            hizb: first.hizb,
            hizbQuarter: first.hizbQuarter,
          });
        }
      },
      { rootMargin: '-15% 0px -60% 0px', threshold: 0.01 },
    );

    for (const n of nodes) observer.observe(n);
    return () => observer.disconnect();
  }, [pageWindow, pagesMap, onVisiblePageChange]);

  const renderedPages = useMemo(() => {
    const arr: number[] = [];
    for (let p = pageWindow.start; p <= pageWindow.end; p++) {
      if ((pagesMap.get(p)?.length ?? 0) > 0) arr.push(p);
    }
    return arr;
  }, [pageWindow, pagesMap]);

  const activePageVerses = useMemo(
    () => pagesMap.get(activeVisiblePage) ?? pagesMap.get(pageWindow.start) ?? [],
    [pagesMap, activeVisiblePage, pageWindow.start],
  );

  // Ordered words starting from active visible page onwards across currently rendered pages
  const orderedRenderedEntries = useMemo<
    Array<{ word: OrderedHifzWord; prepared: PreparedTargetWord }>
  >(() => {
    const out: Array<{ word: OrderedHifzWord; prepared: PreparedTargetWord }> = [];
    for (const pNum of renderedPages) {
      if (pNum < activeVisiblePage) continue;
      for (const v of pagesMap.get(pNum) ?? []) {
        const toks = tokenizeVerse(v.text);
        const searchable: number[] = [];
        for (let i = 0; i < toks.length; i++) {
          if (isSearchableToken(toks[i])) searchable.push(i);
        }
        const vk = `${v.surah}:${v.ayah}`;
        const hl = highlightsByVerseKey.get(vk);
        for (let order = 0; order < searchable.length; order++) {
          const tokIdx = searchable[order];
          const isMarked = Boolean(hl?.wholeVerseColor || hl?.wordColors?.[tokIdx]);
          const key = `${vk}:${tokIdx}`;
          out.push({
            word: {
              key,
              verseKey: vk,
              orderInVerse: order,
              totalInVerse: searchable.length,
              isMarked,
            },
            prepared: prepareTargetWord({
              key,
              verseKey: vk,
              rawText: toks[tokIdx],
            }),
          });
        }
      }
    }
    return out;
  }, [renderedPages, activeVisiblePage, pagesMap, highlightsByVerseKey]);

  const buildEntriesForPage = useCallback(
    (pageNum: number): Array<{ word: OrderedHifzWord; prepared: PreparedTargetWord }> => {
      const versesOnPage = pagesMap.get(pageNum) ?? [];
      const out: Array<{ word: OrderedHifzWord; prepared: PreparedTargetWord }> = [];
      for (const v of versesOnPage) {
        const toks = tokenizeVerse(v.text);
        const searchable: number[] = [];
        for (let i = 0; i < toks.length; i++) {
          if (isSearchableToken(toks[i])) searchable.push(i);
        }
        const vk = `${v.surah}:${v.ayah}`;
        const hl = highlightsByVerseKey.get(vk);
        for (let order = 0; order < searchable.length; order++) {
          const tokIdx = searchable[order];
          const isMarked = Boolean(hl?.wholeVerseColor || hl?.wordColors?.[tokIdx]);
          const key = `${vk}:${tokIdx}`;
          out.push({
            word: {
              key,
              verseKey: vk,
              orderInVerse: order,
              totalInVerse: searchable.length,
              isMarked,
            },
            prepared: prepareTargetWord({
              key,
              verseKey: vk,
              rawText: toks[tokIdx],
            }),
          });
        }
      }
      return out;
    },
    [pagesMap, highlightsByVerseKey],
  );

  // Strictly current-page entries for Voice Reveal (NEVER matches words outside activeVisiblePage!)
  const activePageEntries = useMemo<
    Array<{ word: OrderedHifzWord; prepared: PreparedTargetWord }>
  >(() => {
    const p = pagesMap.has(activeVisiblePage) ? activeVisiblePage : pageWindow.start;
    return buildEntriesForPage(p);
  }, [pagesMap, activeVisiblePage, pageWindow.start, buildEntriesForPage]);

  const orderedRenderedWords = useMemo<OrderedHifzWord[]>(
    () => orderedRenderedEntries.map((e) => e.word),
    [orderedRenderedEntries],
  );

  // Refs for race-free Voice Reveal matching strictly on activeVisiblePage with Same-Ayah-Locking
  const hifzStateRef = useRef<PersistentHifzState>(hifzState);
  hifzStateRef.current = hifzState;
  const activePageEntriesRef = useRef(activePageEntries);
  activePageEntriesRef.current = activePageEntries;
  const voiceCursorKeyRef = useRef<string | null>(voiceCursorKey);
  voiceCursorKeyRef.current = voiceCursorKey;
  const hasLockedPositionRef = useRef<boolean>(false);

  // Reset initial anchor lock & set default cursor to first hidden word on active page when mic starts or page changes
  useEffect(() => {
    const isAutoAdvancing = Date.now() < autoAdvanceLockUntilRef.current;
    if (!isAutoAdvancing) {
      hasLockedPositionRef.current = false;
    }
    const entries = activePageEntriesRef.current;
    const firstHidden = entries.find((e) =>
      computeWordHidden(
        hifzStateRef.current,
        e.word.key,
        e.word.orderInVerse,
        e.word.totalInVerse,
        e.word.isMarked,
      ),
    );
    // Preserve manually set cursor if it is still on the active page and still hidden
    const currentStillValid =
      voiceCursorKeyRef.current &&
      entries.some(
        (e) =>
          e.word.key === voiceCursorKeyRef.current &&
          computeWordHidden(
            hifzStateRef.current,
            e.word.key,
            e.word.orderInVerse,
            e.word.totalInVerse,
            e.word.isMarked,
          ),
      );
    if (!currentStillValid) {
      voiceCursorKeyRef.current = firstHidden ? firstHidden.word.key : null;
      setVoiceCursorKey(firstHidden ? firstHidden.word.key : null);
    }
  }, [voiceSessionSeq, activeVisiblePage, toolMode]);

  const scrollPageIntoViewSmoothly = useCallback((targetPage: number) => {
    const tryScroll = (attempt: number) => {
      const pageEl = containerRef.current?.querySelector<HTMLElement>(
        `[data-mushaf-page="${targetPage}"]`,
      );
      if (pageEl) {
        pageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (attempt < 6) {
        window.setTimeout(() => tryScroll(attempt + 1), 60);
      }
    };
    window.requestAnimationFrame(() => tryScroll(0));
  }, []);

  const advanceVoiceToNextPage = useCallback(
    (fromPage: number, currentHifz: PersistentHifzState): Array<{
      word: OrderedHifzWord;
      prepared: PreparedTargetWord;
    }> | null => {
      let nextPage = fromPage + 1;
      while (nextPage <= 604 && (pagesMap.get(nextPage)?.length ?? 0) === 0) {
        nextPage++;
      }
      if (nextPage > 604) return null;

      // Guard IntersectionObserver while smoothly scrolling to nextPage
      autoAdvanceLockUntilRef.current = Date.now() + 1200;

      // Ensure nextPage (+ 2 ahead) is rendered in the continuous DOM window
      setPageWindow((prev) =>
        prev.end >= Math.min(604, nextPage + 1)
          ? prev
          : { start: prev.start, end: Math.min(604, nextPage + 2) },
      );

      activeVisiblePageRef.current = nextPage;
      setActiveVisiblePage(nextPage);

      const nextVerses = pagesMap.get(nextPage);
      if (nextVerses && nextVerses.length > 0) {
        const first = nextVerses[0];
        onVisiblePageChange({
          page: nextPage,
          surah: first.surah,
          juz: first.juz,
          hizb: first.hizb,
          hizbQuarter: first.hizbQuarter,
        });
      }

      const nextEntries = buildEntriesForPage(nextPage);
      activePageEntriesRef.current = nextEntries;
      hasLockedPositionRef.current = true;

      const firstHiddenNext = nextEntries.find((e) =>
        computeWordHidden(
          currentHifz,
          e.word.key,
          e.word.orderInVerse,
          e.word.totalInVerse,
          e.word.isMarked,
        ),
      );
      const nextKey = firstHiddenNext ? firstHiddenNext.word.key : null;
      voiceCursorKeyRef.current = nextKey;
      setVoiceCursorKey(nextKey);

      scrollPageIntoViewSmoothly(nextPage);
      return nextEntries;
    },
    [pagesMap, onVisiblePageChange, buildEntriesForPage, scrollPageIntoViewSmoothly],
  );

  const handleVoiceTranscript = useCallback(
    (transcript: string) => {
      let currentHifz = hifzStateRef.current;
      let pageEntries = activePageEntriesRef.current;
      if (pageEntries.length === 0) return;

      const buildHiddenSet = (
        entries: Array<{ word: OrderedHifzWord; prepared: PreparedTargetWord }>,
        hifz: PersistentHifzState,
      ) => {
        const set = new Set<string>();
        for (const entry of entries) {
          if (
            computeWordHidden(
              hifz,
              entry.word.key,
              entry.word.orderInVerse,
              entry.word.totalInVerse,
              entry.word.isMarked,
            )
          ) {
            set.add(entry.word.key);
          }
        }
        return set;
      };

      let hiddenKeySet = buildHiddenSet(pageEntries, currentHifz);

      // Never randomly advance pages when hiding is turned OFF (Recite-to-Find handles that in QuranBrowserView)
      if (currentHifz.rule === 'none' && currentHifz.hiddenOverrides.size === 0) {
        return;
      }

      // If hiding IS active and the active page is already completely revealed (e.g. finished manually),
      // transition to the next page ONLY if it is not locked and actually has hidden words.
      if (hiddenKeySet.size === 0) {
        if (Date.now() < autoAdvanceLockUntilRef.current) return;
        const nextEntries = advanceVoiceToNextPage(activeVisiblePageRef.current, currentHifz);
        if (!nextEntries) return;
        pageEntries = nextEntries;
        hiddenKeySet = buildHiddenSet(pageEntries, currentHifz);
        if (hiddenKeySet.size === 0) return;
      }

      const preparedPageWords = pageEntries.map((e) => e.prepared);
      const curKey = voiceCursorKeyRef.current;
      const cursorIdx = curKey ? Math.max(0, pageEntries.findIndex((e) => e.word.key === curKey)) : 0;

      const result = matchSpokenOnActivePage(transcript, preparedPageWords, hiddenKeySet, {
        cursorIndex: cursorIdx,
        allowInitialAnchor: !hasLockedPositionRef.current,
      });

      if (result.revealedKeys.length === 0) return;

      hasLockedPositionRef.current = true;
      const allRevealedKeys = [...result.revealedKeys];
      let finalLastRevealedKey = result.lastRevealedKey;

      const nextRev = new Set(currentHifz.revealedOverrides);
      const nextHid = new Set(currentHifz.hiddenOverrides);
      for (const k of result.revealedKeys) {
        nextRev.add(k);
        nextHid.delete(k);
        hiddenKeySet.delete(k);
      }
      currentHifz = {
        ...currentHifz,
        revealedOverrides: nextRev,
        hiddenOverrides: nextHid,
      };
      hifzStateRef.current = currentHifz;

      let advancedToNextPage = false;

      // Consistent seamless page transition: once the last hidden word of the active page is revealed,
      // automatically advance activeVisiblePage & voiceCursorKey to the next page (and match any
      // trailing spoken words from the same continuous utterance on the top of the next page)!
      if (result.nextCursorKey === null && hiddenKeySet.size === 0 && activeVisiblePageRef.current < 604) {
        const nextEntries = advanceVoiceToNextPage(activeVisiblePageRef.current, currentHifz);
        if (nextEntries) {
          advancedToNextPage = true;
          // If the same spoken chunk already contained words from the top of the next page, carry them over cleanly!
          if (result.consumedSpokenCount > 0 && result.consumedSpokenCount < result.totalSpokenCount) {
            const rawSpokenWords = transcript.trim().split(/\s+/);
            const trailingText = rawSpokenWords.slice(result.consumedSpokenCount).join(' ');
            const nextHidden = buildHiddenSet(nextEntries, currentHifz);
            if (trailingText && nextHidden.size > 0) {
              const spill = matchSpokenOnActivePage(
                trailingText,
                nextEntries.map((e) => e.prepared),
                nextHidden,
                { cursorIndex: 0, allowInitialAnchor: false },
              );
              if (spill.revealedKeys.length > 0) {
                for (const k of spill.revealedKeys) {
                  allRevealedKeys.push(k);
                  nextRev.add(k);
                  nextHid.delete(k);
                }
                currentHifz = {
                  ...currentHifz,
                  revealedOverrides: new Set(nextRev),
                  hiddenOverrides: new Set(nextHid),
                };
                hifzStateRef.current = currentHifz;
                voiceCursorKeyRef.current = spill.nextCursorKey;
                setVoiceCursorKey(spill.nextCursorKey);
                finalLastRevealedKey = spill.lastRevealedKey;
              }
            }
          }
        }
      } else {
        voiceCursorKeyRef.current = result.nextCursorKey;
        setVoiceCursorKey(result.nextCursorKey);
      }

      onUpdateHifzState((prev) => {
        const mergedRev = new Set(prev.revealedOverrides);
        const mergedHid = new Set(prev.hiddenOverrides);
        for (const k of allRevealedKeys) {
          mergedRev.add(k);
          mergedHid.delete(k);
        }
        return { ...prev, revealedOverrides: mergedRev, hiddenOverrides: mergedHid };
      });

      if (!advancedToNextPage && finalLastRevealedKey) {
        const targetKey = finalLastRevealedKey;
        window.requestAnimationFrame(() => {
          const el = containerRef.current?.querySelector<HTMLElement>(
            `[data-word-key="${targetKey}"]`,
          );
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const vh = window.innerHeight;
          if (rect.bottom > vh * 0.72 || rect.top < vh * 0.16) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      }
    },
    [onUpdateHifzState, advanceVoiceToNextPage],
  );

  useEffect(() => {
    if (!onRegisterVoiceTranscriptHandler) return;
    if (toolMode === 'hifz') {
      onRegisterVoiceTranscriptHandler(handleVoiceTranscript);
    } else {
      onRegisterVoiceTranscriptHandler(null);
    }
    return () => {
      onRegisterVoiceTranscriptHandler(null);
    };
  }, [toolMode, handleVoiceTranscript, onRegisterVoiceTranscriptHandler]);

  // Handle "Clear Marks on Page"
  useEffect(() => {
    if (clearMarksSeq === lastClearSeqRef.current) return;
    lastClearSeqRef.current = clearMarksSeq;
    const keys = activePageVerses.map((v) => `${v.surah}:${v.ayah}`);
    if (keys.length > 0) onClearMarksForVerses(keys);
  }, [clearMarksSeq, activePageVerses, onClearMarksForVerses]);

  // Execute step-reveal actions (+ Opening / + Word / + Verse)
  useEffect(() => {
    if (!hifzActionCmd || hifzActionCmd.seq === lastCmdSeqRef.current) return;
    lastCmdSeqRef.current = hifzActionCmd.seq;
    if (hifzActionCmd.kind === 'next-opening') {
      onUpdateHifzState((prev) => revealNextOpeningInList(prev, orderedRenderedWords));
    } else if (hifzActionCmd.kind === 'next-word') {
      onUpdateHifzState((prev) => revealNextWordInList(prev, orderedRenderedWords));
    } else if (hifzActionCmd.kind === 'next-verse') {
      onUpdateHifzState((prev) => revealNextVerseInList(prev, orderedRenderedWords));
    }
  }, [hifzActionCmd, orderedRenderedWords, onUpdateHifzState]);

  const handleWordClick = (
    verse: QuranVerse,
    wordIdx: number,
    orderInVerse: number,
    searchableIndices: number[],
    hl?: MushafHighlightRecord,
  ) => {
    const vk = `${verse.surah}:${verse.ayah}`;
    if (toolMode === 'read') {
      onSelectVerse(verse);
      return;
    }
    if (toolMode === 'mark') {
      if (markScope === 'verse') onToggleVerseMark(verse, markerColor);
      else onToggleWordMark(verse, wordIdx, markerColor);
      return;
    }
    // Hifz mode: if Voice Reveal is actively listening and user taps a DIFFERENT word on the active page,
    // jump the Voice Start Cursor cleanly there (revealing earlier words on the same page so the start spot is clear!)
    const tappedKey = `${vk}:${wordIdx}`;
    if (voiceRevealActive) {
      const clickedIdx = activePageEntries.findIndex((e) => e.word.key === tappedKey);
      if (clickedIdx !== -1 && tappedKey !== voiceCursorKeyRef.current) {
        hasLockedPositionRef.current = true;
        voiceCursorKeyRef.current = tappedKey;
        setVoiceCursorKey(tappedKey);
        onUpdateHifzState((prev) => {
          const nextRev = new Set(prev.revealedOverrides);
          const nextHid = new Set(prev.hiddenOverrides);
          for (let i = 0; i < clickedIdx; i++) {
            const priorKey = activePageEntries[i].word.key;
            nextRev.add(priorKey);
            nextHid.delete(priorKey);
          }
          // Ensure the tapped start word itself is hidden and ready for recitation
          nextRev.delete(tappedKey);
          nextHid.add(tappedKey);
          return { ...prev, revealedOverrides: nextRev, hiddenOverrides: nextHid };
        });
        return;
      }
    }

    // Standard Hifz tap: toggle word or whole verse override cleanly
    onUpdateHifzState((prev) => {
      const nextRev = new Set(prev.revealedOverrides);
      const nextHid = new Set(prev.hiddenOverrides);
      if (hifzScope === 'verse') {
        const anyHidden = searchableIndices.some((tokIdx, ord) =>
          computeWordHidden(
            prev,
            `${vk}:${tokIdx}`,
            ord,
            searchableIndices.length,
            Boolean(hl?.wholeVerseColor || hl?.wordColors?.[tokIdx]),
          ),
        );
        for (const tokIdx of searchableIndices) {
          const wk = `${vk}:${tokIdx}`;
          if (anyHidden) {
            nextRev.add(wk);
            nextHid.delete(wk);
          } else {
            nextRev.delete(wk);
            nextHid.add(wk);
          }
        }
      } else {
        const wk = `${vk}:${wordIdx}`;
        const currentlyHidden = computeWordHidden(
          prev,
          wk,
          orderInVerse,
          searchableIndices.length,
          Boolean(hl?.wholeVerseColor || hl?.wordColors?.[wordIdx]),
        );
        if (currentlyHidden) {
          nextRev.add(wk);
          nextHid.delete(wk);
        } else {
          nextRev.delete(wk);
          nextHid.add(wk);
        }
      }
      return { ...prev, revealedOverrides: nextRev, hiddenOverrides: nextHid };
    });
  };

  return (
    <div ref={containerRef} className="continuous-mushaf-shell">
      {continuousScroll && pageWindow.start > 1 && (
        <>
          <div ref={topSentinelRef} className="mushaf-scroll-sentinel" />
          <div className="mushaf-load-prev-bar no-print">
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                prependHeightBeforeRef.current = document.documentElement.scrollHeight;
                setPageWindow((prev) => ({
                  start: Math.max(1, prev.start - 3),
                  end: prev.end,
                }));
              }}
            >
              <ChevronUp size={15} />
              <span>
                {formatTemplate(t.mushaf.loadPrevPages, {
                  page: formatNumber(Math.max(1, pageWindow.start - 1), lang),
                })}
              </span>
            </button>
          </div>
        </>
      )}

      {/* ONE seamless continuous book stream (uses global Aa font & size, subtle inline page markers) */}
      <article className="mushaf-flow-sheet">
        {renderedPages.map((pageNum, pIdx) => {
          const verses = pagesMap.get(pageNum) ?? [];
          if (verses.length === 0) return null;
          const first = verses[0];
          const quarterKey = Math.min(4, Math.max(1, first.hizbQuarter)) as 1 | 2 | 3 | 4;
          const pageLabel = formatTemplate(t.verse.page, { page: formatNumber(pageNum, lang) });
          const juzLabel = formatTemplate(t.verse.juz, { juz: formatNumber(first.juz, lang) });
          const hizbLabel = `${formatTemplate(t.verse.hizb, { hizb: formatNumber(first.hizb, lang) })}${
            quarterKey > 1 ? ` · ${t.verse.quarters[quarterKey]}` : ''
          }`;

          return (
            <section
              key={pageNum}
              data-mushaf-page={pageNum}
              className="mushaf-flow-segment"
            >
              {pIdx > 0 && (
                <div className="mushaf-inline-page-divider" aria-label={pageLabel}>
                  <span>
                    {pageLabel} · {juzLabel} · {hizbLabel}
                  </span>
                </div>
              )}

              <div className="mushaf-continuous-body quran-text" dir="rtl" lang="ar">
                {verses.map((v, vIdx) => {
                  const vk = `${v.surah}:${v.ayah}`;
                  const surahMeta = surahMap.get(v.surah);
                  const startsSurah = v.ayah === 1;
                  const showBismillah =
                    startsSurah &&
                    v.surah !== 1 &&
                    v.surah !== 9 &&
                    !(v.surah === 1 && activeDataset.meta.numberingSystem === 'Kufi');
                  const prevOnPage = vIdx > 0 ? verses[vIdx - 1] : null;
                  const hizbBoundary =
                    prevOnPage &&
                    (prevOnPage.hizb !== v.hizb || prevOnPage.hizbQuarter !== v.hizbQuarter);
                  const vQuarter = Math.min(4, Math.max(1, v.hizbQuarter)) as 1 | 2 | 3 | 4;

                  const tokens = tokenizeVerse(v.text);
                  const searchableIndices: number[] = [];
                  const orderByTokIdx = new Map<number, number>();
                  for (let i = 0; i < tokens.length; i++) {
                    if (isSearchableToken(tokens[i])) {
                      orderByTokIdx.set(i, searchableIndices.length);
                      searchableIndices.push(i);
                    }
                  }

                  const badges = assignedByVerseKey.get(vk) ?? [];
                  const primaryCatColor =
                    showNotebookIndicators && badges.length > 0 ? badges[0].category.color : undefined;
                  const highlight = highlightsByVerseKey.get(vk);
                  const isSelected = selectedVerseKey === vk;

                  return (
                    <span key={v.id} className="mushaf-verse-unit">
                      {startsSurah && surahMeta && (
                        <span className="mushaf-surah-ornament" dir="rtl" lang="ar">
                          <span className="mushaf-surah-ornament-title">
                            سورة {surahMeta.nameAr}
                          </span>
                        </span>
                      )}

                      {showBismillah && (
                        <span className="mushaf-bismillah-line" dir="rtl" lang="ar">
                          {BISMILLAH_TEXT}
                        </span>
                      )}

                      {hizbBoundary && (
                        <span
                          className="mushaf-hizb-inline-badge"
                          title={formatTemplate(t.verse.hizb, { hizb: String(v.hizb) })}
                        >
                          ۞ {toArabicDigits(v.hizb)}
                          {vQuarter > 1 ? ` · ${t.verse.quarters[vQuarter]}` : ''}
                        </span>
                      )}

                      <span
                        className={`mushaf-verse-span ${isSelected ? 'is-selected' : ''} ${
                          highlight?.wholeVerseColor ? `hl-verse-${highlight.wholeVerseColor}` : ''
                        } ${primaryCatColor ? 'has-notebook-indicator' : ''}`}
                        style={
                          primaryCatColor
                            ? ({ '--nb-cat-color': primaryCatColor } as React.CSSProperties)
                            : undefined
                        }
                      >
                        {tokens.map((tok, idx) => {
                          const wk = `${vk}:${idx}`;
                          const orderInVerse = orderByTokIdx.get(idx);
                          const wordColor = highlight?.wordColors?.[idx];
                          const isMarked = Boolean(highlight?.wholeVerseColor || wordColor);
                          const isHidden =
                            toolMode === 'hifz' &&
                            orderInVerse !== undefined &&
                            computeWordHidden(
                              hifzState,
                              wk,
                              orderInVerse,
                              searchableIndices.length,
                              isMarked,
                            );

                          return (
                            <span key={idx}>
                              <span
                                role="button"
                                tabIndex={0}
                                data-surah={v.surah}
                                data-ayah={v.ayah}
                                data-word-idx={idx}
                                data-word-key={wk}
                                className={`mushaf-word ${isHidden ? 'is-hidden' : ''} ${
                                  voiceRevealActive && voiceCursorKey === wk ? 'is-voice-cursor' : ''
                                } ${wordColor ? `hl-word-${wordColor}` : ''}`}
                                onClick={() =>
                                  handleWordClick(
                                    v,
                                    idx,
                                    orderInVerse ?? 0,
                                    searchableIndices,
                                    highlight,
                                  )
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    handleWordClick(
                                      v,
                                      idx,
                                      orderInVerse ?? 0,
                                      searchableIndices,
                                      highlight,
                                    );
                                  }
                                }}
                              >
                                <span className="mushaf-word-ink">{tok}</span>
                              </span>{' '}
                            </span>
                          );
                        })}
                        <span
                          role="button"
                          tabIndex={0}
                          className="ayah-end-ornament mushaf-ayah-end"
                          onClick={() => onSelectVerse(v)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectVerse(v);
                            }
                          }}
                          title={`${v.surah}:${v.ayah}`}
                        >
                          ﴿{toArabicDigits(v.ayah)}﴾
                        </span>{' '}
                      </span>
                    </span>
                  );
                })}
              </div>
            </section>
          );
        })}
      </article>

      <div ref={bottomSentinelRef} className="mushaf-scroll-sentinel" />
    </div>
  );
}
