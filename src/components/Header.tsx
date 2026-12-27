import { useEffect, useRef, useState } from 'react';
import {
  HelpCircle,
  Languages,
  Maximize2,
  Menu,
  Minimize2,
  Palette,
  Redo2,
  Settings,
  Undo2,
  UserCircle2,
} from 'lucide-react';
import type { Language, RiwayaMeta, UserSettings } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { SUPPORTED_LANGUAGES } from '../i18n';
import { CURATED_THEMES } from '../styles/themes';
import { TypographyPopover } from './TypographyPopover';
import { ThemeStudioPopover } from './ThemeStudioPopover';

interface HeaderProps {
  settings: UserSettings;
  t: TranslationDict;
  riwayatList: RiwayaMeta[];
  onSelectRiwaya: (id: string) => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onResetTypography: () => void;
  onOpenHelp: () => void;
  onOpenSettings: () => void;
  onOpenPersonalSpace: () => void;
  onOpenMobileSidebar: () => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

export function Header({
  settings,
  t,
  riwayatList,
  onSelectRiwaya,
  onUpdateSettings,
  onResetTypography,
  onOpenHelp,
  onOpenSettings,
  onOpenPersonalSpace,
  onOpenMobileSidebar,
  focusMode,
  onToggleFocusMode,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: HeaderProps) {
  const [openPopover, setOpenPopover] = useState<'none' | 'theme' | 'display'>('none');
  const controlsRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  // Measure actual sticky header height dynamically so sticky Quran bar sits flush underneath on every screen!
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const syncHeight = () => {
      document.documentElement.style.setProperty(
        '--app-header-height',
        `${Math.ceil(el.getBoundingClientRect().height)}px`,
      );
    };
    syncHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (openPopover === 'none') return;
    const onDocClick = (e: MouseEvent) => {
      if (controlsRef.current && !controlsRef.current.contains(e.target as Node)) {
        setOpenPopover('none');
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [openPopover]);

  const activeThemeDef =
    CURATED_THEMES.find((th) => th.id === settings.theme) ?? CURATED_THEMES[0];
  const clampFont = (v: number) => Math.min(58, Math.max(20, v));

  return (
    <header ref={headerRef} className="app-header no-print">
      <div className="header-inner">
        <div className="brand-group">
          <button
            type="button"
            className="mobile-menu-btn"
            data-tour-mobile="help-replay"
            onClick={onOpenMobileSidebar}
            aria-label={t.nav.categoriesMenu}
          >
            <Menu size={20} />
          </button>

          <img src="./icons/app-icon.svg" alt="" className="brand-icon" />
          <div className="brand-titles">
            <h1 className="brand-name">{t.app.name}</h1>
            <div className="brand-sub">
              <span className="offline-dot" />
              <span>{t.app.offlineReady}</span>
            </div>
          </div>

          {/* Mobile-only Personal Space shortcut top-right on the same row as Tathbit */}
          <button
            type="button"
            className="icon-btn personal-space-btn mobile-brand-personal-btn touch-target"
            title={t.personalSpace.title}
            aria-label={t.personalSpace.title}
            onClick={onOpenPersonalSpace}
          >
            <UserCircle2 size={16} />
            <span className="mobile-brand-personal-label">
              {settings.displayName?.trim() || t.personalSpace.btnSignIn}
            </span>
          </button>
        </div>

        <div className="header-controls" ref={controlsRef}>
          {/* Riwaya Dropdown */}
          <div className="riwaya-picker" data-tour="riwaya-picker">
            <label htmlFor="riwaya-select" className="hide-on-xs">
              {t.header.riwayaLabel}
            </label>
            <select
              id="riwaya-select"
              className="riwaya-select"
              value={settings.activeRiwayaId}
              onChange={(e) => onSelectRiwaya(e.target.value)}
            >
              {riwayatList.map((r) => (
                <option key={r.id} value={r.id}>
                  {settings.language === 'ar' ? r.shortAr : `${r.shortEn} · ${r.shortAr}`}
                </option>
              ))}
            </select>
          </div>

          {/* Undo / Redo History Arrows */}
          <div className="zoom-quick-group" aria-label="History">
            <button
              type="button"
              className="zoom-step-btn touch-target"
              title={t.header.undoBtn}
              aria-label={t.header.undoBtn}
              disabled={!canUndo}
              onClick={onUndo}
              style={{ opacity: canUndo ? 1 : 0.36 }}
            >
              <Undo2 size={15} />
            </button>
            <span className="zoom-divider" />
            <button
              type="button"
              className="zoom-step-btn touch-target"
              title={t.header.redoBtn}
              aria-label={t.header.redoBtn}
              disabled={!canRedo}
              onClick={onRedo}
              style={{ opacity: canRedo ? 1 : 0.36 }}
            >
              <Redo2 size={15} />
            </button>
          </div>

          {/* Theme Studio Palette Button + Display & Size (Aa) Group */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }} data-tour="appearance-controls">
          <div className="popover-anchor">
            <button
              type="button"
              className={`icon-btn touch-target ${openPopover === 'theme' ? 'active' : ''}`}
              title={t.header.themeStudioBtn}
              aria-expanded={openPopover === 'theme'}
              onClick={() => setOpenPopover((p) => (p === 'theme' ? 'none' : 'theme'))}
            >
              <Palette size={16} />
              <span
                className="theme-header-dot"
                style={{
                  backgroundColor: activeThemeDef.swatchBg,
                  borderColor: activeThemeDef.swatchAccent,
                }}
              />
            </button>

            {openPopover === 'theme' && (
              <ThemeStudioPopover
                settings={settings}
                t={t}
                onUpdate={onUpdateSettings}
                onClose={() => setOpenPopover('none')}
              />
            )}
          </div>

          {/* Display & Size (Aa) Button + quick A-/A+ on larger screens */}
          <div className="zoom-quick-group popover-anchor">
            <button
              type="button"
              className="zoom-step-btn hide-on-mobile"
              title={`${t.typography.quranSize} (-)`}
              onClick={() =>
                onUpdateSettings({ quranFontSize: clampFont(settings.quranFontSize - 2) })
              }
            >
              A−
            </button>
            <span className="zoom-divider hide-on-mobile" />
            <button
              type="button"
              className="zoom-step-btn hide-on-mobile"
              title={`${t.typography.quranSize} (+)`}
              onClick={() =>
                onUpdateSettings({ quranFontSize: clampFont(settings.quranFontSize + 2) })
              }
            >
              A+
            </button>
            <span className="zoom-divider hide-on-mobile" />
            <button
              type="button"
              className={`zoom-step-btn aa-trigger touch-target ${openPopover === 'display' ? 'active' : ''}`}
              title={t.header.displayMenuBtn}
              aria-expanded={openPopover === 'display'}
              onClick={() => setOpenPopover((p) => (p === 'display' ? 'none' : 'display'))}
            >
              Aa
            </button>

            {openPopover === 'display' && (
              <TypographyPopover
                settings={settings}
                t={t}
                onUpdate={onUpdateSettings}
                onReset={onResetTypography}
                onClose={() => setOpenPopover('none')}
              />
            )}
          </div>
          </div>

          {/* Help & Tutorial Button (moves into Hamburger drawer on mobile < 768px) */}
          <button
            type="button"
            className="icon-btn touch-target hide-on-mobile"
            data-tour="help-replay"
            title={t.header.helpBtn}
            onClick={onOpenHelp}
            aria-label={t.header.helpBtn}
          >
            <HelpCircle size={16} />
          </button>

          {/* Personal Space Button (moves into Hamburger drawer on mobile < 768px) */}
          <button
            type="button"
            className="icon-btn personal-space-btn touch-target hide-on-mobile"
            title={t.personalSpace.title}
            onClick={onOpenPersonalSpace}
          >
            <UserCircle2 size={16} />
            <span>{settings.displayName?.trim() || t.personalSpace.btnSignIn}</span>
          </button>

          {/* Multilingual UI Language Picker (moves into Hamburger drawer on mobile < 768px) */}
          <div className="lang-picker touch-target hide-on-mobile" title="UI Language">
            <Languages size={15} />
            <select
              className="lang-select"
              aria-label="UI Language"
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

          {/* Always-visible top-right Focus Mode, Quran Jump Portal (in Quran view) & Settings Gear */}
          <div className="header-focus-settings-group" data-tour="settings-gear">
            <button
              type="button"
              className={`icon-btn touch-target ${focusMode ? 'active' : ''}`}
              title={focusMode ? t.mushaf.exitFocusBtn : t.mushaf.focusModeBtn}
              aria-label={focusMode ? t.mushaf.exitFocusBtn : t.mushaf.focusModeBtn}
              aria-pressed={focusMode}
              onClick={onToggleFocusMode}
            >
              {focusMode ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            <div id="tathbit-header-quran-nav" className="header-quran-nav-slot" />

            <button
              type="button"
              className="icon-btn touch-target"
              title={t.nav.backupSettings}
              aria-label={t.nav.backupSettings}
              onClick={onOpenSettings}
            >
              <Settings size={16} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
