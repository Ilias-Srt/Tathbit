import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Download,
  FileImage,
  FileText,
  Heart,
  HelpCircle,
  Languages,
  Layers,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  BackupImportMode,
  Language,
  MushafPageEditionId,
  NavigationUnit,
  UserSettings,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate, SUPPORTED_LANGUAGES } from '../i18n';
import { CloudSyncPanel } from './CloudSyncPanel';
import { VoiceRevealSettingsBox } from './mushaf/VoiceRevealSettingsBox';
import { APP_VERSION, applyAppUpdate, type UpdateCheckResult } from '../utils/updateChecker';
import type { CloudUserProfile } from '../sync/supabaseSync';
import { getAvailableMushafEditions } from '../mushaf/mushafAssets';
import { clearCustomMushafImages, listCustomMushafImagePages } from '../storage/db';
import { importCustomMushafFiles } from '../mushaf/customPagesImporter';

interface BackupModalProps {
  counts: { categories: number; subgroups: number; entries: number };
  settings: UserSettings;
  preferredFilterUnits: NavigationUnit[];
  voiceRevealDebug: boolean;
  cloudUser: CloudUserProfile | null;
  lastSyncedAt?: number;
  syncBusy: boolean;
  pendingOfflinePush: boolean;
  updateInfo: UpdateCheckResult | null;
  onCheckUpdates: () => Promise<UpdateCheckResult | null>;
  lang: Language;
  t: TranslationDict;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onChangePreferredFilterUnits: (units: NavigationUnit[]) => void;
  onToggleVoiceRevealDebug: (enabled: boolean) => void;
  onSignInWithGoogle: () => Promise<void>;
  onSyncCloudNow: () => Promise<void>;
  onSignOutCloud: () => Promise<void>;
  onDeleteCloudAccount: () => Promise<void>;
  onOpenSupport: () => void;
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
  settings,
  preferredFilterUnits,
  voiceRevealDebug,
  cloudUser,
  lastSyncedAt,
  syncBusy,
  pendingOfflinePush,
  updateInfo,
  onCheckUpdates,
  lang,
  t,
  onUpdateSettings,
  onChangePreferredFilterUnits,
  onToggleVoiceRevealDebug,
  onSignInWithGoogle,
  onSyncCloudNow,
  onSignOutCloud,
  onDeleteCloudAccount,
  onOpenSupport,
  onOpenLegal,
  onExportJson,
  onImportJson,
  onResetNotebook,
  onFullFactoryReset,
  onClose,
}: BackupModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const customPackInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<BackupImportMode>('merge');
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [checkedUpToDate, setCheckedUpToDate] = useState(false);
  const [customImageCount, setCustomImageCount] = useState<number>(0);
  const [customImportStatus, setCustomImportStatus] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    void listCustomMushafImagePages().then((pages) => setCustomImageCount(pages.length));
  }, []);

  const availableEditions = useMemo(
    () => getAvailableMushafEditions(settings.activeRiwayaId, customImageCount),
    [settings.activeRiwayaId, customImageCount],
  );
  const activeEditionObj = useMemo(() => {
    if (availableEditions.length === 0) return null;
    if (settings.mushafEditionId) {
      const match = availableEditions.find((e) => e.id === settings.mushafEditionId);
      if (match) return match;
    }
    return availableEditions[0];
  }, [availableEditions, settings.mushafEditionId]);

  const handleImportCustomPack = async (files: FileList) => {
    try {
      setCustomImportStatus(
        formatTemplate(t.mushaf.customImportProgress, { done: '0', total: String(files.length) }),
      );
      const res = await importCustomMushafFiles(files, (done, total) => {
        setCustomImportStatus(
          formatTemplate(t.mushaf.customImportProgress, {
            done: formatNumber(done, lang),
            total: formatNumber(total, lang),
          }),
        );
      });
      const pages = await listCustomMushafImagePages();
      setCustomImageCount(pages.length);
      if (pages.length > 0) onUpdateSettings({ mushafEditionId: 'custom-images' });
      setCustomImportStatus(
        formatTemplate(t.mushaf.customImportDone, { count: formatNumber(res.importedCount, lang) }),
      );
    } catch (err) {
      setCustomImportStatus(err instanceof Error ? err.message : String(err));
    }
  };

  const handleClearCustomPack = async () => {
    await clearCustomMushafImages();
    setCustomImageCount(0);
    setCustomImportStatus(null);
    if (settings.mushafEditionId === 'custom-images') {
      onUpdateSettings({ mushafEditionId: undefined });
    }
  };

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

          {/* UI Language Picker right at the VERY TOP of Settings for instant access on PC & Mobile */}
          <div className="backup-box">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
                <Languages size={16} />
                <span>{t.onboarding.languageLabel}</span>
              </h3>
              <select
                className="mushaf-edition-select"
                aria-label={t.onboarding.languageLabel}
                value={settings.language}
                onChange={(e) => onUpdateSettings({ language: e.target.value as Language })}
              >
                {SUPPORTED_LANGUAGES.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Reading & Mushaf Preferences (centralized here so Quran bar stays calm & minimal) */}
          <div className="backup-box">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <BookOpen size={16} />
              <span>{t.backup.readingPrefsTitle}</span>
            </h3>
            <p>{t.backup.readingPrefsDesc}</p>

            {availableEditions.length > 0 && (
              <div style={{ marginTop: '0.5rem', marginBottom: '0.65rem' }}>
                <label className="field-label" htmlFor="settings-mushaf-edition">
                  {t.mushaf.editionLabel}
                </label>
                <select
                  id="settings-mushaf-edition"
                  className="select-full"
                  value={activeEditionObj?.id ?? availableEditions[0].id}
                  onChange={(e) =>
                    onUpdateSettings({ mushafEditionId: e.target.value as MushafPageEditionId })
                  }
                >
                  {availableEditions.map((ed) => (
                    <option key={ed.id} value={ed.id}>
                      {lang === 'ar' ? ed.labelAr : ed.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="settings-checkbox-grid">
              <label className="toggle-chip" title={t.mushaf.paperModeHint}>
                <input
                  type="checkbox"
                  checked={Boolean(settings.paperMode)}
                  onChange={(e) => onUpdateSettings({ paperMode: e.target.checked })}
                />
                <FileImage size={13} />
                <span>{t.mushaf.paperMode}</span>
              </label>

              {activeEditionObj?.supportsTajweedToggle && (
                <label className="toggle-chip">
                  <input
                    type="checkbox"
                    checked={settings.mushafTajweedColors !== false}
                    onChange={(e) => onUpdateSettings({ mushafTajweedColors: e.target.checked })}
                  />
                  <Sparkles size={13} />
                  <span>{t.mushaf.tajweedColors}</span>
                </label>
              )}

              <label className="toggle-chip">
                <input
                  type="checkbox"
                  checked={settings.mushafShowNotebookIndicators !== false}
                  onChange={(e) =>
                    onUpdateSettings({ mushafShowNotebookIndicators: e.target.checked })
                  }
                />
                <span>{t.mushaf.showNotebookIndicators}</span>
              </label>

              <label className="toggle-chip">
                <input
                  type="checkbox"
                  checked={Boolean(settings.mushafContinuousScroll)}
                  onChange={(e) => onUpdateSettings({ mushafContinuousScroll: e.target.checked })}
                />
                <Layers size={13} />
                <span>{t.backup.scrollMushafLabel}</span>
              </label>

              <label className="toggle-chip">
                <input
                  type="checkbox"
                  checked={settings.flowContinuousScroll !== false}
                  onChange={(e) => onUpdateSettings({ flowContinuousScroll: e.target.checked })}
                />
                <Layers size={13} />
                <span>{t.backup.scrollFlowLabel}</span>
              </label>

              <label className="toggle-chip">
                <input
                  type="checkbox"
                  checked={Boolean(settings.cardsContinuousScroll)}
                  onChange={(e) => onUpdateSettings({ cardsContinuousScroll: e.target.checked })}
                />
                <Layers size={13} />
                <span>{t.backup.scrollCardsLabel}</span>
              </label>
            </div>

            <div className="mushaf-custom-pack-box" style={{ marginTop: '0.65rem' }}>
              <input
                ref={customPackInputRef}
                type="file"
                multiple
                accept=".zip,image/jpeg,image/png,image/webp,image/svg+xml"
                style={{ display: 'none' }}
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    void handleImportCustomPack(e.target.files);
                    e.target.value = '';
                  }
                }}
              />
              <button
                type="button"
                className="mini-btn"
                onClick={() => customPackInputRef.current?.click()}
              >
                <Upload size={13} />
                <span>
                  {customImageCount > 0
                    ? `${t.mushaf.importCustomPackBtn} (${formatNumber(customImageCount, lang)}/604)`
                    : t.mushaf.importCustomPackBtn}
                </span>
              </button>
              {customImageCount > 0 && (
                <button
                  type="button"
                  className="mini-btn danger-hover"
                  onClick={() => void handleClearCustomPack()}
                >
                  <Trash2 size={13} />
                  <span>{t.mushaf.clearCustomPackBtn}</span>
                </button>
              )}
              {customImportStatus && (
                <span className="mushaf-custom-status">{customImportStatus}</span>
              )}
            </div>
          </div>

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

          {/* Voice Reveal Speech Recognition Info & Debug Toggle */}
          <VoiceRevealSettingsBox
            debugEnabled={voiceRevealDebug}
            didYouMeanEnabled={settings.voiceDidYouMean !== false}
            t={t}
            onToggleDebug={onToggleVoiceRevealDebug}
            onToggleDidYouMean={(enabled) => onUpdateSettings({ voiceDidYouMean: enabled })}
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
