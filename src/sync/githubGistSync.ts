import type {
  GistRevisionSummary,
  GistSyncConfig,
  SyncTombstones,
  TathbitSyncPayload,
} from '../types/quran';
import { createEmptyTombstones, parseSyncPayloadFromJson } from './syncMerge';

export const GIST_FILENAME = 'tathbit-notebook.json';
export const GIST_DESCRIPTION = 'Tathbit Sync Data';
export const GITHUB_TOKEN_NEW_URL =
  'https://github.com/settings/tokens/new?scopes=gist&description=Tathbit-Sync';

const CONFIG_STORAGE_KEY = 'tathbit_gist_sync_config_v1';
const META_STORAGE_KEY = 'tathbit_sync_meta_v1';
const QR_TOKEN_PREFIX = 'tathbit-sync:';

export interface LocalSyncMeta {
  restoreEpoch: number;
  tombstones: SyncTombstones;
  pendingPush: boolean;
  prefsUpdatedAt: number;
}

export function loadGistConfig(): GistSyncConfig | null {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GistSyncConfig;
    if (!parsed.token) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveGistConfig(config: GistSyncConfig | null): void {
  try {
    if (!config) localStorage.removeItem(CONFIG_STORAGE_KEY);
    else localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}

export function loadLocalSyncMeta(): LocalSyncMeta {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) {
      return {
        restoreEpoch: 0,
        tombstones: createEmptyTombstones(),
        pendingPush: false,
        prefsUpdatedAt: 0,
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalSyncMeta>;
    return {
      restoreEpoch: typeof parsed.restoreEpoch === 'number' ? parsed.restoreEpoch : 0,
      tombstones: {
        categories: parsed.tombstones?.categories ?? {},
        subgroups: parsed.tombstones?.subgroups ?? {},
        entries: parsed.tombstones?.entries ?? {},
        quizSessions: parsed.tombstones?.quizSessions ?? {},
        mushafHighlights: parsed.tombstones?.mushafHighlights ?? {},
      },
      pendingPush: Boolean(parsed.pendingPush),
      prefsUpdatedAt: typeof parsed.prefsUpdatedAt === 'number' ? parsed.prefsUpdatedAt : 0,
    };
  } catch {
    return {
      restoreEpoch: 0,
      tombstones: createEmptyTombstones(),
      pendingPush: false,
      prefsUpdatedAt: 0,
    };
  }
}

export function saveLocalSyncMeta(meta: LocalSyncMeta): void {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // ignore storage errors
  }
}

export function encodeQrToken(token: string): string {
  return `${QR_TOKEN_PREFIX}${token.trim()}`;
}

export function decodeQrToken(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith(QR_TOKEN_PREFIX)) {
    return trimmed.slice(QR_TOKEN_PREFIX.length).trim();
  }
  return trimmed;
}

function ghHeaders(token: string): Record<string, string> {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.trim()}`,
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
  };
}

interface GitHubGistFile {
  filename?: string;
  content?: string;
  truncated?: boolean;
  raw_url?: string;
}

interface GitHubGistResponse {
  id: string;
  description?: string | null;
  files?: Record<string, GitHubGistFile>;
}

async function extractPayloadFromGist(
  gist: GitHubGistResponse,
): Promise<{ payload: TathbitSyncPayload; rawJson: string } | null> {
  const file = gist.files?.[GIST_FILENAME];
  if (!file) return null;

  let content = file.content ?? '';
  if (file.truncated && file.raw_url) {
    const rawRes = await fetch(file.raw_url);
    if (rawRes.ok) content = await rawRes.text();
  }
  if (!content.trim()) return null;

  const parsed = JSON.parse(content) as unknown;
  return { payload: parseSyncPayloadFromJson(parsed), rawJson: content };
}

/**
 * Validates the personal access token, finds an existing secret Tathbit Sync Gist
 * (file "tathbit-notebook.json" or description "Tathbit Sync Data"), or creates a new secret Gist.
 */
export async function connectGistSync(
  rawToken: string,
  initialPayload: TathbitSyncPayload,
): Promise<{
  config: GistSyncConfig;
  remotePayload: TathbitSyncPayload | null;
  createdNew: boolean;
}> {
  const token = decodeQrToken(rawToken);
  if (!token) throw new Error('Please enter a valid GitHub token.');

  // 1. Verify token via GET /user (optional login display; also verifies auth)
  const userRes = await fetch('https://api.github.com/user', {
    headers: ghHeaders(token),
  });
  if (userRes.status === 401 || userRes.status === 403) {
    throw new Error('Invalid GitHub token or missing "gist" permission.');
  }
  const userJson = userRes.ok ? ((await userRes.json()) as { login?: string }) : {};

  // 2. Search existing gists for tathbit-notebook.json
  const listRes = await fetch('https://api.github.com/gists?per_page=100', {
    headers: ghHeaders(token),
  });
  if (!listRes.ok) {
    throw new Error(`GitHub Gist API error (${listRes.status}). Make sure the "gist" scope is enabled.`);
  }
  const gists = (await listRes.json()) as GitHubGistResponse[];
  const existing = gists.find(
    (g) => Boolean(g.files?.[GIST_FILENAME]) || g.description === GIST_DESCRIPTION,
  );

  if (existing) {
    const pulled = await pullGistPayload(token, existing.id);
    const config: GistSyncConfig = {
      token,
      gistId: existing.id,
      githubLogin: userJson.login,
      lastSyncedAt: Date.now(),
    };
    saveGistConfig(config);
    return { config, remotePayload: pulled?.payload ?? null, createdNew: false };
  }

  // 3. Create new Secret Gist (public: false)
  const createRes = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers: ghHeaders(token),
    body: JSON.stringify({
      description: GIST_DESCRIPTION,
      public: false,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(initialPayload, null, 2),
        },
      },
    }),
  });
  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Could not create Secret Gist (${createRes.status}): ${errText}`);
  }
  const created = (await createRes.json()) as GitHubGistResponse;
  const config: GistSyncConfig = {
    token,
    gistId: created.id,
    githubLogin: userJson.login,
    lastSyncedAt: Date.now(),
  };
  saveGistConfig(config);
  return { config, remotePayload: null, createdNew: true };
}

export async function pullGistPayload(
  token: string,
  gistId: string,
): Promise<{ payload: TathbitSyncPayload; rawJson: string } | null> {
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
    headers: ghHeaders(token),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Could not load Gist (${res.status}).`);
  }
  const gist = (await res.json()) as GitHubGistResponse;
  return extractPayloadFromGist(gist);
}

export async function pushGistPayload(
  token: string,
  gistId: string,
  payload: TathbitSyncPayload,
): Promise<void> {
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
    method: 'PATCH',
    headers: ghHeaders(token),
    body: JSON.stringify({
      description: GIST_DESCRIPTION,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(payload, null, 2),
        },
      },
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Could not save to GitHub Gist (${res.status}): ${errText}`);
  }
}

export async function listGistRevisions(
  token: string,
  gistId: string,
): Promise<GistRevisionSummary[]> {
  const res = await fetch(
    `https://api.github.com/gists/${encodeURIComponent(gistId)}/commits?per_page=25`,
    {
      headers: ghHeaders(token),
      cache: 'no-store',
    },
  );
  if (!res.ok) {
    throw new Error(`Could not load Gist version history (${res.status}).`);
  }
  const commits = (await res.json()) as Array<{
    version: string;
    committed_at: string;
    url: string;
    change_status?: { additions?: number; deletions?: number; total?: number };
  }>;
  return commits.map((c) => ({
    sha: c.version,
    committedAt: c.committed_at,
    url: c.url,
    changeStats: c.change_status
      ? {
          additions: c.change_status.additions ?? 0,
          deletions: c.change_status.deletions ?? 0,
          total: c.change_status.total ?? 0,
        }
      : undefined,
  }));
}

export async function fetchGistRevision(
  token: string,
  gistId: string,
  sha: string,
): Promise<{
  sha: string;
  committedAt: string;
  payload: TathbitSyncPayload;
  rawJson: string;
}> {
  const res = await fetch(
    `https://api.github.com/gists/${encodeURIComponent(gistId)}/${encodeURIComponent(sha)}`,
    {
      headers: ghHeaders(token),
      cache: 'no-store',
    },
  );
  if (!res.ok) {
    throw new Error(`Could not load revision ${sha.slice(0, 7)} (${res.status}).`);
  }
  const gist = (await res.json()) as GitHubGistResponse & { updated_at?: string };
  const extracted = await extractPayloadFromGist(gist);
  if (!extracted) {
    throw new Error(`Revision ${sha.slice(0, 7)} does not contain ${GIST_FILENAME}.`);
  }
  return {
    sha,
    committedAt: gist.updated_at ?? new Date(extracted.payload.updatedAt).toISOString(),
    payload: extracted.payload,
    rawJson: extracted.rawJson,
  };
}
