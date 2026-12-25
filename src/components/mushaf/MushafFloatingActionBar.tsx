import { useState } from 'react';
import { BookMarked, CalendarCheck, FolderPlus, Languages, StickyNote, X } from 'lucide-react';
import type { Language, QuranVerse, SavedVerseEntry, SurahMeta } from '../../types/quran';
import type { TranslationDict } from '../../i18n/en';
import type { AssignedCategoryBadge } from '../ResultCard';
import type { EligibleTrackForPage } from '../../planner/plannerEngine';
import { formatNumber, formatTemplate } from '../../i18n';
import { getCategoryDisplayName } from '../../notebook/notebookLogic';

interface MushafFloatingActionBarProps {
  verse: QuranVerse;
  surah?: SurahMeta;
  badges: AssignedCategoryBadge[];
  savedNotes: SavedVerseEntry[];
  markedWordIndices: number[];
  eligiblePlans: EligibleTrackForPage[];
  lang: Language;
  t: TranslationDict;
  onAddToCategory: (verse: QuranVerse, markedWordIndices: number[]) => void;
  onCompareRiwayat: (verse: QuranVerse) => void;
  onMarkPlanReached: (trackId: string, page: number) => void;
  onJumpToCategory: (categoryId: string, subgroupId: string | null) => void;
  onClose: () => void;
}

export function MushafFloatingActionBar({
  verse,
  surah,
  badges,
  savedNotes,
  markedWordIndices,
  eligiblePlans,
  lang,
  t,
  onAddToCategory,
  onCompareRiwayat,
  onMarkPlanReached,
  onJumpToCategory,
  onClose,
}: MushafFloatingActionBarProps) {
  const [planPickerOpen, setPlanPickerOpen] = useState(false);

  const surahTitle = surah
    ? lang === 'ar'
      ? `سورة ${surah.nameAr}`
      : `${surah.nameEn} · ${surah.nameAr}`
    : `${verse.surah}`;
  const quarterKey = Math.min(4, Math.max(1, verse.hizbQuarter)) as 1 | 2 | 3 | 4;
  const pageLabel = formatTemplate(t.verse.page, { page: formatNumber(verse.page, lang) });
  const hizbLabel = `${formatTemplate(t.verse.hizb, { hizb: formatNumber(verse.hizb, lang) })}${
    quarterKey > 1 ? ` · ${t.verse.quarters[quarterKey]}` : ''
  }`;
  const firstNote = savedNotes.find((e) => e.note.trim().length > 0);

  return (
    <div className="mushaf-floating-bar no-print" role="region" aria-label={surahTitle}>
      <div className="mushaf-floating-bar-header">
        <div className="mushaf-floating-meta">
          <span className="surah-ref-badge">
            <span>{surahTitle}</span>
            <span>
              {formatNumber(verse.surah, lang)}:{formatNumber(verse.ayah, lang)}
            </span>
          </span>
          <span className="meta-pill gold">{pageLabel}</span>
          <span className="meta-pill">{hizbLabel}</span>
        </div>

        <button
          type="button"
          className="mini-btn"
          onClick={onClose}
          aria-label={t.notebook.close}
        >
          <X size={15} />
        </button>
      </div>

      {badges.length > 0 && (
        <div className="mushaf-floating-saved-row">
          <BookMarked size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
          {badges.map((b) => (
            <button
              key={b.entryId}
              type="button"
              className="category-status-pill"
              style={{
                borderColor: b.category.color,
                backgroundColor: `${b.category.color}18`,
                color: b.category.color,
              }}
              onClick={() => onJumpToCategory(b.category.id, b.subgroup?.id ?? null)}
            >
              <span className="cat-dot" style={{ backgroundColor: b.category.color }} />
              <span>
                {getCategoryDisplayName(b.category, lang)}
                {b.subgroup ? ` › ${b.subgroup.name}` : ''}
              </span>
            </button>
          ))}
        </div>
      )}

      {firstNote && (
        <div className="mushaf-floating-note">
          <StickyNote size={13} style={{ flexShrink: 0 }} />
          <span>{firstNote.note}</span>
        </div>
      )}

      <div className="mushaf-floating-actions">
        <button
          type="button"
          className="icon-btn primary"
          onClick={() => onAddToCategory(verse, markedWordIndices)}
        >
          <FolderPlus size={15} />
          <span>{t.selection.addSingleBtn}</span>
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={() => onCompareRiwayat(verse)}
        >
          <Languages size={15} />
          <span>{t.verse.compareRiwayatBtn}</span>
        </button>

        {eligiblePlans.length === 1 && (
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              onMarkPlanReached(eligiblePlans[0].track.id, verse.page);
              onClose();
            }}
          >
            <CalendarCheck size={15} style={{ color: eligiblePlans[0].track.color }} />
            <span>
              {formatTemplate(t.planner.reachedSingleBtn, {
                plan: eligiblePlans[0].track.title,
                pages: formatNumber(eligiblePlans[0].pagesToAdvance, lang),
              })}
            </span>
          </button>
        )}

        {eligiblePlans.length > 1 && (
          <button
            type="button"
            className={`icon-btn ${planPickerOpen ? 'active' : ''}`}
            onClick={() => setPlanPickerOpen((v) => !v)}
          >
            <CalendarCheck size={15} />
            <span>{t.planner.reachedPlanBtn}</span>
          </button>
        )}
      </div>

      {planPickerOpen && eligiblePlans.length > 1 && (
        <div className="mushaf-plan-picker-row">
          {eligiblePlans.map((ep) => (
            <button
              key={ep.track.id}
              type="button"
              className="mini-btn"
              onClick={() => {
                onMarkPlanReached(ep.track.id, verse.page);
                setPlanPickerOpen(false);
                onClose();
              }}
            >
              <span
                className="cat-dot"
                style={{ backgroundColor: ep.track.color, marginInlineEnd: 5 }}
              />
              <span>
                {ep.track.title} (+{formatNumber(ep.pagesToAdvance, lang)})
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
