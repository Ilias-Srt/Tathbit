import { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import type {
  Language,
  NotebookCategory,
  NotebookSubgroup,
  SearchHit,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber } from '../i18n';
import { getCategoryDisplayName } from '../notebook/notebookLogic';

interface AssignVerseModalProps {
  hit: SearchHit;
  defaultMatchedTerm: string;
  categories: NotebookCategory[];
  subgroups: NotebookSubgroup[];
  lang: Language;
  t: TranslationDict;
  onAssign: (
    categoryId: string,
    subgroupId: string | null,
    note: string,
    matchedTerm: string,
  ) => void;
  onQuickCreateSubgroup: (categoryId: string, name: string) => Promise<NotebookSubgroup>;
  onClose: () => void;
}

export function AssignVerseModal({
  hit,
  defaultMatchedTerm,
  categories,
  subgroups,
  lang,
  t,
  onAssign,
  onQuickCreateSubgroup,
  onClose,
}: AssignVerseModalProps) {
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [subgroupId, setSubgroupId] = useState<string>('');
  const [creatingSubgroup, setCreatingSubgroup] = useState(false);
  const [newSubgroupName, setNewSubgroupName] = useState('');
  const [note, setNote] = useState('');
  const [matchedTerm, setMatchedTerm] = useState(defaultMatchedTerm);

  const categorySubgroups = useMemo(
    () => subgroups.filter((sg) => sg.categoryId === categoryId),
    [subgroups, categoryId],
  );

  const handleCategoryChange = (nextCatId: string) => {
    setCategoryId(nextCatId);
    setSubgroupId('');
    setCreatingSubgroup(false);
  };

  const handleCreateSg = async () => {
    if (!newSubgroupName.trim() || !categoryId) return;
    const sg = await onQuickCreateSubgroup(categoryId, newSubgroupName.trim());
    setSubgroupId(sg.id);
    setNewSubgroupName('');
    setCreatingSubgroup(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) return;
    onAssign(categoryId, subgroupId || null, note, matchedTerm);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        style={{ width: 'min(540px, 100%)' }}
        role="dialog"
        aria-modal="true"
        aria-label={t.notebook.assignModalTitle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>{t.notebook.assignModalTitle}</h2>
            <p>
              {lang === 'ar' ? hit.surah.nameAr : `${hit.surah.nameEn} · ${hit.surah.nameAr}`}{' '}
              {formatNumber(hit.verse.surah, lang)}:{formatNumber(hit.verse.ayah, lang)}
            </p>
          </div>
          <button type="button" className="mini-btn" onClick={onClose} aria-label={t.notebook.close}>
            <X size={16} />
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          <div
            className="quran-text"
            dir="rtl"
            lang="ar"
            style={{
              fontSize: 'calc(var(--quran-font-size) * 0.78)',
              padding: '0.65rem 0.85rem',
              background: 'var(--bg-app)',
              borderRadius: '10px',
              border: '1px solid var(--border)',
            }}
          >
            {hit.verse.text}
          </div>

          <div>
            <label className="field-label">{t.notebook.assignCategoryLabel}</label>
            <select
              className="select-full"
              value={categoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon ? `${c.icon} ` : ''}
                  {getCategoryDisplayName(c, lang)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
              <label className="field-label" style={{ marginBottom: 0 }}>
                {t.notebook.assignSubgroupLabel}
              </label>
              <button
                type="button"
                className="mini-btn"
                onClick={() => setCreatingSubgroup((v) => !v)}
              >
                <Plus size={12} style={{ verticalAlign: 'middle' }} /> {t.notebook.newSubgroup}
              </button>
            </div>

            {creatingSubgroup ? (
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <input
                  type="text"
                  className="form-field"
                  placeholder={t.notebook.subgroupNamePlaceholder}
                  value={newSubgroupName}
                  onChange={(e) => setNewSubgroupName(e.target.value)}
                />
                <button type="button" className="icon-btn primary" onClick={handleCreateSg}>
                  {t.selection.addNowBtn}
                </button>
              </div>
            ) : (
              <select
                className="select-full"
                value={subgroupId}
                onChange={(e) => setSubgroupId(e.target.value)}
              >
                <option value="">{t.selection.generalInCategory}</option>
                {categorySubgroups.map((sg) => (
                  <option key={sg.id} value={sg.id}>
                    {sg.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="field-label">{t.notebook.assignMatchedTermLabel}</label>
            <input
              type="text"
              className="form-field"
              dir="rtl"
              lang="ar"
              value={matchedTerm}
              onChange={(e) => setMatchedTerm(e.target.value)}
            />
          </div>

          <div>
            <label className="field-label">{t.notebook.assignNoteLabel}</label>
            <textarea
              className="form-field"
              rows={2}
              placeholder={t.notebook.notePlaceholder}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="icon-btn" onClick={onClose}>
              {t.notebook.cancel}
            </button>
            <button type="submit" className="icon-btn primary">
              {t.notebook.assignBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
