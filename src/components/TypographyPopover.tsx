import { RotateCcw, X } from 'lucide-react';
import type { CardDensity, QuranFontChoice, UserSettings } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber } from '../i18n';

interface TypographyPopoverProps {
  settings: UserSettings;
  t: TranslationDict;
  onUpdate: (patch: Partial<UserSettings>) => void;
  onReset: () => void;
  onClose: () => void;
}

const UI_PRESETS: Array<{ key: 's' | 'm' | 'l' | 'xl'; value: number }> = [
  { key: 's', value: 0.9 },
  { key: 'm', value: 1.0 },
  { key: 'l', value: 1.12 },
  { key: 'xl', value: 1.24 },
];

export function TypographyPopover({
  settings,
  t,
  onUpdate,
  onReset,
  onClose,
}: TypographyPopoverProps) {
  const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

  return (
    <div className="popover-panel" role="dialog" aria-label={t.typography.title}>
      <div className="popover-header">
        <h3>{t.typography.title}</h3>
        <button type="button" className="mini-btn" onClick={onClose} aria-label={t.riwayatManager.close}>
          <X size={14} />
        </button>
      </div>

      {/* Quran Script Size */}
      <div className="control-row">
        <div className="control-row-label">
          <span>{t.typography.quranSize}</span>
          <span>{formatNumber(settings.quranFontSize, settings.language)}px</span>
        </div>
        <div className="slider-line">
          <button
            type="button"
            className="mini-btn"
            onClick={() => onUpdate({ quranFontSize: clamp(settings.quranFontSize - 2, 18, 64) })}
          >
            −
          </button>
          <input
            type="range"
            min={18}
            max={64}
            step={1}
            value={settings.quranFontSize}
            onChange={(e) => onUpdate({ quranFontSize: Number(e.target.value) })}
          />
          <button
            type="button"
            className="mini-btn"
            onClick={() => onUpdate({ quranFontSize: clamp(settings.quranFontSize + 2, 18, 64) })}
          >
            +
          </button>
        </div>
      </div>

      {/* Quran Line Spacing */}
      <div className="control-row">
        <div className="control-row-label">
          <span>{t.typography.quranLineHeight}</span>
          <span>{settings.quranLineHeight.toFixed(2)}×</span>
        </div>
        <div className="slider-line">
          <input
            type="range"
            min={1.75}
            max={3.1}
            step={0.05}
            value={settings.quranLineHeight}
            onChange={(e) => onUpdate({ quranLineHeight: Number(e.target.value) })}
          />
        </div>
      </div>

      {/* General UI Scale: 4 named presets (S / M / L / XL) + fine slider */}
      <div className="control-row">
        <div className="control-row-label">
          <span>{t.typography.uiScale}</span>
          <span>{formatNumber(Math.round(settings.uiScale * 100), settings.language)}%</span>
        </div>
        <div className="preset-grid-4">
          {UI_PRESETS.map((p) => {
            const isMatch = Math.abs(settings.uiScale - p.value) < 0.025;
            return (
              <button
                key={p.key}
                type="button"
                className={`theme-pill ${isMatch ? 'active' : ''}`}
                onClick={() => onUpdate({ uiScale: p.value })}
              >
                {t.typography.uiScalePresets[p.key]}
              </button>
            );
          })}
        </div>
        <div className="slider-line" style={{ marginTop: '0.45rem' }}>
          <input
            type="range"
            min={0.85}
            max={1.3}
            step={0.02}
            value={settings.uiScale}
            onChange={(e) => onUpdate({ uiScale: Number(e.target.value) })}
          />
        </div>
      </div>

      {/* Card Density: Compact vs Comfortable */}
      <div className="control-row">
        <div className="control-row-label">
          <span>{t.typography.densityLabel}</span>
        </div>
        <div className="preset-grid-2">
          {(['compact', 'comfortable'] as CardDensity[]).map((d) => (
            <button
              key={d}
              type="button"
              className={`theme-pill ${settings.cardDensity === d ? 'active' : ''}`}
              onClick={() => onUpdate({ cardDensity: d })}
            >
              {t.typography.densities[d]}
            </button>
          ))}
        </div>
      </div>

      {/* Quran Font Selector */}
      <div className="control-row">
        <div className="control-row-label">
          <span>{t.typography.quranFont}</span>
        </div>
        <select
          className="select-full"
          value={settings.quranFontChoice}
          onChange={(e) => onUpdate({ quranFontChoice: e.target.value as QuranFontChoice })}
        >
          <option value="auto-kfgqpc">{t.typography.fonts['auto-kfgqpc']}</option>
          <option value="moroccan-muhammadi">{t.typography.fonts['moroccan-muhammadi']}</option>
          <option value="amiri-quran">{t.typography.fonts['amiri-quran']}</option>
          <option value="scheherazade-new">{t.typography.fonts['scheherazade-new']}</option>
        </select>
      </div>

      {/* Live Preview */}
      <div className="typo-preview">
        <div className="quran-text" dir="rtl" lang="ar" style={{ textAlign: 'center' }}>
          {t.typography.previewText}
        </div>
      </div>

      <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="icon-btn" onClick={onReset}>
          <RotateCcw size={14} />
          {t.typography.reset}
        </button>
      </div>
    </div>
  );
}
