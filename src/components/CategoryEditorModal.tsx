import { useState } from 'react';
import { X } from 'lucide-react';
import type { Language, NotebookCategory } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { HARMONIOUS_PALETTE, ICON_SUGGESTIONS } from '../notebook/notebookLogic';

interface CategoryEditorModalProps {
  existing?: NotebookCategory | null;
  lang: Language;
  t: TranslationDict;
  onSave: (data: {
    nameEn: string;
    nameAr: string;
    descriptionEn: string;
    descriptionAr: string;
    color: string;
    icon: string;
  }) => void;
  onClose: () => void;
}

export function CategoryEditorModal({
  existing,
  lang,
  t,
  onSave,
  onClose,
}: CategoryEditorModalProps) {
  const [nameEn, setNameEn] = useState(existing?.nameEn ?? '');
  const [nameAr, setNameAr] = useState(existing?.nameAr ?? '');
  const [descriptionEn, setDescriptionEn] = useState(existing?.descriptionEn ?? '');
  const [descriptionAr, setDescriptionAr] = useState(existing?.descriptionAr ?? '');
  const [color, setColor] = useState<string>(existing?.color ?? HARMONIOUS_PALETTE[0]);
  const [icon, setIcon] = useState<string>(existing?.icon ?? ICON_SUGGESTIONS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalEn = nameEn.trim() || nameAr.trim();
    const finalAr = nameAr.trim() || nameEn.trim();
    if (!finalEn && !finalAr) return;
    onSave({
      nameEn: finalEn,
      nameAr: finalAr,
      descriptionEn: descriptionEn.trim(),
      descriptionAr: descriptionAr.trim(),
      color,
      icon: icon.trim().slice(0, 4),
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        style={{ width: 'min(540px, 100%)' }}
        role="dialog"
        aria-modal="true"
        aria-label={existing ? t.notebook.editCategory : t.notebook.newCategory}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>{existing ? t.notebook.editCategory : t.notebook.newCategory}</h2>
          </div>
          <button type="button" className="mini-btn" onClick={onClose} aria-label={t.notebook.close}>
            <X size={16} />
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          {lang === 'ar' ? (
            <>
              <div>
                <label className="field-label">{t.notebook.categoryNameAr}</label>
                <input
                  type="text"
                  className="form-field"
                  dir="rtl"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  required={!nameEn.trim()}
                  autoFocus
                />
              </div>
              <div>
                <label className="field-label">{t.notebook.categoryNameEn}</label>
                <input
                  type="text"
                  className="form-field"
                  dir="ltr"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">{t.notebook.categoryDescAr}</label>
                <textarea
                  className="form-field"
                  dir="rtl"
                  rows={2}
                  value={descriptionAr}
                  onChange={(e) => setDescriptionAr(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">{t.notebook.categoryDescEn}</label>
                <textarea
                  className="form-field"
                  dir="ltr"
                  rows={2}
                  value={descriptionEn}
                  onChange={(e) => setDescriptionEn(e.target.value)}
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="field-label">{t.notebook.categoryNameEn}</label>
                <input
                  type="text"
                  className="form-field"
                  dir="ltr"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  required={!nameAr.trim()}
                  autoFocus
                />
              </div>
              <div>
                <label className="field-label">{t.notebook.categoryNameAr}</label>
                <input
                  type="text"
                  className="form-field"
                  dir="rtl"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">{t.notebook.categoryDescEn}</label>
                <textarea
                  className="form-field"
                  dir="ltr"
                  rows={2}
                  value={descriptionEn}
                  onChange={(e) => setDescriptionEn(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">{t.notebook.categoryDescAr}</label>
                <textarea
                  className="form-field"
                  dir="rtl"
                  rows={2}
                  value={descriptionAr}
                  onChange={(e) => setDescriptionAr(e.target.value)}
                />
              </div>
            </>
          )}

          {/* Harmonious Color Picker */}
          <div>
            <label className="field-label">{t.notebook.categoryColor}</label>
            <div className="color-palette-grid">
              {HARMONIOUS_PALETTE.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  className={`color-swatch ${color === swatch ? 'selected' : ''}`}
                  style={{ backgroundColor: swatch }}
                  onClick={() => setColor(swatch)}
                  aria-label={swatch}
                />
              ))}
            </div>
          </div>

          {/* Optional Icon / Short Badge */}
          <div>
            <label className="field-label">{t.notebook.categoryIcon}</label>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="text"
                className="form-field"
                style={{ width: '5rem', textAlign: 'center' }}
                maxLength={4}
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
              />
              {ICON_SUGGESTIONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  className={`mini-btn ${icon === ic ? 'active-chip' : ''}`}
                  onClick={() => setIcon(ic)}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.35rem' }}>
            <button type="button" className="icon-btn" onClick={onClose}>
              {t.notebook.cancel}
            </button>
            <button type="submit" className="icon-btn primary">
              {t.notebook.saveCategoryBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
