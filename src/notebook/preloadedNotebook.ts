import type {
  Language,
  NotebookCategory,
  NotebookSubgroup,
  QuranVerse,
  SavedVerseEntry,
} from '../types/quran';
import { createDefaultCategories } from './notebookLogic';

export interface PreloadedSubgroupChildRaw {
  id: string;
  nameAr: string;
  count: number;
}

export interface PreloadedSubgroupRaw {
  id: string;
  categoryId: string;
  nameAr: string;
  meaningEn?: string;
  count: number;
  children?: PreloadedSubgroupChildRaw[];
}

export interface PreloadedEntryRaw {
  surah: number;
  ayah: number;
  categoryId: string;
  subgroupId: string;
  subVariantId?: string;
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

const BUILTIN_PRELOADED_RIWAYAT = new Set([
  'hafs',
  'warsh',
  'qalun',
  'shubah',
  'duri',
  'susi',
  'bazzi',
  'qunbul',
]);

const cachedByRiwaya = new Map<string, PreloadedMutashabihatRaw>();
const inflightByRiwaya = new Map<string, Promise<PreloadedMutashabihatRaw>>();

/**
 * Fetches the pre-computed static Mutashabihat JSON specifically generated for the active Riwaya
 * (falls back to `hafs` only for custom user-imported Riwayat). Cached in memory + SW offline cache.
 */
export async function fetchPreloadedMutashabihatRaw(
  riwayaId: string,
): Promise<PreloadedMutashabihatRaw> {
  const targetId = BUILTIN_PRELOADED_RIWAYAT.has(riwayaId) ? riwayaId : 'hafs';
  const cached = cachedByRiwaya.get(targetId);
  if (cached) return cached;
  const inflight = inflightByRiwaya.get(targetId);
  if (inflight) return inflight;

  const p = fetch(`./data/preloaded-mutashabihat/${targetId}.json?v=3`)
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as PreloadedMutashabihatRaw;
      cachedByRiwaya.set(targetId, json);
      return json;
    })
    .finally(() => {
      inflightByRiwaya.delete(targetId);
    });

  inflightByRiwaya.set(targetId, p);
  return p;
}

/**
 * Projects the active Riwaya's pre-computed static JSON into standard Notebook structures.
 * Subgroup pills stay compact with Arabic text only (meaning is stored in `description` for tooltip/subtitle,
 * with zero bulky transliteration). Never recomputes Mutashabihat in the browser!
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
    subgroups.push({
      id: sg.id,
      categoryId: sg.categoryId,
      name: sg.nameAr,
      description: lang === 'ar' ? '' : (sg.meaningEn ?? ''),
      ...(sg.children && sg.children.length > 1 ? { children: sg.children } : {}),
      createdAt: 0,
      updatedAt: 0,
    });
  }

  const entries: SavedVerseEntry[] = [];
  for (const e of raw.entries) {
    if (!activeSgIds.has(e.subgroupId)) continue;
    const v = verseLookup?.get(`${e.surah}:${e.ayah}`);
    entries.push({
      id: `pre:${raw.generatedFrom}:${e.subgroupId}:${e.surah}:${e.ayah}`,
      surah: e.surah,
      ayah: e.ayah,
      riwayaId: raw.generatedFrom || 'hafs',
      categoryId: e.categoryId,
      subgroupId: e.subgroupId,
      ...(e.subVariantId ? { subVariantId: e.subVariantId } : {}),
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
