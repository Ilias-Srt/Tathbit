import { ExternalLink, Heart, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/en';
import { SUPPORT_ENABLED, SUPPORT_PAYPAL_URL } from '../config/legal';

const SUPPORT_STATE_KEY = 'tathbit_support_prompt_v1';
const MIN_DAYS_BEFORE_FIRST_PROMPT = 7;
const COOLDOWN_DAYS_BETWEEN_PROMPTS = 45;
const DAY_MS = 24 * 60 * 60 * 1000;

interface SupportPromptState {
  firstSeenAt: number;
  lastShownAt: number | null;
  dismissedForever: boolean;
}

function readSupportState(): SupportPromptState {
  const now = Date.now();
  try {
    const raw = localStorage.getItem(SUPPORT_STATE_KEY);
    if (!raw) {
      const initial: SupportPromptState = {
        firstSeenAt: now,
        lastShownAt: null,
        dismissedForever: false,
      };
      localStorage.setItem(SUPPORT_STATE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<SupportPromptState>;
    return {
      firstSeenAt: typeof parsed.firstSeenAt === 'number' ? parsed.firstSeenAt : now,
      lastShownAt: typeof parsed.lastShownAt === 'number' ? parsed.lastShownAt : null,
      dismissedForever: Boolean(parsed.dismissedForever),
    };
  } catch {
    return { firstSeenAt: now, lastShownAt: null, dismissedForever: false };
  }
}

function writeSupportState(state: SupportPromptState): void {
  try {
    localStorage.setItem(SUPPORT_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

/**
 * Checks whether the rare, non-intrusive support reminder is eligible to show:
 * - Never if permanently dismissed
 * - Earliest after 7 days since first visit
 * - Thereafter at most once every 45 days
 */
export function shouldShowSupportPrompt(now: number = Date.now()): boolean {
  if (!SUPPORT_ENABLED || !SUPPORT_PAYPAL_URL) return false;
  const state = readSupportState();
  if (state.dismissedForever) return false;
  if (now - state.firstSeenAt < MIN_DAYS_BEFORE_FIRST_PROMPT * DAY_MS) return false;
  if (
    state.lastShownAt !== null &&
    now - state.lastShownAt < COOLDOWN_DAYS_BETWEEN_PROMPTS * DAY_MS
  ) {
    return false;
  }
  return true;
}

export function markSupportPromptSnoozed(now: number = Date.now()): void {
  const state = readSupportState();
  writeSupportState({ ...state, lastShownAt: now });
}

export function markSupportPromptDismissedForever(): void {
  const state = readSupportState();
  writeSupportState({ ...state, lastShownAt: Date.now(), dismissedForever: true });
}

interface SupportPromptBannerProps {
  t: TranslationDict;
  onLater: () => void;
  onDismissForever: () => void;
}

export function SupportPromptBanner({
  t,
  onLater,
  onDismissForever,
}: SupportPromptBannerProps) {
  return (
    <div className="support-prompt-card no-print" role="dialog" aria-label={t.support.promptTitle}>
      <div className="support-prompt-head">
        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <Heart size={15} style={{ color: 'var(--accent)' }} />
          <span>{t.support.promptTitle}</span>
        </strong>
        <button
          type="button"
          className="tiny-icon-btn"
          onClick={onLater}
          aria-label={t.notebook.close}
        >
          <X size={14} />
        </button>
      </div>
      <p className="support-prompt-body">{t.support.promptBody}</p>
      <div className="support-prompt-actions">
        <a
          href={SUPPORT_PAYPAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="icon-btn primary"
          onClick={onLater}
        >
          <Heart size={14} />
          <span>{t.support.paypalBtn}</span>
          <ExternalLink size={12} />
        </a>
        <button type="button" className="mini-btn" onClick={onLater}>
          {t.support.laterBtn}
        </button>
        <button type="button" className="mini-btn" onClick={onDismissForever}>
          {t.support.neverBtn}
        </button>
      </div>
    </div>
  );
}
