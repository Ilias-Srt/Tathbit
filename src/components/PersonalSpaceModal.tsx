import { useState } from 'react';
import {
  Download,
  FileText,
  Flame,
  Heart,
  RefreshCw,
  ShieldCheck,
  UserCircle2,
  X,
} from 'lucide-react';
import type { Language } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate } from '../i18n';
import type { CloudUserProfile } from '../sync/supabaseSync';
import { CloudSyncPanel } from './CloudSyncPanel';
import {
  APP_VERSION,
  applyAppUpdate,
  type UpdateCheckResult,
} from '../utils/updateChecker';

interface PersonalSpaceModalProps {
  displayName: string;
  cloudUser: CloudUserProfile | null;
  lastSyncedAt?: number;
  syncBusy: boolean;
  pendingOfflinePush: boolean;
  updateInfo: UpdateCheckResult | null;
  onCheckUpdates: () => Promise<UpdateCheckResult | null>;
  stats: {
    versesSaved: number;
    categoriesCount: number;
    quizSessions: number;
    dailyStreak: number;
  };
  lang: Language;
  t: TranslationDict;
  onSaveDisplayName: (name: string) => void;
  onSignInWithGoogle: () => Promise<void>;
  onSyncCloudNow: () => Promise<void>;
  onSignOutCloud: () => Promise<void>;
  onDeleteCloudAccount: () => Promise<void>;
  onOpenBackup: () => void;
  onOpenSupport: () => void;
  onOpenLegal: (tab: 'imprint' | 'privacy') => void;
  onClose: () => void;
}

export function PersonalSpaceModal({
  displayName,
  cloudUser,
  lastSyncedAt,
  syncBusy,
  pendingOfflinePush,
  updateInfo,
  onCheckUpdates,
  stats,
  lang,
  t,
  onSaveDisplayName,
  onSignInWithGoogle,
  onSyncCloudNow,
  onSignOutCloud,
  onDeleteCloudAccount,
  onOpenBackup,
  onOpenSupport,
  onOpenLegal,
  onClose,
}: PersonalSpaceModalProps) {
  const [nameDraft, setNameDraft] = useState(displayName);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [checkedUpToDate, setCheckedUpToDate] = useState(false);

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
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                flexWrap: 'wrap',
              }}
            >
              <label className="field-label" htmlFor="personal-display-name" style={{ margin: 0 }}>
                {t.personalSpace.displayNameLabel}
              </label>
              <span className={`status-chip ${cloudUser ? 'ok' : 'neutral'}`}>
                {cloudUser ? t.personalSpace.cloudReadyBadge : t.personalSpace.localModeBadge}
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

          {/* Optional Cloud Sync via Supabase (Google Sign-In + GDPR Account Deletion) */}
          <CloudSyncPanel
            cloudUser={cloudUser}
            lastSyncedAt={lastSyncedAt}
            syncBusy={syncBusy}
            pendingOfflinePush={pendingOfflinePush}
            lang={lang}
            t={t}
            onSignInWithGoogle={onSignInWithGoogle}
            onSyncNow={onSyncCloudNow}
            onSignOut={onSignOutCloud}
            onDeleteCloudAccount={onDeleteCloudAccount}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <button type="button" className="icon-btn" onClick={onOpenBackup}>
              <Download size={15} />
              <span>{t.personalSpace.openBackupBtn}</span>
            </button>
          </div>

          {/* App Version & Update Check */}
          <div className="backup-box">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                flexWrap: 'wrap',
              }}
            >
              <h3 style={{ margin: 0 }}>{t.updates.sectionTitle}</h3>
              <span className="meta-pill">v{APP_VERSION}</span>
            </div>
            <p style={{ marginTop: '0.35rem' }}>
              {updateInfo?.hasUpdate
                ? formatTemplate(t.updates.availableDesc, {
                    version: `v${updateInfo.latestVersion}`,
                  })
                : checkedUpToDate
                  ? formatTemplate(t.updates.upToDateDesc, { version: `v${APP_VERSION}` })
                  : t.updates.sectionDesc}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <button
                type="button"
                className="icon-btn"
                disabled={checkingUpdate}
                onClick={async () => {
                  setCheckingUpdate(true);
                  setCheckedUpToDate(false);
                  try {
                    const res = await onCheckUpdates();
                    if (res && !res.hasUpdate) setCheckedUpToDate(true);
                  } finally {
                    setCheckingUpdate(false);
                  }
                }}
              >
                <RefreshCw
                  size={14}
                  style={checkingUpdate ? { animation: 'spin 1s linear infinite' } : undefined}
                />
                <span>{t.updates.checkBtn}</span>
              </button>
              {updateInfo?.hasUpdate && (
                <button
                  type="button"
                  className="icon-btn primary"
                  onClick={() => void applyAppUpdate()}
                >
                  <RefreshCw size={14} />
                  <span>{t.updates.reloadBtn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Feedback / Support & Legal (Imprint & Privacy Policy) */}
          <div className="backup-box">
            <h3 style={{ margin: 0 }}>{t.support.settingsTitle}</h3>
            <p style={{ marginTop: '0.35rem' }}>{t.support.settingsDesc}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  onClose();
                  onOpenSupport();
                }}
              >
                <Heart size={14} style={{ color: 'var(--accent)' }} />
                <span>{t.support.sidebarBtn}</span>
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  onClose();
                  onOpenLegal('imprint');
                }}
              >
                <FileText size={14} />
                <span>{t.legal.imprintBtn}</span>
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  onClose();
                  onOpenLegal('privacy');
                }}
              >
                <ShieldCheck size={14} />
                <span>{t.legal.privacyBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
