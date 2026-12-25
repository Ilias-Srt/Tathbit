import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronUp } from 'lucide-react';
import type {
  Language,
  MushafHighlightRecord,
  MushafMarkerColor,
  MushafStylePreset,
  MushafToolMode,
  QuranVerse,
  RiwayaDataset,
  SurahMeta,
} from '../../types/quran';
import type { TranslationDict } from '../../i18n/en';
import type { AssignedCategoryBadge } from '../ResultCard';
import type { MushafFontOverride } from './MushafToolbar';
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

const BISMILLAH_TEXT = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const MAX_DOM_PAGES = 16;

interface ContinuousMushafViewProps {
  activeDataset: RiwayaDataset;
  anchorPage: number;
  jumpToken: number;
  toolMode: MushafToolMode;
  markerColor: MushafMarkerColor;
  markScope: 'word' | 'verse';
  hifzScope: 'word' | 'verse';
  hifzState: PersistentHifzState;
  hifzActionCmd: { seq: number; kind: 'next-opening' | 'next-word' | 'next-verse' } | null;
  showNotebookIndicators: boolean;
  stylePreset: MushafStylePreset;
  showPageFrame: boolean;
  fontOverride: MushafFontOverride;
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
}

function getFontStack(override: MushafFontOverride, stylePreset: MushafStylePreset): string | undefined {
  if (override === 'moroccan-muhammadi') {
    return `'Moroccan Muhammadi', 'KFGQPC Warsh', 'Amiri Quran', serif`;
  }
  if (override === 'kfgqpc-warsh') {
    return `'KFGQPC Warsh', 'Amiri Quran', serif`;
  }
  if (override === 'kfgqpc-hafs') {
    return `'KFGQPC Hafs', 'Amiri Quran', serif`;
  }
  if (override === 'amiri-quran') {
    return `'Amiri Quran', 'Scheherazade New', serif`;
  }
  if (override === 'scheherazade-new') {
    return `'Scheherazade New', 'Amiri Quran', serif`;
  }
  if (stylePreset === 'maghribi') {
    return `'Moroccan Muhammadi', 'KFGQPC Warsh', 'Amiri Quran', serif`;
  }
  return undefined;
}

export function ContinuousMushafView({
  activeDataset,
  anchorPage,
  jumpToken,
  toolMode,
  markerColor,
  markScope,
  hifzScope,
  hifzState,
  hifzActionCmd,
  showNotebookIndicators,
  stylePreset,
  showPageFrame,
  fontOverride,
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
}: ContinuousMushafViewProps) {
  const [pageWindow, setPageWindow] = useState<{ start: number; end: number }>(() => ({
    start: Math.max(1, anchorPage),
    end: Math.min(604, anchorPage + 3),
  }));
  const [activeVisiblePage, setActiveVisiblePage] = useState<number>(anchorPage);

  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastCmdSeqRef = useRef<number>(0);
  const lastClearSeqRef = useRef<number>(clearMarksSeq);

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

  // Reset window cleanly whenever user explicitly jumps via Surah / Page / Juz / Hizb selector
  useEffect(() => {
    const safeStart = Math.min(604, Math.max(1, anchorPage));
    setPageWindow({
      start: safeStart,
      end: Math.min(604, safeStart + 3),
    });
    setActiveVisiblePage(safeStart);
  }, [anchorPage, jumpToken, activeDataset.meta.id]);

  // Infinite scroll downwards via IntersectionObserver
  useEffect(() => {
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
  }, []);

  // Track which page is currently centered in viewport to update live header metadata
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-mushaf-page]'));
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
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
  const orderedRenderedWords = useMemo<OrderedHifzWord[]>(() => {
    const out: OrderedHifzWord[] = [];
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
          out.push({
            key: `${vk}:${tokIdx}`,
            verseKey: vk,
            orderInVerse: order,
            totalInVerse: searchable.length,
            isMarked,
          });
        }
      }
    }
    return out;
  }, [renderedPages, activeVisiblePage, pagesMap, highlightsByVerseKey]);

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
    // Hifz mode: toggle word or whole verse override cleanly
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

  const customFontFamily = getFontStack(fontOverride, stylePreset);

  return (
    <div
      ref={containerRef}
      className={`continuous-mushaf-shell style-${stylePreset} ${showPageFrame ? 'with-frame' : ''}`}
    >
      {pageWindow.start > 1 && (
        <div className="mushaf-load-prev-bar no-print">
          <button
            type="button"
            className="icon-btn"
            onClick={() =>
              setPageWindow((prev) => ({
                start: Math.max(1, prev.start - 2),
                end: prev.end,
              }))
            }
          >
            <ChevronUp size={15} />
            <span>
              {formatTemplate(t.mushaf.loadPrevPages, {
                page: formatNumber(Math.max(1, pageWindow.start - 1), lang),
              })}
            </span>
          </button>
        </div>
      )}

      {renderedPages.map((pageNum) => {
        const verses = pagesMap.get(pageNum) ?? [];
        if (verses.length === 0) return null;
        const first = verses[0];
        const firstSurah = surahMap.get(first.surah);
        const quarterKey = Math.min(4, Math.max(1, first.hizbQuarter)) as 1 | 2 | 3 | 4;
        const pageLabel = formatTemplate(t.verse.page, { page: formatNumber(pageNum, lang) });
        const juzLabel = formatTemplate(t.verse.juz, { juz: formatNumber(first.juz, lang) });
        const hizbLabel = `${formatTemplate(t.verse.hizb, { hizb: formatNumber(first.hizb, lang) })}${
          quarterKey > 1 ? ` · ${t.verse.quarters[quarterKey]}` : ''
        }`;

        return (
          <article
            key={pageNum}
            data-mushaf-page={pageNum}
            className={`mushaf-book-sheet style-${stylePreset} ${showPageFrame ? 'framed' : ''}`}
          >
            <header className="mushaf-sheet-header">
              <span className="mushaf-sheet-surah">
                {firstSurah
                  ? lang === 'ar'
                    ? `سورة ${firstSurah.nameAr}`
                    : `${firstSurah.nameEn} · ${firstSurah.nameAr}`
                  : ''}
              </span>
              <span className="mushaf-sheet-meta">
                {pageLabel} · {juzLabel} · {hizbLabel}
              </span>
            </header>

            <div
              className="mushaf-continuous-body quran-text"
              dir="rtl"
              lang="ar"
              style={customFontFamily ? { fontFamily: customFontFamily } : undefined}
            >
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
                      <span
                        className={`mushaf-surah-ornament style-${stylePreset}`}
                        dir="rtl"
                        lang="ar"
                      >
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
                        className={`mushaf-hizb-inline-badge style-${stylePreset}`}
                        title={formatTemplate(t.verse.hizb, { hizb: String(v.hizb) })}
                      >
                        ۞ {stylePreset === 'maghribi' ? `ح ${toArabicDigits(v.hizb)}` : toArabicDigits(v.hizb)}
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
                              className={`mushaf-word ${isHidden ? 'is-hidden' : ''} ${
                                wordColor ? `hl-word-${wordColor}` : ''
                              }`}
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

            <footer className="mushaf-sheet-footer">
              <span>{formatNumber(pageNum, lang)}</span>
            </footer>
          </article>
        );
      })}

      <div ref={bottomSentinelRef} className="mushaf-scroll-sentinel" />
    </div>
  );
}
