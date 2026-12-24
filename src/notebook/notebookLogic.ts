import type {
  BackupImportMode,
  Language,
  NotebookBackupPayload,
  NotebookCategory,
  NotebookFilterState,
  NotebookSubgroup,
  QuranVerse,
  SavedVerseEntry,
} from '../types/quran.ts';
import {
  DEFAULT_CATEGORY_I18N,
  type DefaultCategoryId,
} from '../i18n/defaultCategoryNames.ts';

export const HARMONIOUS_PALETTE = [
  '#059669', // Emerald
  '#4338ca', // Indigo
  '#b45309', // Amber Gold
  '#0f766e', // Teal
  '#dc2626', // Coral Red
  '#7c3aed', // Violet
  '#475569', // Slate
  '#15803d', // Forest Green
  '#0369a1', // Deep Sky
  '#be185d', // Rose Plum
  '#9a3412', // Burnt Sienna
  '#6d28d9', // Royal Purple
] as const;

export const ICON_SUGGESTIONS = ['✦', '◈', '❖', '⚡', '⚑', '⚖', '❋', '★', '📖', '🧭'] as const;

export function createDefaultCategories(now = Date.now()): NotebookCategory[] {
  return [
    {
      id: 'cat-names-attributes',
      isDefault: true,
      nameEn: 'Names & Attributes of Allah',
      nameAr: 'أسماء الله وصفاته',
      descriptionEn: 'Verse endings and divine names such as Alimun Hakim, Ghafurun Rahim.',
      descriptionAr: 'فواصل الآيات وأسماء الله الحسنى مثل: عليم حكيم، غفور رحيم.',
      color: '#059669',
      icon: '✦',
      order: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-verb-endings',
      isDefault: true,
      nameEn: 'Verb Endings & Grammar',
      nameAr: 'نهايات الأفعال والنحو',
      descriptionEn: "Verb person shifts (ya'lamun vs. ta'lamun), singular/plural, and grammatical endings.",
      descriptionAr: 'تبدّل صيغ الأفعال (يعلمون / تعلمون)، والإفراد والجمع، والفروق النحوية.',
      color: '#4338ca',
      icon: '◈',
      order: 2,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-prophets-stories',
      isDefault: true,
      nameEn: 'Prophets & Stories',
      nameAr: 'الأنبياء والقصص',
      descriptionEn: 'Names of prophets, recurring dialogues, and parallel narrative structures.',
      descriptionAr: 'أسماء الأنبياء، والحوارات المتكررة، والقصص القرآني المتشابه.',
      color: '#b45309',
      icon: '❖',
      order: 3,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-openings-transitions',
      isDefault: true,
      nameEn: 'Verse Openings & Transitions',
      nameAr: 'بدايات الآيات والروابط',
      descriptionEn: 'Recurring openings and connectors such as Wa idh qala, Ya ayyuha alladhina amanu.',
      descriptionAr: 'فواتح الآيات والروابط المتكررة مثل: وإذ قال، يا أيها الذين آمنوا.',
      color: '#0f766e',
      icon: '🧭',
      order: 4,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-high-confusion',
      isDefault: true,
      nameEn: 'High-Confusion Verses',
      nameAr: 'مواضع الاشتباه الدقيقة',
      descriptionEn: 'Nearly identical verses differing by only 1–2 words or particles.',
      descriptionAr: 'آيات شبه متطابقة تختلف في كلمة أو كلمتين أو حرف واحد.',
      color: '#dc2626',
      icon: '⚡',
      order: 5,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-hereafter-warnings',
      isDefault: true,
      nameEn: 'Hereafter, Paradise & Warnings',
      nameAr: 'الآخرة والجنة والإنذار',
      descriptionEn: 'Parallel descriptions of the Hereafter, Paradise, and warnings with subtle differences.',
      descriptionAr: 'أوصاف متقاربة للآخرة والجنة والنار والإنذار مع فروق دقيقة.',
      color: '#7c3aed',
      icon: '❋',
      order: 6,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-parables-oaths',
      isDefault: true,
      nameEn: 'Parables, Oaths & Commands',
      nameAr: 'الأمثال والأقسام والأوامر',
      descriptionEn: 'Quranic parables, divine oaths, rulings, and recurring commands.',
      descriptionAr: 'الأمثال القرآنية، والأقسام، والأوامر والتكاليف المتشابهة.',
      color: '#475569',
      icon: '⚖',
      order: 7,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function getCategoryDisplayName(cat: NotebookCategory, lang: Language): string {
  const defEn = DEFAULT_CATEGORY_I18N.en[cat.id as DefaultCategoryId];
  const defLocalized = DEFAULT_CATEGORY_I18N[lang]?.[cat.id as DefaultCategoryId];
  // If this is an unmodified built-in default category, localize it cleanly into all 17 languages!
  if (cat.isDefault && defEn && defLocalized && cat.nameEn.trim() === defEn.name) {
    return defLocalized.name;
  }
  if (lang === 'ar' || lang === 'ur' || lang === 'fa') {
    return cat.nameAr.trim() || cat.nameEn.trim();
  }
  return cat.nameEn.trim() || cat.nameAr.trim();
}

export function getCategoryDisplayDesc(cat: NotebookCategory, lang: Language): string {
  const defEn = DEFAULT_CATEGORY_I18N.en[cat.id as DefaultCategoryId];
  const defLocalized = DEFAULT_CATEGORY_I18N[lang]?.[cat.id as DefaultCategoryId];
  if (cat.isDefault && defEn && defLocalized && cat.descriptionEn.trim() === defEn.desc) {
    return defLocalized.desc;
  }
  if (lang === 'ar' || lang === 'ur' || lang === 'fa') {
    return cat.descriptionAr.trim() || cat.descriptionEn.trim();
  }
  return cat.descriptionEn.trim() || cat.descriptionAr.trim();
}

/**
 * Strictly canonical Quran ordering: surah ASC, ayah ASC.
 * Never sorts by insertion time.
 */
export function sortEntriesCanonically<T extends { surah: number; ayah: number; categoryId?: string }>(
  entries: readonly T[],
): T[] {
  return [...entries].sort((a, b) => {
    if (a.surah !== b.surah) return a.surah - b.surah;
    if (a.ayah !== b.ayah) return a.ayah - b.ayah;
    return (a.categoryId ?? '').localeCompare(b.categoryId ?? '');
  });
}

export function makeDuplicateKey(
  surah: number,
  ayah: number,
  categoryId: string,
  subgroupId: string | null,
): string {
  return `${surah}:${ayah}::${categoryId}::${subgroupId ?? ''}`;
}

export interface AddVersesInputItem {
  verse: QuranVerse;
  riwayaId: string;
  note?: string;
  matchedTerm?: string;
  highlightedWordIndices?: number[];
}

export interface AddVersesResult {
  nextEntries: SavedVerseEntry[];
  addedEntries: SavedVerseEntry[];
  addedCount: number;
  skippedCount: number;
}

/**
 * Adds one or many verses to a target (categoryId, subgroupId) with strict duplicate protection
 * and canonical Quran sorting.
 */
export function addVersesWithDuplicateGuard(
  existingEntries: readonly SavedVerseEntry[],
  items: readonly AddVersesInputItem[],
  categoryId: string,
  subgroupId: string | null,
): AddVersesResult {
  const existingKeys = new Set(
    existingEntries.map((e) => makeDuplicateKey(e.surah, e.ayah, e.categoryId, e.subgroupId)),
  );

  const now = Date.now();
  const addedEntries: SavedVerseEntry[] = [];
  let skippedCount = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const key = makeDuplicateKey(item.verse.surah, item.verse.ayah, categoryId, subgroupId);
    if (existingKeys.has(key)) {
      skippedCount++;
      continue;
    }
    existingKeys.add(key);

    const entry: SavedVerseEntry = {
      id: `ent-${now.toString(36)}-${i.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      surah: item.verse.surah,
      ayah: item.verse.ayah,
      riwayaId: item.riwayaId,
      verseTextSnapshot: item.verse.text,
      page: item.verse.page,
      ...(item.verse.pageEnd ? { pageEnd: item.verse.pageEnd } : {}),
      juz: item.verse.juz,
      hizb: item.verse.hizb,
      hizbQuarter: item.verse.hizbQuarter,
      ...(item.verse.hafsRef ? { hafsRef: item.verse.hafsRef } : {}),
      categoryId,
      subgroupId,
      note: (item.note ?? '').trim(),
      ...(item.matchedTerm?.trim() ? { matchedTerm: item.matchedTerm.trim() } : {}),
      ...(item.highlightedWordIndices && item.highlightedWordIndices.length > 0
        ? { highlightedWordIndices: [...new Set(item.highlightedWordIndices)].sort((a, b) => a - b) }
        : {}),
      createdAt: now,
      updatedAt: now,
    };
    addedEntries.push(entry);
  }

  const nextEntries = sortEntriesCanonically([...existingEntries, ...addedEntries]);
  return {
    nextEntries,
    addedEntries,
    addedCount: addedEntries.length,
    skippedCount,
  };
}

export const EMPTY_NOTEBOOK_FILTERS: NotebookFilterState = {
  surahs: [],
  pageFrom: null,
  pageTo: null,
  hizbFrom: null,
  hizbTo: null,
  noteQuery: '',
};

/**
 * Filters notebook entries by category, subgroup, Surahs, Madani page range, Hizb range,
 * and optional note/term search — always returning canonically sorted entries.
 */
export function filterNotebookEntries(
  entries: readonly SavedVerseEntry[],
  selectedCategoryId: string | 'ALL',
  selectedSubgroupFilter: 'ALL' | 'NONE' | string,
  filters: NotebookFilterState,
  resolveEffectiveMeta?: (e: SavedVerseEntry) => { page: number; pageEnd?: number; hizb: number },
): SavedVerseEntry[] {
  const q = filters.noteQuery.trim().toLowerCase();

  const filtered = entries.filter((e) => {
    if (selectedCategoryId !== 'ALL' && e.categoryId !== selectedCategoryId) {
      return false;
    }
    if (selectedCategoryId !== 'ALL') {
      if (selectedSubgroupFilter === 'NONE' && e.subgroupId !== null) return false;
      if (
        selectedSubgroupFilter !== 'ALL' &&
        selectedSubgroupFilter !== 'NONE' &&
        e.subgroupId !== selectedSubgroupFilter
      ) {
        return false;
      }
    }
    if (filters.surahs.length > 0 && !filters.surahs.includes(e.surah)) {
      return false;
    }

    const eff = resolveEffectiveMeta ? resolveEffectiveMeta(e) : e;
    if (filters.pageFrom !== null && (eff.pageEnd ?? eff.page) < filters.pageFrom) {
      return false;
    }
    if (filters.pageTo !== null && eff.page > filters.pageTo) {
      return false;
    }
    if (filters.hizbFrom !== null && eff.hizb < filters.hizbFrom) {
      return false;
    }
    if (filters.hizbTo !== null && eff.hizb > filters.hizbTo) {
      return false;
    }

    if (q) {
      const hay = `${e.note} ${e.matchedTerm ?? ''} ${e.surah}:${e.ayah}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  return sortEntriesCanonically(filtered);
}

/**
 * Builds a complete, canonically sorted JSON backup payload.
 */
export function buildBackupPayload(
  categories: readonly NotebookCategory[],
  subgroups: readonly NotebookSubgroup[],
  entries: readonly SavedVerseEntry[],
): NotebookBackupPayload {
  return {
    schemaVersion: 2,
    app: 'Tathbit',
    exportedAt: new Date().toISOString(),
    categories: [...categories].sort((a, b) => a.order - b.order || a.createdAt - b.createdAt),
    subgroups: [...subgroups].sort((a, b) => a.createdAt - b.createdAt),
    entries: sortEntriesCanonically(entries),
  };
}

export interface BackupImportResult {
  categories: NotebookCategory[];
  subgroups: NotebookSubgroup[];
  entries: SavedVerseEntry[];
  stats: {
    addedCategories: number;
    addedSubgroups: number;
    addedEntries: number;
    skippedDuplicates: number;
  };
}

function validateBackupShape(raw: unknown): NotebookBackupPayload {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Backup file must be a JSON object.');
  }
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.categories) || !Array.isArray(obj.entries)) {
    throw new Error('Invalid backup format: missing "categories" or "entries" array.');
  }

  const now = Date.now();
  const categories: NotebookCategory[] = obj.categories.map((c: Record<string, unknown>, idx: number) => {
    const id = String(c.id ?? '').trim();
    if (!id) throw new Error(`Category at index ${idx} is missing an id.`);
    return {
      id,
      isDefault: Boolean(c.isDefault),
      nameEn: String(c.nameEn ?? c.nameAr ?? 'Untitled'),
      nameAr: String(c.nameAr ?? c.nameEn ?? 'بدون اسم'),
      descriptionEn: String(c.descriptionEn ?? ''),
      descriptionAr: String(c.descriptionAr ?? ''),
      ...(c.note ? { note: String(c.note) } : {}),
      color: String(c.color ?? '#059669'),
      icon: String(c.icon ?? '✦'),
      order: Number.isFinite(Number(c.order)) ? Number(c.order) : idx + 1,
      createdAt: Number(c.createdAt) || now,
      updatedAt: Number(c.updatedAt) || now,
    };
  });

  const catIds = new Set(categories.map((c) => c.id));

  const subgroups: NotebookSubgroup[] = (Array.isArray(obj.subgroups) ? obj.subgroups : [])
    .map((s: Record<string, unknown>, idx: number) => {
      const id = String(s.id ?? '').trim();
      const categoryId = String(s.categoryId ?? '').trim();
      if (!id || !categoryId) throw new Error(`Subgroup at index ${idx} is missing id or categoryId.`);
      return {
        id,
        categoryId,
        name: String(s.name ?? 'Subgroup'),
        description: String(s.description ?? ''),
        ...(s.note ? { note: String(s.note) } : {}),
        createdAt: Number(s.createdAt) || now,
        updatedAt: Number(s.updatedAt) || now,
      };
    })
    .filter((s) => catIds.has(s.categoryId));

  const sgIds = new Set(subgroups.map((s) => s.id));

  const entries: SavedVerseEntry[] = obj.entries
    .map((e: Record<string, unknown>, idx: number) => {
      const surah = Number(e.surah);
      const ayah = Number(e.ayah);
      const categoryId = String(e.categoryId ?? '').trim();
      if (!Number.isInteger(surah) || surah < 1 || surah > 114 || !Number.isInteger(ayah) || ayah < 1) {
        throw new Error(`Invalid surah/ayah at entry index ${idx}.`);
      }
      const rawSg = e.subgroupId ? String(e.subgroupId) : null;
      return {
        id: String(e.id ?? `imp-${now.toString(36)}-${idx}`),
        surah,
        ayah,
        riwayaId: String(e.riwayaId ?? 'hafs'),
        verseTextSnapshot: String(e.verseTextSnapshot ?? ''),
        page: Math.min(604, Math.max(1, Number(e.page) || 1)),
        ...(e.pageEnd ? { pageEnd: Number(e.pageEnd) } : {}),
        juz: Math.min(30, Math.max(1, Number(e.juz) || 1)),
        hizb: Math.min(60, Math.max(1, Number(e.hizb) || 1)),
        hizbQuarter: Math.min(4, Math.max(1, Number(e.hizbQuarter) || 1)),
        ...(e.hafsRef ? { hafsRef: String(e.hafsRef) } : {}),
        categoryId,
        subgroupId: rawSg && sgIds.has(rawSg) ? rawSg : null,
        note: String(e.note ?? ''),
        ...(e.matchedTerm ? { matchedTerm: String(e.matchedTerm) } : {}),
        ...(Array.isArray(e.highlightedWordIndices)
          ? {
              highlightedWordIndices: e.highlightedWordIndices
                .map(Number)
                .filter((n) => Number.isInteger(n) && n >= 0),
            }
          : {}),
        createdAt: Number(e.createdAt) || now,
        updatedAt: Number(e.updatedAt) || now,
      };
    })
    .filter((e) => catIds.has(e.categoryId));

  return {
    schemaVersion: 2,
    app: 'Tathbit',
    exportedAt: String(obj.exportedAt ?? new Date().toISOString()),
    categories,
    subgroups,
    entries: sortEntriesCanonically(entries),
  };
}

/**
 * Applies a JSON backup import in either "merge" (with duplicate protection) or "replace" mode.
 * Output entries are ALWAYS canonically sorted (surah ASC, ayah ASC).
 */
export function applyBackupImport(
  rawJson: unknown,
  mode: BackupImportMode,
  current: {
    categories: readonly NotebookCategory[];
    subgroups: readonly NotebookSubgroup[];
    entries: readonly SavedVerseEntry[];
  },
): BackupImportResult {
  const incoming = validateBackupShape(rawJson);

  if (mode === 'replace') {
    // Also deduplicate incoming entries defensively
    const seen = new Set<string>();
    const deduped: SavedVerseEntry[] = [];
    let skipped = 0;
    for (const e of incoming.entries) {
      const k = makeDuplicateKey(e.surah, e.ayah, e.categoryId, e.subgroupId);
      if (seen.has(k)) {
        skipped++;
        continue;
      }
      seen.add(k);
      deduped.push(e);
    }
    return {
      categories: incoming.categories,
      subgroups: incoming.subgroups,
      entries: sortEntriesCanonically(deduped),
      stats: {
        addedCategories: incoming.categories.length,
        addedSubgroups: incoming.subgroups.length,
        addedEntries: deduped.length,
        skippedDuplicates: skipped,
      },
    };
  }

  // Merge mode: preserve existing items, add new categories/subgroups, skip duplicate verse assignments
  const catMap = new Map(current.categories.map((c) => [c.id, c]));
  let addedCategories = 0;
  for (const c of incoming.categories) {
    if (!catMap.has(c.id)) {
      catMap.set(c.id, c);
      addedCategories++;
    }
  }

  const sgMap = new Map(current.subgroups.map((s) => [s.id, s]));
  let addedSubgroups = 0;
  for (const s of incoming.subgroups) {
    if (!sgMap.has(s.id) && catMap.has(s.categoryId)) {
      sgMap.set(s.id, s);
      addedSubgroups++;
    }
  }

  const existingKeys = new Set(
    current.entries.map((e) => makeDuplicateKey(e.surah, e.ayah, e.categoryId, e.subgroupId)),
  );
  const mergedEntries = [...current.entries];
  let addedEntries = 0;
  let skippedDuplicates = 0;

  for (const e of incoming.entries) {
    if (!catMap.has(e.categoryId)) continue;
    const validSg = e.subgroupId && sgMap.has(e.subgroupId) ? e.subgroupId : null;
    const key = makeDuplicateKey(e.surah, e.ayah, e.categoryId, validSg);
    if (existingKeys.has(key)) {
      skippedDuplicates++;
      continue;
    }
    existingKeys.add(key);
    mergedEntries.push({ ...e, subgroupId: validSg });
    addedEntries++;
  }

  return {
    categories: [...catMap.values()].sort((a, b) => a.order - b.order || a.createdAt - b.createdAt),
    subgroups: [...sgMap.values()].sort((a, b) => a.createdAt - b.createdAt),
    entries: sortEntriesCanonically(mergedEntries),
    stats: {
      addedCategories,
      addedSubgroups,
      addedEntries,
      skippedDuplicates,
    },
  };
}
