import { X } from 'lucide-react';
import type { Language } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { LATIN_MAPPING_TABLE, LATIN_QUICK_EXAMPLES } from '../search/latinTransliteration';

interface LatinGuideModalProps {
  lang: Language;
  t: TranslationDict;
  onTryExample: (latin: string) => void;
  onClose: () => void;
}

export function LatinGuideModal({
  lang,
  t,
  onTryExample,
  onClose,
}: LatinGuideModalProps) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        style={{ width: 'min(760px, 100%)' }}
        role="dialog"
        aria-modal="true"
        aria-label={t.latinGuide.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>{t.latinGuide.title}</h2>
            <p>{t.latinGuide.subtitle}</p>
          </div>
          <button type="button" className="mini-btn" onClick={onClose} aria-label={t.notebook.close}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="latin-examples-box">
            <div className="field-label">{t.latinGuide.tryExamples}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {LATIN_QUICK_EXAMPLES.map((ex) => (
                <button
                  key={ex.latin}
                  type="button"
                  className="example-chip"
                  onClick={() => {
                    onTryExample(ex.latin);
                    onClose();
                  }}
                >
                  <span dir="ltr">{ex.latin}</span>{' '}
                  <span style={{ opacity: 0.65 }}>→ {ex.arabicHint}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="latin-table-wrap">
            <table className="latin-table">
              <thead>
                <tr>
                  <th>{t.latinGuide.colArabic}</th>
                  <th>{t.latinGuide.colAccepted}</th>
                  <th>{t.latinGuide.colExample}</th>
                </tr>
              </thead>
              <tbody>
                {LATIN_MAPPING_TABLE.map((row) => (
                  <tr key={row.arabic}>
                    <td>
                      <strong className="latin-ar-cell" dir="rtl" lang="ar">
                        {row.arabic}
                      </strong>{' '}
                      <span className="latin-name-cell">
                        {lang === 'ar' ? row.nameAr : row.nameEn}
                      </span>
                    </td>
                    <td dir="ltr">
                      <div className="latin-keys-cell">
                        {row.accepted.map((k) => (
                          <code key={k} className="latin-code-pill">
                            {k}
                          </code>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span dir="ltr" style={{ fontSize: '0.8rem' }}>
                        {row.exampleLatin}
                      </span>{' '}
                      <span dir="rtl" lang="ar" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                        ({row.exampleArabic})
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
