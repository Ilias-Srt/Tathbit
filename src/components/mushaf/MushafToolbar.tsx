import { useRef, useState } from 'react';
import {
  BookOpen,
  Eye,
  EyeOff,
  FileImage,
  Highlighter,
  Layers,
  Loader2,
  Mic,
  MicOff,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  Language,
  MushafMarkerColor,
  MushafPageEditionId,
  MushafToolMode,
  QuranViewMode,
  VoiceRevealEngineId,
} from '../../types/quran';
import type { TranslationDict } from '../../i18n/en';
import type { MushafEditionOption } from '../../mushaf/mushafAssets';
import type { HifzRule } from './hifzState';
import { formatNumber, formatTemplate } from '../../i18n';
import type {
  VoiceRevealDebugInfo,
  VoiceRevealErrorCode,
  VoiceRevealModelProgress,
  VoiceRevealStatus,
} from '../../services/voiceReveal';

export const MARKER_COLOR_SWATCHES: Array<{ id: MushafMarkerColor; hex: string }> = [
  { id: 'gold', hex: '#d99b1e' },
  { id: 'emerald', hex: '#15803d' },
  { id: 'coral', hex: '#dc2626' },
  { id: 'sky', hex: '#2563eb' },
  { id: 'plum', hex: '#9333ea' },
];

interface MushafToolbarProps {
  viewMode: Exclude<QuranViewMode, 'cards'>;
  toolMode: MushafToolMode;
  markerColor: MushafMarkerColor;
  markScope: 'word' | 'verse';
  hifzScope: 'word' | 'verse';
  activeHifzRule: HifzRule;
  showNotebookIndicators: boolean;
  editions: MushafEditionOption[];
  selectedEdition: MushafPageEditionId | null;
  tajweedColorsOn: boolean;
  paperModeOn: boolean;
  pageContinuousScroll: boolean;
  supportsWordInteraction: boolean;
  customImageCount: number;
  customImportStatus: string | null;
  lang: Language;
  t: TranslationDict;
  onChangeToolMode: (mode: MushafToolMode) => void;
  onChangeMarkerColor: (color: MushafMarkerColor) => void;
  onChangeMarkScope: (scope: 'word' | 'verse') => void;
  onChangeHifzScope: (scope: 'word' | 'verse') => void;
  onClearPageMarks: () => void;
  onSelectHifzRule: (rule: Exclude<HifzRule, 'none'>) => void;
  onToggleNotebookIndicators: (v: boolean) => void;
  onChangeEdition: (id: MushafPageEditionId) => void;
  onToggleTajweedColors: (v: boolean) => void;
  onTogglePaperMode: (v: boolean) => void;
  onTogglePageContinuousScroll: (v: boolean) => void;
  onImportCustomFiles: (files: FileList) => void;
  onClearCustomImages: () => void;
}

export function MushafToolbar({
  viewMode,
  toolMode,
  markerColor,
  markScope,
  hifzScope,
  activeHifzRule,
  showNotebookIndicators,
  editions,
  selectedEdition,
  tajweedColorsOn,
  paperModeOn,
  pageContinuousScroll,
  supportsWordInteraction,
  customImageCount,
  customImportStatus,
  lang,
  t,
  onChangeToolMode,
  onChangeMarkerColor,
  onChangeMarkScope,
  onChangeHifzScope,
  onClearPageMarks,
  onSelectHifzRule,
  onToggleNotebookIndicators,
  onChangeEdition,
  onToggleTajweedColors,
  onTogglePaperMode,
  onTogglePageContinuousScroll,
  onImportCustomFiles,
  onClearCustomImages,
}: MushafToolbarProps) {
  const [optionsOpen, setOptionsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeEditionObj = editions.find((e) => e.id === selectedEdition) ?? null;

  return (
    <div className="mushaf-toolbar-card no-print">
      <div className="mushaf-toolbar-top">
        {/* 3 Clean Tool Modes: Read | Mark | Hifz */}
        <div className="mushaf-tool-modes" role="tablist" aria-label={t.mushaf.toolbarLabel}>
          <button
            type="button"
            role="tab"
            aria-selected={toolMode === 'read'}
            className={`pill-btn ${toolMode === 'read' ? 'active' : ''}`}
            onClick={() => onChangeToolMode('read')}
          >
            <BookOpen size={14} />
            <span>{t.mushaf.toolRead}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={toolMode === 'mark'}
            className={`pill-btn ${toolMode === 'mark' ? 'active' : ''}`}
            onClick={() => onChangeToolMode('mark')}
          >
            <Highlighter size={14} />
            <span>{t.mushaf.toolMark}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={toolMode === 'hifz'}
            className={`pill-btn ${toolMode === 'hifz' ? 'active' : ''}`}
            onClick={() => onChangeToolMode('hifz')}
          >
            <EyeOff size={14} />
            <span>{t.mushaf.toolHifz}</span>
          </button>
        </div>

        {/* Edition Selector (when multiple Mushaf editions exist) + Lean Options Drawer */}
        <div className="mushaf-toolbar-right">
          {viewMode === 'mushaf_page' && editions.length > 1 && (
            <select
              className="mushaf-edition-select compact-edition"
              aria-label={t.mushaf.editionLabel}
              value={selectedEdition ?? editions[0].id}
              onChange={(e) => onChangeEdition(e.target.value as MushafPageEditionId)}
            >
              {editions.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {lang === 'ar' ? ed.labelAr : ed.labelEn}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            className={`mini-btn ${optionsOpen ? 'active' : ''}`}
            onClick={() => setOptionsOpen((v) => !v)}
          >
            <SlidersHorizontal size={14} />
            <span>{t.mushaf.optionsBtn}</span>
          </button>
        </div>
      </div>

      {/* Contextual Row ONLY in MARK Mode */}
      {toolMode === 'mark' && (
        <div className="mushaf-subbar">
          <div className="mushaf-swatch-group">
            {MARKER_COLOR_SWATCHES.map((sw) => (
              <button
                key={sw.id}
                type="button"
                className={`mushaf-color-dot ${markerColor === sw.id ? 'active' : ''}`}
                style={{ backgroundColor: sw.hex }}
                aria-label={sw.id}
                onClick={() => onChangeMarkerColor(sw.id)}
              />
            ))}
          </div>

          <div className="mushaf-inline-group">
            {supportsWordInteraction && (
              <>
                <button
                  type="button"
                  className={`pill-btn ${markScope === 'word' ? 'active' : ''}`}
                  onClick={() => onChangeMarkScope('word')}
                >
                  {t.mushaf.tapWord}
                </button>
                <button
                  type="button"
                  className={`pill-btn ${markScope === 'verse' ? 'active' : ''}`}
                  onClick={() => onChangeMarkScope('verse')}
                >
                  {t.mushaf.tapVerse}
                </button>
              </>
            )}

            <button type="button" className="mini-btn danger-hover" onClick={onClearPageMarks}>
              <Trash2 size={13} />
              <span>{t.mushaf.clearPageMarks}</span>
            </button>
          </div>
        </div>
      )}

      {/* Contextual Preset Row ONLY in HIFZ Mode (Clear, unambiguous wording!) */}
      {toolMode === 'hifz' && (
        <div className="mushaf-subbar">
          <div className="mushaf-inline-group">
            <span className="group-label">{t.mushaf.presetsLabel}</span>
            <button
              type="button"
              className={`pill-btn ${activeHifzRule === 'all' ? 'active' : ''}`}
              onClick={() => onSelectHifzRule('all')}
            >
              {t.mushaf.presetHideAll}
            </button>
            {supportsWordInteraction && (
              <>
                <button
                  type="button"
                  className={`pill-btn ${activeHifzRule === 'openings' ? 'active' : ''}`}
                  onClick={() => onSelectHifzRule('openings')}
                >
                  {t.mushaf.presetOpenings}
                </button>
                <button
                  type="button"
                  className={`pill-btn ${activeHifzRule === 'endings' ? 'active' : ''}`}
                  onClick={() => onSelectHifzRule('endings')}
                >
                  {t.mushaf.presetEndings}
                </button>
                <button
                  type="button"
                  className={`pill-btn ${activeHifzRule === 'marked' ? 'active' : ''}`}
                  onClick={() => onSelectHifzRule('marked')}
                >
                  {t.mushaf.presetMarked}
                </button>
              </>
            )}
          </div>

          {supportsWordInteraction && (
            <div className="mushaf-inline-group">
              <span className="group-label">{t.mushaf.tapLabel}</span>
              <button
                type="button"
                className={`pill-btn ${hifzScope === 'word' ? 'active' : ''}`}
                onClick={() => onChangeHifzScope('word')}
              >
                {t.mushaf.tapWord}
              </button>
              <button
                type="button"
                className={`pill-btn ${hifzScope === 'verse' ? 'active' : ''}`}
                onClick={() => onChangeHifzScope('verse')}
              >
                {t.mushaf.tapVerse}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Lean Collapsible Options Drawer (Fonts & sizes live globally in the top Aa Display menu) */}
      {optionsOpen && (
        <div className="mushaf-options-drawer">
          <label className="toggle-chip">
            <input
              type="checkbox"
              checked={showNotebookIndicators}
              onChange={(e) => onToggleNotebookIndicators(e.target.checked)}
            />
            <span>{t.mushaf.showNotebookIndicators}</span>
          </label>

          <label className="toggle-chip" title={t.mushaf.paperModeHint}>
            <input
              type="checkbox"
              checked={paperModeOn}
              onChange={(e) => onTogglePaperMode(e.target.checked)}
            />
            <FileImage size={13} />
            <span>{t.mushaf.paperMode}</span>
          </label>

          {viewMode === 'mushaf_page' && (
            <>
              {activeEditionObj?.supportsTajweedToggle && (
                <button
                  type="button"
                  className={`pill-btn ${tajweedColorsOn ? 'active' : ''}`}
                  onClick={() => onToggleTajweedColors(!tajweedColorsOn)}
                >
                  <Sparkles size={13} />
                  <span>{t.mushaf.tajweedColors}</span>
                </button>
              )}

              <label className="toggle-chip">
                <input
                  type="checkbox"
                  checked={pageContinuousScroll}
                  onChange={(e) => onTogglePageContinuousScroll(e.target.checked)}
                />
                <Layers size={13} />
                <span>{t.mushaf.pageContinuousScroll}</span>
              </label>

              <div className="mushaf-custom-pack-box">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".zip,image/jpeg,image/png,image/webp,image/svg+xml"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      onImportCustomFiles(e.target.files);
                      e.target.value = '';
                    }
                  }}
                />
                <button
                  type="button"
                  className="mini-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={13} />
                  <span>{t.mushaf.importCustomPackBtn}</span>
                </button>
                {customImageCount > 0 && (
                  <>
                    <span className="meta-pill">
                      {formatNumber(customImageCount, lang)} / {formatNumber(604, lang)}
                    </span>
                    <button
                      type="button"
                      className="mini-btn danger-hover"
                      onClick={onClearCustomImages}
                    >
                      <Trash2 size={13} />
                      <span>{t.mushaf.clearCustomPackBtn}</span>
                    </button>
                  </>
                )}
                {customImportStatus && (
                  <span className="mushaf-import-status">{customImportStatus}</span>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Slim bottom Hifz Recitation Dock — stays cleanly reachable even in full-screen Focus Mode
 * with ONLY the 4 essential buttons: + Opening | + Word | + Verse | Show/Hide All.
 */
export interface HifzDockVoiceRevealProps {
  engineId: VoiceRevealEngineId;
  status: VoiceRevealStatus;
  isActive: boolean;
  audioLevel: number;
  downloadProgress: VoiceRevealModelProgress | null;
  lastDebug?: VoiceRevealDebugInfo | null;
  debugEnabled?: boolean;
  errorCode: VoiceRevealErrorCode | null;
  lang: Language;
  onToggle: () => void;
  onSwitchToOffline: () => void;
  onDismissError: () => void;
}

interface MushafHifzDockProps {
  supportsWordInteraction: boolean;
  isCurrentlyHiding: boolean;
  t: TranslationDict;
  onRevealNextOpening: () => void;
  onRevealNextWord: () => void;
  onRevealNextVerse: () => void;
  onToggleHideShowAll: () => void;
  /** Strictly provided ONLY in Flow (Continuous) mode when Hifz is active */
  voiceReveal?: HifzDockVoiceRevealProps | null;
}

export function MushafHifzDock({
  supportsWordInteraction,
  isCurrentlyHiding,
  t,
  onRevealNextOpening,
  onRevealNextWord,
  onRevealNextVerse,
  onToggleHideShowAll,
  voiceReveal,
}: MushafHifzDockProps) {
  const getVoiceErrorText = (code: VoiceRevealErrorCode): string => {
    if (code === 'not-supported') return t.voiceReveal.errorNotSupported;
    if (code === 'permission-denied') return t.voiceReveal.errorPermissionDenied;
    if (code === 'no-mic') return t.voiceReveal.errorNoMic;
    if (code === 'network') return t.voiceReveal.errorNetwork;
    if (code === 'model-load-failed') return t.voiceReveal.errorModelLoad;
    return t.voiceReveal.errorUnknown;
  };

  const showStatusPill =
    voiceReveal &&
    (voiceReveal.status === 'downloading' ||
      voiceReveal.status === 'listening' ||
      voiceReveal.status === 'processing' ||
      voiceReveal.errorCode !== null);

  return (
    <div className="mushaf-hifz-dock-wrap no-print">
      {/* Subtle Live Voice Reveal Status / Download / Error Pill (Flow + Hifz ONLY) */}
      {showStatusPill && voiceReveal && (
        <div
          className={`voice-dock-status-pill ${voiceReveal.errorCode ? 'is-error' : ''}`}
          role="status"
          aria-live="polite"
        >
          {voiceReveal.errorCode ? (
            <>
              <span>{getVoiceErrorText(voiceReveal.errorCode)}</span>
              {voiceReveal.errorCode === 'not-supported' &&
                voiceReveal.engineId === 'web-speech' && (
                  <button
                    type="button"
                    className="mini-btn active"
                    onClick={voiceReveal.onSwitchToOffline}
                  >
                    {t.voiceReveal.switchToOfflineBtn}
                  </button>
                )}
              <button
                type="button"
                className="tiny-icon-btn"
                onClick={voiceReveal.onDismissError}
                aria-label={t.notebook.close}
              >
                <X size={13} />
              </button>
            </>
          ) : voiceReveal.status === 'downloading' ? (
            <div className="voice-dock-dl-row">
              <Loader2 size={13} style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }} />
              <span>
                {formatTemplate(t.voiceReveal.downloadingProgress, {
                  pct: formatNumber(voiceReveal.downloadProgress?.progress ?? 0, voiceReveal.lang),
                })}
              </span>
              <div className="voice-dock-mini-bar">
                <div
                  className="voice-dock-mini-fill"
                  style={{ width: `${Math.max(5, voiceReveal.downloadProgress?.progress ?? 0)}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="voice-dock-live-row">
              <span className="voice-live-dot" />
              <span className="voice-level-bars" aria-hidden="true">
                <span
                  style={{
                    transform: `scaleY(${Math.max(0.25, Math.min(1, voiceReveal.audioLevel * 1.15))})`,
                  }}
                />
                <span
                  style={{
                    transform: `scaleY(${Math.max(0.32, Math.min(1, voiceReveal.audioLevel * 1.45))})`,
                  }}
                />
                <span
                  style={{
                    transform: `scaleY(${Math.max(0.22, Math.min(1, voiceReveal.audioLevel * 0.95))})`,
                  }}
                />
              </span>
              <span>
                {voiceReveal.status === 'processing'
                  ? t.voiceReveal.statusProcessing
                  : t.voiceReveal.statusListening}
              </span>
              <span className="voice-engine-tag">
                {voiceReveal.engineId === 'offline-whisper'
                  ? t.voiceReveal.engineOfflineShort
                  : t.voiceReveal.engineOnlineShort}
              </span>
              {voiceReveal.debugEnabled && voiceReveal.lastDebug && (
                <span className="voice-debug-inline" dir="auto">
                  {voiceReveal.lastDebug.error
                    ? `⚠ ${voiceReveal.lastDebug.error}`
                    : `«${voiceReveal.lastDebug.rawText || '—'}»${
                        voiceReveal.lastDebug.durationMs !== undefined
                          ? ` (${voiceReveal.lastDebug.durationMs}ms)`
                          : ''
                      }`}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mushaf-hifz-dock" role="toolbar" aria-label={t.mushaf.toolHifz}>
        {supportsWordInteraction && (
          <>
            <button type="button" className="hifz-dock-btn" onClick={onRevealNextOpening}>
              <span>{t.mushaf.revealNextOpening}</span>
            </button>
            <button type="button" className="hifz-dock-btn" onClick={onRevealNextWord}>
              <span>{t.mushaf.revealNextWord}</span>
            </button>
          </>
        )}
        <button type="button" className="hifz-dock-btn" onClick={onRevealNextVerse}>
          <span>{t.mushaf.revealNextVerse}</span>
        </button>

        {/* Voice Reveal Mic Button — STRICTLY Flow + Hifz ONLY, right next to +Word / +Verse */}
        {voiceReveal && (
          <button
            type="button"
            className={`hifz-dock-btn voice-mic-dock-btn ${voiceReveal.isActive ? 'is-listening' : ''}`}
            onClick={voiceReveal.onToggle}
            aria-pressed={voiceReveal.isActive}
            title={voiceReveal.isActive ? t.voiceReveal.stopBtn : t.voiceReveal.startBtnHint}
          >
            {voiceReveal.status === 'downloading' ? (
              <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
            ) : voiceReveal.isActive ? (
              <MicOff size={14} />
            ) : (
              <Mic size={14} />
            )}
            <span>
              {voiceReveal.status === 'downloading'
                ? `${formatNumber(voiceReveal.downloadProgress?.progress ?? 0, voiceReveal.lang)}%`
                : voiceReveal.isActive
                  ? t.voiceReveal.stopBtn
                  : t.voiceReveal.startBtn}
            </span>
          </button>
        )}

        <button
          type="button"
          className={`hifz-dock-btn ${isCurrentlyHiding ? 'primary' : 'accent-outline'}`}
          onClick={onToggleHideShowAll}
        >
          {isCurrentlyHiding ? <Eye size={14} /> : <EyeOff size={14} />}
          <span>{isCurrentlyHiding ? t.mushaf.revealAll : t.mushaf.hideAllAgain}</span>
        </button>
      </div>
    </div>
  );
}
