import type {
  MushafHighlightRecord,
  NotebookCategory,
  NotebookSubgroup,
  PlannerTrack,
  QuizSessionRecord,
  RiwayaDataset,
  SavedVerseEntry,
  UserSettings,
} from '../types/quran.ts';
import { migrateLegacyTheme } from '../styles/themes.ts';

const DB_NAME = 'mutashabihat_workbench_db';
const DB_VERSION = 5;

const STORE_SETTINGS = 'settings';
const STORE_RIWAYAT = 'riwayat';
const STORE_LEGACY_COLLECTIONS = 'collections';
const STORE_CATEGORIES = 'categories';
const STORE_SUBGROUPS = 'subgroups';
const STORE_ENTRIES = 'saved_entries';
const STORE_QUIZ_SESSIONS = 'quiz_sessions';
const STORE_MUSHAF_HIGHLIGHTS = 'mushaf_highlights';
const STORE_MUSHAF_PAGE_CACHE = 'mushaf_page_cache';
const STORE_MUSHAF_CUSTOM_IMAGES = 'mushaf_custom_images';
const STORE_PLANNER_TRACKS = 'planner_tracks';
const LS_PREFS_KEY = 'mutashabihat_ui_prefs_v3';

export const DEFAULT_SETTINGS: UserSettings = {
  language: 'en',
  theme: 'warm-parchment',
  accentPreset: 'default',
  cardDensity: 'comfortable',
  activeRiwayaId: 'hafs',
  quranFontSize: 32,
  quranLineHeight: 2.3,
  quranFontChoice: 'auto-kfgqpc',
  uiScale: 1,
  notebookDisplayActiveRiwaya: true,
  preferredFilterUnits: ['surah', 'page', 'juz', 'hizb'],
  displayName: '',
  paperMode: false,
  defaultQuranViewMode: 'mushaf_page',
  mushafTajweedColors: true,
  mushafShowNotebookIndicators: true,
  mushafContinuousScroll: false,
  flowContinuousScroll: true,
  cardsContinuousScroll: false,
  voiceRevealEngine: 'web-speech',
  voiceRevealDebug: false,
  voiceDidYouMean: true,
};

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS);
      }
      if (!db.objectStoreNames.contains(STORE_RIWAYAT)) {
        db.createObjectStore(STORE_RIWAYAT, { keyPath: 'meta.id' });
      }
      if (!db.objectStoreNames.contains(STORE_LEGACY_COLLECTIONS)) {
        db.createObjectStore(STORE_LEGACY_COLLECTIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CATEGORIES)) {
        db.createObjectStore(STORE_CATEGORIES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SUBGROUPS)) {
        const sgStore = db.createObjectStore(STORE_SUBGROUPS, { keyPath: 'id' });
        sgStore.createIndex('by_category', 'categoryId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_ENTRIES)) {
        const entryStore = db.createObjectStore(STORE_ENTRIES, { keyPath: 'id' });
        entryStore.createIndex('by_category', 'categoryId', { unique: false });
        entryStore.createIndex('by_surah_ayah', ['surah', 'ayah'], { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_QUIZ_SESSIONS)) {
        db.createObjectStore(STORE_QUIZ_SESSIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_MUSHAF_HIGHLIGHTS)) {
        db.createObjectStore(STORE_MUSHAF_HIGHLIGHTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_MUSHAF_PAGE_CACHE)) {
        db.createObjectStore(STORE_MUSHAF_PAGE_CACHE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_MUSHAF_CUSTOM_IMAGES)) {
        db.createObjectStore(STORE_MUSHAF_CUSTOM_IMAGES, { keyPath: 'page' });
      }
      if (!db.objectStoreNames.contains(STORE_PLANNER_TRACKS)) {
        db.createObjectStore(STORE_PLANNER_TRACKS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function txPromise<T>(
  storeName: string,
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = executor(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }),
  );
}

// === User Settings & Flags ===

export async function loadSettings(): Promise<UserSettings> {
  try {
    const stored = await txPromise<Partial<UserSettings> | undefined>(
      STORE_SETTINGS,
      'readonly',
      (store) => store.get('user_settings'),
    );
    const merged: UserSettings = {
      ...DEFAULT_SETTINGS,
      ...(stored ?? {}),
      theme: migrateLegacyTheme(stored?.theme),
      preferredFilterUnits:
        Array.isArray(stored?.preferredFilterUnits) && stored.preferredFilterUnits.length > 0
          ? stored.preferredFilterUnits
          : DEFAULT_SETTINGS.preferredFilterUnits,
    };
    return merged;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  try {
    localStorage.setItem(
      LS_PREFS_KEY,
      JSON.stringify({
        language: settings.language,
        theme: settings.theme,
        accentPreset: settings.accentPreset,
        cardDensity: settings.cardDensity,
        uiScale: settings.uiScale,
      }),
    );
  } catch {
    // Ignore storage quota errors in private browsing
  }
  await txPromise(STORE_SETTINGS, 'readwrite', (store) => store.put(settings, 'user_settings'));
}

export async function getMetaFlag<T>(key: string): Promise<T | undefined> {
  return txPromise<T | undefined>(STORE_SETTINGS, 'readonly', (store) => store.get(key));
}

export async function setMetaFlag<T>(key: string, value: T): Promise<void> {
  await txPromise(STORE_SETTINGS, 'readwrite', (store) => store.put(value, key));
}

// === Riwayat Cache & Custom Imports ===

export async function getCachedRiwaya(id: string): Promise<RiwayaDataset | undefined> {
  return txPromise<RiwayaDataset | undefined>(STORE_RIWAYAT, 'readonly', (store) => store.get(id));
}

export async function saveRiwayaToDb(dataset: RiwayaDataset): Promise<void> {
  await txPromise(STORE_RIWAYAT, 'readwrite', (store) => store.put(dataset));
}

export async function deleteRiwayaFromDb(id: string): Promise<void> {
  await txPromise(STORE_RIWAYAT, 'readwrite', (store) => store.delete(id));
}

export async function listCachedRiwayatMeta(): Promise<
  Array<{ id: string; isBuiltIn: boolean; verseCount: number; nameEn: string; nameAr: string }>
> {
  const all = await txPromise<RiwayaDataset[]>(STORE_RIWAYAT, 'readonly', (store) => store.getAll());
  return all.map((d) => ({
    id: d.meta.id,
    isBuiltIn: d.meta.isBuiltIn,
    verseCount: d.verses.length,
    nameEn: d.meta.nameEn,
    nameAr: d.meta.nameAr,
  }));
}

export async function getAllCustomRiwayat(): Promise<RiwayaDataset[]> {
  const all = await txPromise<RiwayaDataset[]>(STORE_RIWAYAT, 'readonly', (store) => store.getAll());
  return all.filter((d) => !d.meta.isBuiltIn);
}

// === Phase 2 Notebook: Categories, Subgroups & Saved Entries ===

export async function getAllCategories(): Promise<NotebookCategory[]> {
  const rows = await txPromise<NotebookCategory[]>(STORE_CATEGORIES, 'readonly', (s) => s.getAll());
  return rows.sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
}

export async function putCategory(cat: NotebookCategory): Promise<void> {
  await txPromise(STORE_CATEGORIES, 'readwrite', (s) => s.put(cat));
}

export async function putCategoriesBatch(cats: NotebookCategory[]): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_CATEGORIES, 'readwrite');
    const store = tx.objectStore(STORE_CATEGORIES);
    for (const c of cats) store.put(c);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteCategoryCascade(categoryId: string): Promise<void> {
  const db = await openDb();
  const [subgroups, entries] = await Promise.all([getAllSubgroups(), getAllSavedEntries()]);
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_CATEGORIES, STORE_SUBGROUPS, STORE_ENTRIES], 'readwrite');
    tx.objectStore(STORE_CATEGORIES).delete(categoryId);
    const sgStore = tx.objectStore(STORE_SUBGROUPS);
    for (const sg of subgroups) {
      if (sg.categoryId === categoryId) sgStore.delete(sg.id);
    }
    const enStore = tx.objectStore(STORE_ENTRIES);
    for (const en of entries) {
      if (en.categoryId === categoryId) enStore.delete(en.id);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllSubgroups(): Promise<NotebookSubgroup[]> {
  const rows = await txPromise<NotebookSubgroup[]>(STORE_SUBGROUPS, 'readonly', (s) => s.getAll());
  return rows.sort((a, b) => a.createdAt - b.createdAt);
}

export async function putSubgroup(sg: NotebookSubgroup): Promise<void> {
  await txPromise(STORE_SUBGROUPS, 'readwrite', (s) => s.put(sg));
}

export async function deleteSubgroupCascade(subgroupId: string, deleteEntries = false): Promise<void> {
  const db = await openDb();
  const entries = await getAllSavedEntries();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_SUBGROUPS, STORE_ENTRIES], 'readwrite');
    tx.objectStore(STORE_SUBGROUPS).delete(subgroupId);
    const enStore = tx.objectStore(STORE_ENTRIES);
    for (const en of entries) {
      if (en.subgroupId === subgroupId) {
        if (deleteEntries) {
          enStore.delete(en.id);
        } else {
          enStore.put({ ...en, subgroupId: null, updatedAt: Date.now() });
        }
      }
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllSavedEntries(): Promise<SavedVerseEntry[]> {
  const rows = await txPromise<SavedVerseEntry[]>(STORE_ENTRIES, 'readonly', (s) => s.getAll());
  // Always enforce canonical Quran ordering (surah ASC, ayah ASC)
  return rows.sort((a, b) => (a.surah !== b.surah ? a.surah - b.surah : a.ayah - b.ayah));
}

export async function putSavedEntry(entry: SavedVerseEntry): Promise<void> {
  await txPromise(STORE_ENTRIES, 'readwrite', (s) => s.put(entry));
}

export async function putSavedEntriesBatch(entries: SavedVerseEntry[]): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_ENTRIES, 'readwrite');
    const store = tx.objectStore(STORE_ENTRIES);
    for (const e of entries) store.put(e);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteSavedEntry(entryId: string): Promise<void> {
  await txPromise(STORE_ENTRIES, 'readwrite', (s) => s.delete(entryId));
}

// === Quiz Sessions History & Streaks ===

export async function getAllQuizSessions(): Promise<QuizSessionRecord[]> {
  const rows = await txPromise<QuizSessionRecord[]>(STORE_QUIZ_SESSIONS, 'readonly', (s) =>
    s.getAll(),
  );
  return rows.sort((a, b) => b.timestamp - a.timestamp);
}

export async function saveQuizSession(session: QuizSessionRecord): Promise<void> {
  await txPromise(STORE_QUIZ_SESSIONS, 'readwrite', (s) => s.put(session));
}

export async function deleteQuizSession(id: string): Promise<void> {
  await txPromise(STORE_QUIZ_SESSIONS, 'readwrite', (s) => s.delete(id));
}

export async function clearAllQuizSessions(): Promise<void> {
  await txPromise(STORE_QUIZ_SESSIONS, 'readwrite', (s) => s.clear());
}

// === Mushaf Word & Verse Highlights (Synced via Supabase Cloud Sync) ===

export async function getAllMushafHighlights(): Promise<MushafHighlightRecord[]> {
  const rows = await txPromise<MushafHighlightRecord[]>(
    STORE_MUSHAF_HIGHLIGHTS,
    'readonly',
    (s) => s.getAll(),
  );
  return rows.sort((a, b) => (a.surah !== b.surah ? a.surah - b.surah : a.ayah - b.ayah));
}

export async function putMushafHighlight(rec: MushafHighlightRecord): Promise<void> {
  await txPromise(STORE_MUSHAF_HIGHLIGHTS, 'readwrite', (s) => s.put(rec));
}

export async function deleteMushafHighlight(id: string): Promise<void> {
  await txPromise(STORE_MUSHAF_HIGHLIGHTS, 'readwrite', (s) => s.delete(id));
}

export async function replaceAllMushafHighlights(records: MushafHighlightRecord[]): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_MUSHAF_HIGHLIGHTS, 'readwrite');
    const store = tx.objectStore(STORE_MUSHAF_HIGHLIGHTS);
    store.clear();
    for (const r of records) store.put(r);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// === Mushaf 604-Page Asset Cache (Offline Lazy Loading) ===

export async function getCachedMushafAsset<T = unknown>(key: string): Promise<T | null> {
  try {
    const row = await txPromise<{ key: string; value: T; cachedAt: number } | undefined>(
      STORE_MUSHAF_PAGE_CACHE,
      'readonly',
      (s) => s.get(key),
    );
    return row ? row.value : null;
  } catch {
    return null;
  }
}

export async function putCachedMushafAsset<T = unknown>(key: string, value: T): Promise<void> {
  try {
    await txPromise(STORE_MUSHAF_PAGE_CACHE, 'readwrite', (s) =>
      s.put({ key, value, cachedAt: Date.now() }),
    );
  } catch {
    // Non-fatal cache write failure
  }
}

// === Private Custom Local 604-Page Image Pack (Device-Only, Never Synced) ===

export interface CustomMushafPageImage {
  page: number;
  blob: Blob;
  mime: string;
  name: string;
  importedAt: number;
}

export async function getCustomMushafPageImage(page: number): Promise<CustomMushafPageImage | null> {
  const row = await txPromise<CustomMushafPageImage | undefined>(
    STORE_MUSHAF_CUSTOM_IMAGES,
    'readonly',
    (s) => s.get(page),
  );
  return row ?? null;
}

export async function putCustomMushafPageImagesBatch(
  items: CustomMushafPageImage[],
): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_MUSHAF_CUSTOM_IMAGES, 'readwrite');
    const store = tx.objectStore(STORE_MUSHAF_CUSTOM_IMAGES);
    for (const item of items) store.put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listCustomMushafImagePages(): Promise<number[]> {
  try {
    const keys = await txPromise<IDBValidKey[]>(
      STORE_MUSHAF_CUSTOM_IMAGES,
      'readonly',
      (s) => s.getAllKeys(),
    );
    return keys.map((k) => Number(k)).filter((n) => Number.isInteger(n) && n >= 1 && n <= 604).sort((a, b) => a - b);
  } catch {
    return [];
  }
}

export async function clearCustomMushafImages(): Promise<void> {
  await txPromise(STORE_MUSHAF_CUSTOM_IMAGES, 'readwrite', (s) => s.clear());
}

// === Smart Quran Reading, Hifz & Revision Planner Tracks (Synced via Supabase Cloud Sync) ===

export async function getAllPlannerTracks(): Promise<PlannerTrack[]> {
  const rows = await txPromise<PlannerTrack[]>(STORE_PLANNER_TRACKS, 'readonly', (s) =>
    s.getAll(),
  );
  return rows.sort((a, b) => a.createdAt - b.createdAt);
}

export async function putPlannerTrack(track: PlannerTrack): Promise<void> {
  await txPromise(STORE_PLANNER_TRACKS, 'readwrite', (s) => s.put(track));
}

export async function deletePlannerTrack(id: string): Promise<void> {
  await txPromise(STORE_PLANNER_TRACKS, 'readwrite', (s) => s.delete(id));
}

export async function replaceAllPlannerTracks(tracks: PlannerTrack[]): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PLANNER_TRACKS, 'readwrite');
    const store = tx.objectStore(STORE_PLANNER_TRACKS);
    store.clear();
    for (const tr of tracks) store.put(tr);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Atomically replaces all notebook data (used for Backup "Replace All" import).
 */
export async function replaceAllNotebookData(
  categories: NotebookCategory[],
  subgroups: NotebookSubgroup[],
  entries: SavedVerseEntry[],
): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_CATEGORIES, STORE_SUBGROUPS, STORE_ENTRIES], 'readwrite');
    const cStore = tx.objectStore(STORE_CATEGORIES);
    const sStore = tx.objectStore(STORE_SUBGROUPS);
    const eStore = tx.objectStore(STORE_ENTRIES);
    cStore.clear();
    sStore.clear();
    eStore.clear();
    for (const c of categories) cStore.put(c);
    for (const s of subgroups) sStore.put(s);
    for (const e of entries) eStore.put(e);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Full Factory Reset: atomically clears all user data (settings, notebook categories,
 * subgroups, saved verses, quiz sessions, custom imported Riwayat, and Gist sync config)
 * without calling indexedDB.deleteDatabase() (avoids browser onblocked deadlocks) and
 * without wiping the Service Worker offline app shell or built-in KFGQPC Riwayat cache.
 */
export async function factoryResetAllStorage(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(
        [
          STORE_SETTINGS,
          STORE_LEGACY_COLLECTIONS,
          STORE_CATEGORIES,
          STORE_SUBGROUPS,
          STORE_ENTRIES,
          STORE_QUIZ_SESSIONS,
          STORE_MUSHAF_HIGHLIGHTS,
          STORE_MUSHAF_CUSTOM_IMAGES,
          STORE_PLANNER_TRACKS,
          STORE_RIWAYAT,
        ],
        'readwrite',
      );
      tx.objectStore(STORE_SETTINGS).clear();
      tx.objectStore(STORE_LEGACY_COLLECTIONS).clear();
      tx.objectStore(STORE_CATEGORIES).clear();
      tx.objectStore(STORE_SUBGROUPS).clear();
      tx.objectStore(STORE_ENTRIES).clear();
      tx.objectStore(STORE_QUIZ_SESSIONS).clear();
      tx.objectStore(STORE_MUSHAF_HIGHLIGHTS).clear();
      tx.objectStore(STORE_MUSHAF_CUSTOM_IMAGES).clear();
      tx.objectStore(STORE_PLANNER_TRACKS).clear();

      // Remove only custom user-imported Riwayat; keep built-in KFGQPC Riwayat cached for offline use
      const riwayatStore = tx.objectStore(STORE_RIWAYAT);
      const cursorReq = riwayatStore.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (!cursor) return;
        const val = cursor.value as RiwayaDataset | undefined;
        if (val?.meta && !val.meta.isBuiltIn) {
          cursor.delete();
        }
        cursor.continue();
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Factory reset transaction aborted'));
    });
  } catch {
    // Fallback if DB wasn't initialized yet
  }

  try {
    localStorage.removeItem(LS_PREFS_KEY);
    localStorage.removeItem('tathbit_gist_sync_config_v1');
    localStorage.removeItem('tathbit_gist_sync_v1');
    localStorage.removeItem('tathbit_sync_meta_v1');
  } catch {
    // ignore
  }
}

/**
 * Reads any legacy Phase 1 collections once for migration if present.
 */
export async function getLegacyCollections(): Promise<
  Array<{
    id: string;
    title: string;
    category: string;
    color: string;
    description: string;
    entries: Array<{
      id: string;
      surah: number;
      ayah: number;
      riwayaId: string;
      verseText: string;
      page: number;
      juz: number;
      hizb: number;
      hizbQuarter: number;
      hafsRef?: string;
      note: string;
      addedAt: number;
    }>;
    createdAt: number;
    updatedAt: number;
  }>
> {
  try {
    return await txPromise(STORE_LEGACY_COLLECTIONS, 'readonly', (s) => s.getAll());
  } catch {
    return [];
  }
}
