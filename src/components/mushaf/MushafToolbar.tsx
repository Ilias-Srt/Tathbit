import { useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FileImage,
  Highlighter,
  Layers,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  Language,
  MushafMarkerColor,
  MushafPageEditionId,
  MushafStylePreset,
  MushafToolMode,
  QuranViewMode,
} from '../../types/quran';
import type { TranslationDict } from '../../i18n/en';
import type { MushafEditionOption } from '../../mushaf/mushafAssets';
import { formatNumber } from '../../i18n';

export type HifzPresetId = 'all' | 'openings' | 'endings' | 'marked';
export type MushafFontOverride =
  | 'default'
  | 'moroccan-muhammadi'
  | 'kfgqpc-warsh'
  | 'kfgqpc-hafs'
  | 'amiri-quran'
  | 'scheherazade-new';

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
  showNotebookIndicators: boolean;
  stylePreset: MushafStylePreset;
  showPageFrame: boolean;
  fontOverride: MushafFontOverride;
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
  onApplyHifzPreset: (preset: HifzPresetId) => void;
  onRevealNextWord: () => void;
  onRevealNextVerse: () => void;
  onRevealAll: () => void;
  onHideAllAgain: () => void;
  onToggleNotebookIndicators: (v: boolean) => void;
  onChangeStylePreset: (preset: MushafStylePreset) => void;
  onTogglePageFrame: (v: boolean) => void;
  onChangeFontOverride: (font: MushafFontOverride) => void;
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
  showNotebookIndicators,
  stylePreset,
  showPageFrame,
  fontOverride,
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
  onApplyHifzPreset,
  onRevealNextWord,
  onRevealNextVerse,
  onRevealAll,
  onHideAllAgain,
  onToggleNotebookIndicators,
  onChangeStylePreset,
  onTogglePageFrame,
  onChangeFontOverride,
  onChangeEdition,
  onToggleTajweedColors,
  onTogglePaperMode,
  onTogglePageContinuousScroll,
  onImportCustomFiles,
  onClearCustomImages,
}: MushafToolbarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeEditionObj = editions.find((e) => e.id === selectedEdition) ?? null;

  return (
    <div className="mushaf-toolbar-card no-print">
      <div className="mushaf-toolbar-top">
        {/* 3 Quick Tool Modes: Read | Mark | Hide/Hifz */}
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
            onClick={() => {
              onChangeToolMode('mark');
              setCollapsed(false);
            }}
          >
            <Highlighter size={14} />
            <span>{t.mushaf.toolMark}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={toolMode === 'hifz'}
            className={`pill-btn ${toolMode === 'hifz' ? 'active' : ''}`}
            onClick={() => {
              onChangeToolMode('hifz');
              setCollapsed(false);
            }}
          >
            <EyeOff size={14} />
            <span>{t.mushaf.toolHifz}</span>
          </button>
        </div>

        {/* Right quick controls: Edition selector (in Page mode), Options, Collapse */}
        <div className="mushaf-toolbar-right">
          {viewMode === 'mushaf_page' && editions.length > 0 && (
            <select
              className="mushaf-edition-select"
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

          {viewMode === 'mushaf_page' && activeEditionObj?.supportsTajweedToggle && (
            <button
              type="button"
              className={`pill-btn ${tajweedColorsOn ? 'active' : ''}`}
              onClick={() => onToggleTajweedColors(!tajweedColorsOn)}
            >
              <Sparkles size={13} />
              <span>{t.mushaf.tajweedColors}</span>
            </button>
          )}

          {viewMode === 'mushaf_page' && (
            <button
              type="button"
              className={`pill-btn ${paperModeOn ? 'active' : ''}`}
              onClick={() => onTogglePaperMode(!paperModeOn)}
              title={t.mushaf.paperModeHint}
            >
              <FileImage size={13} />
              <span>{t.mushaf.paperMode}</span>
            </button>
          )}

          <button
            type="button"
            className={`mini-btn ${optionsOpen ? 'active' : ''}`}
            onClick={() => {
              setOptionsOpen((v) => !v);
              setCollapsed(false);
            }}
          >
            <SlidersHorizontal size={14} />
            <span>{t.mushaf.optionsBtn}</span>
          </button>

          <button
            type="button"
            className="mini-btn"
            aria-label={collapsed ? t.mushaf.expandToolbar : t.mushaf.collapseToolbar}
            onClick={() => setCollapsed((v) => !v)}
          >
            {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          {/* Contextual Row for MARK Mode */}
          {toolMode === 'mark' && (
            <div className="mushaf-subbar">
              <div className="mushaf-swatch-group">
                <span className="group-label">{t.mushaf.markerColorLabel}</span>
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

              {supportsWordInteraction && (
                <div className="mushaf-inline-group">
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
                </div>
              )}

              <button
                type="button"
                className="mini-btn danger-hover"
                onClick={onClearPageMarks}
              >
                <Trash2 size={13} />
                <span>{t.mushaf.clearPageMarks}</span>
              </button>
            </div>
          )}

          {/* Contextual Row for HIDE / HIFZ Mode */}
          {toolMode === 'hifz' && (
            <div className="mushaf-subbar mushaf-hifz-bar">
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

              <div className="mushaf-inline-group">
                <span className="group-label">{t.mushaf.presetsLabel}</span>
                <button
                  type="button"
                  className="mini-btn"
                  onClick={() => onApplyHifzPreset('all')}
                >
                  {t.mushaf.presetHideAll}
                </button>
                {supportsWordInteraction && (
                  <>
                    <button
                      type="button"
                      className="mini-btn"
                      onClick={() => onApplyHifzPreset('openings')}
                    >
                      {t.mushaf.presetOpenings}
                    </button>
                    <button
                      type="button"
                      className="mini-btn"
                      onClick={() => onApplyHifzPreset('endings')}
                    >
                      {t.mushaf.presetEndings}
                    </button>
                    <button
                      type="button"
                      className="mini-btn"
                      onClick={() => onApplyHifzPreset('marked')}
                    >
                      {t.mushaf.presetMarked}
                    </button>
                  </>
                )}
              </div>

              <div className="mushaf-inline-group">
                {supportsWordInteraction && (
                  <button type="button" className="pill-btn" onClick={onRevealNextWord}>
                    <Eye size={13} />
                    <span>{t.mushaf.revealNextWord}</span>
                  </button>
                )}
                <button type="button" className="pill-btn" onClick={onRevealNextVerse}>
                  <Eye size={13} />
                  <span>{t.mushaf.revealNextVerse}</span>
                </button>
                <button type="button" className="mini-btn" onClick={onRevealAll}>
                  {t.mushaf.revealAll}
                </button>
                <button type="button" className="mini-btn" onClick={onHideAllAgain}>
                  {t.mushaf.hideAllAgain}
                </button>
              </div>
            </div>
          )}

          {/* Expandable Mushaf Style, Notebook Indicators & Local Custom Pack Options */}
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

              {viewMode === 'continuous' && (
                <>
                  <div className="mushaf-inline-group">
                    <span className="group-label">{t.mushaf.styleLabel}</span>
                    <button
                      type="button"
                      className={`pill-btn ${stylePreset === 'madani' ? 'active' : ''}`}
                      onClick={() => onChangeStylePreset('madani')}
                    >
                      {t.mushaf.styleMadani}
                    </button>
                    <button
                      type="button"
                      className={`pill-btn ${stylePreset === 'maghribi' ? 'active' : ''}`}
                      onClick={() => onChangeStylePreset('maghribi')}
                    >
                      {t.mushaf.styleMaghribi}
                    </button>
                  </div>

                  <label className="toggle-chip">
                    <input
                      type="checkbox"
                      checked={showPageFrame}
                      onChange={(e) => onTogglePageFrame(e.target.checked)}
                    />
                    <span>{t.mushaf.pageFrameToggle}</span>
                  </label>

                  <div className="mushaf-inline-group">
                    <span className="group-label">{t.mushaf.fontLabel}</span>
                    <select
                      className="mushaf-edition-select"
                      value={fontOverride}
                      onChange={(e) => onChangeFontOverride(e.target.value as MushafFontOverride)}
                    >
                      <option value="default">{t.mushaf.fontDefault}</option>
                      <option value="moroccan-muhammadi">Moroccan Mushaf Al-Muhammadi (Maghribi)</option>
                      <option value="kfgqpc-warsh">KFGQPC Warsh</option>
                      <option value="kfgqpc-hafs">KFGQPC Hafs</option>
                      <option value="amiri-quran">Amiri Quran</option>
                      <option value="scheherazade-new">Scheherazade New</option>
                    </select>
                  </div>
                </>
              )}

              {viewMode === 'mushaf_page' && (
                <>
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
        </>
      )}
    </div>
  );
}
