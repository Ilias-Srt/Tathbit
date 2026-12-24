import { useMemo, useState } from 'react';
import { CheckSquare, FolderPlus, Square, Sparkles } from 'lucide-react';
import type { Language, NotebookCategory, NotebookSubgroup } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate } from '../i18n';
import { getCategoryDisplayName } from '../notebook/notebookLogic';

interface BulkSelectionBarProps {
  totalHits: number;
  selectedCount: number;
  unassignedCount: number;
  categories: NotebookCategory[];
  subgroups: NotebookSubgroup[];
  lang: Language;
  t: TranslationDict;
  onSelectAll: () => void;
  onSelectUnassigned: () => void;
  onClearSelection: () => void;
  onBulkAssign: (categoryId: string, subgroupId: string | null) => void;
}

export function BulkSelectionBar({
  totalHits,
  selectedCount,
  unassignedCount,
  categories,
  subgroups,
  lang,
  t,
  onSelectAll,
  onSelectUnassigned,
  onClearSelection,
  onBulkAssign,
}: BulkSelectionBarProps) {
  const [targetValue, setTargetValue] = useState<string>('');

  const subgroupsByCat = useMemo(() => {
    const map = new Map<string, NotebookSubgroup[]>();
    for (const sg of subgroups) {
      const list = map.get(sg.categoryId) ?? [];
      list.push(sg);
      map.set(sg.categoryId, list);
    }
    return map;
  }, [subgroups]);

  const effectiveTarget = targetValue || (categories[0] ? `${categories[0].id}::` : '');

  const handleAssign = () => {
    if (!effectiveTarget || selectedCount === 0) return;
    const [catId, sgId] = effectiveTarget.split('::');
    if (!catId) return;
    onBulkAssign(catId, sgId ? sgId : null);
  };

  return (
    <div className={`bulk-action-bar ${selectedCount > 0 ? 'has-selection' : ''}`}>
      <div className="bulk-select-buttons">
        <button
          type="button"
          className="card-action-btn"
          onClick={onSelectAll}
          disabled={totalHits === 0}
        >
          <CheckSquare size={14} />
          <span>
            {t.selection.selectAll} ({formatNumber(totalHits, lang)})
          </span>
        </button>

        <button
          type="button"
          className="card-action-btn"
          onClick={onSelectUnassigned}
          disabled={unassignedCount === 0}
        >
          <Sparkles size={14} />
          <span>
            {t.selection.selectUnassigned} ({formatNumber(unassignedCount, lang)})
          </span>
        </button>

        {selectedCount > 0 && (
          <button type="button" className="card-action-btn" onClick={onClearSelection}>
            <Square size={14} />
            <span>{t.selection.clearSelection}</span>
          </button>
        )}
      </div>

      {selectedCount > 0 && categories.length > 0 && (
        <div className="bulk-assign-controls">
          <span className="bulk-assign-label">
            {formatTemplate(t.selection.addSelectedTo, {
              count: formatNumber(selectedCount, lang),
            })}{' '}
            →
          </span>
          <select
            className="bulk-target-select"
            value={effectiveTarget}
            onChange={(e) => setTargetValue(e.target.value)}
            aria-label={t.selection.chooseDestination}
          >
            {categories.map((cat) => {
              const catName = getCategoryDisplayName(cat, lang);
              const catSgs = subgroupsByCat.get(cat.id) ?? [];
              if (catSgs.length === 0) {
                return (
                  <option key={cat.id} value={`${cat.id}::`}>
                    {cat.icon ? `${cat.icon} ` : ''}
                    {catName}
                  </option>
                );
              }
              return (
                <optgroup key={cat.id} label={`${cat.icon ? `${cat.icon} ` : ''}${catName}`}>
                  <option value={`${cat.id}::`}>
                    {catName} — {t.selection.generalInCategory}
                  </option>
                  {catSgs.map((sg) => (
                    <option key={sg.id} value={`${cat.id}::${sg.id}`}>
                      {catName} › {sg.name}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>

          <button type="button" className="icon-btn primary" onClick={handleAssign}>
            <FolderPlus size={15} />
            <span>{t.selection.addNowBtn}</span>
          </button>
        </div>
      )}
    </div>
  );
}
