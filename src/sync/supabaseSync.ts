import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { SyncTombstones, TathbitSyncPayload } from '../types/quran';

const SYNC_META_KEY = 'tathbit_cloud_sync_meta_v1';
const TABLE_NAME = 'user_notebooks';

export interface CloudUserProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
}

export interface LocalSyncMeta {
  restoreEpoch: number;
  tombstones: SyncTombstones;
  pendingPush: boolean;
  prefsUpdatedAt: number;
  lastSyncedAt?: number;
}

export function emptyTombstones(): SyncTombstones {
  return {
    categories: {},
    subgroups: {},
    entries: {},
    quizSessions: {},
    mushafHighlights: {},
    plannerTracks: {},
  };
}

export function loadLocalSyncMeta(): LocalSyncMeta {
  try {
    const raw = localStorage.getItem(SYNC_META_KEY);
    if (!raw) {
      return {
        restoreEpoch: 0,
        tombstones: emptyTombstones(),
        pendingPush: false,
        prefsUpdatedAt: 0,
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalSyncMeta>;
    return {
      restoreEpoch: Number(parsed.restoreEpoch) || 0,
      tombstones: {
        categories: parsed.tombstones?.categories ?? {},
        subgroups: parsed.tombstones?.subgroups ?? {},
        entries: parsed.tombstones?.entries ?? {},
        quizSessions: parsed.tombstones?.quizSessions ?? {},
        mushafHighlights: parsed.tombstones?.mushafHighlights ?? {},
        plannerTracks: parsed.tombstones?.plannerTracks ?? {},
      },
      pendingPush: Boolean(parsed.pendingPush),
      prefsUpdatedAt: Number(parsed.prefsUpdatedAt) || 0,
      lastSyncedAt: typeof parsed.lastSyncedAt === 'number' ? parsed.lastSyncedAt : undefined,
    };
  } catch {
    return {
      restoreEpoch: 0,
      tombstones: emptyTombstones(),
      pendingPush: false,
      prefsUpdatedAt: 0,
    };
  }
}

export function saveLocalSyncMeta(meta: LocalSyncMeta): void {
  try {
    localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
  } catch {
    // ignore storage quota errors
  }
}

export function clearLocalSyncMeta(): void {
  try {
    localStorage.removeItem(SYNC_META_KEY);
  } catch {
    // ignore
  }
}

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

let clientInstance: SupabaseClient | null = null;

/**
 * Returns true only when both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured.
 * Without them, Tathbit runs cleanly in 100% local offline mode with zero network errors.
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!clientInstance) {
    clientInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return clientInstance;
}

function mapSupabaseUser(user: User | null): CloudUserProfile | null {
  if (!user) return null;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const name =
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta.name === 'string' && meta.name.trim()) ||
    user.email?.split('@')[0] ||
    '';
  const avatarUrl =
    (typeof meta.avatar_url === 'string' && meta.avatar_url.trim()) ||
    (typeof meta.picture === 'string' && meta.picture.trim()) ||
    null;

  return {
    id: user.id,
    email: user.email ?? '',
    name,
    avatarUrl,
  };
}

export async function getCurrentCloudUser(): Promise<CloudUserProfile | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  try {
    const { data, error } = await sb.auth.getSession();
    if (error) return null;
    return mapSupabaseUser(data.session?.user ?? null);
  } catch {
    return null;
  }
}

export function subscribeCloudAuthChanges(
  onUserChange: (user: CloudUserProfile | null) => void,
): () => void {
  const sb = getSupabaseClient();
  if (!sb) return () => {};
  const {
    data: { subscription },
  } = sb.auth.onAuthStateChange((_event, session) => {
    onUserChange(mapSupabaseUser(session?.user ?? null));
  });
  return () => subscription.unsubscribe();
}

/**
 * Launches standard Google Sign-In via Supabase Auth (basic profile/email only — NO Google Drive scope).
 */
export async function signInWithGoogle(): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Cloud sync is not configured on this instance.');
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      queryParams: {
        prompt: 'select_account',
      },
    },
  });
  if (error) throw new Error(error.message);
}

export async function signOutFromCloud(): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  await sb.auth.signOut();
}

export async function pullCloudPayload(userId: string): Promise<TathbitSyncPayload | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { data, error } = await sb
    .from(TABLE_NAME)
    .select('payload')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data?.payload || typeof data.payload !== 'object') return null;

  const p = data.payload as Partial<TathbitSyncPayload>;
  if (!Array.isArray(p.categories) || !Array.isArray(p.entries)) return null;
  return p as TathbitSyncPayload;
}

export async function pushCloudPayload(
  userId: string,
  payload: TathbitSyncPayload,
): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  const { error } = await sb.from(TABLE_NAME).upsert(
    {
      user_id: userId,
      payload,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );
  if (error) throw new Error(error.message);
}

/**
 * GDPR / DSGVO deletion:
 * 1. Permanently deletes the user's cloud notebook row in `public.user_notebooks`.
 * 2. Calls `delete_my_account()` RPC (from `supabase/schema.sql`) to delete `auth.users`.
 * 3. Signs out locally so no auth session remains on this device.
 */
export async function deleteCloudAccountAndData(userId: string): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;

  const { error: delErr } = await sb.from(TABLE_NAME).delete().eq('user_id', userId);
  if (delErr) throw new Error(delErr.message);

  // Attempt full auth.users removal via RPC; if RPC is not deployed yet, cloud row is already wiped
  try {
    await sb.rpc('delete_my_account');
  } catch {
    // Non-fatal if RPC wasn't run yet; user_notebooks row is already deleted
  }

  await sb.auth.signOut().catch(() => {});
}
