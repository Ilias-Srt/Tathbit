import { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Loader2,
  LogOut,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { Language } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatTemplate } from '../i18n';
import { isSupabaseConfigured, type CloudUserProfile } from '../sync/supabaseSync';

interface CloudSyncPanelProps {
  cloudUser: CloudUserProfile | null;
  lastSyncedAt?: number;
  syncBusy: boolean;
  pendingOfflinePush: boolean;
  lang: Language;
  t: TranslationDict;
  onSignInWithGoogle: () => Promise<void>;
  onSyncNow: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onDeleteCloudAccount: () => Promise<void>;
}

export function CloudSyncPanel({
  cloudUser,
  lastSyncedAt,
  syncBusy,
  pendingOfflinePush,
  lang,
  t,
  onSignInWithGoogle,
  onSyncNow,
  onSignOut,
  onDeleteCloudAccount,
}: CloudSyncPanelProps) {
  const [busyAction, setBusyAction] = useState<'login' | 'sync' | 'delete' | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );

  const configured = isSupabaseConfigured();

  const formatSyncTime = (ts?: number): string => {
    if (!ts) return '';
    try {
      return new Intl.DateTimeFormat(lang, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(ts));
    } catch {
      return new Date(ts).toLocaleString();
    }
  };

  const handleGoogleLogin = async () => {
    setBusyAction('login');
    setStatusMsg(null);
    try {
      await onSignInWithGoogle();
    } catch (err) {
      setStatusMsg({
        kind: 'error',
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSyncNow = async () => {
    setBusyAction('sync');
    setStatusMsg(null);
    try {
      await onSyncNow();
      setStatusMsg({ kind: 'success', text: t.sync.syncSuccess });
    } catch (err) {
      setStatusMsg({
        kind: 'error',
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm(t.sync.deleteAccountConfirm)) return;
    setBusyAction('delete');
    setStatusMsg(null);
    try {
      await onDeleteCloudAccount();
      setStatusMsg({ kind: 'success', text: t.sync.deleteAccountDone });
    } catch (err) {
      setStatusMsg({
        kind: 'error',
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="backup-box gist-sync-box">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          flexWrap: 'wrap',
        }}
      >
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
          {cloudUser ? (
            <Cloud size={17} style={{ color: 'var(--accent)' }} />
          ) : (
            <CloudOff size={17} />
          )}
          <span>{t.sync.title}</span>
        </h3>
        {cloudUser && (
          <span className="status-chip ok">
            <CheckCircle2 size={12} />
            <span>{t.sync.connectedBadge}</span>
          </span>
        )}
      </div>

      <p style={{ marginTop: '0.35rem' }}>{t.sync.subtitle}</p>

      {statusMsg && (
        <div className={`alert-banner ${statusMsg.kind}`} style={{ marginBottom: '0.6rem' }}>
          {statusMsg.text}
        </div>
      )}

      {!configured ? (
        <div className="alert-banner" style={{ marginBottom: 0 }}>
          {t.sync.notConfiguredHint}
        </div>
      ) : !cloudUser ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <button
            type="button"
            className="icon-btn primary google-signin-btn"
            disabled={busyAction === 'login' || syncBusy}
            onClick={() => void handleGoogleLogin()}
          >
            {busyAction === 'login' ? (
              <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.38-1.42 4.04-5.27 4.04-3.17 0-5.76-2.62-5.76-5.86s2.59-5.86 5.76-5.86c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.78 3.88 14.68 3 12.17 3 7.1 3 3 7.1 3 12.26s4.1 9.26 9.17 9.26c5.3 0 8.81-3.72 8.81-8.96 0-.6-.06-1.05-.13-1.46z"
                />
              </svg>
            )}
            <span>{t.sync.googleSignInBtn}</span>
          </button>
          <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
            {t.sync.googlePrivacyNote}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {/* Logged-in Google Profile Card */}
          <div className="cloud-user-card">
            {cloudUser.avatarUrl ? (
              <img
                src={cloudUser.avatarUrl}
                alt={cloudUser.name || cloudUser.email}
                className="cloud-user-avatar"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="cloud-user-avatar-fallback">
                {(cloudUser.name || cloudUser.email || 'U').slice(0, 1).toUpperCase()}
              </span>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="cloud-user-name">{cloudUser.name || cloudUser.email}</div>
              {cloudUser.email && <div className="cloud-user-email">{cloudUser.email}</div>}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              flexWrap: 'wrap',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
            }}
          >
            {lastSyncedAt && (
              <span className="meta-pill">
                {formatTemplate(t.sync.lastSynced, { time: formatSyncTime(lastSyncedAt) })}
              </span>
            )}
            {pendingOfflinePush && (
              <span className="meta-pill gold">{t.sync.pendingOffline}</span>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            <button
              type="button"
              className="icon-btn primary"
              disabled={syncBusy || busyAction !== null}
              onClick={() => void handleSyncNow()}
            >
              <RefreshCw
                size={14}
                style={
                  syncBusy || busyAction === 'sync'
                    ? { animation: 'spin 1s linear infinite' }
                    : undefined
                }
              />
              <span>{t.sync.syncNowBtn}</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              disabled={busyAction !== null}
              onClick={() => void onSignOut()}
            >
              <LogOut size={14} />
              <span>{t.sync.signOutBtn}</span>
            </button>

            <button
              type="button"
              className="icon-btn danger-btn"
              disabled={busyAction !== null}
              onClick={() => void handleDeleteAccount()}
            >
              {busyAction === 'delete' ? (
                <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
              ) : (
                <Trash2 size={14} />
              )}
              <span>{t.sync.deleteAccountBtn}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
