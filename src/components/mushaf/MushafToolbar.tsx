import { Eye, EyeOff, Mic, MicOff, Trash2, X } from 'lucide-react';
import type { MushafMarkerColor, MushafToolMode } from '../../types/quran';
import type { TranslationDict } from '../../i18n/en';
import { formatTemplate } from '../../i18n';
import type { HifzRule } from './hifzState';
import type {
  VoiceRevealDebugInfo,
  VoiceRevealErrorCode,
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
  toolMode: MushafToolMode;
  markerColor: MushafMarkerColor;
  markScope: 'word' | 'verse';
  hifzScope: 'word' | 'verse';
  activeHifzRule: HifzRule;
  supportsWordInteraction: boolean;
  t: TranslationDict;
  onChangeMarkerColor: (color: MushafMarkerColor) => void;
  onChangeMarkScope: (scope: 'word' | 'verse') => void;
  onChangeHifzScope: (scope: 'word' | 'verse') => void;
  onClearPageMarks: () => void;
  onSelectHifzRule: (rule: Exclude<HifzRule, 'none'>) => void;
}

/**
 * Slim contextual sub-strip rendered ONLY when Mark or Hifz is active.
 * All Mushaf/Flow/Cards options (Edition, Tajweed, Paper Mode, Continuous Scroll, Custom Pack)
 * now live cleanly inside the global Settings modal (gear icon top-right).
 */
export function MushafToolbar({
  toolMode,
  markerColor,
  markScope,
  hifzScope,
  activeHifzRule,
  supportsWordInteraction,
  t,
  onChangeMarkerColor,
  onChangeMarkScope,
  onChangeHifzScope,
  onClearPageMarks,
  onSelectHifzRule,
}: MushafToolbarProps) {
  if (toolMode === 'read') return null;

  return (
    <div className="mushaf-toolbar-inline no-print">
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
                  className={`pill-btn compact ${markScope === 'word' ? 'active' : ''}`}
                  onClick={() => onChangeMarkScope('word')}
                >
                  {t.mushaf.tapWord}
                </button>
                <button
                  type="button"
                  className={`pill-btn compact ${markScope === 'verse' ? 'active' : ''}`}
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

      {/* Contextual Preset Row ONLY in HIFZ Mode */}
      {toolMode === 'hifz' && (
        <div className="mushaf-subbar mushaf-hifz-subbar">
          <div className="mushaf-inline-group mushaf-hifz-presets-row">
            <span className="group-label">{t.mushaf.presetsLabel}</span>
            <button
              type="button"
              className={`pill-btn compact ${activeHifzRule === 'all' ? 'active' : ''}`}
              onClick={() => onSelectHifzRule('all')}
            >
              {t.mushaf.presetHideAll}
            </button>
            {supportsWordInteraction && (
              <>
                <button
                  type="button"
                  className={`pill-btn compact ${activeHifzRule === 'openings' ? 'active' : ''}`}
                  onClick={() => onSelectHifzRule('openings')}
                >
                  {t.mushaf.presetOpenings}
                </button>
                <button
                  type="button"
                  className={`pill-btn compact ${activeHifzRule === 'endings' ? 'active' : ''}`}
                  onClick={() => onSelectHifzRule('endings')}
                >
                  {t.mushaf.presetEndings}
                </button>
                <button
                  type="button"
                  className={`pill-btn compact ${activeHifzRule === 'marked' ? 'active' : ''}`}
                  onClick={() => onSelectHifzRule('marked')}
                >
                  {t.mushaf.presetMarked}
                </button>
              </>
            )}
          </div>

          {supportsWordInteraction && (
            <div className="mushaf-inline-group mushaf-hifz-tap-row">
              <span className="group-label">{t.mushaf.tapLabel}</span>
              <button
                type="button"
                className={`pill-btn compact ${hifzScope === 'word' ? 'active' : ''}`}
                onClick={() => onChangeHifzScope('word')}
              >
                {t.mushaf.tapWord}
              </button>
              <button
                type="button"
                className={`pill-btn compact ${hifzScope === 'verse' ? 'active' : ''}`}
                onClick={() => onChangeHifzScope('verse')}
              >
                {t.mushaf.tapVerse}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Slim bottom Hifz Recitation Dock — stays cleanly reachable even in full-screen Focus Mode
 * with ONLY the essential buttons: + Opening | + Word | + Verse | Voice (Flow & Hafs Mushaf) | Show/Hide All.
 */
export interface HifzDockVoiceRevealProps {
  status: VoiceRevealStatus;
  isActive: boolean;
  audioLevel: number;
  lastDebug?: VoiceRevealDebugInfo | null;
  debugEnabled?: boolean;
  errorCode: VoiceRevealErrorCode | null;
  foundVerseLabel?: string | null;
  onToggle: () => void;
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
    return t.voiceReveal.errorUnknown;
  };

  const showStatusPill =
    voiceReveal &&
    (voiceReveal.status === 'listening' ||
      voiceReveal.status === 'processing' ||
      voiceReveal.errorCode !== null ||
      Boolean(voiceReveal.foundVerseLabel));

  return (
    <div className="mushaf-hifz-dock-wrap no-print">
      {showStatusPill && voiceReveal && (
        <div
          className={`voice-dock-status-pill ${voiceReveal.errorCode ? 'is-error' : ''}`}
          role="status"
          aria-live="polite"
        >
          {voiceReveal.errorCode ? (
            <>
              <span>{getVoiceErrorText(voiceReveal.errorCode)}</span>
              <button
                type="button"
                className="tiny-icon-btn"
                onClick={voiceReveal.onDismissError}
                aria-label={t.notebook.close}
              >
                <X size={13} />
              </button>
            </>
          ) : voiceReveal.foundVerseLabel ? (
            <div className="voice-dock-live-row">
              {voiceReveal.isActive && <span className="voice-live-dot" />}
              <span>
                {formatTemplate(t.voiceReveal.foundVerse, { ref: voiceReveal.foundVerseLabel })}
              </span>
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
                  : !isCurrentlyHiding
                    ? t.voiceReveal.findListening
                    : t.voiceReveal.statusListening}
              </span>
              {voiceReveal.debugEnabled && voiceReveal.lastDebug && (
                <span className="voice-debug-inline" dir="auto">
                  {voiceReveal.lastDebug.error
                    ? `⚠ ${voiceReveal.lastDebug.error}`
                    : `«${voiceReveal.lastDebug.rawText || '—'}»`}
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

        {voiceReveal && (
          <button
            type="button"
            className={`hifz-dock-btn voice-mic-dock-btn ${voiceReveal.isActive ? 'is-listening' : ''}`}
            onClick={voiceReveal.onToggle}
            aria-pressed={voiceReveal.isActive}
            title={voiceReveal.isActive ? t.voiceReveal.stopBtn : t.voiceReveal.startBtnHint}
          >
            {voiceReveal.isActive ? <MicOff size={14} /> : <Mic size={14} />}
            <span>{voiceReveal.isActive ? t.voiceReveal.stopBtn : t.voiceReveal.startBtn}</span>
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
