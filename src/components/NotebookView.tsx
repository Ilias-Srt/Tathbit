import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  BookOpen,
  BookOpenText,
  ChevronDown,
  ChevronUp,
  CopyPlus,
  Edit3,
  Eye,
  EyeOff,
  Filter,
  GitCompareArrows,
  GraduationCap,
  Highlighter,
  Languages,
  Plus,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  Trash2,
} from 'lucide-react';
import type {
  Language,
  NavigationUnit,
  NotebookCategory,
  NotebookFilterState,
  NotebookSubgroup,
  QuranVerse,
  RiwayaDataset,
  RiwayaMeta,
  SavedVerseEntry,
  StudyModeConfig,
  SurahMeta,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate, toArabicDigits } from '../i18n';
import {
  EMPTY_NOTEBOOK_FILTERS,
  filterNotebookEntries,
  getCategoryDisplayDesc,
  getCategoryDisplayName,
} from '../notebook/notebookLogic';
import { isSearchableToken, tokenizeVerse } from '../search/arabicNormalize';
import {
  buildHafsSpanLookup,
  resolveSavedEntryInDataset,
} from '../search/riwayaAlign';
import { ContextVersesBox } from './ContextVersesBox';
import { CompareVersesModal, type ComparableVerseItem } from './CompareVersesModal';

interface NotebookViewProps {
  notebookSource: 'mine' | 'preloaded';
  showPreloadedNotebook: boolean;
  myEntriesTotalCount: number;
  preloadedTotalCount: number;
  hiddenPreloadedCount: number;
  categories: NotebookCategory[];
  subgroups: NotebookSubgroup[];
  entries: SavedVerseEntry[];
  selectedCategoryId: string | 'ALL';
  selectedSubgroupFilter: 'ALL' | 'NONE' | string;
  activeDataset: RiwayaDataset | null;
  activeVerseLookup: Map<string, QuranVerse>;
  riwayatList: RiwayaMeta[];
  preferredFilterUnits: NavigationUnit[];
  focusMode: boolean;
  onExitFocusMode: () => void;
  lang: Language;
  t: TranslationDict;
  onChangeNotebookSource: (src: 'mine' | 'preloaded') => void;
  onToggleShowPreloaded: (show: boolean) => void;
  onHidePreloadedSubgroup: (subgroupId: string) => void;
  onRestorePreloadedSubgroups: () => void;
  onCopyPreloadedEntries: (items: SavedVerseEntry[], subgroupName?: string) => void;
  onSelectCategory: (catId: string | 'ALL') => void;
  onSelectSubgroup: (sgFilter: 'ALL' | 'NONE' | string) => void;
  onUpdateCategoryNote: (categoryId: string, note: string) => void;
  onUpdateSubgroupNote: (subgroupId: string, note: string) => void;
  onOpenNewSubgroup: (catId: string) => void;
  onOpenEditSubgroup: (sg: NotebookSubgroup) => void;
  onDeleteSubgroup: (sg: NotebookSubgroup) => void;
  onUpdateEntryNote: (entryId: string, note: string) => void;
  onUpdateEntryHighlights: (entryId: string, indices: number[]) => void;
  onMoveEntry: (entryId: string, targetCategoryId: string, targetSubgroupId: string | null) => void;
  onDeleteEntry: (entryId: string) => void;
}

const INITIAL_STUDY_MODE: StudyModeConfig = {
  enabled: false,
  hideEntireVerse: false,
  hideSurahRef: true,
  hidePageHizb: false,
  showOnlyFirstWord: false,
};

export function NotebookView({
  notebookSource,
  showPreloadedNotebook,
  myEntriesTotalCount,
  preloadedTotalCount,
  hiddenPreloadedCount,
  categories,
  subgroups,
  entries,
  selectedCategoryId,
  selectedSubgroupFilter,
  activeDataset,
  activeVerseLookup,
  riwayatList,
  preferredFilterUnits,
  focusMode,
  onExitFocusMode,
  lang,
  t,
  onChangeNotebookSource,
  onToggleShowPreloaded,
  onHidePreloadedSubgroup,
  onRestorePreloadedSubgroups,
  onCopyPreloadedEntries,
  onSelectCategory,
  onSelectSubgroup,
  onUpdateCategoryNote,
  onUpdateSubgroupNote,
  onOpenNewSubgroup,
  onOpenEditSubgroup,
  onDeleteSubgroup,
  onUpdateEntryNote,
  onUpdateEntryHighlights,
  onMoveEntry,
  onDeleteEntry,
}: NotebookViewProps) {
  const isPreloaded = notebookSource === 'preloaded';
  const [filters, setFilters] = useState<NotebookFilterState>(EMPTY_NOTEBOOK_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [surahSearch, setSurahSearch] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(60);
  const [selectedSubVariantId, setSelectedSubVariantId] = useState<'ALL' | string>('ALL');

  const [studyMode, setStudyMode] = useState<StudyModeConfig>(INITIAL_STUDY_MODE);
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set());
  const [contextRadiusByEntry, setContextRadiusByEntry] = useState<Record<string, 0 | 1 | 2>>({});
  const [openNotesByEntry, setOpenNotesByEntry] = useState<Record<string, boolean>>({});
  const [markingEntryId, setMarkingEntryId] = useState<string | null>(null);
  const [groupNoteOpen, setGroupNoteOpen] = useState(false);
  const [compareModal, setCompareModal] = useState<{
    open: boolean;
    tab: 'verses' | 'riwayat';
    targetEntryId?: string;
    categoryOverrideId?: string;
  }>({ open: false, tab: 'verses' });

  const surahs: SurahMeta[] = activeDataset?.surahs ?? [];
  const surahMap = useMemo(() => new Map(surahs.map((s) => [s.number, s])), [surahs]);
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const subgroupMap = useMemo(() => new Map(subgroups.map((s) => [s.id, s])), [subgroups]);

  const activeByHafsSpanLookup = useMemo(
    () => buildHafsSpanLookup(activeDataset),
    [activeDataset],
  );

  const resolveEntryDisplay = (entry: SavedVerseEntry) =>
    resolveSavedEntryInDataset(entry, activeDataset, activeVerseLookup, activeByHafsSpanLookup);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) map.set(e.categoryId, (map.get(e.categoryId) ?? 0) + 1);
    return map;
  }, [entries]);

  const subgroupCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) {
      if (e.subgroupId) map.set(e.subgroupId, (map.get(e.subgroupId) ?? 0) + 1);
    }
    return map;
  }, [entries]);

  const activeCategory =
    selectedCategoryId === 'ALL' ? null : (categoryMap.get(selectedCategoryId) ?? null);
  const activeCategorySubgroups = useMemo(
    () => (activeCategory ? subgroups.filter((s) => s.categoryId === activeCategory.id) : []),
    [subgroups, activeCategory],
  );
  const activeSubgroup =
    selectedSubgroupFilter !== 'ALL' && selectedSubgroupFilter !== 'NONE'
      ? (subgroupMap.get(selectedSubgroupFilter) ?? null)
      : null;

  const activeSubVariant =
    activeSubgroup?.children && selectedSubVariantId !== 'ALL'
      ? (activeSubgroup.children.find((ch) => ch.id === selectedSubVariantId) ?? null)
      : null;

  useEffect(() => {
    setSelectedSubVariantId('ALL');
  }, [notebookSource, selectedCategoryId, selectedSubgroupFilter]);

  const baseScopedEntries = useMemo(() => {
    const base = filterNotebookEntries(
      entries,
      selectedCategoryId,
      selectedSubgroupFilter,
      EMPTY_NOTEBOOK_FILTERS,
    );
    if (selectedSubVariantId !== 'ALL' && activeSubVariant) {
      return base.filter((e) => e.subVariantId === selectedSubVariantId);
    }
    return base;
  }, [entries, selectedCategoryId, selectedSubgroupFilter, selectedSubVariantId, activeSubVariant]);

  const visibleEntries = useMemo(() => {
    const filtered = filterNotebookEntries(
      entries,
      selectedCategoryId,
      selectedSubgroupFilter,
      filters,
      (e) => resolveEntryDisplay(e),
    );
    if (selectedSubVariantId !== 'ALL' && activeSubVariant) {
      return filtered.filter((e) => e.subVariantId === selectedSubVariantId);
    }
    return filtered;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    entries,
    selectedCategoryId,
    selectedSubgroupFilter,
    selectedSubVariantId,
    activeSubVariant,
    filters,
    activeVerseLookup,
    activeByHafsSpanLookup,
  ]);

  // Reset rendered page size when switching category, subgroup, sub-variant, or filters
  useEffect(() => {
    setVisibleLimit(60);
  }, [selectedCategoryId, selectedSubgroupFilter, selectedSubVariantId, filters, studyMode.enabled]);

  // Expand all entries automatically before printing a study sheet to PDF
  useEffect(() => {
    const onBeforePrint = () => {
      setVisibleLimit(Math.max(visibleEntries.length, 60));
    };
    window.addEventListener('beforeprint', onBeforePrint);
    return () => window.removeEventListener('beforeprint', onBeforePrint);
  }, [visibleEntries.length]);

  const renderedEntries = useMemo(
    () => visibleEntries.slice(0, visibleLimit),
    [visibleEntries, visibleLimit],
  );
  const remainingEntriesCount = Math.max(0, visibleEntries.length - visibleLimit);

  const groupedStudySections = useMemo(() => {
    if (!studyMode.enabled || selectedCategoryId !== 'ALL') return null;
    const sections: Array<{
      category: NotebookCategory;
      entries: SavedVerseEntry[];
      totalInCategory: number;
    }> = [];
    let budget = visibleLimit;
    for (const cat of categories) {
      const catEntries = visibleEntries.filter((e) => e.categoryId === cat.id);
      if (catEntries.length > 0 && budget > 0) {
        const sliced = catEntries.slice(0, budget);
        sections.push({ category: cat, entries: sliced, totalInCategory: catEntries.length });
        budget -= sliced.length;
      }
    }
    return sections;
  }, [studyMode.enabled, selectedCategoryId, categories, visibleEntries, visibleLimit]);

  const compareItems: ComparableVerseItem[] = useMemo(() => {
    if (!compareModal.open) return [];
    const sourceList = compareModal.categoryOverrideId
      ? visibleEntries.filter((e) => e.categoryId === compareModal.categoryOverrideId)
      : visibleEntries;
    return sourceList.map((e) => {
      const d = resolveEntryDisplay(e);
      return {
        id: e.id,
        surah: e.surah,
        ayah: d.displayAyah,
        categoryId: e.categoryId,
        hafsRef: d.hafsRef ?? e.hafsRef,
        page: d.page,
        juz: d.juz,
        hizb: d.hizb,
        text: d.text,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compareModal.open, visibleEntries, compareModal.categoryOverrideId, activeVerseLookup, activeByHafsSpanLookup]);

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (filters.surahs.length > 0) c++;
    if (filters.pageFrom !== null || filters.pageTo !== null) c++;
    if (filters.hizbFrom !== null || filters.hizbTo !== null) c++;
    if (filters.noteQuery.trim()) c++;
    return c;
  }, [filters]);

  const filteredSurahChoices = useMemo(() => {
    const q = surahSearch.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        String(s.number) === q ||
        s.nameAr.includes(q) ||
        s.nameEn.toLowerCase().includes(q),
    );
  }, [surahs, surahSearch]);

  const parseBound = (raw: string, min: number, max: number): number | null => {
    if (raw.trim() === '') return null;
    const n = Number(raw);
    if (!Number.isFinite(n)) return null;
    return Math.min(max, Math.max(min, Math.trunc(n)));
  };

  const toggleSurahFilter = (num: number) => {
    setFilters((prev) => ({
      ...prev,
      surahs: prev.surahs.includes(num)
        ? prev.surahs.filter((n) => n !== num)
        : [...prev.surahs, num].sort((a, b) => a - b),
    }));
  };

  const subgroupsByCat = useMemo(() => {
    const m = new Map<string, NotebookSubgroup[]>();
    for (const s of subgroups) {
      const list = m.get(s.categoryId) ?? [];
      list.push(s);
      m.set(s.categoryId, list);
    }
    return m;
  }, [subgroups]);

  const moveSelectOptions = useMemo(
    () =>
      categories.map((c) => {
        const cName = getCategoryDisplayName(c, lang);
        const cSgs = subgroupsByCat.get(c.id) ?? [];
        return (
          <optgroup key={c.id} label={cName}>
            <option value={`${c.id}::`}>
              {cName} — {t.selection.generalInCategory}
            </option>
            {cSgs.map((s) => (
              <option key={s.id} value={`${c.id}::${s.id}`}>
                {cName} › {s.name}
              </option>
            ))}
          </optgroup>
        );
      }),
    [categories, subgroupsByCat, lang, t.selection.generalInCategory],
  );

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleRevealAll = () => {
    const allKeys = new Set<string>();
    for (const e of visibleEntries) {
      allKeys.add(`${e.id}:ref`);
      allKeys.add(`${e.id}:meta`);
      allKeys.add(`${e.id}:verse`);
      const disp = resolveEntryDisplay(e);
      const toks = tokenizeVerse(disp.text);
      for (let i = 0; i < toks.length; i++) {
        allKeys.add(`${e.id}:tok:${i}`);
      }
    }
    setRevealedKeys(allKeys);
  };

  const handleHideAll = () => {
    setRevealedKeys(new Set());
  };

  const toggleEntryWordHighlight = (entry: SavedVerseEntry, idx: number) => {
    const cur = entry.highlightedWordIndices ?? [];
    const next = cur.includes(idx)
      ? cur.filter((x) => x !== idx)
      : [...cur, idx].sort((a, b) => a - b);
    onUpdateEntryHighlights(entry.id, next);
  };

  const currentTitle = activeCategory
    ? getCategoryDisplayName(activeCategory, lang)
    : t.notebook.allVerses;
  const currentSubtitle = activeSubgroup
    ? `${activeSubgroup.name}${activeSubgroup.description ? ` — ${activeSubgroup.description}` : ''}`
    : activeCategory
      ? getCategoryDisplayDesc(activeCategory, lang)
      : t.notebook.subtitle;

  const activeRiwayaLabel = activeDataset
    ? lang === 'ar'
      ? activeDataset.meta.nameAr
      : activeDataset.meta.nameEn
    : '';

  const activeGroupNote = activeSubgroup
    ? activeSubgroup.note ?? ''
    : activeCategory
      ? activeCategory.note ?? ''
      : '';

  const renderEntryCard = (entry: SavedVerseEntry) => {
    const disp = resolveEntryDisplay(entry);
    const surah = surahMap.get(entry.surah);
    const cat = categoryMap.get(entry.categoryId);
    const sg = entry.subgroupId ? subgroupMap.get(entry.subgroupId) : undefined;

    const quarterKey = Math.min(4, Math.max(1, disp.hizbQuarter)) as 1 | 2 | 3 | 4;
    const quarterLabel = t.verse.quarters[quarterKey];
    const pageLabel = disp.pageEnd
      ? formatTemplate(t.verse.pageSpan, {
          page: formatNumber(disp.page, lang),
          pageEnd: formatNumber(disp.pageEnd, lang),
        })
      : formatTemplate(t.verse.page, { page: formatNumber(disp.page, lang) });
    const juzLabel = formatTemplate(t.verse.juz, { juz: formatNumber(disp.juz, lang) });
    const hizbBase = formatTemplate(t.verse.hizb, { hizb: formatNumber(disp.hizb, lang) });
    const hizbLabel = quarterKey === 1 ? hizbBase : `${hizbBase} · ${quarterLabel}`;

    const tokens = tokenizeVerse(disp.text);

    // Only highlight explicitly user-marked words in normal Notebook view!
    const userMarkedSet = new Set(entry.highlightedWordIndices ?? []);
    const firstWordIdx = (() => {
      const idx = tokens.findIndex((tk) => isSearchableToken(tk));
      return idx >= 0 ? idx : 0;
    })();

    const refKey = `${entry.id}:ref`;
    const metaKey = `${entry.id}:meta`;
    const verseKey = `${entry.id}:verse`;

    const refCoverActive = studyMode.enabled && studyMode.hideSurahRef;
    const refHidden = refCoverActive && !revealedKeys.has(refKey);

    const metaCoverActive = studyMode.enabled && studyMode.hidePageHizb;
    const metaHidden = metaCoverActive && !revealedKeys.has(metaKey);

    const verseCoverActive = studyMode.enabled && studyMode.hideEntireVerse;
    const verseHidden = verseCoverActive && !revealedKeys.has(verseKey);

    const showOnlyFirstWordActive =
      studyMode.enabled &&
      !studyMode.hideEntireVerse &&
      studyMode.showOnlyFirstWord &&
      tokens.length > 1;

    const ctxRadius = contextRadiusByEntry[entry.id] ?? 0;
    const noteOpen = Boolean(openNotesByEntry[entry.id]);
    const isMarking = markingEntryId === entry.id;

    return (
      <article
        key={entry.id}
        className="verse-card notebook-entry-card"
        style={cat ? { borderInlineStart: `4px solid ${cat.color}` } : undefined}
      >
        <div className="verse-card-meta">
          <div className="meta-badges">
            {refHidden ? (
              <button
                type="button"
                className="study-cover-pill"
                onClick={() => toggleReveal(refKey)}
              >
                <Eye size={12} />
                <span>{t.study.tapToRevealRef}</span>
              </button>
            ) : refCoverActive ? (
              <button
                type="button"
                className="surah-ref-badge study-revealed-clickable"
                onClick={() => toggleReveal(refKey)}
                title={t.study.tapToHideAgain}
              >
                <span>
                  {surah
                    ? lang === 'ar'
                      ? `سورة ${surah.nameAr}`
                      : `${surah.nameEn} · ${surah.nameAr}`
                    : `${entry.surah}`}
                </span>
                <span>
                  {formatNumber(entry.surah, lang)}:
                  {disp.displayAyahEnd
                    ? `${formatNumber(disp.displayAyah, lang)}–${formatNumber(disp.displayAyahEnd, lang)}`
                    : formatNumber(disp.displayAyah, lang)}
                </span>
                <EyeOff size={12} style={{ opacity: 0.7 }} />
              </button>
            ) : (
              <span className="surah-ref-badge">
                <span>
                  {surah
                    ? lang === 'ar'
                      ? `سورة ${surah.nameAr}`
                      : `${surah.nameEn} · ${surah.nameAr}`
                    : `${entry.surah}`}
                </span>
                <span>
                  {formatNumber(entry.surah, lang)}:
                  {disp.displayAyahEnd
                    ? `${formatNumber(disp.displayAyah, lang)}–${formatNumber(disp.displayAyahEnd, lang)}`
                    : formatNumber(disp.displayAyah, lang)}
                </span>
              </span>
            )}

            {metaHidden ? (
              <button
                type="button"
                className="study-cover-pill"
                onClick={() => toggleReveal(metaKey)}
              >
                <Eye size={12} />
                <span>{t.study.tapToRevealMeta}</span>
              </button>
            ) : metaCoverActive ? (
              <button
                type="button"
                className="meta-pill gold study-revealed-clickable"
                onClick={() => toggleReveal(metaKey)}
                title={t.study.tapToHideAgain}
              >
                <span>
                  {pageLabel} · {juzLabel} · {hizbLabel}
                </span>
                <EyeOff size={11} style={{ opacity: 0.7 }} />
              </button>
            ) : (
              <>
                <span className="meta-pill gold" title={t.tooltips.madani}>
                  {pageLabel}
                </span>
                <span className="meta-pill">{juzLabel}</span>
                <span className="meta-pill">{hizbLabel}</span>
              </>
            )}

            {cat && !groupedStudySections && (
              <span
                className="category-status-pill static"
                style={{
                  borderColor: cat.color,
                  backgroundColor: `${cat.color}18`,
                  color: cat.color,
                }}
              >
                <span className="cat-dot" style={{ backgroundColor: cat.color }} />
                <span>
                  {getCategoryDisplayName(cat, lang)}
                  {sg ? ` › ${sg.name}` : ''}
                </span>
              </span>
            )}

          </div>

          <div className="card-actions no-print">
            {/* Mark Specific Words manually (My Notebook only) */}
            {!isPreloaded && !studyMode.enabled && (
              <button
                type="button"
                className={`card-action-btn ${isMarking || userMarkedSet.size > 0 ? 'saved' : ''}`}
                onClick={() => setMarkingEntryId((cur) => (cur === entry.id ? null : entry.id))}
              >
                <Highlighter size={13} />
                <span>
                  {isMarking ? t.notebook.highlightWordsDone : t.notebook.highlightWordsBtn}
                </span>
              </button>
            )}

            {/* Context Preview */}
            <button
              type="button"
              className={`card-action-btn ${ctxRadius > 0 ? 'saved' : ''}`}
              onClick={() =>
                setContextRadiusByEntry((prev) => ({
                  ...prev,
                  [entry.id]: (prev[entry.id] ?? 0) === 0 ? 1 : 0,
                }))
              }
            >
              <BookOpenText size={13} />
              <span>{t.verse.contextBtn}</span>
            </button>

            {ctxRadius > 0 && (
              <button
                type="button"
                className="card-action-btn"
                onClick={() =>
                  setContextRadiusByEntry((prev) => ({
                    ...prev,
                    [entry.id]: prev[entry.id] === 1 ? 2 : 1,
                  }))
                }
              >
                <span>
                  {ctxRadius === 1 ? t.verse.contextExpandMore : t.verse.contextShrink}
                </span>
              </button>
            )}

            {/* Compare Riwayat for THIS verse */}
            <button
              type="button"
              className="card-action-btn"
              title={t.compare.tabRiwayat}
              onClick={() =>
                setCompareModal({
                  open: true,
                  tab: 'riwayat',
                  targetEntryId: entry.id,
                  categoryOverrideId: entry.categoryId,
                })
              }
            >
              <Languages size={13} />
              <span>{t.verse.compareRiwayatBtn}</span>
            </button>

            {isPreloaded ? (
              <button
                type="button"
                className="card-action-btn"
                onClick={() => onCopyPreloadedEntries([entry], sg?.name)}
              >
                <CopyPlus size={13} />
                <span>{t.notebook.copyToMyNotebook}</span>
              </button>
            ) : (
              <>
                {/* Collapsible Note */}
                <button
                  type="button"
                  className={`card-action-btn ${noteOpen || entry.note.trim() ? 'saved' : ''}`}
                  onClick={() =>
                    setOpenNotesByEntry((prev) => ({ ...prev, [entry.id]: !prev[entry.id] }))
                  }
                >
                  <StickyNote size={13} />
                  <span>{t.notebook.verseNoteToggle}</span>
                  {entry.note.trim() && <span className="note-filled-dot" />}
                </button>

                {/* Move to another category/subgroup */}
                <div className="move-select-wrap" title={t.notebook.moveEntry}>
                  <ArrowRightLeft size={13} />
                  <select
                    className="move-select"
                    value={`${entry.categoryId}::${entry.subgroupId ?? ''}`}
                    onChange={(e) => {
                      const [nextCatId, nextSgId] = e.target.value.split('::');
                      if (nextCatId) onMoveEntry(entry.id, nextCatId, nextSgId || null);
                    }}
                    aria-label={t.notebook.moveEntry}
                  >
                    {moveSelectOptions}
                  </select>
                </div>

                <button
                  type="button"
                  className="card-action-btn danger-hover"
                  onClick={() => onDeleteEntry(entry.id)}
                  aria-label={t.notebook.removeEntry}
                  title={t.notebook.removeEntry}
                >
                  <Trash2 size={13} />
                </button>
              </>
            )}
          </div>
        </div>

        {isMarking && (
          <div className="mark-words-banner no-print">{t.notebook.highlightWordsHint}</div>
        )}

        {ctxRadius !== 0 && (
          <ContextVersesBox
            surah={entry.surah}
            ayah={disp.displayAyah}
            radius={ctxRadius}
            position="before"
            verseLookup={activeVerseLookup}
            t={t}
          />
        )}

        {/* Full-Verse Cover-Up or Keep-Only-Key-Words Reversible Study Mode or Clean Verse */}
        {verseHidden ? (
          <button
            type="button"
            className="study-full-verse-cover"
            onClick={() => toggleReveal(verseKey)}
          >
            <Eye size={18} />
            <span>{t.study.tapToRevealVerse}</span>
          </button>
        ) : (
          <div className="study-verse-wrap">
            {verseCoverActive && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.35rem' }}>
                <button
                  type="button"
                  className="mini-btn"
                  onClick={() => toggleReveal(verseKey)}
                >
                  <EyeOff size={12} />
                  <span>{t.study.tapToHideAgain}</span>
                </button>
              </div>
            )}

            <div className="quran-text" dir="rtl" lang="ar">
              {(() => {
                // Build segments so multi-verse spans (e.g. Hafs 7:137 -> Warsh 7:136–137) show each ayah ornament inline
                const verseSegments =
                  disp.verses.length > 1
                    ? disp.verses.map((vv) => ({ ayah: vv.ayah, segTokens: tokenizeVerse(vv.text) }))
                    : [{ ayah: disp.displayAyah, segTokens: tokens }];
                let globalIdx = 0;
                return verseSegments.map((seg, segIndex) => (
                  <span key={`${seg.ayah}-${segIndex}`}>
                    {seg.segTokens.map((tok, localIdx) => {
                      const idx = globalIdx++;
                      const needsSpace = localIdx < seg.segTokens.length - 1;
                      // Mode A: Manual word-marking active
                      if (isMarking) {
                        return (
                          <span key={idx}>
                            <span
                              role="button"
                              tabIndex={0}
                              className={`quran-token markable-token ${userMarkedSet.has(idx) ? 'quran-token-hit' : ''}`}
                              onClick={() => toggleEntryWordHighlight(entry, idx)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  toggleEntryWordHighlight(entry, idx);
                                }
                              }}
                            >
                              {tok}
                            </span>
                            {needsSpace ? ' ' : ''}
                          </span>
                        );
                      }

                      // Mode B: Study Mode "Show Only 1st Word"
                      if (showOnlyFirstWordActive) {
                        if (idx <= firstWordIdx || !isSearchableToken(tok)) {
                          return (
                            <span key={idx}>
                              <span className="quran-token">{tok}</span>
                              {needsSpace ? ' ' : ''}
                            </span>
                          );
                        }
                        const tokKey = `${entry.id}:tok:${idx}`;
                        const isCovered = !revealedKeys.has(tokKey);
                        if (isCovered) {
                          return (
                            <span key={idx}>
                              <button
                                type="button"
                                className="study-word-pill"
                                onClick={() => toggleReveal(tokKey)}
                              >
                                {t.study.tapToRevealWord}
                              </button>
                              {needsSpace ? ' ' : ''}
                            </span>
                          );
                        }
                        return (
                          <span key={idx}>
                            <span
                              role="button"
                              tabIndex={0}
                              title={t.study.tapToHideAgain}
                              className="quran-token study-revealed-word"
                              onClick={() => toggleReveal(tokKey)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  toggleReveal(tokKey);
                                }
                              }}
                            >
                              {tok}
                            </span>
                            {needsSpace ? ' ' : ''}
                          </span>
                        );
                      }

                      // Mode C: Clean reading
                      return (
                        <span key={idx}>
                          <span
                            className={
                              userMarkedSet.has(idx) ? 'quran-token quran-token-hit' : 'quran-token'
                            }
                          >
                            {tok}
                          </span>
                          {needsSpace ? ' ' : ''}
                        </span>
                      );
                    })}
                    <span className="ayah-end-ornament" aria-label={`${seg.ayah}`}>
                      ﴿{toArabicDigits(seg.ayah)}﴾
                    </span>
                    {segIndex < verseSegments.length - 1 ? ' ' : ''}
                  </span>
                ));
              })()}
            </div>
          </div>
        )}

        {ctxRadius !== 0 && (
          <ContextVersesBox
            surah={entry.surah}
            ayah={disp.displayAyahEnd ?? disp.displayAyah}
            radius={ctxRadius}
            position="after"
            verseLookup={activeVerseLookup}
            t={t}
          />
        )}

        {noteOpen && (
          <div className="entry-note-section no-print">
            <textarea
              className="note-textarea"
              placeholder={t.notebook.notePlaceholder}
              value={entry.note}
              onChange={(e) => onUpdateEntryNote(entry.id, e.target.value)}
            />
          </div>
        )}

        {entry.note.trim() && (
          <div className="print-only-note">
            <strong>{t.notebook.noteLabel}:</strong> {entry.note}
          </div>
        )}
      </article>
    );
  };

  return (
    <section className="notebook-main">
      {/* Clean Print-Only Header */}
      <div className="print-only-header">
        <div className="print-brand">
          {t.app.name} — {t.notebook.printTitle}
        </div>
        <h1 className="print-heading">
          {currentTitle}
          {activeSubgroup ? ` › ${activeSubgroup.name}` : ''}
        </h1>
        {currentSubtitle && <p className="print-desc">{currentSubtitle}</p>}
        {activeGroupNote.trim() && (
          <p className="print-desc" style={{ fontStyle: 'italic' }}>
            {activeGroupNote}
          </p>
        )}
        <div className="print-meta-row">
          <span>
            {t.header.riwayaLabel}: {activeRiwayaLabel}
          </span>
          <span>·</span>
          <span>
            {formatTemplate(t.notebook.filterSummary, {
              shown: formatNumber(visibleEntries.length, lang),
              total: formatNumber(baseScopedEntries.length, lang),
            })}
          </span>
          <span>·</span>
          <span>
            {formatTemplate(t.notebook.printGeneratedOn, {
              date: new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US'),
            })}
          </span>
        </div>
      </div>

      {/* 1-Click Focus Mode Bar (hides category settings, filters & checkboxes for clean drilling) */}
      {focusMode ? (
        <div className="mushaf-focus-bar no-print">
          <button type="button" className="mini-btn" onClick={onExitFocusMode}>
            <SlidersHorizontal size={14} />
            <span>{t.mushaf.exitFocusBtn}</span>
          </button>

          <span className="mushaf-focus-label">
            {currentTitle}
            {activeSubgroup ? ` › ${activeSubgroup.name}` : ''}
          </span>

          {studyMode.enabled && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <button type="button" className="mini-btn" onClick={handleRevealAll}>
                <Eye size={13} />
                <span>{t.study.revealAll}</span>
              </button>
              <button type="button" className="mini-btn" onClick={handleHideAll}>
                <EyeOff size={13} />
                <span>{t.study.hideAll}</span>
              </button>
            </div>
          )}
        </div>
      ) : (
      /* Category / Subgroup Header Card */
      <div
        className="notebook-top-card no-print"
        style={
          activeCategory
            ? { borderInlineStart: `5px solid ${activeCategory.color}` }
            : undefined
        }
      >
        {/* Notebook Source Switcher: My Notebook | Preloaded Mutashabihat (hideable & restorable anytime!) */}
        <div
          className="notebook-source-bar"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.45rem',
            paddingBottom: '0.65rem',
            marginBottom: '0.65rem',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`pill-btn ${notebookSource === 'mine' ? 'active' : ''}`}
              onClick={() => onChangeNotebookSource('mine')}
            >
              {t.notebook.myNotebookTab} ({formatNumber(myEntriesTotalCount, lang)})
            </button>
            {showPreloadedNotebook && (
              <button
                type="button"
                className={`pill-btn ${notebookSource === 'preloaded' ? 'active' : ''}`}
                onClick={() => onChangeNotebookSource('preloaded')}
              >
                <Sparkles size={13} style={{ marginInlineEnd: 4 }} />
                {t.notebook.preloadedTab} ({formatNumber(preloadedTotalCount, lang)})
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
            {isPreloaded && hiddenPreloadedCount > 0 && (
              <button
                type="button"
                className="mini-btn"
                onClick={onRestorePreloadedSubgroups}
              >
                <RotateCcw size={12} />
                <span>
                  {t.notebook.restoreHiddenBtn} ({formatNumber(hiddenPreloadedCount, lang)})
                </span>
              </button>
            )}
            <button
              type="button"
              className="mini-btn"
              onClick={() => onToggleShowPreloaded(!showPreloadedNotebook)}
            >
              {showPreloadedNotebook ? <EyeOff size={12} /> : <Eye size={12} />}
              <span>
                {showPreloadedNotebook
                  ? t.notebook.hidePreloadedBtn
                  : t.notebook.showPreloadedBtn}
              </span>
            </button>
          </div>
        </div>

        <div className="notebook-top-row">
          <div style={{ minWidth: 0 }}>
            <h2 className="notebook-view-title">
              {activeCategory?.icon && (
                <span
                  className="cat-color-badge lg"
                  style={{ backgroundColor: activeCategory.color }}
                >
                  {activeCategory.icon}
                </span>
              )}
              <span>{currentTitle}</span>
            </h2>
            {isPreloaded && !activeCategory ? (
              <p className="notebook-view-desc">{t.notebook.preloadedDesc}</p>
            ) : (
              currentSubtitle && <p className="notebook-view-desc">{currentSubtitle}</p>
            )}
          </div>

          <div className="notebook-top-actions">
            {/* Unified Compare button in BOTH "All Saved Verses" AND single categories */}
            {visibleEntries.length > 0 && (
              <button
                type="button"
                className="icon-btn"
                title={t.compare.allCategoryHint}
                onClick={() => setCompareModal({ open: true, tab: 'verses' })}
              >
                <GitCompareArrows size={15} />
                <span>{t.compare.btnLabel}</span>
              </button>
            )}

            <button
              type="button"
              className={`icon-btn ${studyMode.enabled ? 'primary' : ''}`}
              disabled={visibleEntries.length === 0 && entries.length === 0}
              onClick={() => {
                setStudyMode((prev) => ({ ...prev, enabled: !prev.enabled }));
                setRevealedKeys(new Set());
                setMarkingEntryId(null);
              }}
            >
              <GraduationCap size={16} />
              <span>{t.study.toggleLabel}</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => window.print()}
              disabled={visibleEntries.length === 0}
            >
              <Printer size={15} />
              <span>{t.notebook.printBtn}</span>
            </button>
          </div>
        </div>

        {/* Category Tabs — always shown in Preloaded mode OR inside Study Mode */}
        {(isPreloaded || studyMode.enabled) && (
          <div className="study-category-tabs">
            <button
              type="button"
              className={`pill-btn ${selectedCategoryId === 'ALL' ? 'active' : ''}`}
              onClick={() => {
                onSelectCategory('ALL');
                onSelectSubgroup('ALL');
              }}
            >
              {t.study.categoryTabAll} ({formatNumber(entries.length, lang)})
            </button>
            {categories.map((cat) => {
              const cnt = categoryCounts.get(cat.id) ?? 0;
              if (cnt === 0) return null;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`pill-btn ${selectedCategoryId === cat.id ? 'active' : ''}`}
                  onClick={() => {
                    onSelectCategory(cat.id);
                    onSelectSubgroup('ALL');
                  }}
                >
                  <span
                    className="cat-dot"
                    style={{
                      backgroundColor: selectedCategoryId === cat.id ? 'currentColor' : cat.color,
                      marginInlineEnd: 6,
                    }}
                  />
                  {getCategoryDisplayName(cat, lang)} ({formatNumber(cnt, lang)})
                </button>
              );
            })}
          </div>
        )}

        {activeCategory && (
          <div className="subgroup-pills-bar">
            <button
              type="button"
              className={`pill-btn ${selectedSubgroupFilter === 'ALL' ? 'active' : ''}`}
              onClick={() => onSelectSubgroup('ALL')}
            >
              {t.notebook.allInCategory} (
              {formatNumber(categoryCounts.get(activeCategory.id) ?? 0, lang)})
            </button>

            {!isPreloaded && (
              <button
                type="button"
                className={`pill-btn ${selectedSubgroupFilter === 'NONE' ? 'active' : ''}`}
                onClick={() => onSelectSubgroup('NONE')}
              >
                {t.notebook.unassignedSubgroup}
              </button>
            )}

            {activeCategorySubgroups.map((sg) => (
              <div key={sg.id} className="subgroup-pill-wrap">
                <button
                  type="button"
                  className={`pill-btn ${selectedSubgroupFilter === sg.id ? 'active' : ''}`}
                  title={sg.description || undefined}
                  onClick={() => onSelectSubgroup(sg.id)}
                >
                  {sg.name} ({formatNumber(subgroupCounts.get(sg.id) ?? 0, lang)})
                </button>
                {isPreloaded ? (
                  <button
                    type="button"
                    className="tiny-icon-btn"
                    title={t.notebook.hideSubgroupBtn}
                    onClick={() => {
                      if (selectedSubgroupFilter === sg.id) onSelectSubgroup('ALL');
                      onHidePreloadedSubgroup(sg.id);
                    }}
                  >
                    <EyeOff size={11} />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="tiny-icon-btn"
                      title={t.notebook.editSubgroup}
                      onClick={() => onOpenEditSubgroup(sg)}
                    >
                      <Edit3 size={11} />
                    </button>
                    <button
                      type="button"
                      className="tiny-icon-btn danger"
                      title={t.notebook.deleteSubgroup}
                      onClick={() => onDeleteSubgroup(sg)}
                    >
                      <Trash2 size={11} />
                    </button>
                  </>
                )}
              </div>
            ))}

            {isPreloaded && activeSubgroup && visibleEntries.length > 0 && (
              <button
                type="button"
                className="mini-btn"
                onClick={() =>
                  onCopyPreloadedEntries(
                    visibleEntries,
                    activeSubVariant
                      ? `${activeSubgroup.name} · ${activeSubVariant.nameAr}`
                      : activeSubgroup.name,
                  )
                }
              >
                <CopyPlus size={12} style={{ verticalAlign: 'middle' }} />{' '}
                {t.notebook.copyToMyNotebook} ({formatNumber(visibleEntries.length, lang)})
              </button>
            )}

            {!isPreloaded && (
              <button
                type="button"
                className="mini-btn"
                onClick={() => onOpenNewSubgroup(activeCategory.id)}
              >
                <Plus size={12} style={{ verticalAlign: 'middle' }} /> {t.notebook.newSubgroup}
              </button>
            )}
          </div>
        )}

        {/* 2nd-Level Exact-Form Sub-Variants Bar (e.g. غفور رحيم -> غفور رحيم | غفورا رحيما | الغفور الرحيم | الرحيم الغفور) */}
        {isPreloaded && activeSubgroup?.children && activeSubgroup.children.length > 1 && (
          <div className="subvariant-pills-bar" role="region" aria-label={activeSubgroup.name}>
            <button
              type="button"
              className={`pill-btn compact ${selectedSubVariantId === 'ALL' ? 'active' : ''}`}
              onClick={() => setSelectedSubVariantId('ALL')}
            >
              {t.notebook.allInCategory} (
              {formatNumber(subgroupCounts.get(activeSubgroup.id) ?? 0, lang)})
            </button>
            {activeSubgroup.children.map((child) => (
              <button
                key={child.id}
                type="button"
                dir="rtl"
                lang="ar"
                className={`pill-btn compact subvariant-pill ${
                  selectedSubVariantId === child.id ? 'active' : ''
                }`}
                onClick={() => setSelectedSubVariantId(child.id)}
              >
                {child.nameAr} ({formatNumber(child.count, lang)})
              </button>
            ))}
          </div>
        )}

        {!isPreloaded && (activeCategory || activeSubgroup) && (
          <div className="group-note-collapsible">
            <button
              type="button"
              className="collapsible-trigger"
              onClick={() => setGroupNoteOpen((v) => !v)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <StickyNote size={14} />
                <span>{t.notebook.categoryNoteToggle}</span>
                {activeGroupNote.trim() && <span className="note-filled-dot" />}
              </span>
              {groupNoteOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {groupNoteOpen && (
              <textarea
                className="note-textarea"
                rows={2}
                placeholder={t.notebook.categoryNotePlaceholder}
                value={activeGroupNote}
                onChange={(e) => {
                  if (activeSubgroup) onUpdateSubgroupNote(activeSubgroup.id, e.target.value);
                  else if (activeCategory) onUpdateCategoryNote(activeCategory.id, e.target.value);
                }}
              />
            )}
          </div>
        )}

        <div className="notebook-toolbar-row" style={{ justifyContent: 'flex-end' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            {activeFilterCount > 0 && (
              <button
                type="button"
                className="mini-btn"
                onClick={() => setFilters(EMPTY_NOTEBOOK_FILTERS)}
              >
                {t.notebook.filterClear}
              </button>
            )}
            <button
              type="button"
              className={`icon-btn ${filtersOpen || activeFilterCount > 0 ? 'active' : ''}`}
              onClick={() => setFiltersOpen((v) => !v)}
            >
              <Filter size={15} />
              <span>{t.notebook.filterToggle}</span>
              {activeFilterCount > 0 && (
                <span className="badge-count">{formatNumber(activeFilterCount, lang)}</span>
              )}
            </button>
          </div>
        </div>

        {filtersOpen && (
          <div className="scope-drawer">
            {preferredFilterUnits.includes('page') && (
              <div className="scope-block">
                <div className="scope-block-title">{t.search.scopePage}</div>
                <div className="range-inputs">
                  <input
                    type="number"
                    className="range-input"
                    min={1}
                    max={604}
                    placeholder={t.search.from}
                    value={filters.pageFrom ?? ''}
                    onChange={(e) =>
                      setFilters((p) => ({ ...p, pageFrom: parseBound(e.target.value, 1, 604) }))
                    }
                  />
                  <input
                    type="number"
                    className="range-input"
                    min={1}
                    max={604}
                    placeholder={t.search.to}
                    value={filters.pageTo ?? ''}
                    onChange={(e) =>
                      setFilters((p) => ({ ...p, pageTo: parseBound(e.target.value, 1, 604) }))
                    }
                  />
                </div>
              </div>
            )}

            {preferredFilterUnits.includes('hizb') && (
              <div className="scope-block">
                <div className="scope-block-title">{t.search.scopeHizb}</div>
                <div className="range-inputs">
                  <input
                    type="number"
                    className="range-input"
                    min={1}
                    max={60}
                    placeholder={t.search.from}
                    value={filters.hizbFrom ?? ''}
                    onChange={(e) =>
                      setFilters((p) => ({ ...p, hizbFrom: parseBound(e.target.value, 1, 60) }))
                    }
                  />
                  <input
                    type="number"
                    className="range-input"
                    min={1}
                    max={60}
                    placeholder={t.search.to}
                    value={filters.hizbTo ?? ''}
                    onChange={(e) =>
                      setFilters((p) => ({ ...p, hizbTo: parseBound(e.target.value, 1, 60) }))
                    }
                  />
                </div>
              </div>
            )}

            <div className="scope-block">
              <div className="scope-block-title">{t.notebook.noteLabel}</div>
              <input
                type="text"
                className="range-input"
                placeholder={t.notebook.filterNotesPlaceholder}
                value={filters.noteQuery}
                onChange={(e) => setFilters((p) => ({ ...p, noteQuery: e.target.value }))}
              />
            </div>

            {preferredFilterUnits.includes('surah') && (
              <div className="scope-block surah-multiselect">
                <div className="scope-block-title">
                  <span>{t.search.scopeSurahs}</span>
                  <span>
                    {filters.surahs.length === 0
                      ? t.search.scopeAll
                      : formatTemplate(t.search.scopeSurahsSelected, {
                          count: formatNumber(filters.surahs.length, lang),
                        })}
                  </span>
                </div>
                <input
                  type="text"
                  className="range-input"
                  placeholder={t.search.scopeSurahSearch}
                  value={surahSearch}
                  onChange={(e) => setSurahSearch(e.target.value)}
                />
                <div className="surah-chips-scroll">
                  {filteredSurahChoices.map((s) => {
                    const selected = filters.surahs.includes(s.number);
                    return (
                      <button
                        key={s.number}
                        type="button"
                        className={`surah-chip ${selected ? 'selected' : ''}`}
                        onClick={() => toggleSurahFilter(s.number)}
                      >
                        <span>{formatNumber(s.number, lang)}.</span>
                        <span>{lang === 'ar' ? s.nameAr : `${s.nameEn} (${s.nameAr})`}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      )}

      {/* === Refined Study Mode Panel (hidden in Focus Mode; quick Reveal/Hide lives in the Focus bar!) === */}
      {!focusMode && studyMode.enabled && (
        <div className="study-mode-panel no-print">
          <div className="study-mode-top">
            <div className="study-mode-title">
              <GraduationCap size={17} />
              <span>{t.study.activeBanner}</span>
            </div>
            <div className="study-mode-actions">
              <button type="button" className="card-action-btn" onClick={handleRevealAll}>
                <Eye size={14} />
                <span>{t.study.revealAll}</span>
              </button>
              <button type="button" className="card-action-btn" onClick={handleHideAll}>
                <EyeOff size={14} />
                <span>{t.study.hideAll}</span>
              </button>
            </div>
          </div>

          <div className="study-mode-options">
            <label className="toggle-chip">
              <input
                type="checkbox"
                checked={studyMode.hideEntireVerse}
                onChange={(e) =>
                  setStudyMode((s) => ({
                    ...s,
                    hideEntireVerse: e.target.checked,
                    ...(e.target.checked ? { showOnlyFirstWord: false } : {}),
                  }))
                }
              />
              <span>{t.study.hideEntireVerse}</span>
            </label>

            <label className="toggle-chip">
              <input
                type="checkbox"
                checked={studyMode.showOnlyFirstWord}
                onChange={(e) =>
                  setStudyMode((s) => ({
                    ...s,
                    showOnlyFirstWord: e.target.checked,
                    ...(e.target.checked ? { hideEntireVerse: false } : {}),
                  }))
                }
              />
              <span>{t.study.showOnlyFirstWord}</span>
            </label>

            <label className="toggle-chip">
              <input
                type="checkbox"
                checked={studyMode.hideSurahRef}
                onChange={(e) =>
                  setStudyMode((s) => ({ ...s, hideSurahRef: e.target.checked }))
                }
              />
              <span>{t.study.hideSurahRef}</span>
            </label>

            <label className="toggle-chip">
              <input
                type="checkbox"
                checked={studyMode.hidePageHizb}
                onChange={(e) =>
                  setStudyMode((s) => ({ ...s, hidePageHizb: e.target.checked }))
                }
              />
              <span>{t.study.hidePageHizb}</span>
            </label>
          </div>
        </div>
      )}

      {!focusMode && (
        <div className="results-header-bar no-print">
          <div className="results-stats">
            {formatTemplate(t.notebook.filterSummary, {
              shown: formatNumber(visibleEntries.length, lang),
              total: formatNumber(baseScopedEntries.length, lang),
            })}
          </div>
          <div className="results-order-badge">{t.search.canonicalOrder}</div>
        </div>
      )}

      {visibleEntries.length === 0 ? (
        <div className="state-card no-print">
          <BookOpen size={32} style={{ color: 'var(--text-muted)' }} />
          <h2>
            {baseScopedEntries.length > 0
              ? t.notebook.emptyFilteredTitle
              : t.notebook.emptyCategoryTitle}
          </h2>
          <p>
            {baseScopedEntries.length > 0
              ? t.notebook.emptyFilteredDesc
              : t.notebook.emptyCategoryDesc}
          </p>
        </div>
      ) : groupedStudySections ? (
        <>
          <div className="study-grouped-sections">
            {groupedStudySections.map(({ category, entries: catEntries, totalInCategory }) => (
              <div key={category.id} className="study-category-section">
                <div
                  className="study-section-banner"
                  style={{ borderInlineStart: `4px solid ${category.color}` }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="cat-color-badge" style={{ backgroundColor: category.color }}>
                      {category.icon || '•'}
                    </span>
                    <strong>{getCategoryDisplayName(category, lang)}</strong>
                    <span className="sidebar-count">
                      {formatNumber(totalInCategory, lang)}
                    </span>
                  </div>
                  {totalInCategory >= 2 && (
                    <button
                      type="button"
                      className="card-action-btn"
                      onClick={() =>
                        setCompareModal({
                          open: true,
                          tab: 'verses',
                          categoryOverrideId: category.id,
                        })
                      }
                    >
                      <GitCompareArrows size={13} />
                      <span>{t.compare.btnLabel}</span>
                    </button>
                  )}
                </div>
                <div className="results-list">{catEntries.map(renderEntryCard)}</div>
              </div>
            ))}
          </div>

          {remainingEntriesCount > 0 && (
            <div className="load-more-wrap no-print">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                {formatTemplate(t.search.showingCount, {
                  shown: formatNumber(visibleEntries.length - remainingEntriesCount, lang),
                  total: formatNumber(visibleEntries.length, lang),
                })}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setVisibleLimit((n) => n + 60)}
                >
                  {formatTemplate(t.search.showMore, {
                    count: formatNumber(Math.min(60, remainingEntriesCount), lang),
                  })}
                </button>
                {remainingEntriesCount > 60 && (
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setVisibleLimit(visibleEntries.length)}
                  >
                    {formatTemplate(t.search.showMore, {
                      count: formatNumber(remainingEntriesCount, lang),
                    })}
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="results-list">{renderedEntries.map(renderEntryCard)}</div>

          {remainingEntriesCount > 0 && (
            <div className="load-more-wrap no-print">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                {formatTemplate(t.search.showingCount, {
                  shown: formatNumber(visibleEntries.length - remainingEntriesCount, lang),
                  total: formatNumber(visibleEntries.length, lang),
                })}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setVisibleLimit((n) => n + 60)}
                >
                  {formatTemplate(t.search.showMore, {
                    count: formatNumber(Math.min(60, remainingEntriesCount), lang),
                  })}
                </button>
                {remainingEntriesCount > 60 && (
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setVisibleLimit(visibleEntries.length)}
                  >
                    {formatTemplate(t.search.showMore, {
                      count: formatNumber(remainingEntriesCount, lang),
                    })}
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {compareModal.open && (
        <CompareVersesModal
          items={compareItems}
          categories={categories}
          initialCategoryId={compareModal.categoryOverrideId ?? selectedCategoryId}
          allowCategoryVerseDiff={true}
          initialTab={compareModal.tab}
          initialRiwayaVerseId={compareModal.targetEntryId}
          riwayatList={riwayatList}
          activeRiwayaId={activeDataset?.meta.id ?? 'hafs'}
          surahMap={surahMap}
          lang={lang}
          t={t}
          onClose={() => setCompareModal({ open: false, tab: 'verses' })}
        />
      )}
    </section>
  );
}
