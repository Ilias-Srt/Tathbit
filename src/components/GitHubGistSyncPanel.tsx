import { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Download,
  ExternalLink,
  History,
  Loader2,
  LogOut,
  QrCode,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import type {
  GistRevisionSummary,
  GistSyncConfig,
  Language,
  TathbitSyncPayload,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate } from '../i18n';
import {
  fetchGistRevision,
  GITHUB_TOKEN_NEW_URL,
  listGistRevisions,
} from '../sync/githubGistSync';
import { QrTokenPairing } from './QrTokenPairing';

interface GitHubGistSyncPanelProps {
  config: GistSyncConfig | null;
  syncBusy: boolean;
  pendingOfflinePush: boolean;
  lang: Language;
  t: TranslationDict;
  onConnectToken: (token: string) => Promise<void>;
  onSyncNow: () => Promise<void>;
  onDisconnect: () => void;
  onRestoreRevision: (revisionPayload: TathbitSyncPayload, sha: string) => Promise<void>;
}

interface RevisionPreviewState {
  sha: string;
  committedAt: string;
  payload: TathbitSyncPayload;
  rawJson: string;
}

export function GitHubGistSyncPanel({
  config,
  syncBusy,
  pendingOfflinePush,
  lang,
  t,
  onConnectToken,
  onSyncNow,
  onDisconnect,
  onRestoreRevision,
}: GitHubGistSyncPanelProps) {
  const [tokenInput, setTokenInput] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);
  const [qrOpen, setQrOpen] = useState(false);

  // Version History state
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [revisions, setRevisions] = useState<GistRevisionSummary[]>([]);
  const [previewLoadingSha, setPreviewLoadingSha] = useState<string | null>(null);
  const [preview, setPreview] = useState<RevisionPreviewState | null>(null);
  const [restoring, setRestoring] = useState(false);

  const locale = lang === 'ar' ? 'ar-SA' : lang === 'de' ? 'de-DE' : 'en-US';
  const formatDate = (isoOrMs: string | number) => {
    const d = new Date(isoOrMs);
    return `${d.toLocaleDateString(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })} · ${d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}`;
  };

  const handleConnect = async (rawToken: string) => {
    setFeedback(null);
    try {
      await onConnectToken(rawToken);
      setTokenInput('');
      setQrOpen(false);
      setFeedback({ kind: 'success', message: t.sync.connectedToast });
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleOpenHistory = async () => {
    if (!config?.token || !config.gistId) return;
    if (historyOpen) {
      setHistoryOpen(false);
      return;
    }
    setHistoryOpen(true);
    setHistoryLoading(true);
    setPreview(null);
    setFeedback(null);
    try {
      const list = await listGistRevisions(config.token, config.gistId);
      setRevisions(list);
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setHistoryLoading(false);
    }
  };

  const handlePreviewRevision = async (sha: string) => {
    if (!config?.token || !config.gistId) return;
    setPreviewLoadingSha(sha);
    setFeedback(null);
    try {
      const rev = await fetchGistRevision(config.token, config.gistId, sha);
      setPreview(rev);
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setPreviewLoadingSha(null);
    }
  };

  const handleDownloadRevision = async (sha: string, existingRaw?: string) => {
    if (!config?.token || !config.gistId) return;
    try {
      const raw =
        existingRaw ?? (await fetchGistRevision(config.token, config.gistId, sha)).rawJson;
      const blob = new Blob([raw], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tathbit-revision-${sha.slice(0, 7)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleRestore = async () => {
    if (!preview) return;
    if (!window.confirm(t.sync.restoreConfirm)) return;
    setRestoring(true);
    setFeedback(null);
    try {
      await onRestoreRevision(preview.payload, preview.sha);
      setFeedback({
        kind: 'success',
        message: formatTemplate(t.sync.restoreSuccess, { sha: preview.sha.slice(0, 7) }),
      });
      setPreview(null);
      if (config?.token && config.gistId) {
        const refreshed = await listGistRevisions(config.token, config.gistId);
        setRevisions(refreshed);
      }
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="backup-box">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <Cloud size={16} style={{ color: 'var(--accent)' }} />
        <span>{t.sync.title}</span>
      </h3>
      <p>{t.sync.subtitle}</p>

      {feedback && (
        <div className={`alert-banner ${feedback.kind}`} style={{ marginBottom: '0.6rem' }}>
          {feedback.message}
        </div>
      )}

      {!config ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
            <a
              href={GITHUB_TOKEN_NEW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-btn"
              style={{ textDecoration: 'none' }}
            >
              <ExternalLink size={14} />
              <span>{t.sync.createTokenBtn}</span>
            </a>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setQrOpen((v) => !v)}
            >
              <QrCode size={14} />
              <span>{t.sync.qrScanTab}</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            <input
              type="password"
              className="form-field"
              style={{ flex: '1 1 200px' }}
              placeholder={t.sync.tokenPlaceholder}
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
            />
            <button
              type="button"
              className="icon-btn primary"
              disabled={syncBusy || tokenInput.trim().length < 10}
              onClick={() => void handleConnect(tokenInput)}
            >
              {syncBusy ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : null}
              <span>{t.sync.connectBtn}</span>
            </button>
          </div>

          {qrOpen && (
            <QrTokenPairing
              currentToken={null}
              t={t}
              onTokenScanned={(tok) => void handleConnect(tok)}
              onClose={() => setQrOpen(false)}
            />
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
            <span className="status-chip ok">
              <CheckCircle2 size={12} />
              <span>
                {config.githubLogin
                  ? formatTemplate(t.sync.connectedAs, { user: config.githubLogin })
                  : t.sync.connectedBadge}
              </span>
            </span>
            {config.lastSyncedAt && (
              <span className="meta-pill">
                {formatTemplate(t.sync.lastSynced, { time: formatDate(config.lastSyncedAt) })}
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
              disabled={syncBusy}
              onClick={async () => {
                setFeedback(null);
                try {
                  await onSyncNow();
                  setFeedback({ kind: 'success', message: t.sync.syncSuccess });
                } catch (err) {
                  setFeedback({
                    kind: 'error',
                    message: err instanceof Error ? err.message : String(err),
                  });
                }
              }}
            >
              <RefreshCw size={14} style={syncBusy ? { animation: 'spin 1s linear infinite' } : undefined} />
              <span>{t.sync.syncNowBtn}</span>
            </button>

            <button
              type="button"
              className={`icon-btn ${qrOpen ? 'active' : ''}`}
              onClick={() => {
                setHistoryOpen(false);
                setQrOpen((v) => !v);
              }}
            >
              <QrCode size={14} />
              <span>{t.sync.qrPairingBtn}</span>
            </button>

            <button
              type="button"
              className={`icon-btn ${historyOpen ? 'active' : ''}`}
              onClick={() => {
                setQrOpen(false);
                void handleOpenHistory();
              }}
            >
              <History size={14} />
              <span>{t.sync.historyBtn}</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                if (!window.confirm(t.sync.disconnectConfirm)) return;
                setQrOpen(false);
                setHistoryOpen(false);
                onDisconnect();
              }}
            >
              <LogOut size={14} />
              <span>{t.sync.disconnectBtn}</span>
            </button>
          </div>

          {qrOpen && (
            <QrTokenPairing
              currentToken={config.token}
              t={t}
              onTokenScanned={(tok) => void handleConnect(tok)}
              onClose={() => setQrOpen(false)}
            />
          )}

          {historyOpen && (
            <div className="gist-history-panel">
              <div style={{ fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.4rem' }}>
                {t.sync.historyTitle}
              </div>

              {historyLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                  <span>{t.sync.historyLoading}</span>
                </div>
              ) : revisions.length === 0 ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {t.sync.historyEmpty}
                </div>
              ) : (
                <div className="gist-revision-list">
                  {revisions.map((rev, idx) => (
                    <div key={rev.sha} className="gist-revision-row">
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>
                          {formatDate(rev.committedAt)}{' '}
                          {idx === 0 && <span className="status-chip ok">{t.sync.latestTag}</span>}
                        </div>
                        <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                          #{rev.sha.slice(0, 7)}
                          {rev.changeStats
                            ? ` · +${rev.changeStats.additions} / -${rev.changeStats.deletions}`
                            : ''}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="mini-btn"
                          disabled={previewLoadingSha === rev.sha}
                          onClick={() => void handlePreviewRevision(rev.sha)}
                        >
                          {previewLoadingSha === rev.sha ? '...' : t.sync.previewBtn}
                        </button>
                        <button
                          type="button"
                          className="mini-btn"
                          title={t.sync.downloadRevisionBtn}
                          onClick={() => void handleDownloadRevision(rev.sha)}
                        >
                          <Download size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {preview && (
                <div className="gist-preview-card">
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.3rem' }}>
                    {formatTemplate(t.sync.previewTitle, {
                      sha: preview.sha.slice(0, 7),
                      date: formatDate(preview.committedAt),
                    })}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.55rem' }}>
                    <span className="meta-pill">
                      {formatTemplate(t.sync.previewMeta, {
                        categories: formatNumber(preview.payload.categories.length, lang),
                        subgroups: formatNumber(preview.payload.subgroups.length, lang),
                        entries: formatNumber(preview.payload.entries.length, lang),
                        sessions: formatNumber(preview.payload.quizSessions.length, lang),
                      })}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    <button
                      type="button"
                      className="icon-btn primary"
                      disabled={restoring}
                      onClick={() => void handleRestore()}
                    >
                      <RotateCcw size={14} />
                      <span>{t.sync.restoreBtn}</span>
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => void handleDownloadRevision(preview.sha, preview.rawJson)}
                    >
                      <Download size={14} />
                      <span>{t.sync.downloadRevisionBtn}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
