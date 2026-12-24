import { useState } from 'react';
import { Download, Flame, UserCircle2, X } from 'lucide-react';
import type { GistSyncConfig, Language, TathbitSyncPayload } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber } from '../i18n';
import { GitHubGistSyncPanel } from './GitHubGistSyncPanel';

interface PersonalSpaceModalProps {
  displayName: string;
  gistConfig: GistSyncConfig | null;
  syncBusy: boolean;
  pendingOfflinePush: boolean;
  stats: {
    versesSaved: number;
    categoriesCount: number;
    quizSessions: number;
    dailyStreak: number;
  };
  lang: Language;
  t: TranslationDict;
  onSaveDisplayName: (name: string) => void;
  onConnectGistToken: (token: string) => Promise<void>;
  onSyncGistNow: () => Promise<void>;
  onDisconnectGist: () => void;
  onRestoreGistRevision: (payload: TathbitSyncPayload, sha: string) => Promise<void>;
  onOpenBackup: () => void;
  onClose: () => void;
}

export function PersonalSpaceModal({
  displayName,
  gistConfig,
  syncBusy,
  pendingOfflinePush,
  stats,
  lang,
  t,
  onSaveDisplayName,
  onConnectGistToken,
  onSyncGistNow,
  onDisconnectGist,
  onRestoreGistRevision,
  onOpenBackup,
  onClose,
}: PersonalSpaceModalProps) {
  const [nameDraft, setNameDraft] = useState(displayName);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveDisplayName(nameDraft.trim());
    setFeedback(t.personalSpace.savedNameToast);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        style={{ width: 'min(600px, 100%)' }}
        role="dialog"
        aria-modal="true"
        aria-label={t.personalSpace.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <UserCircle2 size={20} style={{ color: 'var(--accent)' }} />
              <span>{t.personalSpace.title}</span>
            </h2>
            <p>{t.personalSpace.subtitle}</p>
          </div>
          <button type="button" className="mini-btn" onClick={onClose} aria-label={t.notebook.close}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {feedback && <div className="alert-banner success">{feedback}</div>}

          {/* Local Profile Name */}
          <form className="backup-box" onSubmit={handleSaveName}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <label className="field-label" htmlFor="personal-display-name" style={{ margin: 0 }}>
                {t.personalSpace.displayNameLabel}
              </label>
              <span className={`status-chip ${gistConfig ? 'ok' : 'neutral'}`}>
                {gistConfig ? t.personalSpace.cloudReadyBadge : t.personalSpace.localModeBadge}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <input
                id="personal-display-name"
                type="text"
                className="form-field"
                style={{ flex: '1 1 200px' }}
                maxLength={40}
                placeholder={t.personalSpace.displayNamePlaceholder}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
              />
              <button type="submit" className="icon-btn primary">
                {t.personalSpace.saveNameBtn}
              </button>
            </div>
          </form>

          {/* Hifz Stats Overview */}
          <div className="backup-box">
            <h3 style={{ marginBottom: '0.6rem' }}>{t.personalSpace.statsTitle}</h3>
            <div className="personal-space-stats-grid">
              <div className="ps-stat-tile">
                <strong>{formatNumber(stats.versesSaved, lang)}</strong>
                <span>{t.personalSpace.versesSaved}</span>
              </div>
              <div className="ps-stat-tile">
                <strong>{formatNumber(stats.categoriesCount, lang)}</strong>
                <span>{t.personalSpace.categoriesCount}</span>
              </div>
              <div className="ps-stat-tile">
                <strong>{formatNumber(stats.quizSessions, lang)}</strong>
                <span>{t.personalSpace.quizSessions}</span>
              </div>
              <div className="ps-stat-tile">
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Flame size={16} style={{ color: 'var(--gold)' }} />
                  {formatNumber(stats.dailyStreak, lang)}
                </strong>
                <span>{t.personalSpace.dailyStreak}</span>
              </div>
            </div>
          </div>

          {/* 100% Client-Side GitHub Gist Sync, QR Pairing & Version History */}
          <GitHubGistSyncPanel
            config={gistConfig}
            syncBusy={syncBusy}
            pendingOfflinePush={pendingOfflinePush}
            lang={lang}
            t={t}
            onConnectToken={onConnectGistToken}
            onSyncNow={onSyncGistNow}
            onDisconnect={onDisconnectGist}
            onRestoreRevision={onRestoreGistRevision}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <button type="button" className="icon-btn" onClick={onOpenBackup}>
              <Download size={15} />
              <span>{t.personalSpace.openBackupBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
