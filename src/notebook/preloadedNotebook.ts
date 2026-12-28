import type {
  Language,
  NotebookCategory,
  NotebookSubgroup,
  QuranVerse,
  SavedVerseEntry,
} from '../types/quran';
import { createDefaultCategories } from './notebookLogic';

export interface PreloadedSubgroupRaw {
  id: string;
  categoryId: string;
  name: string;
  nameEn: string;
  nameAr: string;
  count: number;
}

export interface PreloadedEntryRaw {
  surah: number;
  ayah: number;
  categoryId: string;
  subgroupId: string;
  highlightedWordIndices?: number[];
}

export interface PreloadedMutashabihatRaw {
  schemaVersion: number;
  generatedFrom: string;
  categories: string[];
  subgroups: PreloadedSubgroupRaw[];
  entries: PreloadedEntryRaw[];
}

export interface LoadedPreloadedNotebook {
  categories: NotebookCategory[];
  subgroups: NotebookSubgroup[];
  entries: SavedVerseEntry[];
  rawSubgroups: PreloadedSubgroupRaw[];
}

let cachedRaw: PreloadedMutashabihatRaw | null = null;
let inflightPromise: Promise<PreloadedMutashabihatRaw> | null = null;

export async function fetchPreloadedMutashabihatRaw(): Promise<PreloadedMutashabihatRaw> {
  if (cachedRaw) return cachedRaw;
  if (inflightPromise) return inflightPromise;

  inflightPromise = fetch('./data/preloaded-mutashabihat.json')
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as PreloadedMutashabihatRaw;
      cachedRaw = json;
      return json;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

/**
 * Projects the pre-computed static JSON into standard NotebookCategory / NotebookSubgroup /
 * SavedVerseEntry structures (localized subgroup titles, respecting user-hidden subgroups).
 * Never recomputes Mutashabihat in the browser!
 */
export function buildPreloadedNotebookView(
  raw: PreloadedMutashabihatRaw,
  lang: Language,
  hiddenSubgroupIds: readonly string[],
  verseLookup?: Map<string, QuranVerse>,
): LoadedPreloadedNotebook {
  const hiddenSet = new Set(hiddenSubgroupIds);
  const baseCats = createDefaultCategories(0);
  const includedCatSet = new Set(raw.categories);
  const categories = baseCats.filter((c) => includedCatSet.has(c.id));

  const subgroups: NotebookSubgroup[] = [];
  const activeSgIds = new Set<string>();
  for (const sg of raw.subgroups) {
    if (hiddenSet.has(sg.id)) continue;
    activeSgIds.add(sg.id);
    const displayName =
      lang === 'ar' || lang === 'ur' || lang === 'fa'
        ? sg.nameAr
        : `${sg.nameAr} · ${sg.nameEn}`;
    subgroups.push({
      id: sg.id,
      categoryId: sg.categoryId,
      name: displayName,
      description: '',
      createdAt: 0,
      updatedAt: 0,
    });
  }

  const entries: SavedVerseEntry[] = [];
  for (const e of raw.entries) {
    if (!activeSgIds.has(e.subgroupId)) continue;
    const v = verseLookup?.get(`${e.surah}:${e.ayah}`);
    entries.push({
      id: `pre:${e.subgroupId}:${e.surah}:${e.ayah}`,
      surah: e.surah,
      ayah: e.ayah,
      riwayaId: raw.generatedFrom || 'hafs',
      categoryId: e.categoryId,
      subgroupId: e.subgroupId,
      note: '',
      highlightedWordIndices: e.highlightedWordIndices,
      verseTextSnapshot: v?.text ?? '',
      page: v?.page ?? 1,
      juz: v?.juz ?? 1,
      hizb: v?.hizb ?? 1,
      hizbQuarter: v?.hizbQuarter ?? 1,
      createdAt: 0,
      updatedAt: 0,
    });
  }

  return { categories, subgroups, entries, rawSubgroups: raw.subgroups };
}
