import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  BookOpenText,
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  FileText,
  FolderPlus,
  Highlighter,
  Languages,
  LayoutList,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  Language,
  MushafHighlightRecord,
  MushafMarkerColor,
  MushafPageEditionId,
  MushafToolMode,
  NavigationUnit,
  NotebookCategory,
  NotebookSubgroup,
  PlannerTrack,
  QuranVerse,
  QuranViewMode,
  RiwayaDataset,
  RiwayaMeta,
  SavedVerseEntry,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate, toArabicDigits } from '../i18n';
import { tokenizeVerse } from '../search/arabicNormalize';
import { compareVersesDeterministic, type DiffPrecision } from '../search/verseDiff';
import { buildAlignedRiwayaBlocks, loadRiwayaDataset } from '../data/riwayatRegistry';
import { getCategoryDisplayName } from '../notebook/notebookLogic';
import { clearCustomMushafImages, listCustomMushafImagePages } from '../storage/db';
import { getAvailableMushafEditions } from '../mushaf/mushafAssets';
import { importCustomMushafFiles } from '../mushaf/customPagesImporter';
import { BulkSelectionBar } from './BulkSelectionBar';
import type { AssignedCategoryBadge } from './ResultCard';
import { MushafHifzDock, MushafToolbar } from './mushaf/MushafToolbar';
import {
  createInitialHifzState,
  type HifzRule,
  type PersistentHifzState,
} from './mushaf/hifzState';
import { MushafFloatingActionBar } from './mushaf/MushafFloatingActionBar';
import { ContinuousMushafView } from './mushaf/ContinuousMushafView';
import { MushafPageView } from './mushaf/MushafPageView';
import { getEligibleTracksForPage } from '../planner/plannerEngine';
import { useVoiceReveal } from '../services/voiceReveal';

const QARI_PAIRS: Array<{ key: 'asim' | 'nafi' | 'abuAmr' | 'ibnKathir'; ids: string[] }> = [
  { key: 'asim', ids: ['hafs', 'shubah'] },
  { key: 'nafi', ids: ['warsh', 'qalun'] },
  { key: 'abuAmr', ids: ['duri', 'susi'] },
  { key: 'ibnKathir', ids: ['bazzi', 'qunbul'] },
];

interface QuranBrowserViewProps {
  activeDataset: RiwayaDataset | null;
  riwayatList: RiwayaMeta[];
  activeRiwayaId: string;
  preferredFilterUnits: NavigationUnit[];
  categories: NotebookCategory[];
  subgroups: NotebookSubgroup[];
  savedEntries: SavedVerseEntry[];
  mushafHighlights: MushafHighlightRecord[];
  plannerTracks: PlannerTrack[];
  isDarkTheme: boolean;
  paperModeOn: boolean;
  voiceRevealDebug: boolean;
  focusMode: boolean;
  onExitFocusMode: () => void;
  assignedByVerseKey: Map<string, AssignedCategoryBadge[]>;
  lang: Language;
  t: TranslationDict;
  onTogglePaperMode: (v: boolean) => void;
  onVoiceActiveChange?: (active: boolean) => void;
  onMarkPlanReached: (trackId: string, page: number) => void;
  onAssignSingleVerse: (verse: QuranVerse, highlightedWordIndices: number[]) => void;
  onBulkAssignVerses: (
    verses: Array<{ verse: QuranVerse; highlightedWordIndices: number[] }>,
    categoryId: string,
    subgroupId: string | null,
  ) => void;
  onCompareRiwayat: (verse: QuranVerse) => void;
  onJumpToCategory: (categoryId: string, subgroupId: string | null) => void;
  onSelectRiwaya: (riwayaId: string) => void;
  onToggleMushafWordMark: (verse: QuranVerse, wordIndex: number, color: MushafMarkerColor) => void;
  onToggleMushafVerseMark: (verse: QuranVerse, color: MushafMarkerColor) => void;
  onClearMushafMarksForVerses: (verseKeys: string[]) => void;
  externalJumpRequest?: { page: number; mode?: QuranViewMode; seq: number } | null;
}

export function QuranBrowserView({
  activeDataset,
  riwayatList,
  activeRiwayaId,
  preferredFilterUnits,
  categories,
  subgroups,
  savedEntries,
  mushafHighlights,
  plannerTracks,
  isDarkTheme,
  paperModeOn,
  voiceRevealDebug,
  focusMode,
  onExitFocusMode,
  assignedByVerseKey,
  lang,
  t,
  onTogglePaperMode,
  onVoiceActiveChange,
  onMarkPlanReached,
  onAssignSingleVerse,
  onBulkAssignVerses,
  onCompareRiwayat,
  onJumpToCategory,
  onSelectRiwaya,
  onToggleMushafWordMark,
  onToggleMushafVerseMark,
  onClearMushafMarksForVerses,
  externalJumpRequest,
}: QuranBrowserViewProps) {
  // View Mode Switcher: Fixed 15-Line Mushaf (604) | Seamless Continuous Flow | Verse Cards
  const [viewMode, setViewMode] = useState<QuranViewMode>('mushaf_page');
  const [mushafOptionsOpen, setMushafOptionsOpen] = useState<boolean>(false);
  const [toolMode, setToolMode] = useState<MushafToolMode>('read');
  const [markerColor, setMarkerColor] = useState<MushafMarkerColor>('gold');
  const [markScope, setMarkScope] = useState<'word' | 'verse'>('word');
  const [hifzScope, setHifzScope] = useState<'word' | 'verse'>('word');
  const [hifzState, setHifzState] = useState<PersistentHifzState>(() => createInitialHifzState());
  const [hifzActionCmd, setHifzActionCmd] = useState<{
    seq: number;
    kind: 'next-opening' | 'next-word' | 'next-verse';
  } | null>(null);
  const [showNotebookIndicators, setShowNotebookIndicators] = useState<boolean>(true);
  const [selectedEditionId, setSelectedEditionId] = useState<MushafPageEditionId | null>(null);
  const [tajweedColorsOn, setTajweedColorsOn] = useState<boolean>(true);
  const [pageContinuousScroll, setPageContinuousScroll] = useState<boolean>(false);
  const [customImageCount, setCustomImageCount] = useState<number>(0);
  const [customImportStatus, setCustomImportStatus] = useState<string | null>(null);
  const [mushafSelectedVerse, setMushafSelectedVerse] = useState<QuranVerse | null>(null);
  const [mushafJumpToken, setMushafJumpToken] = useState<number>(0);
  const [liveScrollInfo, setLiveScrollInfo] = useState<{
    page: number;
    surah: number;
    juz: number;
    hizb: number;
    hizbQuarter: number;
  } | null>(null);
  const [clearMarksSeq, setClearMarksSeq] = useState<number>(0);

  // Isolated Voice Reveal controller — active in Flow + Hifz AND in word-level Hafs Mushaf Page + Hifz
  const [voiceSessionSeq, setVoiceSessionSeq] = useState<number>(0);
  const voiceTranscriptHandlerRef = useRef<((text: string) => void) | null>(null);
  const registerVoiceTranscriptHandler = useCallback(
    (handler: ((text: string) => void) | null) => {
      voiceTranscriptHandlerRef.current = handler;
    },
    [],
  );
  const availableEditionsForVoice = useMemo(
    () => getAvailableMushafEditions(activeRiwayaId, customImageCount),
    [activeRiwayaId, customImageCount],
  );
  const activeEditionForVoice = useMemo(() => {
    if (availableEditionsForVoice.length === 0) return null;
    if (selectedEditionId) {
      const match = availableEditionsForVoice.find((e) => e.id === selectedEditionId);
      if (match) return match;
    }
    return availableEditionsForVoice[0];
  }, [availableEditionsForVoice, selectedEditionId]);
  const voiceRevealSupportedHere =
    viewMode === 'continuous' ||
    (viewMode === 'mushaf_page' && Boolean(activeEditionForVoice?.supportsWordInteraction));
  const voiceRevealEnabled = voiceRevealSupportedHere && toolMode === 'hifz';
  const voiceReveal = useVoiceReveal({
    enabled: voiceRevealEnabled,
    onSessionStart: () => setVoiceSessionSeq((s) => s + 1),
    onTranscript: (text) => {
      voiceTranscriptHandlerRef.current?.(text);
    },
  });

  useEffect(() => {
    onVoiceActiveChange?.(voiceReveal.isActive);
    return () => onVoiceActiveChange?.(false);
  }, [voiceReveal.isActive, onVoiceActiveChange]);
  // Mutually exclusive browse unit: ONLY ONE is active at a time
  const [browseUnit, setBrowseUnit] = useState<NavigationUnit>(() =>
    preferredFilterUnits.includes('surah') ? 'surah' : preferredFilterUnits[0] ?? 'surah',
  );
  const [selectedSurah, setSelectedSurah] = useState<number>(1);
  const [selectedPage, setSelectedPage] = useState<number>(1);
  const [selectedJuz, setSelectedJuz] = useState<number>(1);
  const [selectedHizb, setSelectedHizb] = useState<number>(1);

  const [selectedVerseIds, setSelectedVerseIds] = useState<Set<string>>(new Set());
  const [markingVerseId, setMarkingVerseId] = useState<string | null>(null);
  const [planPickVerseId, setPlanPickVerseId] = useState<string | null>(null);
  const [draftMarksByVerse, setDraftMarksByVerse] = useState<Record<string, number[]>>({});

  // Exclusive to Browse Complete Quran: Full-Section Riwayat Comparison mode
  const [sectionCompareOn, setSectionCompareOn] = useState<boolean>(false);
  const [comparePrecision, setComparePrecision] = useState<DiffPrecision>('words');
  const [includeWaqf, setIncludeWaqf] = useState<boolean>(false);
  const [onlyShowDiffs, setOnlyShowDiffs] = useState<boolean>(false);
  const [selectedRiwayatIds, setSelectedRiwayatIds] = useState<string[]>(() => {
    const initial = new Set<string>([activeRiwayaId]);
    if (activeRiwayaId !== 'warsh') initial.add('warsh');
    else initial.add('hafs');
    return [...initial];
  });
  const [loadedDatasets, setLoadedDatasets] = useState<Record<string, RiwayaDataset>>({});
  const [loadingDatasets, setLoadingDatasets] = useState(false);

  // Load private custom 604-page image pack count on mount
  useEffect(() => {
    void listCustomMushafImagePages().then((pages) => setCustomImageCount(pages.length));
  }, []);

  const availableEditions = useMemo(
    () => getAvailableMushafEditions(activeRiwayaId, customImageCount),
    [activeRiwayaId, customImageCount],
  );

  // Keep selectedEditionId valid when active Riwaya or custom pack changes
  useEffect(() => {
    if (availableEditions.length === 0) {
      setSelectedEditionId(null);
      return;
    }
    if (!selectedEditionId || !availableEditions.some((e) => e.id === selectedEditionId)) {
      setSelectedEditionId(availableEditions[0].id);
    }
  }, [availableEditions, selectedEditionId]);

  // Focus Mode class on document.body is managed globally by App.tsx

  // Honor external jump requests from the Planner ("Open Today's Pages in Mushaf")
  useEffect(() => {
    if (!externalJumpRequest) return;
    const safePage = Math.min(604, Math.max(1, externalJumpRequest.page));
    setBrowseUnit('page');
    setSelectedPage(safePage);
    if (externalJumpRequest.mode) {
      setViewMode(externalJumpRequest.mode);
    } else if (viewMode === 'cards') {
      setViewMode('mushaf_page');
    }
    if (activeDataset) {
      const match = activeDataset.verses.find((v) => v.page === safePage);
      if (match) {
        setSelectedSurah(match.surah);
        setSelectedJuz(match.juz);
        setSelectedHizb(match.hizb);
      }
    }
    setMushafJumpToken((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalJumpRequest?.seq]);

  const activeEditionObj = useMemo(
    () => availableEditions.find((e) => e.id === selectedEditionId) ?? availableEditions[0] ?? null,
    [availableEditions, selectedEditionId],
  );

  const highlightsByVerseKey = useMemo(() => {
    const map = new Map<string, MushafHighlightRecord>();
    for (const h of mushafHighlights) map.set(h.id, h);
    return map;
  }, [mushafHighlights]);

  // Keep browseUnit valid if the user disables the current unit in Settings
  useEffect(() => {
    if (!preferredFilterUnits.includes(browseUnit)) {
      setBrowseUnit(preferredFilterUnits[0] ?? 'surah');
    }
  }, [preferredFilterUnits, browseUnit]);

  // Keep active dataset in cache map for instant comparison
  useEffect(() => {
    if (activeDataset) {
      setLoadedDatasets((prev) =>
        prev[activeDataset.meta.id] ? prev : { ...prev, [activeDataset.meta.id]: activeDataset },
      );
    }
  }, [activeDataset]);

  // Load any missing selected Riwayat when Section Compare is turned on
  useEffect(() => {
    if (!sectionCompareOn) return;
    const missing = selectedRiwayatIds.filter((id) => !loadedDatasets[id]);
    if (missing.length === 0) return;
    let cancelled = false;
    setLoadingDatasets(true);
    Promise.all(
      missing.map(async (id) => {
        try {
          const { dataset } = await loadRiwayaDataset(id);
          return [id, dataset] as const;
        } catch {
          return null;
        }
      }),
    ).then((pairs) => {
      if (cancelled) return;
      setLoadedDatasets((prev) => {
        const next = { ...prev };
        for (const p of pairs) {
          if (p) next[p[0]] = p[1];
        }
        return next;
      });
      setLoadingDatasets(false);
    });
    return () => {
      cancelled = true;
    };
  }, [sectionCompareOn, selectedRiwayatIds, loadedDatasets]);

  const surahs = activeDataset?.surahs ?? [];
  const surahMap = useMemo(() => new Map(surahs.map((s) => [s.number, s])), [surahs]);
  const riwayaMetaMap = useMemo(() => new Map(riwayatList.map((r) => [r.id, r])), [riwayatList]);

  // Verses strictly matching ONLY the currently active unit (Surah OR Page OR Juz OR Hizb)
  const sectionVerses = useMemo(() => {
    if (!activeDataset) return [];
    let filtered: QuranVerse[];
    if (browseUnit === 'surah') {
      filtered = activeDataset.verses.filter((v) => v.surah === selectedSurah);
    } else if (browseUnit === 'page') {
      filtered = activeDataset.verses.filter(
        (v) => v.page === selectedPage || (v.pageEnd !== undefined && selectedPage >= v.page && selectedPage <= v.pageEnd),
      );
    } else if (browseUnit === 'juz') {
      filtered = activeDataset.verses.filter((v) => v.juz === selectedJuz);
    } else {
      filtered = activeDataset.verses.filter((v) => v.hizb === selectedHizb);
    }
    return [...filtered].sort((a, b) => (a.surah !== b.surah ? a.surah - b.surah : a.ayah - b.ayah));
  }, [activeDataset, browseUnit, selectedSurah, selectedPage, selectedJuz, selectedHizb]);

  const unassignedCount = useMemo(
    () => sectionVerses.filter((v) => !assignedByVerseKey.has(`${v.surah}:${v.ayah}`)).length,
    [sectionVerses, assignedByVerseKey],
  );

  // Full-section cross-Riwayat comparison blocks (aligned on exact Quranic spans across split/merged verses)
  const sectionCompareRows = useMemo(() => {
    if (!sectionCompareOn || !activeDataset || selectedRiwayatIds.length < 2) return [];
    const activeDatasets = selectedRiwayatIds
      .map((id) => ({ id, meta: riwayaMetaMap.get(id), dataset: loadedDatasets[id] }))
      .filter((x): x is { id: string; meta: RiwayaMeta; dataset: RiwayaDataset } =>
        Boolean(x.meta && x.dataset),
      );
    if (activeDatasets.length < 2) return [];

    const anchorIsKufi = activeDataset.meta.numberingSystem === 'Kufi';
    const blocks = buildAlignedRiwayaBlocks(
      sectionVerses,
      anchorIsKufi,
      activeDatasets.map((x) => x.dataset),
    );

    return blocks.map((block) => {
      const nonEmpty = block.entries.filter((e) => e.verses.length > 0);
      const diffByRiwaya = new Map<string, ReturnType<typeof compareVersesDeterministic>[number]>();
      if (nonEmpty.length >= 2) {
        const diffInputs = nonEmpty.map((e) => ({
          id: e.riwayaId,
          surah: block.surah,
          ayah: e.verses[0].ayah,
          text: e.combinedText,
        }));
        const diffs = compareVersesDeterministic(diffInputs, comparePrecision, { includeWaqf });
        for (const d of diffs) diffByRiwaya.set(d.id, d);
      }

      const hasTextDiff = [...diffByRiwaya.values()].some((d) => d.diffCount > 0);
      const hasDifference = hasTextDiff || nonEmpty.length !== block.entries.length;
      const baseVerse =
        block.entries.find((e) => e.riwayaId === activeDataset.meta.id)?.verses[0] ??
        nonEmpty[0]?.verses[0] ??
        sectionVerses[0];

      return {
        block,
        baseVerse,
        entries: block.entries.map((e) => ({
          entry: e,
          meta: riwayaMetaMap.get(e.riwayaId)!,
          diff: diffByRiwaya.get(e.riwayaId) ?? null,
        })),
        hasDifference,
        hasTextDiff,
      };
    });
  }, [
    sectionCompareOn,
    selectedRiwayatIds,
    riwayaMetaMap,
    loadedDatasets,
    sectionVerses,
    activeDataset,
    comparePrecision,
    includeWaqf,
  ]);

  const diffVerseCount = useMemo(
    () => sectionCompareRows.filter((r) => r.hasDifference).length,
    [sectionCompareRows],
  );

  const visibleCompareRows = useMemo(
    () => (onlyShowDiffs ? sectionCompareRows.filter((r) => r.hasDifference) : sectionCompareRows),
    [sectionCompareRows, onlyShowDiffs],
  );

  const resetLocalSelection = () => {
    setSelectedVerseIds(new Set());
    setMarkingVerseId(null);
    setMushafSelectedVerse(null);
    setMushafJumpToken((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const syncPageFromFirstVerse = (predicate: (v: QuranVerse) => boolean) => {
    if (!activeDataset) return;
    const match = activeDataset.verses.find(predicate);
    if (match) {
      setSelectedPage(match.page);
      setSelectedSurah(match.surah);
      setSelectedJuz(match.juz);
      setSelectedHizb(match.hizb);
    }
  };

  const activateSurah = (num: number) => {
    const safe = Math.min(114, Math.max(1, num));
    setBrowseUnit('surah');
    setSelectedSurah(safe);
    syncPageFromFirstVerse((v) => v.surah === safe);
    resetLocalSelection();
  };

  const activatePage = (num: number) => {
    const safe = Math.min(604, Math.max(1, num));
    setBrowseUnit('page');
    setSelectedPage(safe);
    syncPageFromFirstVerse((v) => v.page === safe);
    resetLocalSelection();
  };

  const activateJuz = (num: number) => {
    const safe = Math.min(30, Math.max(1, num));
    setBrowseUnit('juz');
    setSelectedJuz(safe);
    syncPageFromFirstVerse((v) => v.juz === safe);
    resetLocalSelection();
  };

  const activateHizb = (num: number) => {
    const safe = Math.min(60, Math.max(1, num));
    setBrowseUnit('hizb');
    setSelectedHizb(safe);
    syncPageFromFirstVerse((v) => v.hizb === safe);
    resetLocalSelection();
  };

  const handleVisibleMushafPageChange = useCallback(
    (info: { page: number; surah: number; juz: number; hizb: number; hizbQuarter: number }) => {
      setLiveScrollInfo(info);
      setSelectedPage(info.page);
      setSelectedSurah(info.surah);
      setSelectedJuz(info.juz);
      setSelectedHizb(info.hizb);
    },
    [],
  );

  const handleImportCustomPack = async (files: FileList) => {
    try {
      setCustomImportStatus(
        formatTemplate(t.mushaf.customImportProgress, { done: '0', total: String(files.length) }),
      );
      const res = await importCustomMushafFiles(files, (done, total) => {
        setCustomImportStatus(
          formatTemplate(t.mushaf.customImportProgress, {
            done: formatNumber(done, lang),
            total: formatNumber(total, lang),
          }),
        );
      });
      const pages = await listCustomMushafImagePages();
      setCustomImageCount(pages.length);
      if (pages.length > 0) setSelectedEditionId('custom-images');
      setCustomImportStatus(
        formatTemplate(t.mushaf.customImportDone, { count: formatNumber(res.importedCount, lang) }),
      );
    } catch (err) {
      setCustomImportStatus(err instanceof Error ? err.message : String(err));
    }
  };

  const handleClearCustomPack = async () => {
    await clearCustomMushafImages();
    setCustomImageCount(0);
    setCustomImportStatus(null);
  };

  const handleSelectHifzRule = (rule: Exclude<HifzRule, 'none'>) => {
    setHifzState({
      rule,
      lastActiveRule: rule,
      revealedOverrides: new Set(),
      hiddenOverrides: new Set(),
    });
  };

  const handleToggleHideShowAll = () => {
    setHifzState((prev) => {
      const isHiding = prev.rule !== 'none' || prev.hiddenOverrides.size > 0;
      if (isHiding) {
        return {
          ...prev,
          rule: 'none',
          revealedOverrides: new Set(),
          hiddenOverrides: new Set(),
        };
      }
      return {
        ...prev,
        rule: prev.lastActiveRule,
        revealedOverrides: new Set(),
        hiddenOverrides: new Set(),
      };
    });
  };

  const triggerHifzAction = (kind: 'next-opening' | 'next-word' | 'next-verse') => {
    setHifzActionCmd((prev) => ({ seq: (prev?.seq ?? 0) + 1, kind }));
  };

  const handleChangeToolMode = (mode: MushafToolMode) => {
    setToolMode(mode);
    if (mode !== 'read') setMushafSelectedVerse(null);
    if (mode === 'hifz') {
      // Immediately activate the last chosen Hifz rule when entering Hifz mode if nothing is hidden yet
      setHifzState((prev) =>
        prev.rule === 'none' && prev.hiddenOverrides.size === 0
          ? {
              ...prev,
              rule: prev.lastActiveRule,
              revealedOverrides: new Set(),
              hiddenOverrides: new Set(),
            }
          : prev,
      );
    }
  };

  const unitBounds = useMemo(() => {
    if (browseUnit === 'surah') {
      return { value: selectedSurah, min: 1, max: 114, step: activateSurah };
    }
    if (browseUnit === 'page') {
      return { value: selectedPage, min: 1, max: 604, step: activatePage };
    }
    if (browseUnit === 'juz') {
      return { value: selectedJuz, min: 1, max: 30, step: activateJuz };
    }
    return { value: selectedHizb, min: 1, max: 60, step: activateHizb };
  }, [browseUnit, selectedSurah, selectedPage, selectedJuz, selectedHizb]);

  const sectionHeading = useMemo(() => {
    if (browseUnit === 'surah') {
      const sm = surahMap.get(selectedSurah);
      if (!sm) return '';
      return lang === 'ar'
        ? `سورة ${sm.nameAr}`
        : `${sm.number}. ${sm.nameEn} · سورة ${sm.nameAr}`;
    }
    if (browseUnit === 'page') {
      return formatTemplate(t.verse.page, { page: formatNumber(selectedPage, lang) });
    }
    if (browseUnit === 'juz') {
      return formatTemplate(t.verse.juz, { juz: formatNumber(selectedJuz, lang) });
    }
    return formatTemplate(t.verse.hizb, { hizb: formatNumber(selectedHizb, lang) });
  }, [browseUnit, selectedSurah, selectedPage, selectedJuz, selectedHizb, surahMap, lang, t]);

  const toggleSelect = (id: string) => {
    setSelectedVerseIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleWordMark = (verseId: string, tokenIdx: number) => {
    setDraftMarksByVerse((prev) => {
      const cur = prev[verseId] ?? [];
      const next = cur.includes(tokenIdx)
        ? cur.filter((x) => x !== tokenIdx)
        : [...cur, tokenIdx].sort((a, b) => a - b);
      return { ...prev, [verseId]: next };
    });
  };

  const handleBulkAssign = (categoryId: string, subgroupId: string | null) => {
    const chosen = sectionVerses
      .filter((v) => selectedVerseIds.has(v.id))
      .map((v) => ({
        verse: v,
        highlightedWordIndices: draftMarksByVerse[v.id] ?? [],
      }));
    if (chosen.length === 0) return;
    onBulkAssignVerses(chosen, categoryId, subgroupId);
    setSelectedVerseIds(new Set());
  };

  const toggleRiwayaInCompare = (id: string) => {
    setSelectedRiwayatIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const applyQariPair = (ids: string[]) => {
    const avail = ids.filter((id) => riwayaMetaMap.has(id));
    if (avail.length >= 2) setSelectedRiwayatIds(avail);
  };

  if (!activeDataset) return null;

  const builtInIds = riwayatList.filter((r) => r.isBuiltIn).map((r) => r.id);
  const isMushafMode = viewMode !== 'cards';
  const supportsWordInteraction =
    viewMode === 'continuous' ? true : Boolean(activeEditionObj?.supportsWordInteraction);
  const isCurrentlyHiding = hifzState.rule !== 'none' || hifzState.hiddenOverrides.size > 0;

  const activePageDisplay = liveScrollInfo?.page ?? selectedPage;
  const activeSurahMeta = surahMap.get(liveScrollInfo?.surah ?? selectedSurah);
  const focusLocationLabel = isMushafMode
    ? `${formatTemplate(t.verse.page, { page: formatNumber(activePageDisplay, lang) })}${
        activeSurahMeta
          ? ` · ${lang === 'ar' ? activeSurahMeta.nameAr : activeSurahMeta.nameEn}`
          : ''
      }`
    : sectionHeading;

  return (
    <section
      className={`browse-workspace ${focusMode ? 'is-focus-mode' : ''} ${
        isMushafMode && toolMode === 'hifz' ? 'has-hifz-dock' : ''
      }`}
    >
      {/* === 1-CLICK FOCUS MODE: Minimal single-row bar hiding ALL controls === */}
      {focusMode ? (
        <div className="mushaf-focus-bar no-print">
          <button
            type="button"
            className="mini-btn"
            onClick={onExitFocusMode}
          >
            <SlidersHorizontal size={14} />
            <span>{t.mushaf.exitFocusBtn}</span>
          </button>

          <div className="mushaf-focus-stepper">
            <button
              type="button"
              className="tiny-icon-btn"
              disabled={unitBounds.value <= unitBounds.min}
              onClick={() => unitBounds.step(unitBounds.value - 1)}
              aria-label={t.browse.prevSection}
            >
              {lang === 'ar' ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>
            <span className="mushaf-focus-label">{focusLocationLabel}</span>
            <button
              type="button"
              className="tiny-icon-btn"
              disabled={unitBounds.value >= unitBounds.max}
              onClick={() => unitBounds.step(unitBounds.value + 1)}
              aria-label={t.browse.nextSection}
            >
              {lang === 'ar' ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
            </button>
          </div>

          {isMushafMode && (
            <button
              type="button"
              className={`pill-btn ${toolMode === 'hifz' ? 'active' : ''}`}
              onClick={() => handleChangeToolMode(toolMode === 'hifz' ? 'read' : 'hifz')}
            >
              {toolMode === 'hifz' ? <EyeOff size={13} /> : <BookOpen size={13} />}
              <span>{toolMode === 'hifz' ? t.mushaf.toolHifz : t.mushaf.toolRead}</span>
            </button>
          )}
        </div>
      ) : (
        /* === ULTRA-CLEAN UNIFIED 2-ROW QURAN BAR (All controls in one calm place!) === */
        <div className="notebook-top-card browse-header-card browse-unified-bar no-print">
          {/* Row 1: Compact Unit Selector + Prev / Jump Select / Next + Subtle Live Position */}
          <div className="browse-compact-jump-strip">
            {preferredFilterUnits.length > 1 && (
              <select
                className="browse-unit-select"
                aria-label={t.browse.surahLabel}
                value={browseUnit}
                onChange={(e) => {
                  const u = e.target.value as NavigationUnit;
                  if (u === 'surah') activateSurah(selectedSurah);
                  else if (u === 'page') activatePage(selectedPage);
                  else if (u === 'juz') activateJuz(selectedJuz);
                  else activateHizb(selectedHizb);
                }}
              >
                {preferredFilterUnits.includes('surah') && (
                  <option value="surah">{t.browse.surahLabel}</option>
                )}
                {preferredFilterUnits.includes('page') && (
                  <option value="page">{t.browse.pageJump}</option>
                )}
                {preferredFilterUnits.includes('juz') && (
                  <option value="juz">{t.browse.juzJump}</option>
                )}
                {preferredFilterUnits.includes('hizb') && (
                  <option value="hizb">{t.browse.hizbJump}</option>
                )}
              </select>
            )}

            <div className="browse-jump-stepper">
              <button
                type="button"
                className="tiny-icon-btn"
                disabled={unitBounds.value <= unitBounds.min}
                onClick={() => unitBounds.step(unitBounds.value - 1)}
                aria-label={t.browse.prevSection}
              >
                {lang === 'ar' ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
              </button>

              {browseUnit === 'surah' && (
                <select
                  className="select-full browse-compact-select"
                  aria-label={t.browse.surahLabel}
                  value={selectedSurah}
                  onChange={(e) => activateSurah(Number(e.target.value))}
                >
                  {surahs.map((s) => (
                    <option key={s.number} value={s.number}>
                      {formatNumber(s.number, lang)}.{' '}
                      {lang === 'ar' ? s.nameAr : `${s.nameEn} · ${s.nameAr}`} (
                      {formatNumber(s.ayahCount, lang)})
                    </option>
                  ))}
                </select>
              )}

              {browseUnit === 'page' && (
                <select
                  className="select-full browse-compact-select"
                  aria-label={t.browse.pageJump}
                  value={selectedPage}
                  onChange={(e) => activatePage(Number(e.target.value))}
                >
                  {Array.from({ length: 604 }, (_, i) => i + 1).map((p) => (
                    <option key={p} value={p}>
                      {formatTemplate(t.verse.page, { page: formatNumber(p, lang) })}
                    </option>
                  ))}
                </select>
              )}

              {browseUnit === 'juz' && (
                <select
                  className="select-full browse-compact-select"
                  aria-label={t.browse.juzJump}
                  value={selectedJuz}
                  onChange={(e) => activateJuz(Number(e.target.value))}
                >
                  {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
                    <option key={j} value={j}>
                      {formatTemplate(t.verse.juz, { juz: formatNumber(j, lang) })}
                    </option>
                  ))}
                </select>
              )}

              {browseUnit === 'hizb' && (
                <select
                  className="select-full browse-compact-select"
                  aria-label={t.browse.hizbJump}
                  value={selectedHizb}
                  onChange={(e) => activateHizb(Number(e.target.value))}
                >
                  {Array.from({ length: 60 }, (_, i) => i + 1).map((h) => (
                    <option key={h} value={h}>
                      {formatTemplate(t.verse.hizb, { hizb: formatNumber(h, lang) })}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                className="tiny-icon-btn"
                disabled={unitBounds.value >= unitBounds.max}
                onClick={() => unitBounds.step(unitBounds.value + 1)}
                aria-label={t.browse.nextSection}
              >
                {lang === 'ar' ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
              </button>
            </div>

            <div className="browse-jump-meta">
              {isMushafMode ? (
                <span className="mushaf-live-pos-pill">
                  {formatTemplate(t.mushaf.livePositionBadge, {
                    page: formatNumber(activePageDisplay, lang),
                    juz: formatNumber(liveScrollInfo?.juz ?? selectedJuz, lang),
                    hizb: formatNumber(liveScrollInfo?.hizb ?? selectedHizb, lang),
                  })}
                </span>
              ) : (
                <span className="meta-pill">
                  {formatTemplate(t.browse.versesInSection, {
                    count: formatNumber(sectionVerses.length, lang),
                  })}
                </span>
              )}
            </div>
          </div>

          {/* Row 2: Unified Mode (Mushaf | Flow | Cards) + Tools (Read | Mark | Hifz) + Options */}
          <div className="browse-header-row1 browse-unified-tools-row">
            <div className="quran-view-mode-pills" role="tablist" aria-label={t.mushaf.viewLabel}>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'mushaf_page'}
                className={`pill-btn compact ${viewMode === 'mushaf_page' ? 'active' : ''}`}
                onClick={() => {
                  setSectionCompareOn(false);
                  setViewMode('mushaf_page');
                  setBrowseUnit('page');
                }}
              >
                <FileText size={13} />
                <span>{t.mushaf.modePage}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'continuous'}
                className={`pill-btn compact ${viewMode === 'continuous' ? 'active' : ''}`}
                onClick={() => {
                  setSectionCompareOn(false);
                  setViewMode('continuous');
                  setMushafJumpToken((n) => n + 1);
                }}
              >
                <BookOpenText size={13} />
                <span>{t.mushaf.modeContinuous}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'cards'}
                className={`pill-btn compact ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => {
                  setViewMode('cards');
                  setMushafSelectedVerse(null);
                  setMushafOptionsOpen(false);
                }}
              >
                <LayoutList size={13} />
                <span>{t.mushaf.modeCards}</span>
              </button>
            </div>

            <div className="browse-header-actions">
              {isMushafMode ? (
                <>
                  <div className="mushaf-tool-modes" role="tablist" aria-label={t.mushaf.toolbarLabel}>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={toolMode === 'read'}
                      className={`pill-btn compact ${toolMode === 'read' ? 'active' : ''}`}
                      onClick={() => handleChangeToolMode('read')}
                    >
                      <BookOpen size={13} />
                      <span>{t.mushaf.toolRead}</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={toolMode === 'mark'}
                      className={`pill-btn compact ${toolMode === 'mark' ? 'active' : ''}`}
                      onClick={() => handleChangeToolMode('mark')}
                    >
                      <Highlighter size={13} />
                      <span>{t.mushaf.toolMark}</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={toolMode === 'hifz'}
                      className={`pill-btn compact ${toolMode === 'hifz' ? 'active' : ''}`}
                      onClick={() => handleChangeToolMode('hifz')}
                    >
                      <EyeOff size={13} />
                      <span>{t.mushaf.toolHifz}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    className={`mini-btn ${mushafOptionsOpen ? 'active' : ''}`}
                    onClick={() => setMushafOptionsOpen((v) => !v)}
                    aria-expanded={mushafOptionsOpen}
                    title={t.mushaf.optionsBtn}
                  >
                    <SlidersHorizontal size={14} />
                    <span>{t.mushaf.optionsBtn}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className={`mini-btn ${sectionCompareOn ? 'active' : ''}`}
                  onClick={() => setSectionCompareOn((v) => !v)}
                >
                  <Languages size={14} />
                  <span>{t.browse.sectionCompareToggle}</span>
                </button>
              )}
            </div>
          </div>

          {/* Inline Contextual Mark/Hifz Strip + Collapsible Options Drawer (ONLY rendered when active!) */}
          {isMushafMode && (
            <MushafToolbar
              viewMode={viewMode}
              toolMode={toolMode}
              optionsOpen={mushafOptionsOpen}
              markerColor={markerColor}
              markScope={markScope}
              hifzScope={hifzScope}
              activeHifzRule={hifzState.rule}
              showNotebookIndicators={showNotebookIndicators}
              editions={availableEditions}
              selectedEdition={activeEditionObj?.id ?? null}
              tajweedColorsOn={tajweedColorsOn}
              paperModeOn={paperModeOn}
              pageContinuousScroll={pageContinuousScroll}
              supportsWordInteraction={supportsWordInteraction}
              customImageCount={customImageCount}
              customImportStatus={customImportStatus}
              lang={lang}
              t={t}
              onChangeToolMode={handleChangeToolMode}
              onChangeMarkerColor={setMarkerColor}
              onChangeMarkScope={setMarkScope}
              onChangeHifzScope={setHifzScope}
              onClearPageMarks={() => setClearMarksSeq((n) => n + 1)}
              onSelectHifzRule={handleSelectHifzRule}
              onToggleNotebookIndicators={setShowNotebookIndicators}
              onChangeEdition={setSelectedEditionId}
              onToggleTajweedColors={setTajweedColorsOn}
              onTogglePaperMode={onTogglePaperMode}
              onTogglePageContinuousScroll={setPageContinuousScroll}
              onImportCustomFiles={handleImportCustomPack}
              onClearCustomImages={handleClearCustomPack}
            />
          )}

          {/* Full-Section Riwayat Comparison Controls (ONLY in Cards mode) */}
          {viewMode === 'cards' && sectionCompareOn && (
          <div className="browse-section-compare-bar">
            <div className="qari-pairs-bar">
              <span className="group-label">{t.compare.qariPairsLabel}</span>
              {QARI_PAIRS.map((pair) => {
                const isExactMatch =
                  selectedRiwayatIds.length === pair.ids.length &&
                  pair.ids.every((id) => selectedRiwayatIds.includes(id));
                return (
                  <button
                    key={pair.key}
                    type="button"
                    className={`pill-btn ${isExactMatch ? 'active' : ''}`}
                    onClick={() => applyQariPair(pair.ids)}
                  >
                    {t.compare.qariPairs[pair.key]}
                  </button>
                );
              })}
              <button
                type="button"
                className={`pill-btn ${selectedRiwayatIds.length === builtInIds.length ? 'active' : ''}`}
                onClick={() => setSelectedRiwayatIds(builtInIds)}
              >
                {t.compare.qariPairs.all8}
              </button>
            </div>

            <div className="compare-picker-chips">
              {riwayatList.map((r) => {
                const active = selectedRiwayatIds.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    className={`compare-pick-chip ${active ? 'selected' : ''}`}
                    onClick={() => toggleRiwayaInCompare(r.id)}
                  >
                    {active && <Check size={12} />}
                    <span>{lang === 'ar' ? r.shortAr : r.shortEn}</span>
                  </button>
                );
              })}
            </div>

            <div className="browse-compare-options-row">
              <div className="control-group">
                <span className="group-label">{t.compare.modeLabel}:</span>
                <button
                  type="button"
                  className={`pill-btn ${comparePrecision === 'words' ? 'active' : ''}`}
                  onClick={() => setComparePrecision('words')}
                >
                  {t.compare.modeWords}
                </button>
                <button
                  type="button"
                  className={`pill-btn ${comparePrecision === 'tashkeel' ? 'active' : ''}`}
                  onClick={() => setComparePrecision('tashkeel')}
                >
                  {t.compare.modeTashkeel}
                </button>
                <label className="toggle-chip">
                  <input
                    type="checkbox"
                    checked={includeWaqf}
                    onChange={(e) => setIncludeWaqf(e.target.checked)}
                  />
                  <span>{t.compare.includeWaqfToggle}</span>
                </label>
              </div>

              <div className="control-group">
                <label className="toggle-chip">
                  <input
                    type="checkbox"
                    checked={onlyShowDiffs}
                    onChange={(e) => setOnlyShowDiffs(e.target.checked)}
                  />
                  <span>{t.browse.onlyDiffVersesToggle}</span>
                </label>
                {!loadingDatasets && selectedRiwayatIds.length >= 2 && (
                  <span className="meta-pill gold">
                    {formatTemplate(t.browse.diffSummaryBadge, {
                      diffs: formatNumber(diffVerseCount, lang),
                      total: formatNumber(sectionCompareRows.length, lang),
                    })}
                  </span>
                )}
              </div>
            </div>

            <div className="compare-legend">
              <span className="legend-item">
                <span className="legend-swatch common" />
                {t.compare.legendCommon}
              </span>
              <span className="legend-item">
                <span className="legend-swatch partial" />
                {t.compare.legendPartial}
              </span>
              <span className="legend-item">
                <span className="legend-swatch unique" />
                {t.compare.legendUnique}
              </span>
            </div>
          </div>
        )}
        </div>
      )}

      {!focusMode && viewMode === 'cards' && !sectionCompareOn && (
        <BulkSelectionBar
          totalHits={sectionVerses.length}
          selectedCount={selectedVerseIds.size}
          unassignedCount={unassignedCount}
          categories={categories}
          subgroups={subgroups}
          lang={lang}
          t={t}
          onSelectAll={() => setSelectedVerseIds(new Set(sectionVerses.map((v) => v.id)))}
          onSelectUnassigned={() =>
            setSelectedVerseIds(
              new Set(
                sectionVerses
                  .filter((v) => !assignedByVerseKey.has(`${v.surah}:${v.ayah}`))
                  .map((v) => v.id),
              ),
            )
          }
          onClearSelection={() => setSelectedVerseIds(new Set())}
          onBulkAssign={handleBulkAssign}
        />
      )}

      {/* === VIEW MODE: Continuous Flow OR Exact 15-Line Mushaf Page (604) === */}
      {viewMode === 'continuous' ? (
        <ContinuousMushafView
          activeDataset={activeDataset}
          anchorPage={selectedPage}
          jumpToken={mushafJumpToken}
          toolMode={toolMode}
          markerColor={markerColor}
          markScope={markScope}
          hifzScope={hifzScope}
          hifzState={hifzState}
          hifzActionCmd={hifzActionCmd}
          showNotebookIndicators={showNotebookIndicators}
          selectedVerseKey={
            mushafSelectedVerse
              ? `${mushafSelectedVerse.surah}:${mushafSelectedVerse.ayah}`
              : null
          }
          assignedByVerseKey={assignedByVerseKey}
          highlightsByVerseKey={highlightsByVerseKey}
          clearMarksSeq={clearMarksSeq}
          lang={lang}
          t={t}
          onUpdateHifzState={setHifzState}
          onSelectVerse={(v) => setMushafSelectedVerse(v)}
          onToggleWordMark={onToggleMushafWordMark}
          onToggleVerseMark={onToggleMushafVerseMark}
          onClearMarksForVerses={onClearMushafMarksForVerses}
          onVisiblePageChange={handleVisibleMushafPageChange}
          onRegisterVoiceTranscriptHandler={registerVoiceTranscriptHandler}
          voiceRevealActive={voiceReveal.isActive}
          voiceSessionSeq={voiceSessionSeq}
        />
      ) : viewMode === 'mushaf_page' ? (
        <MushafPageView
          activeDataset={activeDataset}
          page={selectedPage}
          jumpToken={mushafJumpToken}
          edition={activeEditionObj}
          toolMode={toolMode}
          markerColor={markerColor}
          markScope={markScope}
          hifzScope={hifzScope}
          hifzState={hifzState}
          hifzActionCmd={hifzActionCmd}
          showNotebookIndicators={showNotebookIndicators}
          tajweedColorsOn={tajweedColorsOn}
          paperModeOn={paperModeOn}
          isDarkTheme={isDarkTheme}
          pageContinuousScroll={pageContinuousScroll}
          selectedVerseKey={
            mushafSelectedVerse
              ? `${mushafSelectedVerse.surah}:${mushafSelectedVerse.ayah}`
              : null
          }
          assignedByVerseKey={assignedByVerseKey}
          highlightsByVerseKey={highlightsByVerseKey}
          clearMarksSeq={clearMarksSeq}
          lang={lang}
          t={t}
          onUpdateHifzState={setHifzState}
          onChangePage={(p) => activatePage(p)}
          onVisiblePageChange={handleVisibleMushafPageChange}
          onSelectVerse={(v) => setMushafSelectedVerse(v)}
          onToggleWordMark={onToggleMushafWordMark}
          onToggleVerseMark={onToggleMushafVerseMark}
          onClearMarksForVerses={onClearMushafMarksForVerses}
          onSwitchToContinuous={() => setViewMode('continuous')}
          onSwitchRiwaya={onSelectRiwaya}
          onRegisterVoiceTranscriptHandler={registerVoiceTranscriptHandler}
          voiceRevealActive={voiceReveal.isActive}
          voiceSessionSeq={voiceSessionSeq}
        />
      ) : sectionCompareOn ? (
        selectedRiwayatIds.length < 2 ? (
          <div className="state-card">
            <p>{t.compare.needAtLeastTwo}</p>
          </div>
        ) : loadingDatasets ? (
          <div className="state-card">
            <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--accent)' }} />
            <p>{t.compare.loadingRiwayat}</p>
          </div>
        ) : visibleCompareRows.length === 0 ? (
          <div className="state-card">
            <p>{t.browse.noDiffsInSection}</p>
          </div>
        ) : (
          <div className="results-list">
            {visibleCompareRows.map((row) => {
              const { block } = row;
              const sm = surahMap.get(block.surah);
              const surahLabel = sm
                ? lang === 'ar'
                  ? `سورة ${sm.nameAr}`
                  : `${sm.nameEn}`
                : String(block.surah);
              const spanRangeLabel =
                block.hafsStart === block.hafsEnd
                  ? `${formatNumber(block.surah, lang)}:${formatNumber(block.hafsStart, lang)}`
                  : `${formatNumber(block.surah, lang)}:${formatNumber(block.hafsStart, lang)}–${formatNumber(block.hafsEnd, lang)}`;

              return (
                <article
                  key={block.spanKey}
                  className={`verse-card section-compare-card ${row.hasDifference ? 'has-riwaya-diff' : ''}`}
                >
                  <div className="verse-card-meta">
                    <div className="meta-badges">
                      <span className="surah-ref-badge">
                        {surahLabel} {spanRangeLabel}
                      </span>
                      <span className="meta-pill gold">
                        {formatTemplate(t.verse.page, {
                          page: formatNumber(block.page, lang),
                        })}
                      </span>
                      <span className="meta-pill">
                        {formatTemplate(t.verse.juz, {
                          juz: formatNumber(block.juz, lang),
                        })}
                      </span>
                      <span className="meta-pill">
                        {formatTemplate(t.verse.hizb, {
                          hizb: formatNumber(block.hizb, lang),
                        })}
                      </span>
                      {block.boundaryDiffers && (
                        <span className="meta-pill" title={t.compare.boundaryDiffHint}>
                          {t.compare.boundaryDiffBadge}
                        </span>
                      )}
                      {row.hasDifference ? (
                        <span className="status-chip diff-alert">{t.browse.diffBadge}</span>
                      ) : (
                        <span className="status-chip ok">{t.browse.identicalBadge}</span>
                      )}
                    </div>

                    <div className="card-actions">
                      {row.baseVerse && (
                        <button
                          type="button"
                          className="card-action-btn"
                          onClick={() => onAssignSingleVerse(row.baseVerse, [])}
                        >
                          <FolderPlus size={13} />
                          <span>{t.selection.addSingleBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="section-compare-stack">
                    {row.entries.map(({ entry, meta, diff }) => (
                      <div key={entry.riwayaId} className="section-compare-row">
                        <div className="section-compare-row-head">
                          <span className="surah-ref-badge">
                            {lang === 'ar' ? meta.nameAr : `${meta.shortEn} · ${meta.shortAr}`}
                          </span>
                          {entry.ayahRangeLabel && (
                            <span className="meta-pill">{entry.ayahRangeLabel}</span>
                          )}
                        </div>

                        {entry.verses.length === 0 ? (
                          <div className="compare-uncounted-note">
                            {t.compare.notCountedAsVerse}
                          </div>
                        ) : (
                          <div
                            className="quran-text"
                            dir="rtl"
                            lang="ar"
                            style={{
                              fontFamily: `'${meta.fontFamily}', 'Amiri Quran', serif`,
                            }}
                          >
                            {diff
                              ? diff.tokens.map((tok, tIdx) => (
                                  <span key={tIdx}>
                                    <span className={`diff-token diff-${tok.status}`}>
                                      {tok.raw}
                                    </span>
                                    {tIdx < diff.tokens.length - 1 ? ' ' : ''}
                                  </span>
                                ))
                              : entry.combinedText}
                            <span className="ayah-end-ornament">
                              ﴿
                              {entry.verses.length === 1
                                ? toArabicDigits(entry.verses[0].ayah)
                                : `${toArabicDigits(entry.verses[0].ayah)}–${toArabicDigits(
                                    entry.verses[entry.verses.length - 1].ayah,
                                  )}`}
                              ﴾
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : (
        /* === MODE B: Normal Scrollable Quran Section === */
        <div className="results-list">
          {sectionVerses.map((v, idxInList) => {
            const isSelected = selectedVerseIds.has(v.id);
            const badges = assignedByVerseKey.get(`${v.surah}:${v.ayah}`) ?? [];
            const isMarking = markingVerseId === v.id;
            const marks = draftMarksByVerse[v.id] ?? [];
            const markSet = new Set(marks);
            const tokens = tokenizeVerse(v.text);
            const eligiblePlans = getEligibleTracksForPage(plannerTracks, v.page);
            const sm = surahMap.get(v.surah);
            const showSurahDivider =
              browseUnit !== 'surah' &&
              (idxInList === 0 || sectionVerses[idxInList - 1].surah !== v.surah);

            const quarterKey = Math.min(4, Math.max(1, v.hizbQuarter)) as 1 | 2 | 3 | 4;
            const pageLabel = formatTemplate(t.verse.page, { page: formatNumber(v.page, lang) });
            const juzLabel = formatTemplate(t.verse.juz, { juz: formatNumber(v.juz, lang) });
            const hizbLabel = `${formatTemplate(t.verse.hizb, { hizb: formatNumber(v.hizb, lang) })}${
              quarterKey > 1 ? ` · ${t.verse.quarters[quarterKey]}` : ''
            }`;

            return (
              <div key={v.id}>
                {showSurahDivider && sm && (
                  <div className="browse-inline-surah-divider">
                    <strong>
                      {lang === 'ar'
                        ? `سورة ${sm.nameAr}`
                        : `${formatNumber(sm.number, lang)}. ${sm.nameEn} · سورة ${sm.nameAr}`}
                    </strong>
                  </div>
                )}
                <article className={`verse-card ${isSelected ? 'verse-card-selected' : ''}`}>
                  <div className="verse-card-meta">
                    <div className="meta-badges">
                      <label className="verse-checkbox-wrap">
                        <input
                          type="checkbox"
                          className="verse-checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(v.id)}
                          aria-label={formatTemplate(t.selection.checkboxAria, { ref: v.id })}
                        />
                      </label>

                      <span className="surah-ref-badge">
                        {browseUnit !== 'surah' && sm
                          ? `${lang === 'ar' ? sm.nameAr : sm.nameEn} `
                          : ''}
                        {formatNumber(v.surah, lang)}:{formatNumber(v.ayah, lang)}
                      </span>
                      <span className="meta-pill gold">{pageLabel}</span>
                      <span className="meta-pill">{juzLabel}</span>
                      <span className="meta-pill">{hizbLabel}</span>
                    </div>

                    <div className="card-actions">
                      <button
                        type="button"
                        className={`card-action-btn ${isMarking || marks.length > 0 ? 'saved' : ''}`}
                        onClick={() => setMarkingVerseId((cur) => (cur === v.id ? null : v.id))}
                      >
                        <Highlighter size={13} />
                        <span>{t.browse.highlightBtn}</span>
                      </button>

                      {marks.length > 0 && (
                        <button
                          type="button"
                          className="card-action-btn"
                          onClick={() =>
                            setDraftMarksByVerse((prev) => ({ ...prev, [v.id]: [] }))
                          }
                        >
                          {t.browse.clearMarks}
                        </button>
                      )}

                      <button
                        type="button"
                        className="card-action-btn"
                        onClick={() => onCompareRiwayat(v)}
                      >
                        <Languages size={13} />
                        <span>{t.verse.compareRiwayatBtn}</span>
                      </button>

                      <button
                        type="button"
                        className={`card-action-btn ${badges.length > 0 ? 'saved' : ''}`}
                        onClick={() => onAssignSingleVerse(v, marks)}
                      >
                        <FolderPlus size={13} />
                        <span>{t.selection.addSingleBtn}</span>
                      </button>

                      {eligiblePlans.length === 1 && (
                        <button
                          type="button"
                          className="card-action-btn"
                          title={formatTemplate(t.planner.reachedSingleBtn, {
                            plan: eligiblePlans[0].track.title,
                            pages: formatNumber(eligiblePlans[0].pagesToAdvance, lang),
                          })}
                          onClick={() => onMarkPlanReached(eligiblePlans[0].track.id, v.page)}
                        >
                          <CalendarCheck size={13} style={{ color: eligiblePlans[0].track.color }} />
                          <span>{t.planner.reachedPlanShortBtn}</span>
                        </button>
                      )}

                      {eligiblePlans.length > 1 && (
                        <button
                          type="button"
                          className={`card-action-btn ${planPickVerseId === v.id ? 'saved' : ''}`}
                          onClick={() =>
                            setPlanPickVerseId((cur) => (cur === v.id ? null : v.id))
                          }
                        >
                          <CalendarCheck size={13} />
                          <span>{t.planner.reachedPlanShortBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {planPickVerseId === v.id && eligiblePlans.length > 1 && (
                    <div className="mushaf-plan-picker-row">
                      {eligiblePlans.map((ep) => (
                        <button
                          key={ep.track.id}
                          type="button"
                          className="mini-btn"
                          onClick={() => {
                            onMarkPlanReached(ep.track.id, v.page);
                            setPlanPickVerseId(null);
                          }}
                        >
                          <span
                            className="cat-dot"
                            style={{ backgroundColor: ep.track.color, marginInlineEnd: 5 }}
                          />
                          <span>
                            {ep.track.title} (+{formatNumber(ep.pagesToAdvance, lang)})
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {isMarking && (
                    <div className="mark-words-banner">{t.browse.highlightActiveHint}</div>
                  )}

                  {badges.length > 0 && (
                    <div className="assigned-badges-row">
                      {badges.map((b) => (
                        <button
                          key={b.entryId}
                          type="button"
                          className="category-status-pill"
                          style={{
                            borderColor: b.category.color,
                            backgroundColor: `${b.category.color}18`,
                            color: b.category.color,
                          }}
                          onClick={() => onJumpToCategory(b.category.id, b.subgroup?.id ?? null)}
                        >
                          <span className="cat-dot" style={{ backgroundColor: b.category.color }} />
                          <span>
                            {getCategoryDisplayName(b.category, lang)}
                            {b.subgroup ? ` › ${b.subgroup.name}` : ''}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="quran-text" dir="rtl" lang="ar">
                    {tokens.map((tok, idx) =>
                      isMarking ? (
                        <span key={idx}>
                          <span
                            role="button"
                            tabIndex={0}
                            className={`quran-token markable-token ${markSet.has(idx) ? 'quran-token-hit' : ''}`}
                            onClick={() => toggleWordMark(v.id, idx)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                toggleWordMark(v.id, idx);
                              }
                            }}
                          >
                            {tok}
                          </span>
                          {idx < tokens.length - 1 ? ' ' : ''}
                        </span>
                      ) : (
                        <span key={idx}>
                          <span
                            className={
                              markSet.has(idx) ? 'quran-token quran-token-hit' : 'quran-token'
                            }
                          >
                            {tok}
                          </span>
                          {idx < tokens.length - 1 ? ' ' : ''}
                        </span>
                      ),
                    )}
                    <span className="ayah-end-ornament">﴿{toArabicDigits(v.ayah)}﴾</span>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      )}

      {/* Slim Floating Bottom Verse Action Bar in Mushaf Read Mode */}
      {isMushafMode && toolMode === 'read' && mushafSelectedVerse && (
        <MushafFloatingActionBar
          verse={mushafSelectedVerse}
          surah={surahMap.get(mushafSelectedVerse.surah)}
          badges={
            assignedByVerseKey.get(
              `${mushafSelectedVerse.surah}:${mushafSelectedVerse.ayah}`,
            ) ?? []
          }
          savedNotes={savedEntries.filter(
            (e) =>
              e.surah === mushafSelectedVerse.surah &&
              (e.ayah === mushafSelectedVerse.ayah ||
                e.hafsRef === `${mushafSelectedVerse.surah}:${mushafSelectedVerse.ayah}`),
          )}
          markedWordIndices={Object.keys(
            highlightsByVerseKey.get(
              `${mushafSelectedVerse.surah}:${mushafSelectedVerse.ayah}`,
            )?.wordColors ?? {},
          )
            .map(Number)
            .sort((a, b) => a - b)}
          eligiblePlans={getEligibleTracksForPage(plannerTracks, mushafSelectedVerse.page)}
          lang={lang}
          t={t}
          onAddToCategory={(v, marks) => {
            onAssignSingleVerse(v, marks);
          }}
          onCompareRiwayat={onCompareRiwayat}
          onMarkPlanReached={onMarkPlanReached}
          onJumpToCategory={(catId, sgId) => {
            setMushafSelectedVerse(null);
            onJumpToCategory(catId, sgId);
          }}
          onClose={() => setMushafSelectedVerse(null)}
        />
      )}

      {/* Slim Bottom Hifz Recitation Dock — visible in BOTH Normal and Focus Mode */}
      {isMushafMode && toolMode === 'hifz' && (
        <MushafHifzDock
          supportsWordInteraction={supportsWordInteraction}
          isCurrentlyHiding={isCurrentlyHiding}
          t={t}
          onRevealNextOpening={() => triggerHifzAction('next-opening')}
          onRevealNextWord={() => triggerHifzAction('next-word')}
          onRevealNextVerse={() => triggerHifzAction('next-verse')}
          onToggleHideShowAll={handleToggleHideShowAll}
          voiceReveal={
            voiceRevealSupportedHere
              ? {
                  status: voiceReveal.status,
                  isActive: voiceReveal.isActive,
                  audioLevel: voiceReveal.audioLevel,
                  lastDebug: voiceReveal.lastDebug,
                  debugEnabled: voiceRevealDebug,
                  errorCode: voiceReveal.errorCode,
                  onToggle: voiceReveal.toggle,
                  onDismissError: voiceReveal.clearError,
                }
              : null
          }
        />
      )}
    </section>
  );
}
