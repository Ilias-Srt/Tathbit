import { useEffect, useState } from 'react';
import { Check, Download, Globe, HardDrive, Loader2, Mic, Trash2, WifiOff } from 'lucide-react';
import type { Language, VoiceRevealEngineId } from '../../types/quran';
import type { TranslationDict } from '../../i18n/en';
import { formatNumber, formatTemplate } from '../../i18n';
import {
  clearOfflineModelCache,
  isOfflineModelCached,
  isWebSpeechSupported,
  preloadOfflineModel,
  type VoiceRevealModelProgress,
} from '../../services/voiceReveal';

interface VoiceRevealSettingsBoxProps {
  engine: VoiceRevealEngineId;
  debugEnabled: boolean;
  lang: Language;
  t: TranslationDict;
  onChangeEngine: (engine: VoiceRevealEngineId) => void;
  onToggleDebug: (enabled: boolean) => void;
}

export function VoiceRevealSettingsBox({
  engine,
  debugEnabled,
  lang,
  t,
  onChangeEngine,
  onToggleDebug,
}: VoiceRevealSettingsBoxProps) {
  const [modelCached, setModelCached] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<VoiceRevealModelProgress | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const webSpeechOk = isWebSpeechSupported();

  useEffect(() => {
    let active = true;
    void isOfflineModelCached().then((ok) => {
      if (active) setModelCached(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleDownloadModel = async () => {
    setDownloading(true);
    setDownloadError(null);
    setProgress({ progress: 0 });
    try {
      await preloadOfflineModel((p) => setProgress(p));
      setModelCached(true);
      setProgress(null);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : String(err));
    } finally {
      setDownloading(false);
    }
  };

  const handleClearModel = async () => {
    await clearOfflineModelCache();
    setModelCached(false);
    setProgress(null);
    setDownloadError(null);
  };

  return (
    <div className="backup-box voice-settings-box">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <Mic size={16} />
        <span>{t.voiceReveal.settingsTitle}</span>
      </h3>
      <p>{t.voiceReveal.settingsDesc}</p>

      <div className="import-mode-options" style={{ marginTop: '0.55rem' }}>
        {/* Option 1: Fast Online (Web Speech API) */}
        <label className={`import-mode-card ${engine === 'web-speech' ? 'active' : ''}`}>
          <input
            type="radio"
            name="voice-reveal-engine"
            checked={engine === 'web-speech'}
            onChange={() => onChangeEngine('web-speech')}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <Globe size={14} />
              <strong>{t.voiceReveal.engineOnlineTitle}</strong>
              <span className="meta-pill">{t.voiceReveal.defaultBadge}</span>
            </div>
            <div className="import-mode-desc">{t.voiceReveal.engineOnlineDesc}</div>
            {!webSpeechOk && (
              <div className="voice-unsupported-inline">
                <span>{t.voiceReveal.browserUnsupportedHint}</span>
                {engine === 'web-speech' && (
                  <button
                    type="button"
                    className="mini-btn active"
                    onClick={(e) => {
                      e.preventDefault();
                      onChangeEngine('offline-whisper');
                    }}
                  >
                    {t.voiceReveal.switchToOfflineBtn}
                  </button>
                )}
              </div>
            )}
          </div>
        </label>

        {/* Option 2: Offline Quran AI (Local Whisper ONNX in Web Worker) */}
        <label className={`import-mode-card ${engine === 'offline-whisper' ? 'active' : ''}`}>
          <input
            type="radio"
            name="voice-reveal-engine"
            checked={engine === 'offline-whisper'}
            onChange={() => onChangeEngine('offline-whisper')}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <WifiOff size={14} />
              <strong>{t.voiceReveal.engineOfflineTitle}</strong>
              <span className="meta-pill gold">{t.voiceReveal.offlineBadge}</span>
            </div>
            <div className="import-mode-desc">{t.voiceReveal.engineOfflineDesc}</div>
          </div>
        </label>
      </div>

      {/* Offline Model Download / Cache Controls (shown when Offline Quran AI is selected or cached) */}
      {(engine === 'offline-whisper' || modelCached) && (
        <div className="voice-model-panel">
          <div className="voice-model-status-row">
            <span className={`meta-pill ${modelCached ? 'gold' : ''}`}>
              {modelCached ? (
                <>
                  <Check size={12} style={{ marginInlineEnd: 4 }} />
                  {t.voiceReveal.modelCachedBadge}
                </>
              ) : (
                <>
                  <HardDrive size={12} style={{ marginInlineEnd: 4 }} />
                  {t.voiceReveal.modelNotDownloadedBadge}
                </>
              )}
            </span>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {!modelCached && (
                <button
                  type="button"
                  className="icon-btn primary"
                  disabled={downloading}
                  onClick={() => void handleDownloadModel()}
                >
                  {downloading ? (
                    <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                  ) : (
                    <Download size={14} />
                  )}
                  <span>
                    {downloading
                      ? formatTemplate(t.voiceReveal.downloadingProgress, {
                          pct: formatNumber(progress?.progress ?? 0, lang),
                        })
                      : t.voiceReveal.downloadModelBtn}
                  </span>
                </button>
              )}

              {modelCached && !downloading && (
                <button
                  type="button"
                  className="mini-btn danger-hover"
                  onClick={() => void handleClearModel()}
                >
                  <Trash2 size={13} />
                  <span>{t.voiceReveal.removeModelBtn}</span>
                </button>
              )}
            </div>
          </div>

          {downloading && (
            <div className="voice-progress-wrap" aria-live="polite">
              <div className="voice-progress-track">
                <div
                  className="voice-progress-fill"
                  style={{ width: `${Math.max(4, progress?.progress ?? 0)}%` }}
                />
              </div>
              <div className="voice-progress-meta">
                {formatTemplate(t.voiceReveal.downloadingHint, {
                  pct: formatNumber(progress?.progress ?? 0, lang),
                })}
              </div>
            </div>
          )}

          {downloadError && (
            <div className="alert-banner error" style={{ marginTop: '0.5rem', marginBottom: 0 }}>
              {formatTemplate(t.voiceReveal.errorModelDownload, { detail: downloadError })}
            </div>
          )}
        </div>
      )}

      {/* Optional Raw Transcript Debug Log Toggle */}
      <label className="toggle-chip" style={{ marginTop: '0.65rem' }}>
        <input
          type="checkbox"
          checked={debugEnabled}
          onChange={(e) => onToggleDebug(e.target.checked)}
        />
        <span>{t.voiceReveal.debugToggleLabel}</span>
      </label>
    </div>
  );
}
