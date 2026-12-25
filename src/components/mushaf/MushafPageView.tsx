import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
} from 'lucide-react';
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
import type { HifzPresetId } from './MushafToolbar';
import {
  ensureQcfPageFont,
  loadQcfPageData,
  loadSvgMushafPage,
  preloadNeighborMushafPages,
  type MushafEditionOption,
  type QcfPageData,
  type QcfWordItem,
} from '../../mushaf/mushafAssets';
import { getCustomMushafPageImage } from '../../storage/db';
import { formatNumber, formatTemplate } from '../../i18n';

const BISMILLAH_TEXT = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

const MARKER_SVG_FILL: Record<MushafMarkerColor, string> = {
  gold: 'rgba(217, 155, 30, 0.34)',
  emerald: 'rgba(21, 128, 61, 0.28)',
  coral: 'rgba(220, 38, 38, 0.26)',
  sky: 'rgba(37, 99, 235, 0.26)',
  plum: 'rgba(147, 51, 234, 0.26)',
};

interface MushafPageViewProps {
  activeDataset: RiwayaDataset;
  page: number;
  edition: MushafEditionOption | null;
  toolMode: MushafToolMode;
  markerColor: MushafMarkerColor;
  markScope: 'word' | 'verse';
  hifzScope: 'word' | 'verse';
  showNotebookIndicators: boolean;
  tajweedColorsOn: boolean;
  paperModeOn: boolean;
  isDarkTheme: boolean;
  pageContinuousScroll: boolean;
  selectedVerseKey: string | null;
  assignedByVerseKey: Map<string, AssignedCategoryBadge[]>;
  highlightsByVerseKey: Map<string, MushafHighlightRecord>;
  hifzCommand: {
    seq: number;
    kind: 'preset' | 'next-word' | 'next-verse' | 'reveal-all' | 'hide-all';
    preset?: HifzPresetId;
  } | null;
  clearMarksSeq: number;
  lang: Language;
  t: TranslationDict;
  onChangePage: (page: number) => void;
  onSelectVerse: (verse: QuranVerse) => void;
  onToggleWordMark: (verse: QuranVerse, wordIndex: number, color: MushafMarkerColor) => void;
  onToggleVerseMark: (verse: QuranVerse, color: MushafMarkerColor) => void;
  onClearMarksForVerses: (verseKeys: string[]) => void;
  onSwitchToContinuous: () => void;
  onSwitchRiwaya: (riwayaId: string) => void;
}

interface SinglePageCardProps {
  pageNum: number;
  edition: MushafEditionOption;
  activeDataset: RiwayaDataset;
  surahMap: Map<number, SurahMeta>;
  verseLookup: Map<string, QuranVerse>;
  toolMode: MushafToolMode;
  markerColor: MushafMarkerColor;
  markScope: 'word' | 'verse';
  hifzScope: 'word' | 'verse';
  showNotebookIndicators: boolean;
  tajweedColorsOn: boolean;
  paperModeOn: boolean;
  isDarkTheme: boolean;
  selectedVerseKey: string | null;
  assignedByVerseKey: Map<string, AssignedCategoryBadge[]>;
  highlightsByVerseKey: Map<string, MushafHighlightRecord>;
  hiddenWordKeys: Set<string>;
  hiddenSvgVerses: Set<string>;
  lang: Language;
  t: TranslationDict;
  onReportQcfData?: (pageNum: number, data: QcfPageData) => void;
  onWordInteract: (word: QcfWordItem, allVerseWords: QcfWordItem[]) => void;
  onSvgVerseInteract: (surah: number, ayah: number) => void;
}

function SingleMushafPageCard({
  pageNum,
  edition,
  activeDataset,
  surahMap,
  verseLookup,
  toolMode,
  showNotebookIndicators,
  tajweedColorsOn,
  paperModeOn,
  isDarkTheme,
  selectedVerseKey,
  assignedByVerseKey,
  highlightsByVerseKey,
  hiddenWordKeys,
  hiddenSvgVerses,
  lang,
  t,
  onReportQcfData,
  onWordInteract,
  onSvgVerseInteract,
}: SinglePageCardProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qcfData, setQcfData] = useState<QcfPageData | null>(null);
  const [fontFamily, setFontFamily] = useState<string | null>(null);
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);
  const [customImgUrl, setCustomImgUrl] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const svgHostRef = useRef<HTMLDivElement | null>(null);
  const useDarkTajweedFont = isDarkTheme && !paperModeOn;

  useEffect(() => {
    let cancelled = false;
    let revokedUrl: string | null = null;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        if (edition.kind === 'qcf-v1' || edition.kind === 'qcf-v4') {
          const edId = edition.id as 'hafs-v1' | 'hafs-v4-tajweed';
          const [data, fam] = await Promise.all([
            loadQcfPageData(pageNum),
            ensureQcfPageFont(edId, pageNum, tajweedColorsOn, useDarkTajweedFont),
          ]);
          if (cancelled) return;
          setQcfData(data);
          setFontFamily(fam);
          setSvgMarkup(null);
          setCustomImgUrl(null);
          onReportQcfData?.(pageNum, data);
          preloadNeighborMushafPages(edition.id, pageNum, tajweedColorsOn, useDarkTajweedFont);
        } else if (edition.kind === 'svg') {
          const markup = await loadSvgMushafPage(edition.id, pageNum);
          if (cancelled) return;
          setSvgMarkup(markup);
          setQcfData(null);
          setFontFamily(null);
          setCustomImgUrl(null);
          preloadNeighborMushafPages(edition.id, pageNum, false, false);
        } else {
          const img = await getCustomMushafPageImage(pageNum);
          if (cancelled) return;
          if (!img) {
            setCustomImgUrl(null);
            setError(formatTemplate(t.mushaf.customPageMissing, { page: formatNumber(pageNum, lang) }));
          } else {
            revokedUrl = URL.createObjectURL(img.blob);
            setCustomImgUrl(revokedUrl);
          }
          setQcfData(null);
          setSvgMarkup(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
  }, [
    pageNum,
    edition.id,
    edition.kind,
    tajweedColorsOn,
    useDarkTajweedFont,
    reloadNonce,
    lang,
    t.mushaf.customPageMissing,
    onReportQcfData,
  ]);

  // Apply dynamic interactive colors & Hifz covers onto inline SVG ayah polygons
  useEffect(() => {
    const host = svgHostRef.current;
    if (!host || !svgMarkup) return;
    const polygons = host.querySelectorAll<SVGPathElement>('path.ayahPolygon, path[surah][ayah]');
    const coverFill = paperModeOn || !isDarkTheme ? '#e5decb' : '#1b352c';

    polygons.forEach((poly) => {
      const s = Number(poly.getAttribute('surah'));
      const a = Number(poly.getAttribute('ayah'));
      if (!Number.isInteger(s) || !Number.isInteger(a)) return;
      const vk = `${s}:${a}`;
      const isHidden = hiddenSvgVerses.has(vk);
      const hl = highlightsByVerseKey.get(vk);
      const badges = assignedByVerseKey.get(vk) ?? [];
      const isSelected = selectedVerseKey === vk;

      poly.style.cursor = 'pointer';
      poly.style.transition = 'fill 0.14s ease, fill-opacity 0.14s ease';

      if (isHidden) {
        poly.setAttribute('fill', coverFill);
        poly.setAttribute('fill-opacity', '0.97');
        poly.style.stroke = 'var(--accent)';
        poly.style.strokeWidth = '0.8';
        poly.style.strokeDasharray = '3 2';
      } else if (hl?.wholeVerseColor) {
        poly.setAttribute('fill', MARKER_SVG_FILL[hl.wholeVerseColor]);
        poly.setAttribute('fill-opacity', '1');
        poly.style.stroke = isSelected ? 'var(--accent)' : 'none';
        poly.style.strokeWidth = isSelected ? '1.2' : '0';
        poly.style.strokeDasharray = 'none';
      } else if (isSelected) {
        poly.setAttribute('fill', 'rgba(21, 115, 71, 0.22)');
        poly.setAttribute('fill-opacity', '1');
        poly.style.stroke = '#157347';
        poly.style.strokeWidth = '1.2';
        poly.style.strokeDasharray = 'none';
      } else if (showNotebookIndicators && badges.length > 0) {
        poly.setAttribute('fill', badges[0].category.color);
        poly.setAttribute('fill-opacity', '0.16');
        poly.style.stroke = badges[0].category.color;
        poly.style.strokeWidth = '0.6';
        poly.style.strokeDasharray = 'none';
      } else {
        poly.setAttribute('fill', 'transparent');
        poly.setAttribute('fill-opacity', '0');
        poly.style.stroke = 'none';
        poly.style.strokeWidth = '0';
        poly.style.strokeDasharray = 'none';
      }
    });
  }, [
    svgMarkup,
    hiddenSvgVerses,
    highlightsByVerseKey,
    assignedByVerseKey,
    selectedVerseKey,
    showNotebookIndicators,
    paperModeOn,
    isDarkTheme,
  ]);

  // Page header metadata from active dataset
  const firstVerseOnPage = useMemo(() => {
    return activeDataset.verses.find((v) => v.page === pageNum) ?? null;
  }, [activeDataset, pageNum]);

  const firstSurah = firstVerseOnPage ? surahMap.get(firstVerseOnPage.surah) : undefined;
  const pageLabel = formatTemplate(t.verse.page, { page: formatNumber(pageNum, lang) });
  const juzLabel = firstVerseOnPage
    ? formatTemplate(t.verse.juz, { juz: formatNumber(firstVerseOnPage.juz, lang) })
    : '';
  const hizbLabel = firstVerseOnPage
    ? formatTemplate(t.verse.hizb, { hizb: formatNumber(firstVerseOnPage.hizb, lang) })
    : '';

  const wordsByVerseKey = useMemo(() => {
    const map = new Map<string, QcfWordItem[]>();
    if (!qcfData) return map;
    for (const w of qcfData.allWords) {
      if (w.isAyahEnd) continue;
      const vk = `${w.surah}:${w.ayah}`;
      const list = map.get(vk);
      if (list) list.push(w);
      else map.set(vk, [w]);
    }
    return map;
  }, [qcfData]);

  const handleSvgClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = (e.target as Element | null)?.closest('path.ayahPolygon, path[surah][ayah]');
    if (!target) return;
    const s = Number(target.getAttribute('surah'));
    const a = Number(target.getAttribute('ayah'));
    if (Number.isInteger(s) && Number.isInteger(a)) {
      onSvgVerseInteract(s, a);
    }
  };

  return (
    <article
      data-mushaf-page={pageNum}
      className={`mushaf-page-frame ${paperModeOn ? 'paper-mode' : ''} ${
        pageNum <= 2 ? 'opening-page' : ''
      }`}
    >
      <header className="mushaf-page-running-header">
        <span>
          {firstSurah
            ? lang === 'ar'
              ? `سورة ${firstSurah.nameAr}`
              : `${firstSurah.nameEn} · ${firstSurah.nameAr}`
            : ''}
        </span>
        <span>
          {pageLabel}
          {juzLabel ? ` · ${juzLabel}` : ''}
          {hizbLabel ? ` · ${hizbLabel}` : ''}
        </span>
      </header>

      {loading ? (
        <div className="mushaf-page-state">
          <Loader2 size={28} className="spin-icon" />
          <span>{formatTemplate(t.mushaf.loadingPage, { page: formatNumber(pageNum, lang) })}</span>
        </div>
      ) : error ? (
        <div className="mushaf-page-state error">
          <AlertCircle size={26} />
          <p>{error}</p>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setReloadNonce((n) => n + 1)}
          >
            <RefreshCw size={14} />
            <span>{t.mushaf.retryBtn}</span>
          </button>
        </div>
      ) : edition.kind === 'custom-images' && customImgUrl ? (
        <div className="mushaf-custom-img-wrap">
          <img
            src={customImgUrl}
            alt={`Page ${pageNum}`}
            className="mushaf-custom-img"
            loading="lazy"
          />
        </div>
      ) : edition.kind === 'svg' && svgMarkup ? (
        <div
          ref={svgHostRef}
          className={`mushaf-svg-stage ${
            !paperModeOn && isDarkTheme ? 'svg-dark-invert' : ''
          } tool-${toolMode}`}
          onClick={handleSvgClick}
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      ) : qcfData && fontFamily ? (
        <div
          className={`mushaf-qcf-15lines ${pageNum <= 2 ? 'opening-spread' : ''}`}
          dir="rtl"
          lang="ar"
          style={{ fontFamily: `'${fontFamily}', 'KFGQPC Hafs', serif` }}
        >
          {qcfData.lines.map((line, lIdx) => {
            if (line.kind === 'surah-header' && line.surahNumber) {
              const sm = surahMap.get(line.surahNumber);
              return (
                <div key={`sh-${line.surahNumber}-${lIdx}`} className="qcf-line qcf-surah-line">
                  <div className="mushaf-surah-ornament style-madani compact">
                    <span className="mushaf-surah-ornament-title">
                      سورة {sm?.nameAr ?? line.surahNumber}
                    </span>
                  </div>
                </div>
              );
            }
            if (line.kind === 'bismillah') {
              return (
                <div
                  key={`bis-${line.surahNumber}-${lIdx}`}
                  className="qcf-line qcf-bismillah-line"
                  style={{ fontFamily: `'KFGQPC Hafs', 'Amiri Quran', serif` }}
                >
                  {BISMILLAH_TEXT}
                </div>
              );
            }

            const words = line.words ?? [];
            return (
              <div
                key={`ln-${line.lineNumber}-${lIdx}`}
                className={`qcf-line qcf-words-line ${pageNum <= 2 ? 'centered-line' : ''}`}
              >
                {words.map((w) => {
                  const vk = `${w.surah}:${w.ayah}`;
                  const glyph = edition.kind === 'qcf-v1' ? w.codeV1 : w.codeV2;
                  const wk = `${vk}:${w.wordIndex}`;
                  const isHidden = !w.isAyahEnd && hiddenWordKeys.has(wk);
                  const hl = highlightsByVerseKey.get(vk);
                  const wordColor = !w.isAyahEnd ? hl?.wordColors?.[w.wordIndex] : undefined;
                  const verseColor = hl?.wholeVerseColor;
                  const badges = assignedByVerseKey.get(vk) ?? [];
                  const nbColor =
                    showNotebookIndicators && badges.length > 0
                      ? badges[0].category.color
                      : undefined;
                  const isSelected = selectedVerseKey === vk;
                  const allVerseWords = wordsByVerseKey.get(vk) ?? [];

                  return (
                    <span
                      key={w.id}
                      role="button"
                      tabIndex={0}
                      data-surah={w.surah}
                      data-ayah={w.ayah}
                      data-word-idx={w.wordIndex}
                      title={
                        verseLookup.has(vk)
                          ? `${w.surah}:${w.ayah}`
                          : undefined
                      }
                      className={`qcf-word ${w.isAyahEnd ? 'is-ayah-end' : ''} ${
                        isHidden ? 'is-hidden' : ''
                      } ${isSelected ? 'is-selected' : ''} ${
                        verseColor ? `hl-verse-${verseColor}` : ''
                      } ${wordColor ? `hl-word-${wordColor}` : ''} ${
                        nbColor ? 'has-notebook-indicator' : ''
                      }`}
                      style={
                        nbColor
                          ? ({ '--nb-cat-color': nbColor } as React.CSSProperties)
                          : undefined
                      }
                      onClick={() => onWordInteract(w, allVerseWords)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onWordInteract(w, allVerseWords);
                        }
                      }}
                    >
                      <span className="mushaf-word-ink">{glyph}</span>
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
      ) : null}

      <footer className="mushaf-page-running-footer">
        <span>{formatNumber(pageNum, lang)}</span>
      </footer>
    </article>
  );
}

export function MushafPageView({
  activeDataset,
  page,
  edition,
  toolMode,
  markerColor,
  markScope,
  hifzScope,
  showNotebookIndicators,
  tajweedColorsOn,
  paperModeOn,
  isDarkTheme,
  pageContinuousScroll,
  selectedVerseKey,
  assignedByVerseKey,
  highlightsByVerseKey,
  hifzCommand,
  clearMarksSeq,
  lang,
  t,
  onChangePage,
  onSelectVerse,
  onToggleWordMark,
  onToggleVerseMark,
  onClearMarksForVerses,
  onSwitchToContinuous,
  onSwitchRiwaya,
}: MushafPageViewProps) {
  const [hiddenWordKeys, setHiddenWordKeys] = useState<Set<string>>(new Set());
  const [lastPresetWords, setLastPresetWords] = useState<Set<string>>(new Set());
  const [hiddenSvgVerses, setHiddenSvgVerses] = useState<Set<string>>(new Set());
  const [lastPresetSvgVerses, setLastPresetSvgVerses] = useState<Set<string>>(new Set());
  const [scrollPagesEnd, setScrollPagesEnd] = useState<number>(() => Math.min(604, page + 2));

  const qcfDataByPageRef = useRef<Map<number, QcfPageData>>(new Map());
  const lastCmdSeqRef = useRef<number>(0);
  const lastClearSeqRef = useRef<number>(clearMarksSeq);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const scrollSentinelRef = useRef<HTMLDivElement | null>(null);

  const surahMap = useMemo<Map<number, SurahMeta>>(
    () => new Map(activeDataset.surahs.map((s) => [s.number, s])),
    [activeDataset],
  );
  const verseLookup = useMemo<Map<string, QuranVerse>>(
    () => new Map(activeDataset.verses.map((v) => [`${v.surah}:${v.ayah}`, v])),
    [activeDataset],
  );

  // Sync scroll range when user jumps to a new page
  useEffect(() => {
    setScrollPagesEnd(Math.min(604, page + 2));
  }, [page, pageContinuousScroll]);

  // Infinite scroll when pageContinuousScroll is enabled
  useEffect(() => {
    if (!pageContinuousScroll) return;
    const el = scrollSentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setScrollPagesEnd((prev) => Math.min(604, prev + 2));
        }
      },
      { rootMargin: '500px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [pageContinuousScroll]);

  // PC Left/Right keyboard arrows for single-page flip (RTL natural: Left = Next Page, Right = Prev Page)
  useEffect(() => {
    if (pageContinuousScroll || !edition) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        if (page < 604) onChangePage(page + 1);
      } else if (e.key === 'ArrowRight') {
        if (page > 1) onChangePage(page - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [page, pageContinuousScroll, edition, onChangePage]);

  const handleReportQcfData = useCallback((pNum: number, data: QcfPageData) => {
    qcfDataByPageRef.current.set(pNum, data);
  }, []);

  // Verses on the current page (used for SVG presets & Clear Page Marks)
  const currentPageDatasetVerses = useMemo(
    () => activeDataset.verses.filter((v) => v.page === page),
    [activeDataset, page],
  );

  // Clear marks on current page
  useEffect(() => {
    if (clearMarksSeq === lastClearSeqRef.current) return;
    lastClearSeqRef.current = clearMarksSeq;
    const qcf = qcfDataByPageRef.current.get(page);
    const keys = qcf
      ? qcf.versesOnPage.map((v) => `${v.surah}:${v.ayah}`)
      : currentPageDatasetVerses.map((v) => `${v.surah}:${v.ayah}`);
    if (keys.length > 0) onClearMarksForVerses(keys);
  }, [clearMarksSeq, page, currentPageDatasetVerses, onClearMarksForVerses]);

  // Execute Hifz commands on current page
  useEffect(() => {
    if (!hifzCommand || hifzCommand.seq === lastCmdSeqRef.current) return;
    lastCmdSeqRef.current = hifzCommand.seq;

    const isWordCapable = Boolean(edition?.supportsWordInteraction);

    if (!isWordCapable) {
      // SVG / verse-level Hifz mode
      const pageVerseKeys = currentPageDatasetVerses.map((v) => `${v.surah}:${v.ayah}`);
      if (hifzCommand.kind === 'reveal-all') {
        setHiddenSvgVerses(new Set());
      } else if (hifzCommand.kind === 'hide-all') {
        const target =
          lastPresetSvgVerses.size > 0 ? new Set(lastPresetSvgVerses) : new Set(pageVerseKeys);
        setLastPresetSvgVerses(target);
        setHiddenSvgVerses(target);
      } else if (hifzCommand.kind === 'next-verse' || hifzCommand.kind === 'next-word') {
        setHiddenSvgVerses((prev) => {
          const next = pageVerseKeys.find((k) => prev.has(k));
          if (!next) return prev;
          const copy = new Set(prev);
          copy.delete(next);
          return copy;
        });
      } else if (hifzCommand.kind === 'preset') {
        const set = new Set(pageVerseKeys);
        setLastPresetSvgVerses(set);
        setHiddenSvgVerses(set);
      }
      return;
    }

    const qcf = qcfDataByPageRef.current.get(page);
    if (!qcf) return;
    const playableWords = qcf.allWords.filter((w) => !w.isAyahEnd);
    const wordOrder = playableWords.map((w) => ({
      key: `${w.surah}:${w.ayah}:${w.wordIndex}`,
      verseKey: `${w.surah}:${w.ayah}`,
    }));

    if (hifzCommand.kind === 'reveal-all') {
      setHiddenWordKeys(new Set());
    } else if (hifzCommand.kind === 'hide-all') {
      const target =
        lastPresetWords.size > 0
          ? new Set(lastPresetWords)
          : new Set(wordOrder.map((x) => x.key));
      setLastPresetWords(target);
      setHiddenWordKeys(target);
    } else if (hifzCommand.kind === 'next-word') {
      setHiddenWordKeys((prev) => {
        const nextHidden = wordOrder.find((w) => prev.has(w.key));
        if (!nextHidden) return prev;
        const copy = new Set(prev);
        copy.delete(nextHidden.key);
        return copy;
      });
    } else if (hifzCommand.kind === 'next-verse') {
      setHiddenWordKeys((prev) => {
        const firstHidden = wordOrder.find((w) => prev.has(w.key));
        if (!firstHidden) return prev;
        const copy = new Set(prev);
        for (const w of wordOrder) {
          if (w.verseKey === firstHidden.verseKey) copy.delete(w.key);
        }
        return copy;
      });
    } else if (hifzCommand.kind === 'preset' && hifzCommand.preset) {
      const byVerse = new Map<string, QcfWordItem[]>();
      for (const w of playableWords) {
        const vk = `${w.surah}:${w.ayah}`;
        const list = byVerse.get(vk) ?? [];
        list.push(w);
        byVerse.set(vk, list);
      }
      const next = new Set<string>();
      for (const [vk, list] of byVerse.entries()) {
        if (hifzCommand.preset === 'all') {
          for (const w of list) next.add(`${vk}:${w.wordIndex}`);
        } else if (hifzCommand.preset === 'openings') {
          const keep = list.length > 3 ? 2 : 1;
          for (const w of list.slice(keep)) next.add(`${vk}:${w.wordIndex}`);
        } else if (hifzCommand.preset === 'endings') {
          const hideCount = list.length > 4 ? 3 : Math.min(2, list.length);
          for (const w of list.slice(-hideCount)) next.add(`${vk}:${w.wordIndex}`);
        } else if (hifzCommand.preset === 'marked') {
          const hl = highlightsByVerseKey.get(vk);
          if (hl) {
            if (hl.wholeVerseColor) {
              for (const w of list) next.add(`${vk}:${w.wordIndex}`);
            } else {
              for (const k of Object.keys(hl.wordColors)) {
                next.add(`${vk}:${Number(k)}`);
              }
            }
          }
        }
      }
      setLastPresetWords(next);
      setHiddenWordKeys(next);
    }
  }, [
    hifzCommand,
    edition?.supportsWordInteraction,
    page,
    currentPageDatasetVerses,
    highlightsByVerseKey,
    lastPresetWords,
    lastPresetSvgVerses,
  ]);

  const handleWordInteract = (word: QcfWordItem, allVerseWords: QcfWordItem[]) => {
    const vk = `${word.surah}:${word.ayah}`;
    const verse = verseLookup.get(vk);
    if (toolMode === 'read' || word.isAyahEnd) {
      if (verse) onSelectVerse(verse);
      return;
    }
    if (toolMode === 'mark') {
      if (!verse) return;
      if (markScope === 'verse') onToggleVerseMark(verse, markerColor);
      else onToggleWordMark(verse, word.wordIndex, markerColor);
      return;
    }
    // Hifz mode
    if (hifzScope === 'verse') {
      setHiddenWordKeys((prev) => {
        const next = new Set(prev);
        const anyHidden = allVerseWords.some((w) => next.has(`${vk}:${w.wordIndex}`));
        for (const w of allVerseWords) {
          if (anyHidden) next.delete(`${vk}:${w.wordIndex}`);
          else next.add(`${vk}:${w.wordIndex}`);
        }
        return next;
      });
    } else {
      const wk = `${vk}:${word.wordIndex}`;
      setHiddenWordKeys((prev) => {
        const next = new Set(prev);
        if (next.has(wk)) next.delete(wk);
        else next.add(wk);
        return next;
      });
    }
  };

  const handleSvgVerseInteract = (surah: number, ayah: number) => {
    const vk = `${surah}:${ayah}`;
    const verse = verseLookup.get(vk);
    if (toolMode === 'read') {
      if (verse) onSelectVerse(verse);
      return;
    }
    if (toolMode === 'mark') {
      if (verse) onToggleVerseMark(verse, markerColor);
      return;
    }
    setHiddenSvgVerses((prev) => {
      const next = new Set(prev);
      if (next.has(vk)) next.delete(vk);
      else next.add(vk);
      return next;
    });
  };

  // Friendly notice if active Riwaya has no 604-page asset package (e.g. As-Susi, Al-Bazzi, Qunbul)
  if (!edition) {
    return (
      <div className="mushaf-fallback-banner">
        <BookOpen size={30} style={{ color: 'var(--accent)' }} />
        <h3>{t.mushaf.noPageEditionTitle}</h3>
        <p>
          {formatTemplate(t.mushaf.noPageEditionDesc, {
            riwaya: lang === 'ar' ? activeDataset.meta.nameAr : activeDataset.meta.nameEn,
          })}
        </p>
        <div className="mushaf-fallback-actions">
          <button type="button" className="icon-btn primary" onClick={onSwitchToContinuous}>
            <span>{t.mushaf.switchToContinuousBtn}</span>
          </button>
          <button type="button" className="icon-btn" onClick={() => onSwitchRiwaya('hafs')}>
            <span>{t.mushaf.switchToHafsBtn}</span>
          </button>
          <button type="button" className="icon-btn" onClick={() => onSwitchRiwaya('warsh')}>
            <span>{t.mushaf.switchToWarshBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  const pagesToRender: number[] = [];
  if (pageContinuousScroll) {
    for (let p = page; p <= scrollPagesEnd; p++) pagesToRender.push(p);
  } else {
    pagesToRender.push(page);
  }

  return (
    <div
      className="mushaf-page-workspace"
      onTouchStart={(e) => {
        if (pageContinuousScroll || e.touches.length !== 1) return;
        swipeStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        if (pageContinuousScroll || !swipeStartRef.current || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - swipeStartRef.current.x;
        const dy = e.changedTouches[0].clientY - swipeStartRef.current.y;
        swipeStartRef.current = null;
        if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        // Arabic RTL page turn: swipe right -> next page, swipe left -> previous page
        if (dx > 0 && page < 604) onChangePage(page + 1);
        else if (dx < 0 && page > 1) onChangePage(page - 1);
      }}
    >
      {/* Top Page Flip Bar (in single-page mode) */}
      {!pageContinuousScroll && (
        <div className="mushaf-page-flip-bar no-print">
          <button
            type="button"
            className="icon-btn"
            disabled={page >= 604}
            onClick={() => onChangePage(Math.min(604, page + 1))}
            title={t.mushaf.nextPageBtn}
          >
            <ChevronLeft size={16} />
            <span>{t.mushaf.nextPageBtn}</span>
          </button>

          <span className="mushaf-page-indicator">
            {formatTemplate(t.verse.page, { page: formatNumber(page, lang) })}
          </span>

          <button
            type="button"
            className="icon-btn"
            disabled={page <= 1}
            onClick={() => onChangePage(Math.max(1, page - 1))}
            title={t.mushaf.prevPageBtn}
          >
            <span>{t.mushaf.prevPageBtn}</span>
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {pagesToRender.map((pNum) => (
        <SingleMushafPageCard
          key={`${edition.id}-${pNum}`}
          pageNum={pNum}
          edition={edition}
          activeDataset={activeDataset}
          surahMap={surahMap}
          verseLookup={verseLookup}
          toolMode={toolMode}
          markerColor={markerColor}
          markScope={markScope}
          hifzScope={hifzScope}
          showNotebookIndicators={showNotebookIndicators}
          tajweedColorsOn={tajweedColorsOn}
          paperModeOn={paperModeOn}
          isDarkTheme={isDarkTheme}
          selectedVerseKey={selectedVerseKey}
          assignedByVerseKey={assignedByVerseKey}
          highlightsByVerseKey={highlightsByVerseKey}
          hiddenWordKeys={hiddenWordKeys}
          hiddenSvgVerses={hiddenSvgVerses}
          lang={lang}
          t={t}
          onReportQcfData={handleReportQcfData}
          onWordInteract={handleWordInteract}
          onSvgVerseInteract={handleSvgVerseInteract}
        />
      ))}

      {pageContinuousScroll && scrollPagesEnd < 604 && (
        <div ref={scrollSentinelRef} className="mushaf-scroll-sentinel" />
      )}
    </div>
  );
}
