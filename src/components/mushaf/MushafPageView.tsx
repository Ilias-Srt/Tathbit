import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, BookOpen, Loader2, RefreshCw } from 'lucide-react';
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
  ensureQcfPageFont,
  loadQcfPageData,
  loadSvgMushafPage,
  preloadNeighborMushafPages,
  type MushafEditionOption,
  type QcfPageData,
  type QcfWordItem,
} from '../../mushaf/mushafAssets';
import {
  computeSvgVerseHidden,
  computeWordHidden,
  revealNextOpeningInList,
  revealNextVerseInList,
  revealNextWordInList,
  type OrderedHifzWord,
  type PersistentHifzState,
} from './hifzState';
import { getCustomMushafPageImage } from '../../storage/db';
import { formatNumber, formatTemplate } from '../../i18n';
import {
  matchSpokenOnActivePage,
  prepareTargetWord,
  type PreparedTargetWord,
} from '../../services/voiceReveal';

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
  jumpToken: number;
  edition: MushafEditionOption | null;
  toolMode: MushafToolMode;
  markerColor: MushafMarkerColor;
  markScope: 'word' | 'verse';
  hifzScope: 'word' | 'verse';
  hifzState: PersistentHifzState;
  hifzActionCmd: { seq: number; kind: 'next-opening' | 'next-word' | 'next-verse' } | null;
  showNotebookIndicators: boolean;
  tajweedColorsOn: boolean;
  paperModeOn: boolean;
  isDarkTheme: boolean;
  pageContinuousScroll: boolean;
  selectedVerseKey: string | null;
  assignedByVerseKey: Map<string, AssignedCategoryBadge[]>;
  highlightsByVerseKey: Map<string, MushafHighlightRecord>;
  clearMarksSeq: number;
  lang: Language;
  t: TranslationDict;
  onUpdateHifzState: (updater: (prev: PersistentHifzState) => PersistentHifzState) => void;
  onChangePage: (page: number) => void;
  onVisiblePageChange?: (info: {
    page: number;
    surah: number;
    juz: number;
    hizb: number;
    hizbQuarter: number;
  }) => void;
  onSelectVerse: (verse: QuranVerse) => void;
  onToggleWordMark: (verse: QuranVerse, wordIndex: number, color: MushafMarkerColor) => void;
  onToggleVerseMark: (verse: QuranVerse, color: MushafMarkerColor) => void;
  onClearMarksForVerses: (verseKeys: string[]) => void;
  onSwitchToContinuous: () => void;
  onSwitchRiwaya: (riwayaId: string) => void;
  onRegisterVoiceTranscriptHandler?: (handler: ((text: string) => void) | null) => void;
  voiceRevealActive?: boolean;
  voiceSessionSeq?: number;
}

interface SinglePageCardProps {
  pageNum: number;
  edition: MushafEditionOption;
  activeDataset: RiwayaDataset;
  surahMap: Map<number, SurahMeta>;
  verseLookup: Map<string, QuranVerse>;
  toolMode: MushafToolMode;
  hifzState: PersistentHifzState;
  showNotebookIndicators: boolean;
  tajweedColorsOn: boolean;
  paperModeOn: boolean;
  isDarkTheme: boolean;
  selectedVerseKey: string | null;
  assignedByVerseKey: Map<string, AssignedCategoryBadge[]>;
  highlightsByVerseKey: Map<string, MushafHighlightRecord>;
  voiceRevealActive?: boolean;
  voiceCursorKey?: string | null;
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
  hifzState,
  showNotebookIndicators,
  tajweedColorsOn,
  paperModeOn,
  isDarkTheme,
  selectedVerseKey,
  assignedByVerseKey,
  highlightsByVerseKey,
  voiceRevealActive = false,
  voiceCursorKey = null,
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

  // Apply dynamic interactive colors & 100% opaque persistent Hifz covers onto inline SVG ayah polygons.
  // CRITICAL: SVG uses DOM painter's order! In quran-ws SVGs, <path class="ayahPolygon"> sits BEFORE the
  // Arabic glyph <g>, so highlights stay cleanly UNDER the ink, whereas opaque Hifz covers MUST be moved
  // to the end of <svg> (AFTER the glyphs) so they 100% occlude the Arabic text!
  useEffect(() => {
    const host = svgHostRef.current;
    if (!host || !svgMarkup) return;
    const svgEl = host.querySelector('svg');
    if (!svgEl) return;

    const polygons = Array.from(
      svgEl.querySelectorAll<SVGPathElement>('path.ayahPolygon, path[surah][ayah]'),
    );
    // Remember each polygon's original parent & nextSibling once so we can move hidden covers to top & restore cleanly
    let underLayer = svgEl.querySelector<SVGGElement>('g.tathbit-svg-under-layer');
    let overLayer = svgEl.querySelector<SVGGElement>('g.tathbit-svg-over-layer');
    if (!underLayer) {
      underLayer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      underLayer.setAttribute('class', 'tathbit-svg-under-layer');
      const firstPoly = polygons[0];
      if (firstPoly && firstPoly.parentNode === svgEl) {
        svgEl.insertBefore(underLayer, firstPoly);
      } else {
        svgEl.insertBefore(underLayer, svgEl.firstChild);
      }
    }
    if (!overLayer) {
      overLayer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      overLayer.setAttribute('class', 'tathbit-svg-over-layer');
      svgEl.appendChild(overLayer);
    }

    // When .svg-dark-invert is active, filter: invert(0.92) inverts light fills into solid dark covers!
    const darkInverted = isDarkTheme && !paperModeOn;
    const coverFill = darkInverted ? '#e6ece9' : '#e5decb';
    const coverStroke = darkInverted ? '#256c4c' : '#8b6f2f';

    polygons.forEach((poly) => {
      const s = Number(poly.getAttribute('surah'));
      const a = Number(poly.getAttribute('ayah'));
      if (!Number.isInteger(s) || !Number.isInteger(a)) return;
      const vk = `${s}:${a}`;
      const hl = highlightsByVerseKey.get(vk);
      const isMarked = Boolean(hl?.wholeVerseColor || Object.keys(hl?.wordColors ?? {}).length > 0);
      const isHidden = toolMode === 'hifz' && computeSvgVerseHidden(hifzState, vk, isMarked);
      const badges = assignedByVerseKey.get(vk) ?? [];
      const isSelected = selectedVerseKey === vk;

      poly.style.cursor = 'pointer';
      poly.style.transition = 'fill 0.14s ease, fill-opacity 0.14s ease';

      if (isHidden) {
        // Move ABOVE Arabic text glyphs so the opaque cover completely hides the verse!
        if (poly.parentNode !== overLayer) overLayer.appendChild(poly);
        poly.setAttribute('fill', coverFill);
        poly.setAttribute('fill-opacity', '1');
        poly.setAttribute('opacity', '1');
        poly.style.fill = coverFill;
        poly.style.fillOpacity = '1';
        poly.style.opacity = '1';
        poly.style.stroke = coverStroke;
        poly.style.strokeWidth = '0.9';
        poly.style.strokeDasharray = '3 2';
      } else {
        // Move BELOW Arabic text glyphs so highlights & selections tint behind crisp ink
        if (poly.parentNode !== underLayer) underLayer.appendChild(poly);
        if (hl?.wholeVerseColor) {
          poly.setAttribute('fill', MARKER_SVG_FILL[hl.wholeVerseColor]);
          poly.setAttribute('fill-opacity', '1');
          poly.setAttribute('opacity', '1');
          poly.style.fill = MARKER_SVG_FILL[hl.wholeVerseColor];
          poly.style.fillOpacity = '1';
          poly.style.opacity = '1';
          poly.style.stroke = isSelected ? 'var(--accent)' : 'none';
          poly.style.strokeWidth = isSelected ? '1.2' : '0';
          poly.style.strokeDasharray = 'none';
        } else if (isSelected) {
          poly.setAttribute('fill', 'rgba(21, 115, 71, 0.22)');
          poly.setAttribute('fill-opacity', '1');
          poly.setAttribute('opacity', '1');
          poly.style.fill = 'rgba(21, 115, 71, 0.22)';
          poly.style.fillOpacity = '1';
          poly.style.opacity = '1';
          poly.style.stroke = '#157347';
          poly.style.strokeWidth = '1.2';
          poly.style.strokeDasharray = 'none';
        } else if (showNotebookIndicators && badges.length > 0) {
          poly.setAttribute('fill', badges[0].category.color);
          poly.setAttribute('fill-opacity', '0.16');
          poly.setAttribute('opacity', '1');
          poly.style.fill = badges[0].category.color;
          poly.style.fillOpacity = '0.16';
          poly.style.opacity = '1';
          poly.style.stroke = badges[0].category.color;
          poly.style.strokeWidth = '0.6';
          poly.style.strokeDasharray = 'none';
        } else {
          poly.setAttribute('fill', 'transparent');
          poly.setAttribute('fill-opacity', '0');
          poly.setAttribute('opacity', '1');
          poly.style.fill = 'transparent';
          poly.style.fillOpacity = '0';
          poly.style.opacity = '1';
          poly.style.stroke = 'none';
          poly.style.strokeWidth = '0';
          poly.style.strokeDasharray = 'none';
        }
      }
    });
  }, [
    svgMarkup,
    toolMode,
    hifzState,
    highlightsByVerseKey,
    assignedByVerseKey,
    selectedVerseKey,
    showNotebookIndicators,
    paperModeOn,
    isDarkTheme,
  ]);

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
          <button type="button" className="icon-btn" onClick={() => setReloadNonce((n) => n + 1)}>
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
                  const allVerseWords = wordsByVerseKey.get(vk) ?? [];
                  const hl = highlightsByVerseKey.get(vk);
                  const wordColor = !w.isAyahEnd ? hl?.wordColors?.[w.wordIndex] : undefined;
                  const verseColor = hl?.wholeVerseColor;
                  const isMarked = Boolean(verseColor || wordColor);
                  const isHidden =
                    toolMode === 'hifz' &&
                    !w.isAyahEnd &&
                    computeWordHidden(
                      hifzState,
                      wk,
                      w.wordIndex,
                      Math.max(allVerseWords.length, w.wordIndex + 1),
                      isMarked,
                    );
                  const badges = assignedByVerseKey.get(vk) ?? [];
                  const nbColor =
                    showNotebookIndicators && badges.length > 0
                      ? badges[0].category.color
                      : undefined;
                  const isSelected = selectedVerseKey === vk;

                  return (
                    <span
                      key={w.id}
                      role="button"
                      tabIndex={0}
                      data-surah={w.surah}
                      data-ayah={w.ayah}
                      data-word-idx={w.wordIndex}
                      data-word-key={wk}
                      title={verseLookup.has(vk) ? `${w.surah}:${w.ayah}` : undefined}
                      className={`qcf-word ${w.isAyahEnd ? 'is-ayah-end' : ''} ${
                        isHidden ? 'is-hidden' : ''
                      } ${voiceRevealActive && voiceCursorKey === wk ? 'is-voice-cursor' : ''} ${
                        isSelected ? 'is-selected' : ''
                      } ${verseColor ? `hl-verse-${verseColor}` : ''} ${
                        wordColor ? `hl-word-${wordColor}` : ''
                      } ${nbColor ? 'has-notebook-indicator' : ''}`}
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
  jumpToken,
  edition,
  toolMode,
  markerColor,
  markScope,
  hifzScope,
  hifzState,
  hifzActionCmd,
  showNotebookIndicators,
  tajweedColorsOn,
  paperModeOn,
  isDarkTheme,
  pageContinuousScroll,
  selectedVerseKey,
  assignedByVerseKey,
  highlightsByVerseKey,
  clearMarksSeq,
  lang,
  t,
  onUpdateHifzState,
  onChangePage,
  onVisiblePageChange,
  onSelectVerse,
  onToggleWordMark,
  onToggleVerseMark,
  onClearMarksForVerses,
  onSwitchToContinuous,
  onSwitchRiwaya,
  onRegisterVoiceTranscriptHandler,
  voiceRevealActive = false,
  voiceSessionSeq = 0,
}: MushafPageViewProps) {
  const [scrollStartPage, setScrollStartPage] = useState<number>(() => Math.max(1, page - 2));
  const [scrollPagesEnd, setScrollPagesEnd] = useState<number>(() => Math.min(604, page + 3));
  const [qcfDataVersion, setQcfDataVersion] = useState<number>(0);
  const [voiceCursorKey, setVoiceCursorKey] = useState<string | null>(null);

  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const qcfDataByPageRef = useRef<Map<number, QcfPageData>>(new Map());
  const lastCmdSeqRef = useRef<number>(0);
  const lastClearSeqRef = useRef<number>(clearMarksSeq);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const topScrollSentinelRef = useRef<HTMLDivElement | null>(null);
  const scrollSentinelRef = useRef<HTMLDivElement | null>(null);
  const prependHeightBeforeRef = useRef<number | null>(null);
  const pendingJumpPageRef = useRef<number | null>(null);
  const autoAdvanceLockUntilRef = useRef<number>(0);

  const surahMap = useMemo<Map<number, SurahMeta>>(
    () => new Map(activeDataset.surahs.map((s) => [s.number, s])),
    [activeDataset],
  );
  const verseLookup = useMemo<Map<string, QuranVerse>>(
    () => new Map(activeDataset.verses.map((v) => [`${v.surah}:${v.ayah}`, v])),
    [activeDataset],
  );

  // Only re-anchor continuous scroll window on explicit jumpToken, mode toggle, or edition change.
  // Always pre-load 2 pages BEFORE and 3 pages AFTER target page so scrolling UP works immediately!
  useEffect(() => {
    prependHeightBeforeRef.current = null;
    if (pageContinuousScroll) {
      autoAdvanceLockUntilRef.current = Date.now() + 900;
      pendingJumpPageRef.current = page;
      setScrollStartPage(Math.max(1, page - 2));
      setScrollPagesEnd(Math.min(604, page + 3));
    } else {
      pendingJumpPageRef.current = null;
      setScrollStartPage(page);
      setScrollPagesEnd(Math.min(604, page + 2));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpToken, pageContinuousScroll, edition?.id]);

  // Preserve scroll position smoothly when prepending earlier Mushaf pages or landing on a jump page
  useLayoutEffect(() => {
    if (!pageContinuousScroll) return;
    if (pendingJumpPageRef.current !== null) {
      const target = pendingJumpPageRef.current;
      const el = workspaceRef.current?.querySelector<HTMLElement>(`[data-mushaf-page="${target}"]`);
      if (el) {
        pendingJumpPageRef.current = null;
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
  }, [jumpToken, pageContinuousScroll, scrollStartPage, scrollPagesEnd]);

  // Track currently visible page during Continuous Page Scroll so turning it OFF keeps your exact page!
  useEffect(() => {
    if (!pageContinuousScroll || !onVisiblePageChange) return;
    const root = workspaceRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-mushaf-page]'));
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < autoAdvanceLockUntilRef.current) return;
        let bestPage = -1;
        let bestRatio = 0;
        for (const en of entries) {
          if (en.isIntersecting && en.intersectionRatio >= bestRatio) {
            bestRatio = en.intersectionRatio;
            bestPage = Number((en.target as HTMLElement).dataset.mushafPage);
          }
        }
        if (bestPage >= 1 && bestPage <= 604) {
          const first = activeDataset.verses.find((v) => v.page === bestPage);
          if (first) {
            onVisiblePageChange({
              page: bestPage,
              surah: first.surah,
              juz: first.juz,
              hizb: first.hizb,
              hizbQuarter: first.hizbQuarter,
            });
          }
        }
      },
      { threshold: [0.25, 0.55], rootMargin: '-15% 0px -35% 0px' },
    );
    for (const n of nodes) observer.observe(n);
    return () => observer.disconnect();
  }, [pageContinuousScroll, scrollStartPage, scrollPagesEnd, activeDataset, onVisiblePageChange]);

  // Seamless upward infinite scroll for Continuous Mushaf Page mode (loads previous pages to Page 1)
  useEffect(() => {
    if (!pageContinuousScroll || scrollStartPage <= 1) return;
    const el = topScrollSentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        if (Date.now() < autoAdvanceLockUntilRef.current) return;
        setScrollStartPage((prev) => {
          if (prev <= 1) return prev;
          prependHeightBeforeRef.current = document.documentElement.scrollHeight;
          return Math.max(1, prev - 2);
        });
      },
      { rootMargin: '500px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [pageContinuousScroll, scrollStartPage]);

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
    setQcfDataVersion((v) => v + 1);
  }, []);

  // Build prepared word entries for Voice Reveal strictly on word-level Hafs Mushaf editions
  const buildQcfVoiceEntries = useCallback(
    (pNum: number): Array<{ word: OrderedHifzWord; prepared: PreparedTargetWord }> => {
      const qcf = qcfDataByPageRef.current.get(pNum);
      if (!qcf) return [];
      const playable = qcf.allWords.filter((w) => !w.isAyahEnd);
      const countByVerse = new Map<string, number>();
      for (const w of playable) {
        const vk = `${w.surah}:${w.ayah}`;
        countByVerse.set(vk, (countByVerse.get(vk) ?? 0) + 1);
      }
      return playable.map((w) => {
        const vk = `${w.surah}:${w.ayah}`;
        const key = `${vk}:${w.wordIndex}`;
        const hl = highlightsByVerseKey.get(vk);
        return {
          word: {
            key,
            verseKey: vk,
            orderInVerse: w.wordIndex,
            totalInVerse: countByVerse.get(vk) ?? 1,
            isMarked: Boolean(hl?.wholeVerseColor || hl?.wordColors?.[w.wordIndex]),
          },
          prepared: prepareTargetWord({
            key,
            verseKey: vk,
            rawText: w.textUthmani,
          }),
        };
      });
    },
    [highlightsByVerseKey],
  );

  const activeQcfEntries = useMemo(
    () => (edition?.supportsWordInteraction ? buildQcfVoiceEntries(page) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [edition?.supportsWordInteraction, page, buildQcfVoiceEntries, qcfDataVersion],
  );

  const hifzStateRef = useRef<PersistentHifzState>(hifzState);
  hifzStateRef.current = hifzState;
  const activeQcfEntriesRef = useRef(activeQcfEntries);
  activeQcfEntriesRef.current = activeQcfEntries;
  const voiceCursorKeyRef = useRef<string | null>(voiceCursorKey);
  voiceCursorKeyRef.current = voiceCursorKey;
  const hasLockedPositionRef = useRef<boolean>(false);
  const pageRef = useRef<number>(page);
  pageRef.current = page;

  useEffect(() => {
    if (!edition?.supportsWordInteraction || toolMode !== 'hifz') {
      setVoiceCursorKey(null);
      return;
    }
    const isAutoAdvancing = Date.now() < autoAdvanceLockUntilRef.current;
    if (!isAutoAdvancing) {
      hasLockedPositionRef.current = false;
    }
    const entries = activeQcfEntriesRef.current;
    const firstHidden = entries.find((e) =>
      computeWordHidden(
        hifzStateRef.current,
        e.word.key,
        e.word.orderInVerse,
        e.word.totalInVerse,
        e.word.isMarked,
      ),
    );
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
  }, [voiceSessionSeq, page, toolMode, edition?.supportsWordInteraction, qcfDataVersion]);

  const advanceMushafVoiceToNextPage = useCallback(
    (fromPage: number) => {
      if (fromPage >= 604) return;
      const nextPage = fromPage + 1;
      autoAdvanceLockUntilRef.current = Date.now() + 1200;
      hasLockedPositionRef.current = true;
      if (pageContinuousScroll) {
        setScrollPagesEnd((prev) => Math.max(prev, Math.min(604, nextPage + 2)));
        const first = activeDataset.verses.find((v) => v.page === nextPage);
        if (first && onVisiblePageChange) {
          onVisiblePageChange({
            page: nextPage,
            surah: first.surah,
            juz: first.juz,
            hizb: first.hizb,
            hizbQuarter: first.hizbQuarter,
          });
        }
        window.requestAnimationFrame(() => {
          const el = workspaceRef.current?.querySelector<HTMLElement>(
            `[data-mushaf-page="${nextPage}"]`,
          );
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else {
        onChangePage(nextPage);
      }
    },
    [pageContinuousScroll, activeDataset.verses, onVisiblePageChange, onChangePage],
  );

  const handleMushafVoiceTranscript = useCallback(
    (transcript: string) => {
      if (!edition?.supportsWordInteraction) return;
      const currentHifz = hifzStateRef.current;
      const pageEntries = activeQcfEntriesRef.current;
      if (pageEntries.length === 0) return;

      const hiddenKeySet = new Set<string>();
      for (const entry of pageEntries) {
        if (
          computeWordHidden(
            currentHifz,
            entry.word.key,
            entry.word.orderInVerse,
            entry.word.totalInVerse,
            entry.word.isMarked,
          )
        ) {
          hiddenKeySet.add(entry.word.key);
        }
      }

      // Never randomly advance pages when hiding is OFF (Recite-to-Find handles that in QuranBrowserView)
      if (currentHifz.rule === 'none' && currentHifz.hiddenOverrides.size === 0) {
        return;
      }

      if (hiddenKeySet.size === 0) {
        if (Date.now() < autoAdvanceLockUntilRef.current) return;
        if (pageRef.current < 604) advanceMushafVoiceToNextPage(pageRef.current);
        return;
      }

      const curKey = voiceCursorKeyRef.current;
      const cursorIdx = curKey ? Math.max(0, pageEntries.findIndex((e) => e.word.key === curKey)) : 0;

      const result = matchSpokenOnActivePage(
        transcript,
        pageEntries.map((e) => e.prepared),
        hiddenKeySet,
        {
          cursorIndex: cursorIdx,
          allowInitialAnchor: !hasLockedPositionRef.current,
        },
      );

      if (result.revealedKeys.length === 0) return;

      hasLockedPositionRef.current = true;
      const nextRev = new Set(currentHifz.revealedOverrides);
      const nextHid = new Set(currentHifz.hiddenOverrides);
      for (const k of result.revealedKeys) {
        nextRev.add(k);
        nextHid.delete(k);
        hiddenKeySet.delete(k);
      }
      hifzStateRef.current = {
        ...currentHifz,
        revealedOverrides: nextRev,
        hiddenOverrides: nextHid,
      };
      voiceCursorKeyRef.current = result.nextCursorKey;
      setVoiceCursorKey(result.nextCursorKey);

      onUpdateHifzState((prev) => {
        const mergedRev = new Set(prev.revealedOverrides);
        const mergedHid = new Set(prev.hiddenOverrides);
        for (const k of result.revealedKeys) {
          mergedRev.add(k);
          mergedHid.delete(k);
        }
        return { ...prev, revealedOverrides: mergedRev, hiddenOverrides: mergedHid };
      });

      if (result.nextCursorKey === null && hiddenKeySet.size === 0 && pageRef.current < 604) {
        advanceMushafVoiceToNextPage(pageRef.current);
      }
    },
    [edition?.supportsWordInteraction, onUpdateHifzState, advanceMushafVoiceToNextPage],
  );

  useEffect(() => {
    if (!onRegisterVoiceTranscriptHandler) return;
    if (toolMode === 'hifz' && edition?.supportsWordInteraction) {
      onRegisterVoiceTranscriptHandler(handleMushafVoiceTranscript);
    } else {
      onRegisterVoiceTranscriptHandler(null);
    }
    return () => {
      onRegisterVoiceTranscriptHandler(null);
    };
  }, [toolMode, edition?.supportsWordInteraction, handleMushafVoiceTranscript, onRegisterVoiceTranscriptHandler]);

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

  // Execute step-reveal actions (+ Opening / + Word / + Verse) on the active page
  useEffect(() => {
    if (!hifzActionCmd || hifzActionCmd.seq === lastCmdSeqRef.current) return;
    lastCmdSeqRef.current = hifzActionCmd.seq;

    if (!edition?.supportsWordInteraction) {
      // SVG / verse-level step reveal
      const pageKeys = currentPageDatasetVerses.map((v) => `${v.surah}:${v.ayah}`);
      onUpdateHifzState((prev) => {
        const firstHidden = pageKeys.find((vk) => {
          const hl = highlightsByVerseKey.get(vk);
          const isMarked = Boolean(hl?.wholeVerseColor || Object.keys(hl?.wordColors ?? {}).length > 0);
          return computeSvgVerseHidden(prev, vk, isMarked);
        });
        if (!firstHidden) return prev;
        const nextRev = new Set(prev.revealedOverrides);
        const nextHid = new Set(prev.hiddenOverrides);
        nextRev.add(firstHidden);
        nextHid.delete(firstHidden);
        return { ...prev, revealedOverrides: nextRev, hiddenOverrides: nextHid };
      });
      return;
    }

    const qcf = qcfDataByPageRef.current.get(page);
    if (!qcf) return;
    const playable = qcf.allWords.filter((w) => !w.isAyahEnd);
    const countByVerse = new Map<string, number>();
    for (const w of playable) {
      const vk = `${w.surah}:${w.ayah}`;
      countByVerse.set(vk, (countByVerse.get(vk) ?? 0) + 1);
    }
    const ordered: OrderedHifzWord[] = playable.map((w) => {
      const vk = `${w.surah}:${w.ayah}`;
      const hl = highlightsByVerseKey.get(vk);
      return {
        key: `${vk}:${w.wordIndex}`,
        verseKey: vk,
        orderInVerse: w.wordIndex,
        totalInVerse: countByVerse.get(vk) ?? 1,
        isMarked: Boolean(hl?.wholeVerseColor || hl?.wordColors?.[w.wordIndex]),
      };
    });

    if (hifzActionCmd.kind === 'next-opening') {
      onUpdateHifzState((prev) => revealNextOpeningInList(prev, ordered));
    } else if (hifzActionCmd.kind === 'next-word') {
      onUpdateHifzState((prev) => revealNextWordInList(prev, ordered));
    } else if (hifzActionCmd.kind === 'next-verse') {
      onUpdateHifzState((prev) => revealNextVerseInList(prev, ordered));
    }
  }, [
    hifzActionCmd,
    edition?.supportsWordInteraction,
    page,
    currentPageDatasetVerses,
    highlightsByVerseKey,
    onUpdateHifzState,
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
    // Hifz mode: if Voice Reveal is actively listening and user taps a DIFFERENT word on the active page,
    // move the Voice Start Cursor cleanly there (revealing earlier words on the same page!)
    const tappedKey = `${vk}:${word.wordIndex}`;
    if (voiceRevealActive && edition?.supportsWordInteraction) {
      const clickedIdx = activeQcfEntriesRef.current.findIndex((e) => e.word.key === tappedKey);
      if (clickedIdx !== -1 && tappedKey !== voiceCursorKeyRef.current) {
        hasLockedPositionRef.current = true;
        voiceCursorKeyRef.current = tappedKey;
        setVoiceCursorKey(tappedKey);
        onUpdateHifzState((prev) => {
          const nextRev = new Set(prev.revealedOverrides);
          const nextHid = new Set(prev.hiddenOverrides);
          for (let i = 0; i < clickedIdx; i++) {
            const priorKey = activeQcfEntriesRef.current[i].word.key;
            nextRev.add(priorKey);
            nextHid.delete(priorKey);
          }
          nextRev.delete(tappedKey);
          nextHid.add(tappedKey);
          return { ...prev, revealedOverrides: nextRev, hiddenOverrides: nextHid };
        });
        return;
      }
    }

    // Hifz tap toggle
    const hl = highlightsByVerseKey.get(vk);
    onUpdateHifzState((prev) => {
      const nextRev = new Set(prev.revealedOverrides);
      const nextHid = new Set(prev.hiddenOverrides);
      if (hifzScope === 'verse') {
        const anyHidden = allVerseWords.some((w) =>
          computeWordHidden(
            prev,
            `${vk}:${w.wordIndex}`,
            w.wordIndex,
            allVerseWords.length,
            Boolean(hl?.wholeVerseColor || hl?.wordColors?.[w.wordIndex]),
          ),
        );
        for (const w of allVerseWords) {
          const wk = `${vk}:${w.wordIndex}`;
          if (anyHidden) {
            nextRev.add(wk);
            nextHid.delete(wk);
          } else {
            nextRev.delete(wk);
            nextHid.add(wk);
          }
        }
      } else {
        const wk = `${vk}:${word.wordIndex}`;
        const currentlyHidden = computeWordHidden(
          prev,
          wk,
          word.wordIndex,
          Math.max(allVerseWords.length, word.wordIndex + 1),
          Boolean(hl?.wholeVerseColor || hl?.wordColors?.[word.wordIndex]),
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
    const hl = highlightsByVerseKey.get(vk);
    const isMarked = Boolean(hl?.wholeVerseColor || Object.keys(hl?.wordColors ?? {}).length > 0);
    onUpdateHifzState((prev) => {
      const nextRev = new Set(prev.revealedOverrides);
      const nextHid = new Set(prev.hiddenOverrides);
      const currentlyHidden = computeSvgVerseHidden(prev, vk, isMarked);
      if (currentlyHidden) {
        nextRev.add(vk);
        nextHid.delete(vk);
      } else {
        nextRev.delete(vk);
        nextHid.add(vk);
      }
      return { ...prev, revealedOverrides: nextRev, hiddenOverrides: nextHid };
    });
  };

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
    for (let p = scrollStartPage; p <= scrollPagesEnd; p++) pagesToRender.push(p);
  } else {
    pagesToRender.push(page);
  }

  return (
    <div
      ref={workspaceRef}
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
        if (dx > 0 && page < 604) onChangePage(page + 1);
        else if (dx < 0 && page > 1) onChangePage(page - 1);
      }}
    >
      {edition.id === 'warsh-svg' && (
        <div className="mushaf-warsh-hint no-print">
          <span>{t.mushaf.warshMaghribiFlowHint}</span>
          <button type="button" className="mini-btn" onClick={onSwitchToContinuous}>
            {t.mushaf.switchToContinuousBtn}
          </button>
        </div>
      )}

      {pageContinuousScroll && scrollStartPage > 1 && (
        <div ref={topScrollSentinelRef} className="mushaf-scroll-sentinel" />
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
          hifzState={hifzState}
          showNotebookIndicators={showNotebookIndicators}
          tajweedColorsOn={tajweedColorsOn}
          paperModeOn={paperModeOn}
          isDarkTheme={isDarkTheme}
          selectedVerseKey={selectedVerseKey}
          assignedByVerseKey={assignedByVerseKey}
          highlightsByVerseKey={highlightsByVerseKey}
          voiceRevealActive={voiceRevealActive && pNum === page}
          voiceCursorKey={pNum === page ? voiceCursorKey : null}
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
