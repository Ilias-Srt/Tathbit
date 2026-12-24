import { useState } from 'react';
import { X } from 'lucide-react';
import type { NotebookSubgroup } from '../types/quran';
import type { TranslationDict } from '../i18n/en';

interface SubgroupEditorModalProps {
  existing?: NotebookSubgroup | null;
  categoryTitle: string;
  t: TranslationDict;
  onSave: (name: string, description: string) => void;
  onClose: () => void;
}

export function SubgroupEditorModal({
  existing,
  categoryTitle,
  t,
  onSave,
  onClose,
}: SubgroupEditorModalProps) {
  const [name, setName] = useState(existing?.name ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim(), description.trim());
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        style={{ width: 'min(480px, 100%)' }}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>{existing ? t.notebook.editSubgroup : t.notebook.newSubgroup}</h2>
            <p>{categoryTitle}</p>
          </div>
          <button type="button" className="mini-btn" onClick={onClose} aria-label={t.notebook.close}>
            <X size={16} />
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          <input
            type="text"
            className="form-field"
            placeholder={t.notebook.subgroupNamePlaceholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
          />
          <textarea
            className="form-field"
            rows={2}
            placeholder={t.notebook.subgroupDescPlaceholder}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="icon-btn" onClick={onClose}>
              {t.notebook.cancel}
            </button>
            <button type="submit" className="icon-btn primary">
              {t.notebook.saveSubgroupBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
