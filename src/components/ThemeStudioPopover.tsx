import { Check, X } from 'lucide-react';
import type { AccentPreset, ThemeMode, UserSettings } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { ACCENT_PRESETS, CURATED_THEMES } from '../styles/themes';

interface ThemeStudioPopoverProps {
  settings: UserSettings;
  t: TranslationDict;
  onUpdate: (patch: Partial<UserSettings>) => void;
  onClose: () => void;
}

export function ThemeStudioPopover({
  settings,
  t,
  onUpdate,
  onClose,
}: ThemeStudioPopoverProps) {
  return (
    <div className="popover-panel theme-studio-popover" role="dialog" aria-label={t.themeStudio.title}>
      <div className="popover-header">
        <div>
          <h3>{t.themeStudio.title}</h3>
          <p className="popover-subtitle">{t.themeStudio.subtitle}</p>
        </div>
        <button type="button" className="mini-btn" onClick={onClose} aria-label={t.notebook.close}>
          <X size={14} />
        </button>
      </div>

      <div className="field-label">{t.themeStudio.backgroundsLabel}</div>
      <div className="theme-grid">
        {CURATED_THEMES.map((theme) => {
          const active = settings.theme === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              className={`theme-swatch-card ${active ? 'active' : ''}`}
              onClick={() => onUpdate({ theme: theme.id as ThemeMode })}
            >
              <span
                className="theme-preview-box"
                style={{
                  backgroundColor: theme.swatchBg,
                  borderColor: theme.isDark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.12)',
                }}
              >
                <span
                  className="theme-preview-mini-card"
                  style={{ backgroundColor: theme.swatchCard }}
                >
                  <span
                    className="theme-preview-line"
                    style={{ backgroundColor: theme.swatchText, width: '72%' }}
                  />
                  <span
                    className="theme-preview-line"
                    style={{ backgroundColor: theme.swatchAccent, width: '44%' }}
                  />
                </span>
                {active && (
                  <span className="theme-check-badge" style={{ backgroundColor: theme.swatchAccent }}>
                    <Check size={11} />
                  </span>
                )}
              </span>
              <span className="theme-swatch-name">
                {t.themeStudio.themeNames[theme.id]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="field-label" style={{ marginTop: '0.9rem' }}>
        {t.themeStudio.accentLabel}
      </div>
      <div className="accent-swatches-row">
        {ACCENT_PRESETS.map((ac) => {
          const active = settings.accentPreset === ac.id;
          return (
            <button
              key={ac.id}
              type="button"
              className={`accent-pill-btn ${active ? 'active' : ''}`}
              onClick={() => onUpdate({ accentPreset: ac.id as AccentPreset })}
              title={t.themeStudio.accentNames[ac.id]}
            >
              <span className="accent-circle" style={{ background: ac.swatch }} />
              <span>{t.themeStudio.accentNames[ac.id]}</span>
            </button>
          );
        })}
      </div>

      {/* Global Paper Mode Checkbox (Mushaf, Flow, Cards, Search, Notebook & Quiz) */}
      <div className="theme-paper-mode-row">
        <label className="toggle-chip" style={{ width: '100%' }}>
          <input
            type="checkbox"
            checked={Boolean(settings.paperMode)}
            onChange={(e) => onUpdate({ paperMode: e.target.checked })}
          />
          <span>{t.mushaf.paperMode}</span>
        </label>
        <p className="popover-subtitle" style={{ marginTop: '0.28rem' }}>
          {t.mushaf.paperModeHint}
        </p>
      </div>
    </div>
  );
}
