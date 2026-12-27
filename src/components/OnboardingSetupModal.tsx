import { Check, FileImage, Sparkles, X } from 'lucide-react';
import type {
  Language,
  NavigationUnit,
  QuranViewMode,
  RiwayaMeta,
  ThemeMode,
  UserSettings,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { SUPPORTED_LANGUAGES } from '../i18n';
import { CURATED_THEMES } from '../styles/themes';

interface OnboardingSetupModalProps {
  settings: UserSettings;
  riwayatList: RiwayaMeta[];
  t: TranslationDict;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onFinish: () => void;
}

export function OnboardingSetupModal({
  settings,
  riwayatList,
  t,
  onUpdateSettings,
  onFinish,
}: OnboardingSetupModalProps) {
  const toggleUnit = (unit: NavigationUnit) => {
    const cur = settings.preferredFilterUnits;
    const exists = cur.includes(unit);
    if (exists) {
      if (cur.length <= 1) return;
      onUpdateSettings({ preferredFilterUnits: cur.filter((u) => u !== unit) });
    } else {
      const order: NavigationUnit[] = ['surah', 'page', 'juz', 'hizb'];
      onUpdateSettings({
        preferredFilterUnits: [...cur, unit].sort((a, b) => order.indexOf(a) - order.indexOf(b)),
      });
    }
  };

  return (
    <div className="modal-backdrop" onClick={onFinish}>
      <div
        className="modal-dialog"
        style={{ width: 'min(560px, 100%)' }}
        role="dialog"
        aria-modal="true"
        aria-label={t.onboarding.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Sparkles size={18} style={{ color: 'var(--accent)' }} />
              <span>{t.onboarding.title}</span>
            </h2>
            <p>{t.onboarding.subtitle}</p>
          </div>
          <button
            type="button"
            className="mini-btn"
            onClick={onFinish}
            aria-label={t.notebook.close}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {/* 1. Language & Riwaya */}
          <div className="backup-box" style={{ marginBottom: 0 }}>
            <div className="onboarding-two-col">
              <div>
                <label className="field-label" htmlFor="onb-lang">
                  {t.onboarding.languageLabel}
                </label>
                <select
                  id="onb-lang"
                  className="select-full"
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

              <div>
                <label className="field-label" htmlFor="onb-riwaya">
                  {t.header.riwayaLabel}
                </label>
                <select
                  id="onb-riwaya"
                  className="select-full"
                  value={settings.activeRiwayaId}
                  onChange={(e) => onUpdateSettings({ activeRiwayaId: e.target.value })}
                >
                  {riwayatList.map((r) => (
                    <option key={r.id} value={r.id}>
                      {settings.language === 'ar' ? r.shortAr : `${r.shortEn} · ${r.shortAr}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 2. Theme + Paper Mode */}
          <div className="backup-box" style={{ marginBottom: 0 }}>
            <div className="field-label">{t.header.themeStudioBtn}</div>
            <div className="onboarding-theme-grid">
              {CURATED_THEMES.map((th) => {
                const active = settings.theme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    className={`onboarding-theme-chip ${active ? 'active' : ''}`}
                    style={{
                      backgroundColor: th.swatchBg,
                      color: th.isDark ? '#f5f0e4' : '#1f1b16',
                      borderColor: active ? th.swatchAccent : 'var(--border-strong)',
                    }}
                    onClick={() => onUpdateSettings({ theme: th.id as ThemeMode })}
                  >
                    <span
                      className="onboarding-theme-dot"
                      style={{ backgroundColor: th.swatchAccent }}
                    />
                    <span>{settings.language === 'ar' ? th.nameAr : th.nameEn}</span>
                    {active && <Check size={12} />}
                  </button>
                );
              })}
            </div>

            <label className="toggle-chip" style={{ marginTop: '0.6rem' }}>
              <input
                type="checkbox"
                checked={Boolean(settings.paperMode)}
                onChange={(e) => onUpdateSettings({ paperMode: e.target.checked })}
              />
              <FileImage size={13} />
              <span>{t.mushaf.paperMode}</span>
            </label>
          </div>

          {/* 3. Default Quran View + Preferred Navigation Units */}
          <div className="backup-box" style={{ marginBottom: 0 }}>
            <div className="field-label">{t.onboarding.defaultViewLabel}</div>
            <div className="pill-row" style={{ marginBottom: '0.7rem' }}>
              {(
                [
                  ['mushaf_page', t.mushaf.modePage],
                  ['continuous', t.mushaf.modeContinuous],
                  ['cards', t.mushaf.modeCards],
                ] as Array<[QuranViewMode, string]>
              ).map(([modeId, label]) => (
                <button
                  key={modeId}
                  type="button"
                  className={`pill-btn ${(settings.defaultQuranViewMode ?? 'mushaf_page') === modeId ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ defaultQuranViewMode: modeId })}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="field-label">{t.backup.filterPrefsTitle}</div>
            <div className="filter-units-picker">
              {(['surah', 'page', 'juz', 'hizb'] as NavigationUnit[]).map((unit) => {
                const active = settings.preferredFilterUnits.includes(unit);
                const disabled = active && settings.preferredFilterUnits.length <= 1;
                return (
                  <button
                    key={unit}
                    type="button"
                    disabled={disabled}
                    className={`pill-btn ${active ? 'active' : ''}`}
                    onClick={() => toggleUnit(unit)}
                  >
                    {t.backup.filterUnits[unit]}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.6rem',
              flexWrap: 'wrap',
              marginTop: '0.2rem',
            }}
          >
            <button type="button" className="mini-btn" onClick={onFinish}>
              {t.onboarding.skipBtn}
            </button>
            <button type="button" className="icon-btn primary" onClick={onFinish}>
              <Check size={15} />
              <span>{t.onboarding.startBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
