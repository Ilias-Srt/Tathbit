import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Compass, Loader2, RefreshCw, Sparkles, X } from 'lucide-react';
import type {
  ActiveView,
  BackupImportMode,
  MushafHighlightRecord,
  MushafMarkerColor,
  NotebookCategory,
  NotebookSubgroup,
  PlannerTrack,
  QuranVerse,
  QuranViewMode,
  QuizSessionRecord,
  RiwayaDataset,
  RiwayaMeta,
  SavedVerseEntry,
  SearchFilterScope,
  SearchHit,
  SearchOptions,
  SyncedPreferences,
  TathbitSyncPayload,
  UserSettings,
} from './types/quran';
import { formatNumber, formatTemplate, isRtlLanguage, translations } from './i18n';
import {
  clearAllQuizSessions,
  DEFAULT_SETTINGS,
  deleteCategoryCascade,
  deleteMushafHighlight,
  deletePlannerTrack,
  deleteQuizSession,
  deleteRiwayaFromDb,
  deleteSavedEntry,
  deleteSubgroupCascade,
  factoryResetAllStorage,
  getAllCategories,
  getAllCustomRiwayat,
  getAllMushafHighlights,
  getAllPlannerTracks,
  getAllQuizSessions,
  getAllSavedEntries,
  getAllSubgroups,
  getLegacyCollections,
  getMetaFlag,
  listCachedRiwayatMeta,
  loadSettings,
  putCategoriesBatch,
  putCategory,
  putMushafHighlight,
  putPlannerTrack,
  putSavedEntriesBatch,
  putSavedEntry,
  putSubgroup,
  replaceAllMushafHighlights,
  replaceAllNotebookData,
  replaceAllPlannerTracks,
  saveQuizSession,
  saveRiwayaToDb,
  saveSettings,
  setMetaFlag,
} from './storage/db';
import {
  fetchRiwayatManifest,
  loadRiwayaDataset,
  parseImportedRiwayaJson,
} from './data/riwayatRegistry';
import {
  buildHafsSpanLookup,
  resolveSavedEntryInDataset,
} from './search/riwayaAlign';
import { DeterministicQuranSearchIndex } from './search/searchEngine';
import { isLatinQuery, resolveLatinPhrase } from './search/latinTransliteration';
import {
  addVersesWithDuplicateGuard,
  applyBackupImport,
  buildBackupPayload,
  createDefaultCategories,
  getCategoryDisplayName,
  makeDuplicateKey,
  sortEntriesCanonically,
} from './notebook/notebookLogic';
import {
  buildPreloadedNotebookView,
  fetchPreloadedMutashabihatRaw,
  type PreloadedMutashabihatRaw,
} from './notebook/preloadedNotebook';
import { CURATED_THEMES } from './styles/themes';
import { Header } from './components/Header';
import { AppSidebar } from './components/AppSidebar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SearchToolbar } from './components/SearchToolbar';
import { ResultCard, type AssignedCategoryBadge } from './components/ResultCard';
import { BulkSelectionBar } from './components/BulkSelectionBar';
import { AssignVerseModal } from './components/AssignVerseModal';
import { RiwayatManagerModal } from './components/RiwayatManagerModal';
import { NotebookView } from './components/NotebookView';
import { CategoryEditorModal } from './components/CategoryEditorModal';
import { SubgroupEditorModal } from './components/SubgroupEditorModal';
import { BackupModal } from './components/BackupModal';
import { HelpTutorialModal } from './components/HelpTutorialModal';
import { PersonalSpaceModal } from './components/PersonalSpaceModal';
import { TutorialOverlay } from './components/TutorialOverlay';
import { LegalModal, type LegalTab } from './components/LegalModal';
import { SupportFeedbackModal } from './components/SupportFeedbackModal';
import { OnboardingSetupModal } from './components/OnboardingSetupModal';
import {
  markSupportPromptDismissedForever,
  markSupportPromptSnoozed,
  shouldShowSupportPrompt,
  SupportPromptBanner,
} from './components/SupportPromptBanner';
import {
  clearLocalSyncMeta,
  deleteCloudAccountAndData,
  getCurrentCloudUser,
  loadLocalSyncMeta,
  pullCloudPayload,
  pushCloudPayload,
  saveLocalSyncMeta,
  signInWithGoogle,
  signOutFromCloud,
  subscribeCloudAuthChanges,
  type CloudUserProfile,
  type LocalSyncMeta,
} from './sync/supabaseSync';
import { mergeSyncPayloads } from './sync/syncMerge';
import { CompareVersesModal } from './components/CompareVersesModal';
import { QuranBrowserView } from './components/QuranBrowserView';
import { PlannerView } from './components/PlannerView';
import { QuizView } from './components/QuizView';
import { markPlanReachedPage } from './planner/plannerEngine';
import {
  applyAppUpdate,
  checkForLatestRelease,
  dismissUpdateVersion,
  getDismissedUpdateVersion,
  type UpdateCheckResult,
} from './utils/updateChecker';

const EMPTY_SCOPE: SearchFilterScope = {
  surahs: [],
  juzFrom: null,
  juzTo: null,
  hizbFrom: null,
  hizbTo: null,
  pageFrom: null,
  pageTo: null,
};

const INITIAL_SEARCH_OPTIONS: SearchOptions = {
  mode: 'tolerant',
  matchPosition: 'contains',
  normalizeTaMarbuta: true,
  normalizeAlifMaqsura: true,
  scope: EMPTY_SCOPE,
};

interface HistorySnapshot {
  categories: NotebookCategory[];
  subgroups: NotebookSubgroup[];
  savedEntries: SavedVerseEntry[];
  mushafHighlights: MushafHighlightRecord[];
  plannerTracks: PlannerTrack[];
  syncedPrefs: SyncedPreferences;
}

function extractSyncedPrefs(s: UserSettings, updatedAt: number): SyncedPreferences {
  return {
    language: s.language,
    theme: s.theme,
    accentPreset: s.accentPreset,
    activeRiwayaId: s.activeRiwayaId,
    quranFontChoice: s.quranFontChoice,
    preferredFilterUnits: [...s.preferredFilterUnits],
    displayName: s.displayName ?? '',
    paperMode: Boolean(s.paperMode),
    updatedAt,
  };
}

function syncedPrefsValuesEqual(a: SyncedPreferences, b: SyncedPreferences): boolean {
  return (
    a.language === b.language &&
    a.theme === b.theme &&
    a.accentPreset === b.accentPreset &&
    a.activeRiwayaId === b.activeRiwayaId &&
    a.quranFontChoice === b.quranFontChoice &&
    a.displayName === b.displayName &&
    Boolean(a.paperMode) === Boolean(b.paperMode) &&
    a.preferredFilterUnits.length === b.preferredFilterUnits.length &&
    a.preferredFilterUnits.every((u, idx) => u === b.preferredFilterUnits[idx])
  );
}

const PAGE_SIZE = 60;

const RETIRED_DEFAULT_CAT_IDS = new Set([
  'cat-verb-endings',
  'cat-hereafter-warnings',
  'cat-parables-oaths',
]);

const RETIRED_DEFAULT_CAT_NAMES = new Set([
  'Verb Endings & Grammar',
  'Hereafter, Paradise & Warnings',
  'Parables, Oaths & Commands',
]);

function pruneRetiredEmptyCategories(
  cats: readonly NotebookCategory[],
  sgs: readonly NotebookSubgroup[],
  entries: readonly SavedVerseEntry[],
  catTombstones: Readonly<Record<string, number>> = {},
): {
  categories: NotebookCategory[];
  removedIds: string[];
  updatedCats: NotebookCategory[];
  addedCats: NotebookCategory[];
  changed: boolean;
} {
  if (cats.length === 0) {
    return { categories: [], removedIds: [], updatedCats: [], addedCats: [], changed: false };
  }
  const usedCatIds = new Set<string>();
  for (const e of entries) usedCatIds.add(e.categoryId);
  for (const sg of sgs) usedCatIds.add(sg.categoryId);

  const kept: NotebookCategory[] = [];
  const removedIds: string[] = [];
  const updatedCats: NotebookCategory[] = [];
  const addedCats: NotebookCategory[] = [];
  const now = Date.now();

  for (const c of cats) {
    const isRetired =
      RETIRED_DEFAULT_CAT_IDS.has(c.id) ||
      (Boolean(c.isDefault) && RETIRED_DEFAULT_CAT_NAMES.has(c.nameEn));
    if (isRetired && !usedCatIds.has(c.id)) {
      removedIds.push(c.id);
      continue;
    }
    if (
      c.id === 'cat-openings-transitions' &&
      c.isDefault &&
      c.nameEn === 'Verse Openings & Transitions'
    ) {
      const updated: NotebookCategory = {
        ...c,
        nameEn: 'Verse Openings',
        nameAr: 'بدايات الآيات',
        descriptionEn: 'Recurring verse openings such as Wa idh qala, Ya ayyuha alladhina amanu.',
        descriptionAr: 'فواتح وبدايات الآيات المتكررة مثل: وإذ قال، يا أيها الذين آمنوا.',
        updatedAt: now,
      };
      updatedCats.push(updated);
      kept.push(updated);
      continue;
    }
    kept.push(c);
  }

  if (
    !kept.some((c) => c.id === 'cat-verse-endings') &&
    !(catTombstones['cat-verse-endings'] > 0)
  ) {
    const verseEndingsDef = createDefaultCategories(now).find((c) => c.id === 'cat-verse-endings');
    if (verseEndingsDef) {
      addedCats.push(verseEndingsDef);
      kept.push(verseEndingsDef);
    }
  }

  kept.sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
  return {
    categories: kept,
    removedIds,
    updatedCats,
    addedCats,
    changed: removedIds.length > 0 || updatedCats.length > 0 || addedCats.length > 0,
  };
}

export function App() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>('browse');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [riwayatList, setRiwayatList] = useState<RiwayaMeta[]>([]);
  const [cachedIds, setCachedIds] = useState<Set<string>>(new Set());
  const [activeDataset, setActiveDataset] = useState<RiwayaDataset | null>(null);
  const [searchIndex, setSearchIndex] = useState<DeterministicQuranSearchIndex | null>(null);
  const [loadingRiwaya, setLoadingRiwaya] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Search state
  const [query, setQuery] = useState('');
  const [selectedLatinArabic, setSelectedLatinArabic] = useState<string | null>(null);
  const [searchOptions, setSearchOptions] = useState<SearchOptions>(INITIAL_SEARCH_OPTIONS);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [selectedVerseIds, setSelectedVerseIds] = useState<Set<string>>(new Set());

  // Notebook & Quiz History state (auto-persisted in IndexedDB)
  const [categories, setCategories] = useState<NotebookCategory[]>([]);
  const [subgroups, setSubgroups] = useState<NotebookSubgroup[]>([]);
  const [savedEntries, setSavedEntries] = useState<SavedVerseEntry[]>([]);
  const [quizSessions, setQuizSessions] = useState<QuizSessionRecord[]>([]);
  const [mushafHighlights, setMushafHighlights] = useState<MushafHighlightRecord[]>([]);
  const [plannerTracks, setPlannerTracks] = useState<PlannerTrack[]>([]);
  const [mushafJumpRequest, setMushafJumpRequest] = useState<{
    page: number;
    mode?: QuranViewMode;
    seq: number;
  } | null>(null);
  const [undoStack, setUndoStack] = useState<HistorySnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<HistorySnapshot[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | 'ALL'>('ALL');
  const [selectedSubgroupFilter, setSelectedSubgroupFilter] = useState<'ALL' | 'NONE' | string>('ALL');
  const [notebookSource, setNotebookSource] = useState<'mine' | 'preloaded'>('mine');
  const [preloadedRaw, setPreloadedRaw] = useState<PreloadedMutashabihatRaw | null>(null);

  const showPreloadedNotebook = settings.showPreloadedNotebook !== false;
  const hiddenPreloadedSubgroups = useMemo(
    () => settings.hiddenPreloadedSubgroups ?? [],
    [settings.hiddenPreloadedSubgroups],
  );

  // Lazily load static pre-computed Mutashabihat JSON for the ACTIVE Riwaya (never recomputed at runtime!)
  useEffect(() => {
    if (!showPreloadedNotebook) return;
    let active = true;
    void fetchPreloadedMutashabihatRaw(settings.activeRiwayaId)
      .then((raw) => {
        if (active) setPreloadedRaw(raw);
      })
      .catch(() => {
        // Offline before first cache — silently retry on next Riwaya switch or toggle
      });
    return () => {
      active = false;
    };
  }, [showPreloadedNotebook, settings.activeRiwayaId]);

  // Modals, Tour, Cloud Sync (Supabase), Legal, Support & Toast
  const [managerOpen, setManagerOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [personalSpaceOpen, setPersonalSpaceOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(() => {
    if (typeof window === 'undefined') return null;
    const p = new URLSearchParams(window.location.search).get('legal');
    return p === 'privacy' || p === 'imprint' ? p : null;
  });
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [welcomeTourPromptOpen, setWelcomeTourPromptOpen] = useState(false);
  const [supportPromptOpen, setSupportPromptOpen] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateCheckResult | null>(null);
  const [updateBannerDismissed, setUpdateBannerDismissed] = useState(false);

  const [cloudUser, setCloudUser] = useState<CloudUserProfile | null>(null);
  const [syncMeta, setSyncMeta] = useState<LocalSyncMeta>(() => loadLocalSyncMeta());
  const [syncBusy, setSyncBusy] = useState(false);
  const [notebookHydrated, setNotebookHydrated] = useState(false);
  const suppressNextAutoPushRef = useRef(true);
  const syncedUserIdRef = useRef<string | null>(null);
  const [quickRiwayatVerse, setQuickRiwayatVerse] = useState<QuranVerse | null>(null);
  const [pendingAssignHit, setPendingAssignHit] = useState<{
    hit: SearchHit;
    highlightedWordIndices?: number[];
  } | null>(null);
  const [categoryModalState, setCategoryModalState] = useState<{
    open: boolean;
    editing: NotebookCategory | null;
  }>({ open: false, editing: null });
  const [subgroupModalState, setSubgroupModalState] = useState<{
    open: boolean;
    categoryId: string;
    editing: NotebookSubgroup | null;
  }>({ open: false, categoryId: '', editing: null });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const t = translations[settings.language];

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('tathbit-focus-mode', focusMode);
    return () => {
      document.body.classList.remove('tathbit-focus-mode');
    };
  }, [focusMode]);

  useEffect(() => {
    if (!focusMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFocusMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusMode]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Touch swipe gesture to slide open/close the mobile sidebar drawer from the screen edge
  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    const onTouchStart = (e: TouchEvent) => {
      if (window.innerWidth >= 768 || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const rtl = isRtlLanguage(settings.language);
      const fromEdge = rtl
        ? touch.clientX >= window.innerWidth - 34
        : touch.clientX <= 34;
      if (mobileSidebarOpen || fromEdge) {
        startX = touch.clientX;
        startY = touch.clientY;
        tracking = true;
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!tracking || e.changedTouches.length !== 1) return;
      tracking = false;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      if (Math.abs(dx) < 52 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      const rtl = isRtlLanguage(settings.language);
      if (!mobileSidebarOpen) {
        if ((!rtl && dx > 52) || (rtl && dx < -52)) {
          setMobileSidebarOpen(true);
        }
      } else {
        if ((!rtl && dx < -52) || (rtl && dx > 52)) {
          setMobileSidebarOpen(false);
        }
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [mobileSidebarOpen, settings.language]);

  // Apply language direction, theme, accent, card density, and typography CSS variables to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.language;
    root.dir = isRtlLanguage(settings.language) ? 'rtl' : 'ltr';
    root.dataset.theme = settings.theme;
    root.dataset.accent = settings.accentPreset;
    root.dataset.density = settings.cardDensity;
    root.dataset.paperMode = settings.paperMode ? 'true' : 'false';
    root.style.setProperty('--ui-scale', String(settings.uiScale));
    root.style.setProperty('--quran-font-size', `${settings.quranFontSize}px`);
    root.style.setProperty('--quran-line-height', String(settings.quranLineHeight));

    // Keep browser & Android system bars cleanly synced with EVERY theme switch
    const themeDef = CURATED_THEMES.find((th) => th.id === settings.theme);
    if (themeDef) {
      // `only light` / `light only` opts out of Android/Chrome system Force Dark on light themes
      const cssScheme = themeDef.isDark ? 'dark' : 'only light';
      const metaScheme = themeDef.isDark ? 'dark' : 'light only';
      root.style.colorScheme = cssScheme;
      root.style.backgroundColor = themeDef.swatchCard;
      document.body.style.backgroundColor = themeDef.swatchBg;

      // Update <meta name="color-scheme"> dynamically in-place
      let schemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (!schemeMeta) {
        schemeMeta = document.createElement('meta');
        schemeMeta.name = 'color-scheme';
        document.head.appendChild(schemeMeta);
      }
      schemeMeta.setAttribute('content', metaScheme);

      // Update <meta name="theme-color"> in-place (matching top header & bottom nav surface color)
      const existingThemeMetas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
      if (existingThemeMetas.length === 0) {
        const freshMeta = document.createElement('meta');
        freshMeta.name = 'theme-color';
        freshMeta.content = themeDef.swatchCard;
        document.head.appendChild(freshMeta);
      } else {
        existingThemeMetas[0].setAttribute('content', themeDef.swatchCard);
        for (let i = 1; i < existingThemeMetas.length; i++) {
          existingThemeMetas[i].remove();
        }
      }
    }

    let fontStack = `'Amiri Quran', 'Scheherazade New', serif`;
    if (settings.quranFontChoice === 'auto-kfgqpc') {
      const activeFont = activeDataset?.meta.fontFamily || 'KFGQPC Hafs';
      fontStack = `'${activeFont}', 'Amiri Quran', 'Scheherazade New', serif`;
    } else if (settings.quranFontChoice === 'moroccan-muhammadi') {
      fontStack = `'Moroccan Muhammadi', 'KFGQPC Warsh', 'Amiri Quran', serif`;
    } else if (settings.quranFontChoice === 'scheherazade-new') {
      fontStack = `'Scheherazade New', 'Amiri Quran', serif`;
    }
    root.style.setProperty('--quran-font-family', fontStack);
  }, [settings, activeDataset]);

  // Persist settings to IndexedDB + localStorage mirror
  useEffect(() => {
    if (!settingsLoaded) return;
    void saveSettings(settings);
  }, [settings, settingsLoaded]);

  const refreshCachedIds = useCallback(async () => {
    const cached = await listCachedRiwayatMeta();
    setCachedIds(new Set(cached.map((c) => c.id)));
  }, []);

  // Boot: load settings, manifest, custom Riwayat, and seed/load Notebook
  useEffect(() => {
    let cancelled = false;
    async function boot() {
      const [loadedSettings, manifest, customRiwayat, seededFlag, tourPromptedFlag, onboardingDoneFlag] = await Promise.all([
        loadSettings(),
        fetchRiwayatManifest(),
        getAllCustomRiwayat(),
        getMetaFlag<boolean>('notebook_v2_seeded'),
        getMetaFlag<boolean>('tathbit_tour_prompted_v1'),
        getMetaFlag<boolean>('tathbit_onboarding_done_v1'),
      ]);

      let loadedCats = await getAllCategories();
      const loadedSgs = await getAllSubgroups();
      let loadedEntries = await getAllSavedEntries();
      const loadedSessions = await getAllQuizSessions();
      const loadedHighlights = await getAllMushafHighlights();
      const loadedTracks = await getAllPlannerTracks();

      if (!seededFlag && loadedCats.length === 0) {
        const defaults = createDefaultCategories();
        await putCategoriesBatch(defaults);
        loadedCats = defaults;

        const legacy = await getLegacyCollections();
        if (legacy.length > 0) {
          const migratedCats: NotebookCategory[] = [];
          const migratedEntries: SavedVerseEntry[] = [];
          for (let i = 0; i < legacy.length; i++) {
            const col = legacy[i];
            const catId = `migrated-${col.id}`;
            migratedCats.push({
              id: catId,
              nameEn: col.title,
              nameAr: col.title,
              descriptionEn: col.description,
              descriptionAr: col.description,
              color: col.color || '#059669',
              icon: '★',
              order: 8 + i,
              createdAt: col.createdAt,
              updatedAt: col.updatedAt,
            });
            for (const le of col.entries) {
              migratedEntries.push({
                id: le.id,
                surah: le.surah,
                ayah: le.ayah,
                riwayaId: le.riwayaId,
                verseTextSnapshot: le.verseText,
                page: le.page,
                juz: le.juz,
                hizb: le.hizb,
                hizbQuarter: le.hizbQuarter,
                hafsRef: le.hafsRef,
                categoryId: catId,
                subgroupId: null,
                note: le.note,
                createdAt: le.addedAt,
                updatedAt: le.addedAt,
              });
            }
          }
          await putCategoriesBatch(migratedCats);
          await putSavedEntriesBatch(migratedEntries);
          loadedCats = [...loadedCats, ...migratedCats];
          loadedEntries = sortEntriesCanonically([...loadedEntries, ...migratedEntries]);
        }

        await setMetaFlag('notebook_v2_seeded', true);
      }

      // Idempotent safe declutter cleanup for ALL existing & cloud-synced users:
      // Always remove empty retired default categories (Verb Endings & Grammar, Hereafter, Parables),
      // keep any non-empty ones untouched (zero data loss!), record tombstones so Cloud Sync
      // never resurrects them, and ensure "Verse Endings" exists unless explicitly deleted.
      if (loadedCats.length > 0) {
        const currentSyncMeta = loadLocalSyncMeta();
        const pruned = pruneRetiredEmptyCategories(
          loadedCats,
          loadedSgs,
          loadedEntries,
          currentSyncMeta.tombstones.categories,
        );
        if (pruned.changed) {
          for (const rid of pruned.removedIds) {
            await deleteCategoryCascade(rid);
          }
          for (const uc of pruned.updatedCats) {
            await putCategory(uc);
          }
          for (const ac of pruned.addedCats) {
            await putCategory(ac);
          }
          loadedCats = pruned.categories;

          if (pruned.removedIds.length > 0) {
            const delTs = Date.now();
            const nextCatTombs = { ...currentSyncMeta.tombstones.categories };
            for (const rid of pruned.removedIds) {
              nextCatTombs[rid] = Math.max(nextCatTombs[rid] ?? 0, delTs);
            }
            const nextMeta: LocalSyncMeta = {
              ...currentSyncMeta,
              pendingPush: true,
              tombstones: {
                ...currentSyncMeta.tombstones,
                categories: nextCatTombs,
              },
            };
            saveLocalSyncMeta(nextMeta);
            setSyncMeta(nextMeta);
          }
        }
      }

      if (cancelled) return;

      const combinedMeta = [...manifest.riwayat, ...customRiwayat.map((d) => d.meta)];
      setRiwayatList(combinedMeta);
      setCategories(loadedCats);
      setSubgroups(loadedSgs);
      setSavedEntries(sortEntriesCanonically(loadedEntries));
      setQuizSessions(loadedSessions);
      setMushafHighlights(loadedHighlights);
      setPlannerTracks(loadedTracks);
      setSettings(loadedSettings);
      setSettingsLoaded(true);
      setNotebookHydrated(true);
      if (!onboardingDoneFlag) {
        setOnboardingOpen(true);
      }
      if (!tourPromptedFlag) {
        setWelcomeTourPromptOpen(true);
      }
      await refreshCachedIds();
    }
    boot().catch((err) => {
      if (!cancelled) {
        setLoadError(err instanceof Error ? err.message : String(err));
        setLoadingRiwaya(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [refreshCachedIds]);

  // Load & index active Riwaya
  useEffect(() => {
    if (!settingsLoaded) return;
    let cancelled = false;

    async function activate() {
      setLoadingRiwaya(true);
      setLoadError(null);
      try {
        const { dataset } = await loadRiwayaDataset(settings.activeRiwayaId);
        if (cancelled) return;
        const idx = new DeterministicQuranSearchIndex(dataset);
        setActiveDataset(dataset);
        setSearchIndex(idx);
        await refreshCachedIds();
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (!cancelled) setLoadingRiwaya(false);
      }
    }
    void activate();

    return () => {
      cancelled = true;
    };
  }, [settings.activeRiwayaId, settingsLoaded, refreshCachedIds]);

  // Reset pagination & selection when search changes
  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
    setSelectedVerseIds(new Set());
  }, [query, selectedLatinArabic, searchOptions, settings.activeRiwayaId]);

  useEffect(() => {
    setSelectedLatinArabic(null);
  }, [query]);

  const activeVerseLookup = useMemo(() => {
    const map = new Map<string, QuranVerse>();
    for (const v of activeDataset?.verses ?? []) {
      map.set(`${v.surah}:${v.ayah}`, v);
    }
    return map;
  }, [activeDataset]);

  const preloadedNotebook = useMemo(
    () =>
      preloadedRaw
        ? buildPreloadedNotebookView(
            preloadedRaw,
            settings.language,
            hiddenPreloadedSubgroups,
            activeVerseLookup,
          )
        : { categories: [], subgroups: [], entries: [], rawSubgroups: [] },
    [preloadedRaw, settings.language, hiddenPreloadedSubgroups, activeVerseLookup],
  );

  const surahMap = useMemo(
    () => new Map((activeDataset?.surahs ?? []).map((s) => [s.number, s])),
    [activeDataset],
  );

  // Live Latin / Maghreb-Arabizi -> Arabic interpretation
  const isLatinInput = useMemo(() => isLatinQuery(query), [query]);
  const latinSuggestions = useMemo(() => {
    if (!isLatinInput || !searchIndex) return [];
    return resolveLatinPhrase(query, searchIndex.vocabulary, 6);
  }, [isLatinInput, query, searchIndex]);

  const effectiveSearchQuery = useMemo(() => {
    if (!isLatinInput) return query.trim();
    if (selectedLatinArabic) return selectedLatinArabic;
    return latinSuggestions[0]?.arabicQuery ?? '';
  }, [isLatinInput, query, selectedLatinArabic, latinSuggestions]);

  const searchResult = useMemo(() => {
    if (!searchIndex || !effectiveSearchQuery) return null;
    return searchIndex.search(effectiveSearchQuery, searchOptions);
  }, [searchIndex, effectiveSearchQuery, searchOptions]);

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const subgroupMap = useMemo(() => new Map(subgroups.map((s) => [s.id, s])), [subgroups]);

  const activeHafsSpanLookup = useMemo(
    () => buildHafsSpanLookup(activeDataset),
    [activeDataset],
  );

  const assignedByVerseKey = useMemo(() => {
    const map = new Map<string, AssignedCategoryBadge[]>();
    const addBadge = (key: string, badge: AssignedCategoryBadge) => {
      const list = map.get(key) ?? [];
      if (!list.some((b) => b.entryId === badge.entryId)) {
        list.push(badge);
      }
      map.set(key, list);
    };

    for (const e of savedEntries) {
      const cat = categoryMap.get(e.categoryId);
      if (!cat) continue;
      const badge: AssignedCategoryBadge = {
        entryId: e.id,
        category: cat,
        subgroup: e.subgroupId ? subgroupMap.get(e.subgroupId) : undefined,
      };
      const resolved = resolveSavedEntryInDataset(
        e,
        activeDataset,
        activeVerseLookup,
        activeHafsSpanLookup,
      );
      if (resolved.verses.length > 0) {
        for (const v of resolved.verses) {
          addBadge(`${v.surah}:${v.ayah}`, badge);
        }
      } else if (!activeDataset || e.riwayaId === activeDataset.meta.id) {
        addBadge(`${e.surah}:${e.ayah}`, badge);
      }
    }
    return map;
  }, [savedEntries, categoryMap, subgroupMap, activeDataset, activeVerseLookup, activeHafsSpanLookup]);

  const unassignedHitIds = useMemo(() => {
    if (!searchResult) return [];
    return searchResult.hits
      .filter((h) => !assignedByVerseKey.has(`${h.verse.surah}:${h.verse.ayah}`))
      .map((h) => h.verse.id);
  }, [searchResult, assignedByVerseKey]);

  const updateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      const nextSettings: UserSettings = { ...settings, ...patch };
      const curPrefs = extractSyncedPrefs(settings, syncMeta.prefsUpdatedAt);
      const nextPrefs = extractSyncedPrefs(nextSettings, syncMeta.prefsUpdatedAt);
      if (!syncedPrefsValuesEqual(curPrefs, nextPrefs)) {
        const snap: HistorySnapshot = {
          categories,
          subgroups,
          savedEntries,
          mushafHighlights,
          plannerTracks,
          syncedPrefs: curPrefs,
        };
        setUndoStack((prev) => [...prev.slice(-29), snap]);
        setRedoStack([]);
        const now = Date.now();
        setSyncMeta((prev) => {
          const updatedMeta: LocalSyncMeta = { ...prev, prefsUpdatedAt: now };
          saveLocalSyncMeta(updatedMeta);
          return updatedMeta;
        });
      }
      setSettings(nextSettings);
    },
    [settings, syncMeta.prefsUpdatedAt, categories, subgroups, savedEntries, mushafHighlights, plannerTracks],
  );

  const resetTypography = useCallback(() => {
    updateSettings({
      quranFontSize: DEFAULT_SETTINGS.quranFontSize,
      quranLineHeight: DEFAULT_SETTINGS.quranLineHeight,
      quranFontChoice: DEFAULT_SETTINGS.quranFontChoice,
      uiScale: DEFAULT_SETTINGS.uiScale,
      cardDensity: DEFAULT_SETTINGS.cardDensity,
    });
  }, [updateSettings]);

  // === Riwayat Manager Handlers ===

  const handleReloadRiwaya = async (id: string) => {
    const { dataset } = await loadRiwayaDataset(id, { forceReload: true });
    if (id === settings.activeRiwayaId) {
      setActiveDataset(dataset);
      setSearchIndex(new DeterministicQuranSearchIndex(dataset));
    }
    await refreshCachedIds();
  };

  const handleCacheAllRiwayat = async () => {
    for (const r of riwayatList) {
      if (r.isBuiltIn) await loadRiwayaDataset(r.id);
    }
    await refreshCachedIds();
  };

  const handleImportRiwaya = async (file: File) => {
    const raw = JSON.parse(await file.text()) as unknown;
    const fallbackSurahs = activeDataset?.surahs ?? [];
    const { dataset, report } = parseImportedRiwayaJson(raw, file.name, fallbackSurahs);
    if (!report.valid) throw new Error(report.errors.join(' | '));
    await saveRiwayaToDb(dataset);
    setRiwayatList((prev) => [...prev.filter((r) => r.id !== dataset.meta.id), dataset.meta]);
    await refreshCachedIds();
    return { name: dataset.meta.nameEn, count: dataset.verses.length };
  };

  const handleDeleteCustomRiwaya = async (id: string) => {
    await deleteRiwayaFromDb(id);
    setRiwayatList((prev) => prev.filter((r) => r.id !== id));
    if (settings.activeRiwayaId === id) updateSettings({ activeRiwayaId: 'hafs' });
    await refreshCachedIds();
  };

  // === Search -> Select -> Assign Handlers ===

  const formatTargetLabel = useCallback(
    (categoryId: string, subgroupId: string | null) => {
      const cat = categoryMap.get(categoryId);
      const sg = subgroupId ? subgroupMap.get(subgroupId) : undefined;
      const catName = cat ? getCategoryDisplayName(cat, settings.language) : categoryId;
      return sg ? `${catName} › ${sg.name}` : catName;
    },
    [categoryMap, subgroupMap, settings.language],
  );

  const announceAssignment = useCallback(
    (addedCount: number, skippedCount: number, categoryId: string, subgroupId: string | null) => {
      const target = formatTargetLabel(categoryId, subgroupId);
      if (addedCount > 0 && skippedCount === 0) {
        showToast(
          formatTemplate(t.selection.toastAdded, {
            added: formatNumber(addedCount, settings.language),
            target,
          }),
        );
      } else if (addedCount > 0 && skippedCount > 0) {
        showToast(
          formatTemplate(t.selection.toastAddedWithSkipped, {
            added: formatNumber(addedCount, settings.language),
            skipped: formatNumber(skippedCount, settings.language),
            target,
          }),
        );
      } else if (skippedCount > 0) {
        showToast(
          formatTemplate(t.selection.toastAllDuplicates, {
            skipped: formatNumber(skippedCount, settings.language),
            target,
          }),
        );
      }
    },
    [formatTargetLabel, showToast, t.selection, settings.language],
  );

  const handleToggleSelectVerse = useCallback((verseId: string) => {
    setSelectedVerseIds((prev) => {
      const next = new Set(prev);
      if (next.has(verseId)) next.delete(verseId);
      else next.add(verseId);
      return next;
    });
  }, []);

  const handleSelectAllHits = () => {
    if (!searchResult) return;
    setSelectedVerseIds(new Set(searchResult.hits.map((h) => h.verse.id)));
  };

  const handleSelectUnassignedHits = () => {
    setSelectedVerseIds(new Set(unassignedHitIds));
  };

  const pushUndoSnapshot = useCallback(() => {
    const snap: HistorySnapshot = {
      categories,
      subgroups,
      savedEntries,
      mushafHighlights,
      plannerTracks,
      syncedPrefs: extractSyncedPrefs(settings, syncMeta.prefsUpdatedAt),
    };
    setUndoStack((prev) => [...prev.slice(-29), snap]);
    setRedoStack([]);
  }, [categories, subgroups, savedEntries, mushafHighlights, plannerTracks, settings, syncMeta.prefsUpdatedAt]);

  const applyHistorySnapshot = useCallback(
    async (target: HistorySnapshot) => {
      const sortedEntries = sortEntriesCanonically(target.savedEntries);
      const notebookChanged =
        target.categories !== categories ||
        target.subgroups !== subgroups ||
        sortedEntries.length !== savedEntries.length ||
        sortedEntries.some((e, i) => e !== savedEntries[i]);
      const highlightsChanged = target.mushafHighlights !== mushafHighlights;
      const plannerChanged = target.plannerTracks !== plannerTracks;

      const curPrefs = extractSyncedPrefs(settings, syncMeta.prefsUpdatedAt);
      const prefsChanged = !syncedPrefsValuesEqual(curPrefs, target.syncedPrefs);
      const now = Date.now();

      if (notebookChanged) {
        await replaceAllNotebookData(target.categories, target.subgroups, sortedEntries);
        setCategories(target.categories);
        setSubgroups(target.subgroups);
        setSavedEntries(sortedEntries);
      }

      if (highlightsChanged) {
        await replaceAllMushafHighlights(target.mushafHighlights);
        setMushafHighlights(target.mushafHighlights);
      }

      if (plannerChanged) {
        await replaceAllPlannerTracks(target.plannerTracks);
        setPlannerTracks(target.plannerTracks);
      }

      if (prefsChanged) {
        setSettings((prev) => ({
          ...prev,
          language: target.syncedPrefs.language,
          theme: target.syncedPrefs.theme,
          accentPreset: target.syncedPrefs.accentPreset,
          activeRiwayaId: target.syncedPrefs.activeRiwayaId,
          quranFontChoice: target.syncedPrefs.quranFontChoice,
          preferredFilterUnits: [...target.syncedPrefs.preferredFilterUnits],
          displayName: target.syncedPrefs.displayName,
          paperMode: Boolean(target.syncedPrefs.paperMode),
        }));
      }

      // Reconcile sync tombstones & prefsUpdatedAt so Undo/Redo propagates cleanly to Gist Sync
      const restoredCatIds = new Set(target.categories.map((c) => c.id));
      const restoredSgIds = new Set(target.subgroups.map((s) => s.id));
      const restoredEntryIds = new Set(sortedEntries.map((e) => e.id));
      const restoredHlIds = new Set(target.mushafHighlights.map((h) => h.id));
      const restoredTrackIds = new Set(target.plannerTracks.map((tr) => tr.id));

      setSyncMeta((prev) => {
        const nextCatTombs = { ...prev.tombstones.categories };
        const nextSgTombs = { ...prev.tombstones.subgroups };
        const nextEntryTombs = { ...prev.tombstones.entries };
        const nextHlTombs = { ...(prev.tombstones.mushafHighlights ?? {}) };
        const nextPlanTombs = { ...(prev.tombstones.plannerTracks ?? {}) };
        if (notebookChanged) {
          for (const id of restoredCatIds) delete nextCatTombs[id];
          for (const id of restoredSgIds) delete nextSgTombs[id];
          for (const id of restoredEntryIds) delete nextEntryTombs[id];
          for (const c of categories) {
            if (!restoredCatIds.has(c.id)) nextCatTombs[c.id] = now;
          }
          for (const s of subgroups) {
            if (!restoredSgIds.has(s.id)) nextSgTombs[s.id] = now;
          }
          for (const e of savedEntries) {
            if (!restoredEntryIds.has(e.id)) nextEntryTombs[e.id] = now;
          }
        }
        if (highlightsChanged) {
          for (const id of restoredHlIds) delete nextHlTombs[id];
          for (const h of mushafHighlights) {
            if (!restoredHlIds.has(h.id)) nextHlTombs[h.id] = now;
          }
        }
        if (plannerChanged) {
          for (const id of restoredTrackIds) delete nextPlanTombs[id];
          for (const tr of plannerTracks) {
            if (!restoredTrackIds.has(tr.id)) nextPlanTombs[tr.id] = now;
          }
        }
        const next: LocalSyncMeta = {
          ...prev,
          prefsUpdatedAt: prefsChanged ? now : prev.prefsUpdatedAt,
          tombstones: {
            ...prev.tombstones,
            categories: nextCatTombs,
            subgroups: nextSgTombs,
            entries: nextEntryTombs,
            mushafHighlights: nextHlTombs,
            plannerTracks: nextPlanTombs,
          },
        };
        saveLocalSyncMeta(next);
        return next;
      });
    },
    [categories, subgroups, savedEntries, mushafHighlights, plannerTracks, settings, syncMeta.prefsUpdatedAt],
  );

  const handleUndo = useCallback(async () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    const currentSnap: HistorySnapshot = {
      categories,
      subgroups,
      savedEntries,
      mushafHighlights,
      plannerTracks,
      syncedPrefs: extractSyncedPrefs(settings, syncMeta.prefsUpdatedAt),
    };
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev.slice(-29), currentSnap]);
    await applyHistorySnapshot(previous);
    showToast(t.header.undoneToast);
  }, [
    undoStack,
    categories,
    subgroups,
    savedEntries,
    mushafHighlights,
    plannerTracks,
    settings,
    syncMeta.prefsUpdatedAt,
    applyHistorySnapshot,
    showToast,
    t.header.undoneToast,
  ]);

  const handleRedo = useCallback(async () => {
    if (redoStack.length === 0) return;
    const nextSnap = redoStack[redoStack.length - 1];
    const currentSnap: HistorySnapshot = {
      categories,
      subgroups,
      savedEntries,
      mushafHighlights,
      plannerTracks,
      syncedPrefs: extractSyncedPrefs(settings, syncMeta.prefsUpdatedAt),
    };
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev.slice(-29), currentSnap]);
    await applyHistorySnapshot(nextSnap);
    showToast(t.header.redoneToast);
  }, [
    redoStack,
    categories,
    subgroups,
    savedEntries,
    mushafHighlights,
    plannerTracks,
    settings,
    syncMeta.prefsUpdatedAt,
    applyHistorySnapshot,
    showToast,
    t.header.redoneToast,
  ]);

  // === Smart Planner Handlers (IndexedDB + Undo/Redo + Gist Sync) ===

  const handleSavePlannerTrack = async (track: PlannerTrack) => {
    pushUndoSnapshot();
    await putPlannerTrack(track);
    setPlannerTracks((prev) => {
      const idx = prev.findIndex((x) => x.id === track.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = track;
        return next;
      }
      return [...prev, track];
    });
    setSyncMeta((prev) => {
      const nextPlanTombs = { ...(prev.tombstones.plannerTracks ?? {}) };
      delete nextPlanTombs[track.id];
      const next: LocalSyncMeta = {
        ...prev,
        tombstones: { ...prev.tombstones, plannerTracks: nextPlanTombs },
      };
      saveLocalSyncMeta(next);
      return next;
    });
  };

  const handleDeletePlannerTrack = async (trackId: string) => {
    pushUndoSnapshot();
    await deletePlannerTrack(trackId);
    setPlannerTracks((prev) => prev.filter((x) => x.id !== trackId));
    const delTs = Date.now();
    setSyncMeta((prev) => {
      const next: LocalSyncMeta = {
        ...prev,
        tombstones: {
          ...prev.tombstones,
          plannerTracks: { ...(prev.tombstones.plannerTracks ?? {}), [trackId]: delTs },
        },
      };
      saveLocalSyncMeta(next);
      return next;
    });
  };

  const handleSpinOffCatchupTrack = async (
    updatedSource: PlannerTrack,
    catchupTrack: PlannerTrack,
  ) => {
    pushUndoSnapshot();
    await putPlannerTrack(updatedSource);
    await putPlannerTrack(catchupTrack);
    setPlannerTracks((prev) => [
      ...prev.map((x) => (x.id === updatedSource.id ? updatedSource : x)),
      catchupTrack,
    ]);
  };

  // Silent, privacy-first GitHub release check on startup (cached 12h, skipped offline)
  useEffect(() => {
    let cancelled = false;
    void checkForLatestRelease(false).then((res) => {
      if (cancelled || !res) return;
      setUpdateInfo(res);
      if (res.hasUpdate && getDismissedUpdateVersion() === res.latestVersion) {
        setUpdateBannerDismissed(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleManualUpdateCheck = useCallback(async () => {
    const res = await checkForLatestRelease(true);
    if (res) {
      setUpdateInfo(res);
      if (res.hasUpdate) setUpdateBannerDismissed(false);
    }
    return res;
  }, []);

  const handleDismissWelcomeTour = useCallback(() => {
    setWelcomeTourPromptOpen(false);
    void setMetaFlag('tathbit_tour_prompted_v1', true);
  }, []);

  const handleStartWelcomeTour = useCallback(() => {
    setWelcomeTourPromptOpen(false);
    void setMetaFlag('tathbit_tour_prompted_v1', true);
    setActiveView('search');
    setTourOpen(true);
  }, []);

  const handleOpenPageInMushafFromPlanner = (page: number) => {
    setMushafJumpRequest((prev) => ({ page, mode: 'mushaf_page', seq: (prev?.seq ?? 0) + 1 }));
    setActiveView('browse');
  };

  const handleMarkPlanReachedFromBrowse = async (trackId: string, page: number) => {
    const target = plannerTracks.find((x) => x.id === trackId);
    if (!target) return;
    const updated = markPlanReachedPage(target, page);
    if (updated === target) return;
    await handleSavePlannerTrack(updated);
    showToast(
      formatTemplate(t.planner.reachedToast, {
        plan: target.title,
        page: formatNumber(page, settings.language),
      }),
    );
  };

  // === Mushaf Word & Verse Highlight Handlers (IndexedDB + Undo/Redo + Gist Sync) ===

  const handleToggleMushafWordMark = async (
    verse: QuranVerse,
    wordIndex: number,
    color: MushafMarkerColor,
  ) => {
    const id = `${verse.surah}:${verse.ayah}`;
    const existing = mushafHighlights.find((h) => h.id === id);
    const nextWordColors = { ...(existing?.wordColors ?? {}) };
    if (nextWordColors[wordIndex] === color) {
      delete nextWordColors[wordIndex];
    } else {
      nextWordColors[wordIndex] = color;
    }

    pushUndoSnapshot();
    const isEmpty = !existing?.wholeVerseColor && Object.keys(nextWordColors).length === 0;
    const now = Date.now();
    if (isEmpty) {
      await deleteMushafHighlight(id);
      setMushafHighlights((prev) => prev.filter((h) => h.id !== id));
      setSyncMeta((prev) => {
        const next: LocalSyncMeta = {
          ...prev,
          tombstones: {
            ...prev.tombstones,
            mushafHighlights: { ...(prev.tombstones.mushafHighlights ?? {}), [id]: now },
          },
        };
        saveLocalSyncMeta(next);
        return next;
      });
    } else {
      const record: MushafHighlightRecord = {
        id,
        surah: verse.surah,
        ayah: verse.ayah,
        riwayaId: settings.activeRiwayaId,
        wholeVerseColor: existing?.wholeVerseColor,
        wordColors: nextWordColors,
        updatedAt: now,
      };
      await putMushafHighlight(record);
      setMushafHighlights((prev) =>
        [...prev.filter((h) => h.id !== id), record].sort((a, b) =>
          a.surah !== b.surah ? a.surah - b.surah : a.ayah - b.ayah,
        ),
      );
      setSyncMeta((prev) => {
        const nextMap = { ...(prev.tombstones.mushafHighlights ?? {}) };
        delete nextMap[id];
        const next: LocalSyncMeta = {
          ...prev,
          tombstones: { ...prev.tombstones, mushafHighlights: nextMap },
        };
        saveLocalSyncMeta(next);
        return next;
      });
    }
  };

  const handleToggleMushafVerseMark = async (verse: QuranVerse, color: MushafMarkerColor) => {
    const id = `${verse.surah}:${verse.ayah}`;
    const existing = mushafHighlights.find((h) => h.id === id);
    const nextWhole = existing?.wholeVerseColor === color ? undefined : color;
    const nextWordColors = { ...(existing?.wordColors ?? {}) };

    pushUndoSnapshot();
    const isEmpty = !nextWhole && Object.keys(nextWordColors).length === 0;
    const now = Date.now();
    if (isEmpty) {
      await deleteMushafHighlight(id);
      setMushafHighlights((prev) => prev.filter((h) => h.id !== id));
      setSyncMeta((prev) => {
        const next: LocalSyncMeta = {
          ...prev,
          tombstones: {
            ...prev.tombstones,
            mushafHighlights: { ...(prev.tombstones.mushafHighlights ?? {}), [id]: now },
          },
        };
        saveLocalSyncMeta(next);
        return next;
      });
    } else {
      const record: MushafHighlightRecord = {
        id,
        surah: verse.surah,
        ayah: verse.ayah,
        riwayaId: settings.activeRiwayaId,
        wholeVerseColor: nextWhole,
        wordColors: nextWordColors,
        updatedAt: now,
      };
      await putMushafHighlight(record);
      setMushafHighlights((prev) =>
        [...prev.filter((h) => h.id !== id), record].sort((a, b) =>
          a.surah !== b.surah ? a.surah - b.surah : a.ayah - b.ayah,
        ),
      );
    }
  };

  const handleClearMushafMarksForVerses = async (verseKeys: string[]) => {
    const keySet = new Set(verseKeys);
    const affected = mushafHighlights.filter((h) => keySet.has(h.id));
    if (affected.length === 0) return;

    pushUndoSnapshot();
    const now = Date.now();
    for (const h of affected) {
      await deleteMushafHighlight(h.id);
    }
    setMushafHighlights((prev) => prev.filter((h) => !keySet.has(h.id)));
    setSyncMeta((prev) => {
      const nextMap = { ...(prev.tombstones.mushafHighlights ?? {}) };
      for (const h of affected) nextMap[h.id] = now;
      const next: LocalSyncMeta = {
        ...prev,
        tombstones: { ...prev.tombstones, mushafHighlights: nextMap },
      };
      saveLocalSyncMeta(next);
      return next;
    });
  };

  useEffect(() => {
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
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        const key = e.key.toLowerCase();
        if (key === 'z' && !e.shiftKey) {
          if (undoStack.length > 0) {
            e.preventDefault();
            void handleUndo();
          }
        } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
          if (redoStack.length > 0) {
            e.preventDefault();
            void handleRedo();
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo, undoStack.length, redoStack.length]);

  const handleBulkAssign = async (categoryId: string, subgroupId: string | null) => {
    if (!searchResult || selectedVerseIds.size === 0) return;
    const chosenHits = searchResult.hits.filter((h) => selectedVerseIds.has(h.verse.id));
    const res = addVersesWithDuplicateGuard(
      savedEntries,
      chosenHits.map((h) => ({
        verse: h.verse,
        riwayaId: settings.activeRiwayaId,
        matchedTerm: effectiveSearchQuery || query.trim(),
      })),
      categoryId,
      subgroupId,
    );
    if (res.addedEntries.length > 0) {
      pushUndoSnapshot();
      await putSavedEntriesBatch(res.addedEntries);
      setSavedEntries(res.nextEntries);
    }
    setSelectedVerseIds(new Set());
    announceAssignment(res.addedCount, res.skippedCount, categoryId, subgroupId);
  };

  const handleAssignSingleHit = async (
    categoryId: string,
    subgroupId: string | null,
    note: string,
    matchedTerm: string,
  ) => {
    if (!pendingAssignHit) return;
    const res = addVersesWithDuplicateGuard(
      savedEntries,
      [
        {
          verse: pendingAssignHit.hit.verse,
          riwayaId: settings.activeRiwayaId,
          note,
          matchedTerm,
          highlightedWordIndices: pendingAssignHit.highlightedWordIndices,
        },
      ],
      categoryId,
      subgroupId,
    );
    if (res.addedEntries.length > 0) {
      pushUndoSnapshot();
      await putSavedEntriesBatch(res.addedEntries);
      setSavedEntries(res.nextEntries);
    }
    announceAssignment(res.addedCount, res.skippedCount, categoryId, subgroupId);
  };

  const handleBulkAssignFromBrowser = async (
    verses: Array<{ verse: QuranVerse; highlightedWordIndices: number[] }>,
    categoryId: string,
    subgroupId: string | null,
  ) => {
    const res = addVersesWithDuplicateGuard(
      savedEntries,
      verses.map((v) => ({
        verse: v.verse,
        riwayaId: settings.activeRiwayaId,
        highlightedWordIndices: v.highlightedWordIndices,
      })),
      categoryId,
      subgroupId,
    );
    if (res.addedEntries.length > 0) {
      pushUndoSnapshot();
      await putSavedEntriesBatch(res.addedEntries);
      setSavedEntries(res.nextEntries);
    }
    announceAssignment(res.addedCount, res.skippedCount, categoryId, subgroupId);
  };

  const handleUpdateEntryHighlights = async (entryId: string, indices: number[]) => {
    const target = savedEntries.find((e) => e.id === entryId);
    if (!target) return;
    pushUndoSnapshot();
    const updated: SavedVerseEntry = {
      ...target,
      highlightedWordIndices: indices,
      updatedAt: Date.now(),
    };
    setSavedEntries((prev) => prev.map((e) => (e.id === entryId ? updated : e)));
    await putSavedEntry(updated);
  };

  const handleSaveQuizSession = async (session: QuizSessionRecord) => {
    await saveQuizSession(session);
    setQuizSessions((prev) => [session, ...prev]);
    showToast(
      formatTemplate(t.quiz.sessionSavedToast, {
        correct: formatNumber(session.knownCount, settings.language),
        total: formatNumber(session.totalAnswered, settings.language),
        pct: formatNumber(session.accuracyPct, settings.language),
      }),
    );
  };

  const handleDeleteQuizSession = async (id: string) => {
    await deleteQuizSession(id);
    const delTs = Date.now();
    setSyncMeta((prev) => {
      const next: LocalSyncMeta = {
        ...prev,
        tombstones: {
          ...prev.tombstones,
          quizSessions: { ...prev.tombstones.quizSessions, [id]: delTs },
        },
      };
      saveLocalSyncMeta(next);
      return next;
    });
    setQuizSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleClearQuizSessions = async () => {
    const idsToDelete = quizSessions.map((s) => s.id);
    await clearAllQuizSessions();
    if (idsToDelete.length > 0) {
      const delTs = Date.now();
      setSyncMeta((prev) => {
        const nextSessions = { ...prev.tombstones.quizSessions };
        for (const id of idsToDelete) nextSessions[id] = delTs;
        const next: LocalSyncMeta = {
          ...prev,
          tombstones: {
            ...prev.tombstones,
            quizSessions: nextSessions,
          },
        };
        saveLocalSyncMeta(next);
        return next;
      });
    }
    setQuizSessions([]);
  };

  // === Category & Subgroup CRUD + Notes ===

  const handleSaveCategory = async (data: {
    nameEn: string;
    nameAr: string;
    descriptionEn: string;
    descriptionAr: string;
    color: string;
    icon: string;
  }) => {
    pushUndoSnapshot();
    const now = Date.now();
    if (categoryModalState.editing) {
      const updated: NotebookCategory = {
        ...categoryModalState.editing,
        ...data,
        updatedAt: now,
      };
      await putCategory(updated);
      setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } else {
      const maxOrder = categories.reduce((m, c) => Math.max(m, c.order), 0);
      const created: NotebookCategory = {
        id: `cat-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        isDefault: false,
        ...data,
        order: maxOrder + 1,
        createdAt: now,
        updatedAt: now,
      };
      await putCategory(created);
      setCategories((prev) => [...prev, created]);
      setSelectedCategoryId(created.id);
      setSelectedSubgroupFilter('ALL');
      setActiveView('notebook');
    }
  };

  const handleUpdateCategoryNote = async (categoryId: string, note: string) => {
    const target = categories.find((c) => c.id === categoryId);
    if (!target) return;
    const updated: NotebookCategory = { ...target, note, updatedAt: Date.now() };
    setCategories((prev) => prev.map((c) => (c.id === categoryId ? updated : c)));
    await putCategory(updated);
  };

  const handleDeleteCategory = async (cat: NotebookCategory) => {
    const sgCount = subgroups.filter((s) => s.categoryId === cat.id).length;
    const enCount = savedEntries.filter((e) => e.categoryId === cat.id).length;
    const confirmText = formatTemplate(t.notebook.deleteCategoryConfirm, {
      name: getCategoryDisplayName(cat, settings.language),
      subgroups: formatNumber(sgCount, settings.language),
      entries: formatNumber(enCount, settings.language),
    });
    if (!window.confirm(confirmText)) return;

    pushUndoSnapshot();
    await deleteCategoryCascade(cat.id);
    const delTs = Date.now();
    const deletedSgIds = subgroups.filter((s) => s.categoryId === cat.id).map((s) => s.id);
    const deletedEntryIds = savedEntries.filter((e) => e.categoryId === cat.id).map((e) => e.id);
    setSyncMeta((prev) => {
      const next: LocalSyncMeta = {
        ...prev,
        tombstones: {
          ...prev.tombstones,
          categories: { ...prev.tombstones.categories, [cat.id]: delTs },
          subgroups: {
            ...prev.tombstones.subgroups,
            ...Object.fromEntries(deletedSgIds.map((id) => [id, delTs])),
          },
          entries: {
            ...prev.tombstones.entries,
            ...Object.fromEntries(deletedEntryIds.map((id) => [id, delTs])),
          },
        },
      };
      saveLocalSyncMeta(next);
      return next;
    });
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    setSubgroups((prev) => prev.filter((s) => s.categoryId !== cat.id));
    setSavedEntries((prev) => prev.filter((e) => e.categoryId !== cat.id));
    if (selectedCategoryId === cat.id) {
      setSelectedCategoryId('ALL');
      setSelectedSubgroupFilter('ALL');
    }
  };

  const handleRestoreDefaultCategories = async () => {
    const defaults = createDefaultCategories();
    const existingIds = new Set(categories.map((c) => c.id));
    const missing = defaults.filter((d) => !existingIds.has(d.id));
    if (missing.length === 0) return;
    pushUndoSnapshot();
    await putCategoriesBatch(missing);
    setCategories((prev) => [...prev, ...missing].sort((a, b) => a.order - b.order));
  };

  const handleQuickCreateSubgroup = async (categoryId: string, name: string) => {
    pushUndoSnapshot();
    const now = Date.now();
    const sg: NotebookSubgroup = {
      id: `sg-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      categoryId,
      name,
      description: '',
      createdAt: now,
      updatedAt: now,
    };
    await putSubgroup(sg);
    setSubgroups((prev) => [...prev, sg]);
    return sg;
  };

  const handleSaveSubgroup = async (name: string, description: string) => {
    pushUndoSnapshot();
    const now = Date.now();
    if (subgroupModalState.editing) {
      const updated: NotebookSubgroup = {
        ...subgroupModalState.editing,
        name,
        description,
        updatedAt: now,
      };
      await putSubgroup(updated);
      setSubgroups((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    } else {
      const created: NotebookSubgroup = {
        id: `sg-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        categoryId: subgroupModalState.categoryId,
        name,
        description,
        createdAt: now,
        updatedAt: now,
      };
      await putSubgroup(created);
      setSubgroups((prev) => [...prev, created]);
      setSelectedSubgroupFilter(created.id);
    }
  };

  const handleUpdateSubgroupNote = async (subgroupId: string, note: string) => {
    const target = subgroups.find((s) => s.id === subgroupId);
    if (!target) return;
    const updated: NotebookSubgroup = { ...target, note, updatedAt: Date.now() };
    setSubgroups((prev) => prev.map((s) => (s.id === subgroupId ? updated : s)));
    await putSubgroup(updated);
  };

  const handleDeleteSubgroup = async (sg: NotebookSubgroup) => {
    const confirmText = formatTemplate(t.notebook.deleteSubgroupConfirm, { name: sg.name });
    if (!window.confirm(confirmText)) return;
    pushUndoSnapshot();
    await deleteSubgroupCascade(sg.id, false);
    const delTs = Date.now();
    setSyncMeta((prev) => {
      const next: LocalSyncMeta = {
        ...prev,
        tombstones: {
          ...prev.tombstones,
          subgroups: { ...prev.tombstones.subgroups, [sg.id]: delTs },
        },
      };
      saveLocalSyncMeta(next);
      return next;
    });
    setSubgroups((prev) => prev.filter((s) => s.id !== sg.id));
    setSavedEntries((prev) =>
      prev.map((e) => (e.subgroupId === sg.id ? { ...e, subgroupId: null, updatedAt: Date.now() } : e)),
    );
    if (selectedSubgroupFilter === sg.id) setSelectedSubgroupFilter('ALL');
  };

  // === Entry Updates ===

  const handleUpdateEntryNote = async (entryId: string, note: string) => {
    const target = savedEntries.find((e) => e.id === entryId);
    if (!target) return;
    const updated: SavedVerseEntry = { ...target, note, updatedAt: Date.now() };
    setSavedEntries((prev) => prev.map((e) => (e.id === entryId ? updated : e)));
    await putSavedEntry(updated);
  };

  const handleMoveEntry = async (
    entryId: string,
    targetCategoryId: string,
    targetSubgroupId: string | null,
  ) => {
    const target = savedEntries.find((e) => e.id === entryId);
    if (!target) return;
    if (target.categoryId === targetCategoryId && target.subgroupId === targetSubgroupId) return;

    const targetKey = makeDuplicateKey(target.surah, target.ayah, targetCategoryId, targetSubgroupId);
    const hasDup = savedEntries.some(
      (e) =>
        e.id !== entryId &&
        makeDuplicateKey(e.surah, e.ayah, e.categoryId, e.subgroupId) === targetKey,
    );
    if (hasDup) {
      announceAssignment(0, 1, targetCategoryId, targetSubgroupId);
      return;
    }

    pushUndoSnapshot();
    const updated: SavedVerseEntry = {
      ...target,
      categoryId: targetCategoryId,
      subgroupId: targetSubgroupId,
      updatedAt: Date.now(),
    };
    await putSavedEntry(updated);
    setSavedEntries((prev) =>
      sortEntriesCanonically(prev.map((e) => (e.id === entryId ? updated : e))),
    );
  };

  const handleDeleteEntry = async (entryId: string) => {
    pushUndoSnapshot();
    await deleteSavedEntry(entryId);
    const delTs = Date.now();
    setSyncMeta((prev) => {
      const next: LocalSyncMeta = {
        ...prev,
        tombstones: {
          ...prev.tombstones,
          entries: { ...prev.tombstones.entries, [entryId]: delTs },
        },
      };
      saveLocalSyncMeta(next);
      return next;
    });
    setSavedEntries((prev) => prev.filter((e) => e.id !== entryId));
  };

  // === Backup Export & Import ===

  const handleExportBackup = () => {
    const payload = buildBackupPayload(categories, subgroups, savedEntries);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tathbit-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (file: File, mode: BackupImportMode) => {
    const raw = JSON.parse(await file.text()) as unknown;
    const result = applyBackupImport(raw, mode, {
      categories,
      subgroups,
      entries: savedEntries,
    });
    pushUndoSnapshot();
    await replaceAllNotebookData(result.categories, result.subgroups, result.entries);
    setCategories(result.categories);
    setSubgroups(result.subgroups);
    setSavedEntries(result.entries);
    return result.stats;
  };

  // === 100% Client-Side GitHub Gist Sync (Smart Merge, Tombstones, Auto-Pull/Push & Version Restore) ===

  const buildCurrentSyncPayload = useCallback(
    (metaOverride?: LocalSyncMeta): TathbitSyncPayload => {
      const m = metaOverride ?? syncMeta;
      return {
        schemaVersion: 3,
        app: 'Tathbit',
        updatedAt: Date.now(),
        restoreEpoch: m.restoreEpoch,
        categories: [...categories].sort((a, b) => a.order - b.order || a.createdAt - b.createdAt),
        subgroups: [...subgroups].sort((a, b) => a.createdAt - b.createdAt),
        entries: sortEntriesCanonically(savedEntries),
        quizSessions: [...quizSessions].sort((a, b) => b.timestamp - a.timestamp),
        tombstones: m.tombstones,
        preferences: extractSyncedPrefs(settings, m.prefsUpdatedAt),
        mushafHighlights: [...mushafHighlights].sort((a, b) =>
          a.surah !== b.surah ? a.surah - b.surah : a.ayah - b.ayah,
        ),
        plannerTracks: [...plannerTracks].sort((a, b) => a.createdAt - b.createdAt),
      };
    },
    [categories, subgroups, savedEntries, quizSessions, mushafHighlights, plannerTracks, syncMeta, settings],
  );

  const applyMergedPayloadLocally = useCallback(async (merged: TathbitSyncPayload) => {
    suppressNextAutoPushRef.current = true;
    await replaceAllNotebookData(merged.categories, merged.subgroups, merged.entries);
    await clearAllQuizSessions();
    for (const s of merged.quizSessions) {
      await saveQuizSession(s);
    }
    const mergedHighlights = merged.mushafHighlights ?? [];
    await replaceAllMushafHighlights(mergedHighlights);
    const mergedTracks = merged.plannerTracks ?? [];
    await replaceAllPlannerTracks(mergedTracks);
    setCategories(merged.categories);
    setSubgroups(merged.subgroups);
    setSavedEntries(merged.entries);
    setQuizSessions(merged.quizSessions);
    setMushafHighlights(mergedHighlights);
    setPlannerTracks(mergedTracks);
    if (merged.preferences) {
      const rp = merged.preferences;
      setSettings((prev) => ({
        ...prev,
        language: rp.language,
        theme: rp.theme,
        accentPreset: rp.accentPreset,
        activeRiwayaId: rp.activeRiwayaId,
        quranFontChoice: rp.quranFontChoice,
        preferredFilterUnits:
          rp.preferredFilterUnits.length > 0 ? [...rp.preferredFilterUnits] : prev.preferredFilterUnits,
        displayName: rp.displayName,
        paperMode: Boolean(rp.paperMode),
      }));
    }
    const nextMeta: LocalSyncMeta = {
      restoreEpoch: merged.restoreEpoch,
      tombstones: merged.tombstones,
      pendingPush: false,
      prefsUpdatedAt: merged.preferences?.updatedAt ?? syncMeta.prefsUpdatedAt,
    };
    saveLocalSyncMeta(nextMeta);
    setSyncMeta(nextMeta);
  }, [syncMeta.prefsUpdatedAt]);

  const syncPayloadContentSignature = useCallback(
    (p: TathbitSyncPayload) =>
      JSON.stringify({
        restoreEpoch: p.restoreEpoch,
        categories: p.categories,
        subgroups: p.subgroups,
        entries: p.entries,
        quizSessions: p.quizSessions,
        tombstones: p.tombstones,
        mushafHighlights: p.mushafHighlights ?? [],
        plannerTracks: p.plannerTracks ?? [],
        preferences: p.preferences
          ? {
              language: p.preferences.language,
              theme: p.preferences.theme,
              accentPreset: p.preferences.accentPreset,
              activeRiwayaId: p.preferences.activeRiwayaId,
              quranFontChoice: p.preferences.quranFontChoice,
              preferredFilterUnits: p.preferences.preferredFilterUnits,
              displayName: p.preferences.displayName,
              paperMode: Boolean(p.preferences.paperMode),
            }
          : null,
      }),
    [],
  );

  // Subscribe to optional Supabase Auth session changes (Google Sign-In)
  useEffect(() => {
    let active = true;
    void getCurrentCloudUser().then((user) => {
      if (active) setCloudUser(user);
    });
    const unsubscribe = subscribeCloudAuthChanges((user) => {
      setCloudUser(user);
      if (!user) syncedUserIdRef.current = null;
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Show the rare, subtle PayPal support reminder (earliest after 7 days, max once per 45 days,
  // and NEVER during active Quiz, Browse/Hifz, Voice Reveal, Tour, or open modals)
  useEffect(() => {
    const busyOrStudying =
      activeView === 'quiz' ||
      activeView === 'browse' ||
      voiceActive ||
      tourOpen ||
      welcomeTourPromptOpen ||
      managerOpen ||
      backupOpen ||
      helpOpen ||
      personalSpaceOpen ||
      legalTab !== null;
    if (busyOrStudying) {
      if (supportPromptOpen) setSupportPromptOpen(false);
      return;
    }
    if (!shouldShowSupportPrompt()) return;
    const timer = window.setTimeout(() => {
      if (shouldShowSupportPrompt()) setSupportPromptOpen(true);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [
    activeView,
    voiceActive,
    tourOpen,
    welcomeTourPromptOpen,
    managerOpen,
    backupOpen,
    helpOpen,
    personalSpaceOpen,
    legalTab,
    supportPromptOpen,
  ]);

  const performCloudSync = useCallback(
    async (activeUser: CloudUserProfile, silent = false) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        const queued: LocalSyncMeta = { ...syncMeta, pendingPush: true };
        saveLocalSyncMeta(queued);
        setSyncMeta(queued);
        if (!silent) throw new Error(t.sync.pendingOffline);
        return;
      }

      setSyncBusy(true);
      try {
        const localPayload = buildCurrentSyncPayload();
        const remotePayload = await pullCloudPayload(activeUser.id);
        let merged = remotePayload
          ? mergeSyncPayloads(localPayload, remotePayload)
          : localPayload;

        // Ensure cloud-synced legacy notebooks also prune empty retired default categories & tombstone them
        const cloudPruned = pruneRetiredEmptyCategories(
          merged.categories,
          merged.subgroups,
          merged.entries,
          merged.tombstones.categories,
        );
        if (cloudPruned.changed) {
          const now = Date.now();
          const nextCatTombs = { ...merged.tombstones.categories };
          for (const rid of cloudPruned.removedIds) {
            nextCatTombs[rid] = Math.max(nextCatTombs[rid] ?? 0, now);
          }
          merged = {
            ...merged,
            updatedAt: Math.max(merged.updatedAt, now),
            categories: cloudPruned.categories,
            tombstones: {
              ...merged.tombstones,
              categories: nextCatTombs,
            },
          };
        }

        const mergedSig = syncPayloadContentSignature(merged);
        const localChanged = mergedSig !== syncPayloadContentSignature(localPayload);
        const remoteChanged =
          !remotePayload || mergedSig !== syncPayloadContentSignature(remotePayload);

        if (localChanged) {
          await applyMergedPayloadLocally(merged);
        }

        if (remoteChanged) {
          await pushCloudPayload(activeUser.id, merged);
        }

        setSyncMeta((prev) => {
          const updated: LocalSyncMeta = {
            ...prev,
            pendingPush: false,
            lastSyncedAt: Date.now(),
          };
          saveLocalSyncMeta(updated);
          return updated;
        });
      } catch (err) {
        setSyncMeta((prev) => {
          const queued: LocalSyncMeta = { ...prev, pendingPush: true };
          saveLocalSyncMeta(queued);
          return queued;
        });
        if (!silent) throw err;
      } finally {
        setSyncBusy(false);
      }
    },
    [
      applyMergedPayloadLocally,
      buildCurrentSyncPayload,
      syncMeta,
      syncPayloadContentSignature,
      t.sync.pendingOffline,
    ],
  );

  const handleSignInWithGoogle = async () => {
    await signInWithGoogle();
  };

  const handleSyncCloudNow = async () => {
    if (!cloudUser) return;
    await performCloudSync(cloudUser, false);
  };

  const handleSignOutCloud = async () => {
    await signOutFromCloud();
    setCloudUser(null);
    syncedUserIdRef.current = null;
    showToast(t.sync.signedOutToast);
  };

  const handleDeleteCloudAccount = async () => {
    if (!cloudUser) return;
    setSyncBusy(true);
    try {
      await deleteCloudAccountAndData(cloudUser.id);
      clearLocalSyncMeta();
      setSyncMeta(loadLocalSyncMeta());
      setCloudUser(null);
      syncedUserIdRef.current = null;
      showToast(t.sync.deleteAccountDone);
    } finally {
      setSyncBusy(false);
    }
  };

  // Auto-pull on startup / login when authenticated & online
  useEffect(() => {
    if (!notebookHydrated || !cloudUser) return;
    if (syncedUserIdRef.current === cloudUser.id) return;
    syncedUserIdRef.current = cloudUser.id;
    void performCloudSync(cloudUser, true);
  }, [notebookHydrated, cloudUser, performCloudSync]);

  // Debounced auto-push (~2.5s) after local notebook/quiz/highlights/planner/synced-settings changes
  useEffect(() => {
    if (!notebookHydrated || !cloudUser) return;
    if (suppressNextAutoPushRef.current) {
      suppressNextAutoPushRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      void performCloudSync(cloudUser, true);
    }, 2500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    categories,
    subgroups,
    savedEntries,
    quizSessions,
    mushafHighlights,
    plannerTracks,
    syncMeta.prefsUpdatedAt,
    notebookHydrated,
    cloudUser?.id,
  ]);

  // Retry pending offline push automatically when internet returns
  useEffect(() => {
    const onOnline = () => {
      const meta = loadLocalSyncMeta();
      if (cloudUser && meta.pendingPush) {
        void performCloudSync(cloudUser, true);
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [cloudUser, performCloudSync]);

  const handleResetNotebook = async () => {
    pushUndoSnapshot();
    const cleanDefaults = createDefaultCategories();
    await replaceAllNotebookData(cleanDefaults, [], []);
    setCategories(cleanDefaults);
    setSubgroups([]);
    setSavedEntries([]);
    setSelectedCategoryId('ALL');
    setSelectedSubgroupFilter('ALL');
  };

  const handleFullFactoryReset = async () => {
    await factoryResetAllStorage();
    window.location.reload();
  };

  const visibleHits = searchResult ? searchResult.hits.slice(0, visibleLimit) : [];
  const remainingCount = searchResult ? Math.max(0, searchResult.hits.length - visibleLimit) : 0;

  return (
    <div className="app-shell">
      <Header
        settings={settings}
        t={t}
        riwayatList={riwayatList}
        onSelectRiwaya={(id) => updateSettings({ activeRiwayaId: id })}
        onUpdateSettings={updateSettings}
        onResetTypography={resetTypography}
        onOpenHelp={() => setHelpOpen(true)}
        onOpenSettings={() => setBackupOpen(true)}
        onOpenPersonalSpace={() => setPersonalSpaceOpen(true)}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        focusMode={focusMode}
        onToggleFocusMode={() => setFocusMode((v) => !v)}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        onUndo={() => void handleUndo()}
        onRedo={() => void handleRedo()}
      />

      {toastMessage && (
        <div className="toast-banner no-print" role="status" aria-live="polite">
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="app-body-frame">
        {/* Persistent Desktop Sidebar (Left in EN/LTR, Right in AR/RTL) + Slide-over Mobile Drawer */}
        <AppSidebar
          activeView={activeView}
          notebookSource={notebookSource}
          showPreloadedNotebook={showPreloadedNotebook}
          preloadedCategories={preloadedNotebook.categories}
          preloadedEntries={preloadedNotebook.entries}
          preloadedCount={preloadedNotebook.entries.length}
          categories={categories}
          subgroups={subgroups}
          entries={savedEntries}
          plannerCount={plannerTracks.length}
          selectedCategoryId={selectedCategoryId}
          selectedSubgroupFilter={selectedSubgroupFilter}
          mobileOpen={mobileSidebarOpen}
          displayName={settings.displayName}
          lang={settings.language}
          t={t}
          onSelectSearch={() => setActiveView('search')}
          onSelectBrowse={() => setActiveView('browse')}
          onSelectPlanner={() => setActiveView('planner')}
          onSelectQuiz={() => setActiveView('quiz')}
          onSelectPreloadedNotebook={(catId = 'ALL') => {
            setNotebookSource('preloaded');
            setSelectedCategoryId(catId);
            setSelectedSubgroupFilter('ALL');
            setActiveView('notebook');
          }}
          onSelectNotebookCategory={(catId, sgFilter = 'ALL') => {
            setNotebookSource('mine');
            setSelectedCategoryId(catId);
            setSelectedSubgroupFilter(sgFilter);
            setActiveView('notebook');
          }}
          onOpenNewCategory={() => setCategoryModalState({ open: true, editing: null })}
          onOpenEditCategory={(cat) => setCategoryModalState({ open: true, editing: cat })}
          onDeleteCategory={handleDeleteCategory}
          onRestoreDefaultCategories={handleRestoreDefaultCategories}
          onOpenRiwayatManager={() => setManagerOpen(true)}
          onOpenBackup={() => setBackupOpen(true)}
          onOpenHelp={() => setHelpOpen(true)}
          onOpenSupport={() => setSupportModalOpen(true)}
          onOpenPersonalSpace={() => setPersonalSpaceOpen(true)}
          onOpenLegal={(tab) => setLegalTab(tab)}
          onChangeLanguage={(lang) => updateSettings({ language: lang })}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        {/* Primary Workspace Content */}
        <main className="app-main-content">
          {/* Global Exit Focus Mode bar for views without a dedicated focus strip */}
          {focusMode && activeView !== 'browse' && activeView !== 'notebook' && activeView !== 'quiz' && (
            <div className="mushaf-focus-bar no-print">
              <button type="button" className="mini-btn" onClick={() => setFocusMode(false)}>
                <span>{t.mushaf.exitFocusBtn}</span>
              </button>
            </div>
          )}

          {/* First-Run / Post-Reset Welcome Tour Banner */}
          {welcomeTourPromptOpen && !tourOpen && (
            <div className="welcome-tour-banner no-print" role="region">
              <div className="welcome-tour-banner-text">
                <Sparkles size={17} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <div>
                  <strong>{t.tour.welcomeTitle}</strong>
                  <span>{t.tour.welcomeDesc}</span>
                </div>
              </div>
              <div className="welcome-tour-banner-actions">
                <button type="button" className="icon-btn primary" onClick={handleStartWelcomeTour}>
                  <span>{t.tour.startBtn}</span>
                </button>
                <button type="button" className="mini-btn" onClick={handleDismissWelcomeTour}>
                  <span>{t.tour.welcomeLater}</span>
                </button>
              </div>
            </div>
          )}

          {/* Service Worker / version.json Update Available Banner */}
          {updateInfo?.hasUpdate && !updateBannerDismissed && (
            <div className="update-available-banner no-print" role="status">
              <div className="welcome-tour-banner-text">
                <Sparkles size={15} style={{ color: 'var(--gold)', flexShrink: 0 }} />
                <span>
                  {formatTemplate(t.updates.bannerText, {
                    version: `v${updateInfo.latestVersion}`,
                  })}
                </span>
              </div>
              <div className="welcome-tour-banner-actions">
                <button
                  type="button"
                  className="mini-btn active"
                  onClick={() => void applyAppUpdate()}
                >
                  <RefreshCw size={12} />
                  <span>{t.updates.reloadBtn}</span>
                </button>
                <button
                  type="button"
                  className="tiny-icon-btn"
                  aria-label={t.notebook.close}
                  onClick={() => {
                    dismissUpdateVersion(updateInfo.latestVersion);
                    setUpdateBannerDismissed(true);
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {activeView === 'search' ? (
            <div className="search-workspace">
              <SearchToolbar
                query={query}
                isLatinInput={isLatinInput}
                latinSuggestions={latinSuggestions}
                activeArabicQuery={effectiveSearchQuery}
                options={searchOptions}
                preferredFilterUnits={settings.preferredFilterUnits}
                surahs={activeDataset?.surahs ?? []}
                activeDataset={activeDataset}
                searchHitCount={searchResult?.totalVerses ?? 0}
                voiceDidYouMean={settings.voiceDidYouMean !== false}
                lang={settings.language}
                t={t}
                onQueryChange={setQuery}
                onSelectLatinSuggestion={(arQuery) => setSelectedLatinArabic(arQuery)}
                onOptionsChange={(patch) => setSearchOptions((prev) => ({ ...prev, ...patch }))}
                onScopeChange={(patch) =>
                  setSearchOptions((prev) => ({
                    ...prev,
                    scope: { ...prev.scope, ...patch },
                  }))
                }
                onClearScope={() =>
                  setSearchOptions((prev) => ({
                    ...prev,
                    scope: EMPTY_SCOPE,
                  }))
                }
                onChangePreferredFilterUnits={(units) =>
                  updateSettings({ preferredFilterUnits: units })
                }
              />

              {loadingRiwaya ? (
                <div className="state-card">
                  <Loader2 size={28} style={{ animation: 'spin 1s linear infinite', color: 'var(--accent)' }} />
                  <h2>{t.app.loadingRiwaya}</h2>
                </div>
              ) : loadError ? (
                <div className="state-card">
                  <h2 style={{ color: 'var(--danger)' }}>{t.app.riwayaLoadError}</h2>
                  <p>{loadError}</p>
                </div>
              ) : !query.trim() ? (
                <div className="state-card editorial-welcome">
                  <div className="editorial-ornament" aria-hidden="true">❖</div>
                  <BookOpen size={32} style={{ color: 'var(--accent)' }} />
                  <h2>{t.search.noQueryTitle}</h2>
                  <p>{t.search.noQueryDesc}</p>
                  {activeDataset && (
                    <p style={{ marginTop: '0.85rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {settings.language === 'ar' ? activeDataset.meta.nameAr : activeDataset.meta.nameEn} ·{' '}
                      {formatTemplate(t.riwayatManager.verses, {
                        count: formatNumber(activeDataset.verses.length, settings.language),
                      })}{' '}
                      ·{' '}
                      {formatTemplate(t.riwayatManager.surahs, {
                        count: formatNumber(activeDataset.surahs.length, settings.language),
                      })}
                    </p>
                  )}
                </div>
              ) : searchResult && searchResult.totalVerses === 0 ? (
                <div className="state-card">
                  <Compass size={32} style={{ color: 'var(--text-muted)' }} />
                  <h2>{t.search.noResultsTitle}</h2>
                  <p>{t.search.noResultsDesc}</p>
                </div>
              ) : searchResult && activeDataset ? (
                <>
                  <div className="results-header-bar">
                    <div className="results-stats">
                      {formatTemplate(t.search.resultsSummary, {
                        verses: formatNumber(searchResult.totalVerses, settings.language),
                        occurrences: formatNumber(searchResult.totalOccurrences, settings.language),
                        ms: formatNumber(searchResult.elapsedMs, settings.language),
                      })}
                    </div>
                    <div className="results-order-badge">{t.search.canonicalOrder}</div>
                  </div>

                  <BulkSelectionBar
                    totalHits={searchResult.hits.length}
                    selectedCount={selectedVerseIds.size}
                    unassignedCount={unassignedHitIds.length}
                    categories={categories}
                    subgroups={subgroups}
                    lang={settings.language}
                    t={t}
                    onSelectAll={handleSelectAllHits}
                    onSelectUnassigned={handleSelectUnassignedHits}
                    onClearSelection={() => setSelectedVerseIds(new Set())}
                    onBulkAssign={handleBulkAssign}
                  />

                  <div className="results-list">
                    {visibleHits.map((hit) => (
                      <ResultCard
                        key={hit.verse.id}
                        hit={hit}
                        riwaya={activeDataset.meta}
                        verseLookup={activeVerseLookup}
                        lang={settings.language}
                        t={t}
                        selected={selectedVerseIds.has(hit.verse.id)}
                        assignedBadges={assignedByVerseKey.get(`${hit.verse.surah}:${hit.verse.ayah}`) ?? []}
                        onToggleSelect={handleToggleSelectVerse}
                        onAssignClick={(h) => setPendingAssignHit({ hit: h })}
                        onCompareRiwayat={(v) => setQuickRiwayatVerse(v)}
                        onBadgeClick={(catId, sgId) => {
                          setSelectedCategoryId(catId);
                          setSelectedSubgroupFilter(sgId ?? 'ALL');
                          setActiveView('notebook');
                        }}
                      />
                    ))}
                  </div>

                  {remainingCount > 0 && (
                    <div className="load-more-wrap">
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {formatTemplate(t.search.showingCount, {
                          shown: formatNumber(visibleHits.length, settings.language),
                          total: formatNumber(searchResult.totalVerses, settings.language),
                        })}
                      </div>
                      <button
                        type="button"
                        className="icon-btn primary"
                        onClick={() => setVisibleLimit((n) => n + PAGE_SIZE)}
                      >
                        {formatTemplate(t.search.showMore, {
                          count: formatNumber(Math.min(PAGE_SIZE, remainingCount), settings.language),
                        })}
                      </button>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          ) : activeView === 'browse' ? (
            <QuranBrowserView
              activeDataset={activeDataset}
              riwayatList={riwayatList}
              activeRiwayaId={settings.activeRiwayaId}
              settings={settings}
              preferredFilterUnits={settings.preferredFilterUnits}
              categories={categories}
              subgroups={subgroups}
              savedEntries={savedEntries}
              mushafHighlights={mushafHighlights}
              plannerTracks={plannerTracks}
              isDarkTheme={
                settings.theme === 'midnight-slate' || settings.theme === 'deep-emerald-night'
              }
              paperModeOn={Boolean(settings.paperMode)}
              voiceRevealDebug={Boolean(settings.voiceRevealDebug)}
              focusMode={focusMode}
              onExitFocusMode={() => setFocusMode(false)}
              assignedByVerseKey={assignedByVerseKey}
              lang={settings.language}
              t={t}
              onVoiceActiveChange={setVoiceActive}
              onMarkPlanReached={(trackId, page) => void handleMarkPlanReachedFromBrowse(trackId, page)}
              onAssignSingleVerse={(v, marks) => {
                const sm = surahMap.get(v.surah);
                if (!sm) return;
                setPendingAssignHit({
                  hit: { verse: v, surah: sm, matchedTokenIndices: marks, occurrenceCount: 1 },
                  highlightedWordIndices: marks,
                });
              }}
              onBulkAssignVerses={handleBulkAssignFromBrowser}
              onCompareRiwayat={(v) => setQuickRiwayatVerse(v)}
              onJumpToCategory={(catId, sgId) => {
                setSelectedCategoryId(catId);
                setSelectedSubgroupFilter(sgId ?? 'ALL');
                setActiveView('notebook');
              }}
              onSelectRiwaya={(id) => updateSettings({ activeRiwayaId: id })}
              onToggleMushafWordMark={handleToggleMushafWordMark}
              onToggleMushafVerseMark={handleToggleMushafVerseMark}
              onClearMushafMarksForVerses={handleClearMushafMarksForVerses}
              externalJumpRequest={mushafJumpRequest}
            />
          ) : activeView === 'planner' ? (
            <PlannerView
              tracks={plannerTracks}
              hydrated={notebookHydrated}
              activeDataset={activeDataset}
              lang={settings.language}
              t={t}
              onSaveTrack={(tr) => void handleSavePlannerTrack(tr)}
              onDeleteTrack={(id) => void handleDeletePlannerTrack(id)}
              onSpinOffCatchup={(src, catchup) => void handleSpinOffCatchupTrack(src, catchup)}
              onOpenPageInMushaf={handleOpenPageInMushafFromPlanner}
              onToast={showToast}
            />
          ) : activeView === 'notebook' ? (
            <NotebookView
              notebookSource={showPreloadedNotebook ? notebookSource : 'mine'}
              showPreloadedNotebook={showPreloadedNotebook}
              myEntriesTotalCount={savedEntries.length}
              preloadedTotalCount={preloadedNotebook.entries.length}
              hiddenPreloadedCount={hiddenPreloadedSubgroups.length}
              categories={
                showPreloadedNotebook && notebookSource === 'preloaded'
                  ? preloadedNotebook.categories
                  : categories
              }
              subgroups={
                showPreloadedNotebook && notebookSource === 'preloaded'
                  ? preloadedNotebook.subgroups
                  : subgroups
              }
              entries={
                showPreloadedNotebook && notebookSource === 'preloaded'
                  ? preloadedNotebook.entries
                  : savedEntries
              }
              selectedCategoryId={selectedCategoryId}
              selectedSubgroupFilter={selectedSubgroupFilter}
              activeDataset={activeDataset}
              activeVerseLookup={activeVerseLookup}
              riwayatList={riwayatList}
              preferredFilterUnits={settings.preferredFilterUnits}
              focusMode={focusMode}
              onExitFocusMode={() => setFocusMode(false)}
              lang={settings.language}
              t={t}
              onChangeNotebookSource={(src) => {
                setNotebookSource(src);
                setSelectedCategoryId('ALL');
                setSelectedSubgroupFilter('ALL');
              }}
              onToggleShowPreloaded={(show) => {
                updateSettings({ showPreloadedNotebook: show });
                if (!show && notebookSource === 'preloaded') {
                  setNotebookSource('mine');
                  setSelectedCategoryId('ALL');
                  setSelectedSubgroupFilter('ALL');
                }
              }}
              onHidePreloadedSubgroup={(sgId) => {
                if (hiddenPreloadedSubgroups.includes(sgId)) return;
                updateSettings({
                  hiddenPreloadedSubgroups: [...hiddenPreloadedSubgroups, sgId],
                });
              }}
              onRestorePreloadedSubgroups={() => {
                updateSettings({ hiddenPreloadedSubgroups: [] });
              }}
              onCopyPreloadedEntries={(items, sgName) => {
                if (items.length === 0 || !activeDataset) return;
                const targetCatId = items[0].categoryId;
                const now = Date.now();
                pushUndoSnapshot();
                if (!categories.some((c) => c.id === targetCatId)) {
                  const defCat = createDefaultCategories(now).find((c) => c.id === targetCatId);
                  if (defCat) {
                    setCategories((prev) => [...prev, defCat]);
                    void putCategory(defCat);
                  }
                }
                let targetSgId: string | null = null;
                if (sgName) {
                  const existingSg = subgroups.find(
                    (s) => s.categoryId === targetCatId && s.name === sgName,
                  );
                  if (existingSg) {
                    targetSgId = existingSg.id;
                  } else {
                    const createdSg: NotebookSubgroup = {
                      id: `sg-${now}-${Math.random().toString(36).slice(2, 6)}`,
                      categoryId: targetCatId,
                      name: sgName,
                      description: '',
                      createdAt: now,
                      updatedAt: now,
                    };
                    targetSgId = createdSg.id;
                    setSubgroups((prev) => [...prev, createdSg]);
                    void putSubgroup(createdSg);
                  }
                }
                const mappedVerses = items
                  .map((it) => {
                    const v = activeVerseLookup.get(`${it.surah}:${it.ayah}`);
                    return v
                      ? {
                          verse: v,
                          riwayaId: settings.activeRiwayaId,
                          highlightedWordIndices: it.highlightedWordIndices,
                        }
                      : null;
                  })
                  .filter((x): x is NonNullable<typeof x> => x !== null);
                const res = addVersesWithDuplicateGuard(
                  savedEntries,
                  mappedVerses,
                  targetCatId,
                  targetSgId,
                );
                if (res.addedEntries.length > 0) {
                  setSavedEntries(res.nextEntries);
                  void putSavedEntriesBatch(res.addedEntries);
                }
                announceAssignment(res.addedCount, res.skippedCount, targetCatId, targetSgId);
              }}
              onSelectCategory={setSelectedCategoryId}
              onSelectSubgroup={setSelectedSubgroupFilter}
              onUpdateCategoryNote={handleUpdateCategoryNote}
              onUpdateSubgroupNote={handleUpdateSubgroupNote}
              onOpenNewSubgroup={(catId) =>
                setSubgroupModalState({ open: true, categoryId: catId, editing: null })
              }
              onOpenEditSubgroup={(sg) =>
                setSubgroupModalState({ open: true, categoryId: sg.categoryId, editing: sg })
              }
              onDeleteSubgroup={handleDeleteSubgroup}
              onUpdateEntryNote={handleUpdateEntryNote}
              onUpdateEntryHighlights={handleUpdateEntryHighlights}
              onMoveEntry={handleMoveEntry}
              onDeleteEntry={handleDeleteEntry}
            />
          ) : (
            <QuizView
              categories={categories}
              entries={savedEntries}
              preloadedCategories={preloadedNotebook.categories}
              preloadedEntries={preloadedNotebook.entries}
              showPreloadedNotebook={showPreloadedNotebook}
              sessions={quizSessions}
              activeDataset={activeDataset}
              activeVerseLookup={activeVerseLookup}
              focusMode={focusMode}
              onExitFocusMode={() => setFocusMode(false)}
              lang={settings.language}
              t={t}
              onCompareRiwayat={(v) => setQuickRiwayatVerse(v)}
              onSaveSession={handleSaveQuizSession}
              onDeleteSession={handleDeleteQuizSession}
              onClearSessions={handleClearQuizSessions}
            />
          )}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (< 768px) */}
      <MobileBottomNav
        activeView={activeView}
        savedCount={savedEntries.length}
        plannerCount={plannerTracks.length}
        lang={settings.language}
        t={t}
        onSelectSearch={() => setActiveView('search')}
        onSelectBrowse={() => setActiveView('browse')}
        onSelectNotebook={() => setActiveView('notebook')}
        onSelectPlanner={() => setActiveView('planner')}
        onSelectQuiz={() => setActiveView('quiz')}
      />

      {/* Modals */}
      {managerOpen && (
        <RiwayatManagerModal
          riwayatList={riwayatList}
          activeRiwayaId={settings.activeRiwayaId}
          cachedIds={cachedIds}
          lang={settings.language}
          t={t}
          onSelect={(id) => {
            updateSettings({ activeRiwayaId: id });
            setManagerOpen(false);
          }}
          onReload={handleReloadRiwaya}
          onCacheAll={handleCacheAllRiwayat}
          onImportFile={handleImportRiwaya}
          onDeleteCustom={handleDeleteCustomRiwaya}
          onClose={() => setManagerOpen(false)}
        />
      )}

      {pendingAssignHit && (
        <AssignVerseModal
          hit={pendingAssignHit.hit}
          defaultMatchedTerm={activeView === 'search' ? effectiveSearchQuery || query.trim() : ''}
          categories={categories}
          subgroups={subgroups}
          lang={settings.language}
          t={t}
          onAssign={handleAssignSingleHit}
          onQuickCreateSubgroup={handleQuickCreateSubgroup}
          onClose={() => setPendingAssignHit(null)}
        />
      )}

      {categoryModalState.open && (
        <CategoryEditorModal
          existing={categoryModalState.editing}
          lang={settings.language}
          t={t}
          onSave={handleSaveCategory}
          onClose={() => setCategoryModalState({ open: false, editing: null })}
        />
      )}

      {subgroupModalState.open && (
        <SubgroupEditorModal
          existing={subgroupModalState.editing}
          categoryTitle={
            categoryMap.get(subgroupModalState.categoryId)
              ? getCategoryDisplayName(
                  categoryMap.get(subgroupModalState.categoryId)!,
                  settings.language,
                )
              : ''
          }
          t={t}
          onSave={handleSaveSubgroup}
          onClose={() => setSubgroupModalState({ open: false, categoryId: '', editing: null })}
        />
      )}

      {backupOpen && (
        <BackupModal
          counts={{
            categories: categories.length,
            subgroups: subgroups.length,
            entries: savedEntries.length,
          }}
          settings={settings}
          preferredFilterUnits={settings.preferredFilterUnits}
          voiceRevealDebug={Boolean(settings.voiceRevealDebug)}
          cloudUser={cloudUser}
          lastSyncedAt={syncMeta.lastSyncedAt}
          syncBusy={syncBusy}
          pendingOfflinePush={syncMeta.pendingPush}
          updateInfo={updateInfo}
          onCheckUpdates={handleManualUpdateCheck}
          lang={settings.language}
          t={t}
          onUpdateSettings={updateSettings}
          onChangePreferredFilterUnits={(units) =>
            updateSettings({ preferredFilterUnits: units })
          }
          onToggleVoiceRevealDebug={(voiceRevealDebug) =>
            updateSettings({ voiceRevealDebug })
          }
          onSignInWithGoogle={handleSignInWithGoogle}
          onSyncCloudNow={handleSyncCloudNow}
          onSignOutCloud={handleSignOutCloud}
          onDeleteCloudAccount={handleDeleteCloudAccount}
          onOpenSupport={() => setSupportModalOpen(true)}
          onOpenLegal={(tab) => setLegalTab(tab)}
          onExportJson={handleExportBackup}
          onImportJson={handleImportBackup}
          onResetNotebook={handleResetNotebook}
          onFullFactoryReset={handleFullFactoryReset}
          onClose={() => setBackupOpen(false)}
        />
      )}

      {helpOpen && (
        <HelpTutorialModal
          t={t}
          onStartTour={() => {
            setActiveView('search');
            setTourOpen(true);
          }}
          onClose={() => setHelpOpen(false)}
        />
      )}

      {personalSpaceOpen && (
        <PersonalSpaceModal
          displayName={settings.displayName || cloudUser?.name || ''}
          cloudUser={cloudUser}
          lastSyncedAt={syncMeta.lastSyncedAt}
          syncBusy={syncBusy}
          pendingOfflinePush={syncMeta.pendingPush}
          updateInfo={updateInfo}
          onCheckUpdates={handleManualUpdateCheck}
          stats={{
            versesSaved: savedEntries.length,
            categoriesCount: categories.length,
            quizSessions: quizSessions.length,
            dailyStreak: (() => {
              if (quizSessions.length === 0) return 0;
              const dates = new Set(quizSessions.map((s) => s.dateKey));
              const d = new Date();
              d.setHours(0, 0, 0, 0);
              const fmt = (dt: Date) =>
                `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
              if (!dates.has(fmt(d))) {
                d.setDate(d.getDate() - 1);
                if (!dates.has(fmt(d))) return 0;
              }
              let count = 0;
              while (dates.has(fmt(d))) {
                count++;
                d.setDate(d.getDate() - 1);
              }
              return count;
            })(),
          }}
          lang={settings.language}
          t={t}
          onSaveDisplayName={(name) => updateSettings({ displayName: name })}
          onSignInWithGoogle={handleSignInWithGoogle}
          onSyncCloudNow={handleSyncCloudNow}
          onSignOutCloud={handleSignOutCloud}
          onDeleteCloudAccount={handleDeleteCloudAccount}
          onOpenBackup={() => {
            setPersonalSpaceOpen(false);
            setBackupOpen(true);
          }}
          onOpenSupport={() => setSupportModalOpen(true)}
          onOpenLegal={(tab) => setLegalTab(tab)}
          onClose={() => setPersonalSpaceOpen(false)}
        />
      )}

      {legalTab && (
        <LegalModal initialTab={legalTab} t={t} onClose={() => setLegalTab(null)} />
      )}

      {supportModalOpen && (
        <SupportFeedbackModal
          activeRiwayaId={settings.activeRiwayaId}
          activeView={activeView}
          t={t}
          onClose={() => setSupportModalOpen(false)}
        />
      )}

      {onboardingOpen && (
        <OnboardingSetupModal
          settings={settings}
          riwayatList={riwayatList}
          t={t}
          onUpdateSettings={updateSettings}
          onFinish={() => {
            setOnboardingOpen(false);
            void setMetaFlag('tathbit_onboarding_done_v1', true);
          }}
        />
      )}

      {supportPromptOpen && (
        <SupportPromptBanner
          t={t}
          onLater={() => {
            markSupportPromptSnoozed();
            setSupportPromptOpen(false);
          }}
          onDismissForever={() => {
            markSupportPromptDismissedForever();
            setSupportPromptOpen(false);
          }}
        />
      )}

      {tourOpen && (
        <TutorialOverlay
          lang={settings.language}
          t={t}
          onSetMobileSidebarOpen={setMobileSidebarOpen}
          onClose={() => setTourOpen(false)}
        />
      )}

      {quickRiwayatVerse && (
        <CompareVersesModal
          items={[
            {
              id: quickRiwayatVerse.id,
              surah: quickRiwayatVerse.surah,
              ayah: quickRiwayatVerse.ayah,
              hafsRef: quickRiwayatVerse.hafsRef,
              page: quickRiwayatVerse.page,
              juz: quickRiwayatVerse.juz,
              hizb: quickRiwayatVerse.hizb,
              text: quickRiwayatVerse.text,
            },
          ]}
          allowCategoryVerseDiff={false}
          initialTab="riwayat"
          initialRiwayaVerseId={quickRiwayatVerse.id}
          riwayatList={riwayatList}
          activeRiwayaId={settings.activeRiwayaId}
          surahMap={surahMap}
          lang={settings.language}
          t={t}
          onClose={() => setQuickRiwayatVerse(null)}
        />
      )}
    </div>
  );
}

export default App;
