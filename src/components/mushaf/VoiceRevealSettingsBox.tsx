import { Check, Globe, Mic } from 'lucide-react';
import type { TranslationDict } from '../../i18n/en';
import { isWebSpeechSupported } from '../../services/voiceReveal';

interface VoiceRevealSettingsBoxProps {
  debugEnabled: boolean;
  t: TranslationDict;
  onToggleDebug: (enabled: boolean) => void;
}

export function VoiceRevealSettingsBox({
  debugEnabled,
  t,
  onToggleDebug,
}: VoiceRevealSettingsBoxProps) {
  const webSpeechOk = isWebSpeechSupported();

  return (
    <div className="backup-box voice-settings-box">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <Mic size={16} />
        <span>{t.voiceReveal.settingsTitle}</span>
      </h3>
      <p>{t.voiceReveal.settingsDesc}</p>

      <div className="import-mode-options" style={{ marginTop: '0.55rem' }}>
        <div className="import-mode-card active" style={{ cursor: 'default' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <Globe size={14} />
              <strong>{t.voiceReveal.engineOnlineTitle}</strong>
              {webSpeechOk && (
                <span className="meta-pill gold">
                  <Check size={11} style={{ marginInlineEnd: 3 }} />
                  {t.voiceReveal.defaultBadge}
                </span>
              )}
            </div>
            <div className="import-mode-desc">{t.voiceReveal.engineOnlineDesc}</div>
            {!webSpeechOk && (
              <div className="voice-unsupported-inline">
                <span>{t.voiceReveal.browserUnsupportedHint}</span>
              </div>
            )}
          </div>
        </div>
      </div>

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
