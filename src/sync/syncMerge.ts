import type {
  MushafHighlightRecord,
  NotebookCategory,
  NotebookSubgroup,
  PlannerTrack,
  QuizSessionRecord,
  SavedVerseEntry,
  SyncedPreferences,
  SyncTombstones,
  TathbitSyncPayload,
} from '../types/quran.ts';
import { makeDuplicateKey, sortEntriesCanonically } from '../notebook/notebookLogic.ts';

export function createEmptyTombstones(): SyncTombstones {
  return {
    categories: {},
    subgroups: {},
    entries: {},
    quizSessions: {},
    mushafHighlights: {},
    plannerTracks: {},
  };
}

function mergeTombstoneMaps(
  a: Record<string, number>,
  b: Record<string, number>,
): Record<string, number> {
  const out: Record<string, number> = { ...a };
  for (const [id, ts] of Object.entries(b)) {
    if (typeof ts === 'number' && Number.isFinite(ts)) {
      out[id] = Math.max(out[id] ?? 0, ts);
    }
  }
  return out;
}

function mergeByIdWithTombstones<T extends { id: string; updatedAt?: number; timestamp?: number }>(
  localList: readonly T[],
  remoteList: readonly T[],
  tombstones: Record<string, number>,
): T[] {
  const map = new Map<string, T>();
  const getTs = (item: T) => item.updatedAt ?? item.timestamp ?? 0;

  for (const item of localList) {
    map.set(item.id, item);
  }
  for (const item of remoteList) {
    const existing = map.get(item.id);
    if (!existing) {
      map.set(item.id, item);
    } else if (getTs(item) > getTs(existing)) {
      map.set(item.id, item);
    }
  }

  const kept: T[] = [];
  for (const item of map.values()) {
    const deletedAt = tombstones[item.id] ?? 0;
    // If deletedAt is newer than or equal to item's last edit, tombstone wins
    if (deletedAt > 0 && deletedAt >= getTs(item)) {
      continue;
    }
    kept.push(item);
  }
  return kept;
}

function cloneSyncedPreferences(p?: SyncedPreferences): SyncedPreferences | undefined {
  if (!p) return undefined;
  return {
    language: p.language,
    theme: p.theme,
    accentPreset: p.accentPreset,
    activeRiwayaId: p.activeRiwayaId,
    quranFontChoice: p.quranFontChoice,
    preferredFilterUnits: Array.isArray(p.preferredFilterUnits) ? [...p.preferredFilterUnits] : ['surah', 'page', 'juz', 'hizb'],
    displayName: typeof p.displayName === 'string' ? p.displayName : '',
    paperMode: Boolean(p.paperMode),
    updatedAt: typeof p.updatedAt === 'number' && Number.isFinite(p.updatedAt) ? p.updatedAt : 0,
  };
}

function mergePreferences(
  local?: SyncedPreferences,
  remote?: SyncedPreferences,
): SyncedPreferences | undefined {
  if (!local && !remote) return undefined;
  if (!local) return cloneSyncedPreferences(remote);
  if (!remote) return cloneSyncedPreferences(local);
  return remote.updatedAt > local.updatedAt
    ? cloneSyncedPreferences(remote)
    : cloneSyncedPreferences(local);
}

/**
 * Deterministic Smart Merge for Tathbit Cloud Sync (Supabase):
 * - Respects restoreEpoch: if one side restored an older version, its higher restoreEpoch wins cleanly
 *   so other devices never overwrite a deliberate version restore.
 * - Within the same restoreEpoch: merges categories, subgroups, saved verses, and quiz sessions
 *   per-ID using updatedAt timestamps and deletedAt tombstones.
 * - Always deduplicates entries by (surah, ayah, categoryId, subgroupId) and enforces strict
 *   canonical Quran ordering (surah ASC, ayah ASC).
 */
export function mergeSyncPayloads(
  local: TathbitSyncPayload,
  remote: TathbitSyncPayload,
): TathbitSyncPayload {
  const localEpoch = local.restoreEpoch ?? 0;
  const remoteEpoch = remote.restoreEpoch ?? 0;

  if (remoteEpoch > localEpoch) {
    return normalizeSyncPayload(remote);
  }
  if (localEpoch > remoteEpoch) {
    return normalizeSyncPayload(local);
  }

  const tombstones: SyncTombstones = {
    categories: mergeTombstoneMaps(local.tombstones.categories, remote.tombstones.categories),
    subgroups: mergeTombstoneMaps(local.tombstones.subgroups, remote.tombstones.subgroups),
    entries: mergeTombstoneMaps(local.tombstones.entries, remote.tombstones.entries),
    quizSessions: mergeTombstoneMaps(local.tombstones.quizSessions, remote.tombstones.quizSessions),
    mushafHighlights: mergeTombstoneMaps(
      local.tombstones.mushafHighlights ?? {},
      remote.tombstones.mushafHighlights ?? {},
    ),
    plannerTracks: mergeTombstoneMaps(
      local.tombstones.plannerTracks ?? {},
      remote.tombstones.plannerTracks ?? {},
    ),
  };

  const mergedCategories = mergeByIdWithTombstones(
    local.categories,
    remote.categories,
    tombstones.categories,
  ).sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);

  const validCatIds = new Set(mergedCategories.map((c) => c.id));

  const mergedSubgroups = mergeByIdWithTombstones(
    local.subgroups,
    remote.subgroups,
    tombstones.subgroups,
  )
    .filter((sg) => validCatIds.has(sg.categoryId))
    .sort((a, b) => a.createdAt - b.createdAt);

  const validSgIds = new Set(mergedSubgroups.map((sg) => sg.id));

  const rawMergedEntries = mergeByIdWithTombstones(
    local.entries,
    remote.entries,
    tombstones.entries,
  )
    .filter((e) => validCatIds.has(e.categoryId))
    .map((e) => ({
      ...e,
      subgroupId: e.subgroupId && validSgIds.has(e.subgroupId) ? e.subgroupId : null,
    }));

  // Deduplicate by semantic key (surah, ayah, categoryId, subgroupId), keeping newest updatedAt
  const byDupKey = new Map<string, SavedVerseEntry>();
  for (const e of rawMergedEntries) {
    const k = makeDuplicateKey(e.surah, e.ayah, e.categoryId, e.subgroupId);
    const prev = byDupKey.get(k);
    if (!prev || e.updatedAt > prev.updatedAt) {
      byDupKey.set(k, e);
    }
  }

  const mergedQuizSessions = mergeByIdWithTombstones(
    local.quizSessions,
    remote.quizSessions,
    tombstones.quizSessions,
  ).sort((a, b) => b.timestamp - a.timestamp);

  const mergedMushafHighlights = mergeByIdWithTombstones(
    local.mushafHighlights ?? [],
    remote.mushafHighlights ?? [],
    tombstones.mushafHighlights ?? {},
  ).sort((a, b) => (a.surah !== b.surah ? a.surah - b.surah : a.ayah - b.ayah));

  const mergedPlannerTracks = mergeByIdWithTombstones(
    local.plannerTracks ?? [],
    remote.plannerTracks ?? [],
    tombstones.plannerTracks ?? {},
  ).sort((a, b) => a.createdAt - b.createdAt);

  const mergedPrefs = mergePreferences(local.preferences, remote.preferences);

  return {
    schemaVersion: 3,
    app: 'Tathbit',
    updatedAt: Math.max(local.updatedAt, remote.updatedAt, Date.now()),
    restoreEpoch: localEpoch,
    categories: mergedCategories,
    subgroups: mergedSubgroups,
    entries: sortEntriesCanonically([...byDupKey.values()]),
    quizSessions: mergedQuizSessions,
    tombstones,
    ...(mergedPrefs ? { preferences: mergedPrefs } : {}),
    mushafHighlights: mergedMushafHighlights,
    plannerTracks: mergedPlannerTracks,
  };
}

export function normalizeSyncPayload(payload: TathbitSyncPayload): TathbitSyncPayload {
  const validCatIds = new Set(payload.categories.map((c) => c.id));
  const subgroups = payload.subgroups
    .filter((sg) => validCatIds.has(sg.categoryId))
    .sort((a, b) => a.createdAt - b.createdAt);
  const validSgIds = new Set(subgroups.map((sg) => sg.id));

  const entries = sortEntriesCanonically(
    payload.entries
      .filter((e) => validCatIds.has(e.categoryId))
      .map((e) => ({
        ...e,
        subgroupId: e.subgroupId && validSgIds.has(e.subgroupId) ? e.subgroupId : null,
      })),
  );

  return {
    schemaVersion: 3,
    app: 'Tathbit',
    updatedAt: payload.updatedAt || Date.now(),
    restoreEpoch: payload.restoreEpoch ?? 0,
    categories: [...payload.categories].sort((a, b) => a.order - b.order || a.createdAt - b.createdAt),
    subgroups,
    entries,
    quizSessions: [...payload.quizSessions].sort((a, b) => b.timestamp - a.timestamp),
    tombstones: {
      categories: { ...(payload.tombstones?.categories ?? {}) },
      subgroups: { ...(payload.tombstones?.subgroups ?? {}) },
      entries: { ...(payload.tombstones?.entries ?? {}) },
      quizSessions: { ...(payload.tombstones?.quizSessions ?? {}) },
      mushafHighlights: { ...(payload.tombstones?.mushafHighlights ?? {}) },
      plannerTracks: { ...(payload.tombstones?.plannerTracks ?? {}) },
    },
    ...(payload.preferences ? { preferences: cloneSyncedPreferences(payload.preferences) } : {}),
    mushafHighlights: [...(payload.mushafHighlights ?? [])].sort((a, b) =>
      a.surah !== b.surah ? a.surah - b.surah : a.ayah - b.ayah,
    ),
    plannerTracks: [...(payload.plannerTracks ?? [])].sort((a, b) => a.createdAt - b.createdAt),
  };
}

/**
 * Prepares an older revision for 1-click restoration:
 * bumps restoreEpoch + refreshes updatedAt timestamps so other devices adopt the restore
 * instead of overwriting it with older edits or tombstones.
 */
export function buildRestoredSyncPayload(
  revisionPayload: TathbitSyncPayload,
  currentMaxEpoch: number,
  now = Date.now(),
): TathbitSyncPayload {
  const nextEpoch = currentMaxEpoch + 1;
  const categories: NotebookCategory[] = revisionPayload.categories.map((c) => ({
    ...c,
    updatedAt: now,
  }));
  const subgroups: NotebookSubgroup[] = revisionPayload.subgroups.map((s) => ({
    ...s,
    updatedAt: now,
  }));
  const entries: SavedVerseEntry[] = sortEntriesCanonically(
    revisionPayload.entries.map((e) => ({
      ...e,
      updatedAt: now,
    })),
  );
  const quizSessions: QuizSessionRecord[] = [...revisionPayload.quizSessions].sort(
    (a, b) => b.timestamp - a.timestamp,
  );

  const restoredPrefs = revisionPayload.preferences
    ? { ...cloneSyncedPreferences(revisionPayload.preferences)!, updatedAt: now }
    : undefined;
  const restoredHighlights: MushafHighlightRecord[] = (revisionPayload.mushafHighlights ?? [])
    .map((h) => ({ ...h, wordColors: { ...h.wordColors }, updatedAt: now }))
    .sort((a, b) => (a.surah !== b.surah ? a.surah - b.surah : a.ayah - b.ayah));
  const restoredTracks: PlannerTrack[] = (revisionPayload.plannerTracks ?? [])
    .map((tr) => ({
      ...tr,
      activeWeekdays: [...tr.activeWeekdays],
      backlog: tr.backlog.map((b) => ({ ...b })),
      logs: tr.logs.map((l) => ({ ...l })),
      updatedAt: now,
    }))
    .sort((a, b) => a.createdAt - b.createdAt);

  return {
    schemaVersion: 3,
    app: 'Tathbit',
    updatedAt: now,
    restoreEpoch: nextEpoch,
    categories,
    subgroups,
    entries,
    quizSessions,
    tombstones: createEmptyTombstones(),
    ...(restoredPrefs ? { preferences: restoredPrefs } : {}),
    mushafHighlights: restoredHighlights,
    plannerTracks: restoredTracks,
  };
}

export function parseSyncPayloadFromJson(raw: unknown): TathbitSyncPayload {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Invalid Tathbit sync JSON.');
  }
  const obj = raw as Record<string, unknown>;
  const categories = Array.isArray(obj.categories) ? (obj.categories as NotebookCategory[]) : [];
  const subgroups = Array.isArray(obj.subgroups) ? (obj.subgroups as NotebookSubgroup[]) : [];
  const entries = Array.isArray(obj.entries) ? (obj.entries as SavedVerseEntry[]) : [];
  const quizSessions = Array.isArray(obj.quizSessions)
    ? (obj.quizSessions as QuizSessionRecord[])
    : [];
  const rawTomb = (obj.tombstones ?? {}) as Partial<SyncTombstones>;
  const rawPrefs =
    obj.preferences && typeof obj.preferences === 'object' && !Array.isArray(obj.preferences)
      ? cloneSyncedPreferences(obj.preferences as SyncedPreferences)
      : undefined;

  const rawHighlights = Array.isArray(obj.mushafHighlights)
    ? (obj.mushafHighlights as MushafHighlightRecord[])
    : [];
  const rawTracks = Array.isArray(obj.plannerTracks) ? (obj.plannerTracks as PlannerTrack[]) : [];

  return normalizeSyncPayload({
    schemaVersion: 3,
    app: 'Tathbit',
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : Date.now(),
    restoreEpoch: typeof obj.restoreEpoch === 'number' ? obj.restoreEpoch : 0,
    categories,
    subgroups,
    entries,
    quizSessions,
    tombstones: {
      categories: rawTomb.categories ?? {},
      subgroups: rawTomb.subgroups ?? {},
      entries: rawTomb.entries ?? {},
      quizSessions: rawTomb.quizSessions ?? {},
      mushafHighlights: rawTomb.mushafHighlights ?? {},
      plannerTracks: rawTomb.plannerTracks ?? {},
    },
    ...(rawPrefs ? { preferences: rawPrefs } : {}),
    mushafHighlights: rawHighlights,
    plannerTracks: rawTracks,
  });
}
