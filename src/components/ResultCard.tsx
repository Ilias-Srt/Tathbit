import { useState } from 'react';
import { BookOpenText, Check, Copy, FolderPlus, Info, Languages } from 'lucide-react';
import type {
  Language,
  NotebookCategory,
  NotebookSubgroup,
  QuranVerse,
  RiwayaMeta,
  SearchHit,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate, toArabicDigits } from '../i18n';
import { tokenizeVerse } from '../search/arabicNormalize';
import { getCategoryDisplayName } from '../notebook/notebookLogic';
import { ContextVersesBox } from './ContextVersesBox';

export interface AssignedCategoryBadge {
  entryId: string;
  category: NotebookCategory;
  subgroup?: NotebookSubgroup;
}

interface ResultCardProps {
  hit: SearchHit;
  riwaya: RiwayaMeta;
  verseLookup: Map<string, QuranVerse>;
  lang: Language;
  t: TranslationDict;
  selected: boolean;
  assignedBadges: AssignedCategoryBadge[];
  onToggleSelect: (verseId: string) => void;
  onAssignClick: (hit: SearchHit) => void;
  onCompareRiwayat: (verse: QuranVerse) => void;
  onBadgeClick: (categoryId: string, subgroupId: string | null) => void;
}

export function ResultCard({
  hit,
  riwaya,
  verseLookup,
  lang,
  t,
  selected,
  assignedBadges,
  onToggleSelect,
  onAssignClick,
  onCompareRiwayat,
  onBadgeClick,
}: ResultCardProps) {
  const [copied, setCopied] = useState(false);
  const [contextRadius, setContextRadius] = useState<0 | 1 | 2>(0);

  const { verse, surah, matchedTokenIndices } = hit;
  const matchedSet = new Set(matchedTokenIndices);
  const tokens = tokenizeVerse(verse.text);

  const quarterKey = Math.min(4, Math.max(1, verse.hizbQuarter)) as 1 | 2 | 3 | 4;
  const quarterLabel = t.verse.quarters[quarterKey];

  const pageLabel = verse.pageEnd
    ? formatTemplate(t.verse.pageSpan, {
        page: formatNumber(verse.page, lang),
        pageEnd: formatNumber(verse.pageEnd, lang),
      })
    : formatTemplate(t.verse.page, {
        page: formatNumber(verse.page, lang),
      });

  const juzLabel = formatTemplate(t.verse.juz, { juz: formatNumber(verse.juz, lang) });
  const hizbBase = formatTemplate(t.verse.hizb, { hizb: formatNumber(verse.hizb, lang) });
  const hizbLabel = quarterKey === 1 ? hizbBase : `${hizbBase} · ${quarterLabel}`;

  const handleCopy = async () => {
    const ref = `${surah.nameAr} (${verse.surah}:${verse.ayah}) — ${riwaya.nameAr}`;
    try {
      await navigator.clipboard.writeText(`${verse.text}\n[${ref}]`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable
    }
  };

  return (
    <article className={`verse-card ${selected ? 'verse-card-selected' : ''}`}>
      <div className="verse-card-meta">
        <div className="meta-badges">
          <label className="verse-checkbox-wrap">
            <input
              type="checkbox"
              className="verse-checkbox"
              checked={selected}
              onChange={() => onToggleSelect(verse.id)}
              aria-label={formatTemplate(t.selection.checkboxAria, { ref: verse.id })}
            />
          </label>

          <span className="surah-ref-badge">
            <span>
              {lang === 'ar'
                ? `سورة ${surah.nameAr}`
                : `${surah.nameEn} · ${surah.nameAr}`}
            </span>
            <span>
              {formatNumber(verse.surah, lang)}:{formatNumber(verse.ayah, lang)}
            </span>
          </span>

          <span className="meta-pill gold" title={t.tooltips.madani}>
            {pageLabel}
          </span>
          <span className="meta-pill">{juzLabel}</span>
          <span className="meta-pill">{hizbLabel}</span>

          {verse.hafsRef && (
            <span
              className="diff-tooltip-badge"
              title={formatTemplate(t.verse.hafsDiffTooltip, {
                riwaya: lang === 'ar' ? riwaya.shortAr : riwaya.shortEn,
                hafsRef: verse.hafsRef,
              })}
            >
              <Info size={12} />
              <span>{lang === 'ar' ? `حفص ${toArabicDigits(verse.hafsRef)}` : `Hafs ${verse.hafsRef}`}</span>
            </span>
          )}
        </div>

        <div className="card-actions">
          <button
            type="button"
            className={`card-action-btn ${contextRadius > 0 ? 'saved' : ''}`}
            onClick={() => setContextRadius((r) => (r === 0 ? 1 : 0))}
          >
            <BookOpenText size={14} />
            <span>{t.verse.contextBtn}</span>
          </button>

          {contextRadius > 0 && (
            <button
              type="button"
              className="card-action-btn"
              onClick={() => setContextRadius((r) => (r === 1 ? 2 : 1))}
            >
              <span>
                {contextRadius === 1 ? t.verse.contextExpandMore : t.verse.contextShrink}
              </span>
            </button>
          )}

          <button
            type="button"
            className="card-action-btn"
            onClick={() => onCompareRiwayat(verse)}
            title={t.compare.tabRiwayat}
          >
            <Languages size={14} />
            <span>{t.verse.compareRiwayatBtn}</span>
          </button>

          <button type="button" className="card-action-btn" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? t.verse.copied : t.verse.copyVerse}</span>
          </button>

          <button
            type="button"
            className={`card-action-btn ${assignedBadges.length > 0 ? 'saved' : ''}`}
            onClick={() => onAssignClick(hit)}
          >
            <FolderPlus size={14} />
            <span>{t.selection.addSingleBtn}</span>
          </button>
        </div>
      </div>

      {assignedBadges.length > 0 && (
        <div className="assigned-badges-row" aria-label={t.selection.alreadyInTitle}>
          {assignedBadges.map((b) => {
            const catName = getCategoryDisplayName(b.category, lang);
            const label = b.subgroup ? `${catName} › ${b.subgroup.name}` : catName;
            return (
              <button
                key={b.entryId}
                type="button"
                className="category-status-pill"
                style={{
                  borderColor: b.category.color,
                  backgroundColor: `${b.category.color}18`,
                  color: b.category.color,
                }}
                onClick={() => onBadgeClick(b.category.id, b.subgroup?.id ?? null)}
              >
                <span className="cat-dot" style={{ backgroundColor: b.category.color }} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}

      {contextRadius !== 0 && (
        <ContextVersesBox
          surah={verse.surah}
          ayah={verse.ayah}
          radius={contextRadius}
          position="before"
          verseLookup={verseLookup}
          t={t}
        />
      )}

      <div className="quran-text" dir="rtl" lang="ar">
        {tokens.map((tok, idx) => (
          <span key={idx}>
            <span className={matchedSet.has(idx) ? 'quran-token quran-token-hit' : 'quran-token'}>
              {tok}
            </span>
            {idx < tokens.length - 1 ? ' ' : ''}
          </span>
        ))}
        <span className="ayah-end-ornament" aria-label={`${verse.ayah}`}>
          ﴿{toArabicDigits(verse.ayah)}﴾
        </span>
      </div>

      {contextRadius !== 0 && (
        <ContextVersesBox
          surah={verse.surah}
          ayah={verse.ayah}
          radius={contextRadius}
          position="after"
          verseLookup={verseLookup}
          t={t}
        />
      )}
    </article>
  );
}
