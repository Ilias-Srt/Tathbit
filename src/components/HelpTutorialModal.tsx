import { BookOpen, PlayCircle, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/en';

interface HelpTutorialModalProps {
  t: TranslationDict;
  onStartTour: () => void;
  onClose: () => void;
}

export function HelpTutorialModal({ t, onStartTour, onClose }: HelpTutorialModalProps) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        style={{ width: 'min(680px, 100%)' }}
        role="dialog"
        aria-modal="true"
        aria-label={t.help.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <BookOpen size={18} />
              <span>{t.help.title}</span>
            </h2>
            <p>{t.help.subtitle}</p>
          </div>
          <button type="button" className="mini-btn" onClick={onClose} aria-label={t.notebook.close}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <button
              type="button"
              className="icon-btn primary"
              onClick={() => {
                onClose();
                onStartTour();
              }}
            >
              <PlayCircle size={16} />
              <span>{t.tour.startBtn}</span>
            </button>
          </div>

          {t.help.sections.map((sec, idx) => (
            <div key={idx} className="help-step-card">
              <h3>{sec.title}</h3>
              <p>{sec.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
