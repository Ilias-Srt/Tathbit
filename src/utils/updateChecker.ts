export const APP_VERSION = '2.10.0';

const DISMISSED_KEY = 'tathbit_update_dismissed_v2';

export interface UpdateCheckResult {
  latestVersion: string;
  builtAt?: string;
  hasUpdate: boolean;
  checkedAt: number;
}

/**
 * Compares two semver strings (e.g. "2.0.0" vs "1.6.0").
 * Returns > 0 if a > b, < 0 if a < b, 0 if equal.
 */
export function compareSemver(a: string, b: string): number {
  const clean = (s: string) =>
    s
      .trim()
      .replace(/^v/i, '')
      .split('-')[0]
      .split('.')
      .map((n) => Number.parseInt(n, 10) || 0);
  const pa = clean(a);
  const pb = clean(b);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function getDismissedUpdateVersion(): string | null {
  try {
    return localStorage.getItem(DISMISSED_KEY);
  } catch {
    return null;
  }
}

export function dismissUpdateVersion(version: string): void {
  try {
    localStorage.setItem(DISMISSED_KEY, version);
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Checks `./version.json` (generated at build time for Cloudflare Pages) and triggers
 * Service Worker update check — 100% independent of GitHub APIs, zero user tracking.
 */
export async function checkForLatestRelease(_force = false): Promise<UpdateCheckResult | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      void reg?.update().catch(() => {});
    }

    const res = await fetch(`./version.json?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { version?: string; builtAt?: string };
    const latestVersion = (data.version ?? '').replace(/^v/i, '').trim();
    if (!latestVersion) return null;

    return {
      latestVersion,
      builtAt: data.builtAt,
      hasUpdate: compareSemver(latestVersion, APP_VERSION) > 0,
      checkedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

/**
 * Reloads the PWA cleanly to activate the latest Service Worker & static assets
 * without touching IndexedDB or cached Mushaf/AI assets.
 */
export async function applyAppUpdate(): Promise<void> {
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg?.waiting) {
        reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
      await reg?.update().catch(() => {});
    }
  } catch {
    // ignore
  }
  window.location.reload();
}
