import { useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  Heart,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  BackupImportMode,
  Language,
  NavigationUnit,
  VoiceRevealEngineId,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate } from '../i18n';
import { CloudSyncPanel } from './CloudSyncPanel';
import { VoiceRevealSettingsBox } from './mushaf/VoiceRevealSettingsBox';
import { APP_VERSION, applyAppUpdate, type UpdateCheckResult } from '../utils/updateChecker';
import type { CloudUserProfile } from '../sync/supabaseSync';
import { SUPPORT_PAYPAL_URL } from '../config/legal';

interface BackupModalProps {
  counts: { categories: number; subgroups: number; entries: number };
  preferredFilterUnits: NavigationUnit[];
  voiceRevealEngine: VoiceRevealEngineId;
  voiceRevealDebug: boolean;
  cloudUser: CloudUserProfile | null;
  lastSyncedAt?: number;
  syncBusy: boolean;
  pendingOfflinePush: boolean;
  updateInfo: UpdateCheckResult | null;
  onCheckUpdates: () => Promise<UpdateCheckResult | null>;
  lang: Language;
  t: TranslationDict;
  onChangePreferredFilterUnits: (units: NavigationUnit[]) => void;
  onChangeVoiceRevealEngine: (engine: VoiceRevealEngineId) => void;
  onToggleVoiceRevealDebug: (enabled: boolean) => void;
  onSignInWithGoogle: () => Promise<void>;
  onSyncCloudNow: () => Promise<void>;
  onSignOutCloud: () => Promise<void>;
  onDeleteCloudAccount: () => Promise<void>;
  onOpenLegal: (tab: 'imprint' | 'privacy') => void;
  onExportJson: () => void;
  onImportJson: (
    file: File,
    mode: BackupImportMode,
  ) => Promise<{
    addedCategories: number;
    addedSubgroups: number;
    addedEntries: number;
    skippedDuplicates: number;
  }>;
  onResetNotebook: () => Promise<void>;
  onFullFactoryReset: () => Promise<void>;
  onClose: () => void;
}

export function BackupModal({
  counts,
  preferredFilterUnits,
  voiceRevealEngine,
  voiceRevealDebug,
  cloudUser,
  lastSyncedAt,
  syncBusy,
  pendingOfflinePush,
  updateInfo,
  onCheckUpdates,
  lang,
  t,
  onChangePreferredFilterUnits,
  onChangeVoiceRevealEngine,
  onToggleVoiceRevealDebug,
  onSignInWithGoogle,
  onSyncCloudNow,
  onSignOutCloud,
  onDeleteCloudAccount,
  onOpenLegal,
  onExportJson,
  onImportJson,
  onResetNotebook,
  onFullFactoryReset,
  onClose,
}: BackupModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<BackupImportMode>('merge');
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [checkedUpToDate, setCheckedUpToDate] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);

  const toggleFilterUnit = (unit: NavigationUnit) => {
    const exists = preferredFilterUnits.includes(unit);
    if (exists) {
      if (preferredFilterUnits.length <= 1) return;
      onChangePreferredFilterUnits(preferredFilterUnits.filter((u) => u !== unit));
    } else {
      const order: NavigationUnit[] = ['surah', 'page', 'juz', 'hizb'];
      const next = [...preferredFilterUnits, unit].sort(
        (a, b) => order.indexOf(a) - order.indexOf(b),
      );
      onChangePreferredFilterUnits(next);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);

    if (mode === 'replace' && !window.confirm(t.backup.replaceConfirm)) {
      e.target.value = '';
      return;
    }

    try {
      const stats = await onImportJson(file, mode);
      const msg =
        mode === 'merge'
          ? formatTemplate(t.backup.importSuccessMerge, {
              categories: formatNumber(stats.addedCategories, lang),
              subgroups: formatNumber(stats.addedSubgroups, lang),
              entries: formatNumber(stats.addedEntries, lang),
              skipped: formatNumber(stats.skippedDuplicates, lang),
            })
          : formatTemplate(t.backup.importSuccessReplace, {
              categories: formatNumber(stats.addedCategories, lang),
              subgroups: formatNumber(stats.addedSubgroups, lang),
              entries: formatNumber(stats.addedEntries, lang),
            });
      setFeedback({ kind: 'success', message: msg });
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: formatTemplate(t.backup.importError, {
          error: err instanceof Error ? err.message : String(err),
        }),
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        style={{ width: 'min(620px, 100%)' }}
        role="dialog"
        aria-modal="true"
        aria-label={t.backup.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>{t.backup.title}</h2>
            <p>{t.backup.subtitle}</p>
          </div>
          <button type="button" className="mini-btn" onClick={onClose} aria-label={t.notebook.close}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {feedback && <div className={`alert-banner ${feedback.kind}`}>{feedback.message}</div>}

          {/* Preferred Search & Browse Filter Units */}
          <div className="backup-box">
            <h3>{t.backup.filterPrefsTitle}</h3>
            <p>{t.backup.filterPrefsDesc}</p>
            <div className="filter-units-picker">
              {(['surah', 'page', 'juz', 'hizb'] as NavigationUnit[]).map((unit) => {
                const active = preferredFilterUnits.includes(unit);
                const disabled = active && preferredFilterUnits.length <= 1;
                return (
                  <button
                    key={unit}
                    type="button"
                    disabled={disabled}
                    className={`pill-btn ${active ? 'active' : ''}`}
                    onClick={() => toggleFilterUnit(unit)}
                  >
                    {t.backup.filterUnits[unit]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice Reveal Speech Recognition Engine Selection (Online vs Offline Quran AI) */}
          <VoiceRevealSettingsBox
            engine={voiceRevealEngine}
            debugEnabled={voiceRevealDebug}
            lang={lang}
            t={t}
            onChangeEngine={onChangeVoiceRevealEngine}
            onToggleDebug={onToggleVoiceRevealDebug}
          />

          {/* Optional Cloud Sync via Supabase (Google Sign-In) */}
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

          {/* Manual JSON Export */}
          <div className="backup-box">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span>{t.backup.exportSectionTitle}</span>
              <span title={t.tooltips.json} className="info-tip-icon">
                <HelpCircle size={14} />
              </span>
            </h3>
            <p>
              {formatTemplate(t.backup.exportSectionDesc, {
                categories: formatNumber(counts.categories, lang),
                subgroups: formatNumber(counts.subgroups, lang),
                entries: formatNumber(counts.entries, lang),
              })}
            </p>
            <button type="button" className="icon-btn primary" title={t.tooltips.json} onClick={onExportJson}>
              <Download size={16} />
              <span>{t.backup.exportBtn}</span>
            </button>
          </div>

          {/* Manual JSON Import */}
          <div className="backup-box">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span>{t.backup.importSectionTitle}</span>
              <span title={t.tooltips.json} className="info-tip-icon">
                <HelpCircle size={14} />
              </span>
            </h3>
            <div className="field-label" style={{ marginTop: '0.4rem' }}>
              {t.backup.importModeLabel}
            </div>

            <div className="import-mode-options">
              <label className={`import-mode-card ${mode === 'merge' ? 'active' : ''}`} title={t.tooltips.merge}>
                <input
                  type="radio"
                  name="backup-import-mode"
                  checked={mode === 'merge'}
                  onChange={() => setMode('merge')}
                />
                <div>
                  <strong>{t.backup.modeMergeTitle}</strong>
                  <div className="import-mode-desc">{t.backup.modeMergeDesc}</div>
                </div>
              </label>

              <label className={`import-mode-card ${mode === 'replace' ? 'active danger-opt' : ''}`} title={t.tooltips.replace}>
                <input
                  type="radio"
                  name="backup-import-mode"
                  checked={mode === 'replace'}
                  onChange={() => setMode('replace')}
                />
                <div>
                  <strong>{t.backup.modeReplaceTitle}</strong>
                  <div className="import-mode-desc">{t.backup.modeReplaceDesc}</div>
                </div>
              </label>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="icon-btn"
              style={{ marginTop: '0.75rem' }}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={16} />
              <span>{t.backup.chooseFileBtn}</span>
            </button>
          </div>

          {/* App Version & Privacy-First GitHub Release Update Check */}
          <div className="backup-box">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0 }}>{t.updates.sectionTitle}</h3>
              <span className="meta-pill">v{APP_VERSION}</span>
            </div>
            <p style={{ marginTop: '0.35rem' }}>
              {updateInfo?.hasUpdate
                ? formatTemplate(t.updates.availableDesc, { version: `v${updateInfo.latestVersion}` })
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
                <RefreshCw size={14} style={checkingUpdate ? { animation: 'spin 1s linear infinite' } : undefined} />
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

          {/* Voluntary Support & Legal (Imprint & Privacy Policy) */}
          <div className="backup-box">
            <h3 style={{ margin: 0 }}>{t.support.settingsTitle}</h3>
            <p style={{ marginTop: '0.35rem' }}>{t.support.settingsDesc}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <a
                href={SUPPORT_PAYPAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn"
              >
                <Heart size={14} style={{ color: 'var(--accent)' }} />
                <span>{t.support.paypalBtn}</span>
                <ExternalLink size={12} />
              </a>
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

          {/* Reset / Clean Slate Section */}
          <div className="backup-box danger-box">
            <h3>{t.backup.resetSectionTitle}</h3>
            <p>{t.backup.resetSectionDesc}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                type="button"
                className="icon-btn"
                onClick={async () => {
                  if (!window.confirm(t.backup.resetNotebookConfirm)) return;
                  await onResetNotebook();
                  setFeedback({ kind: 'success', message: t.backup.resetNotebookDone });
                }}
              >
                <RotateCcw size={15} />
                <span>{t.backup.resetNotebookBtn}</span>
              </button>

              <button
                type="button"
                className="icon-btn danger-btn"
                onClick={async () => {
                  if (!window.confirm(t.backup.resetAllConfirm)) return;
                  await onFullFactoryReset();
                }}
              >
                <Trash2 size={15} />
                <span>{t.backup.resetAllBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
