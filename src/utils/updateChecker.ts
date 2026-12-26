export const APP_VERSION = '1.5.1';
export const UPSTREAM_REPO = 'Ilias-Srt/Tathbit';
export const UPSTREAM_RELEASES_URL = `https://github.com/${UPSTREAM_REPO}/releases`;

const CACHE_KEY = 'tathbit_update_check_v1';
const DISMISSED_KEY = 'tathbit_update_dismissed_v1';
const CHECK_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export interface UpdateCheckResult {
  latestVersion: string;
  releaseUrl: string;
  publishedAt?: string;
  hasUpdate: boolean;
  checkedAt: number;
}

/**
 * Compares two semver strings (e.g. "v1.5.0" vs "1.4.2").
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
 * Privacy-first optional check against the public GitHub Releases API.
 * Sends ZERO user data, respects offline mode, and caches results for 12 hours.
 */
export async function checkForLatestRelease(force = false): Promise<UpdateCheckResult | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;

  if (!force) {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw) as UpdateCheckResult;
        if (cached && typeof cached.checkedAt === 'number' && Date.now() - cached.checkedAt < CHECK_TTL_MS) {
          return {
            ...cached,
            hasUpdate: compareSemver(cached.latestVersion, APP_VERSION) > 0,
          };
        }
      }
    } catch {
      // ignore corrupted cache
    }
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${UPSTREAM_REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      tag_name?: string;
      html_url?: string;
      published_at?: string;
    };
    const latestVersion = (data.tag_name ?? '').replace(/^v/i, '').trim();
    if (!latestVersion) return null;

    const result: UpdateCheckResult = {
      latestVersion,
      releaseUrl: data.html_url || UPSTREAM_RELEASES_URL,
      publishedAt: data.published_at,
      hasUpdate: compareSemver(latestVersion, APP_VERSION) > 0,
      checkedAt: Date.now(),
    };
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(result));
    } catch {
      // ignore
    }
    return result;
  } catch {
    return null;
  }
}
