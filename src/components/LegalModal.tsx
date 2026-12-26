import { useState } from 'react';
import { FileText, ShieldCheck, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/en';
import { formatTemplate } from '../i18n';
import {
  LEGAL_ADDRESS_LINE1,
  LEGAL_ADDRESS_LINE2,
  LEGAL_CITY,
  LEGAL_DOMAIN,
  LEGAL_EMAIL,
  LEGAL_NAME,
} from '../config/legal';

export type LegalTab = 'imprint' | 'privacy';

interface LegalModalProps {
  initialTab: LegalTab;
  t: TranslationDict;
  onClose: () => void;
}

export function LegalModal({ initialTab, t, onClose }: LegalModalProps) {
  const [tab, setTab] = useState<LegalTab>(initialTab);

  const legalVars = {
    name: LEGAL_NAME,
    address1: LEGAL_ADDRESS_LINE1,
    address2: LEGAL_ADDRESS_LINE2,
    city: LEGAL_CITY,
    email: LEGAL_EMAIL,
    domain: LEGAL_DOMAIN,
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        style={{ width: 'min(680px, 100%)' }}
        role="dialog"
        aria-modal="true"
        aria-label={tab === 'imprint' ? t.legal.imprintTitle : t.legal.privacyTitle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              {tab === 'imprint' ? <FileText size={18} /> : <ShieldCheck size={18} />}
              <span>{tab === 'imprint' ? t.legal.imprintTitle : t.legal.privacyTitle}</span>
            </h2>
            <p>{t.legal.subtitle}</p>
          </div>
          <button
            type="button"
            className="mini-btn"
            onClick={onClose}
            aria-label={t.notebook.close}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
            <button
              type="button"
              className={`pill-btn ${tab === 'imprint' ? 'active' : ''}`}
              onClick={() => setTab('imprint')}
            >
              <FileText size={13} />
              <span>{t.legal.imprintBtn}</span>
            </button>
            <button
              type="button"
              className={`pill-btn ${tab === 'privacy' ? 'active' : ''}`}
              onClick={() => setTab('privacy')}
            >
              <ShieldCheck size={13} />
              <span>{t.legal.privacyBtn}</span>
            </button>
          </div>

          {tab === 'imprint' ? (
            <div className="legal-doc-stack">
              <div className="help-step-card">
                <h3>{t.legal.imprintProviderHeading}</h3>
                <p style={{ whiteSpace: 'pre-line' }}>
                  {`${LEGAL_NAME}\n${LEGAL_ADDRESS_LINE1}\n${LEGAL_ADDRESS_LINE2}\n${LEGAL_CITY}`}
                </p>
              </div>
              <div className="help-step-card">
                <h3>{t.legal.imprintContactHeading}</h3>
                <p>
                  {formatTemplate(t.legal.imprintContactBody, legalVars)}
                </p>
              </div>
              <div className="help-step-card">
                <h3>{t.legal.imprintScopeHeading}</h3>
                <p>{formatTemplate(t.legal.imprintScopeBody, legalVars)}</p>
              </div>
            </div>
          ) : (
            <div className="legal-doc-stack">
              <div className="help-step-card">
                <h3>{t.legal.privacyControllerTitle}</h3>
                <p style={{ whiteSpace: 'pre-line' }}>
                  {formatTemplate(t.legal.privacyControllerBody, legalVars)}
                </p>
              </div>
              <div className="help-step-card">
                <h3>{t.legal.privacyLocalTitle}</h3>
                <p>{t.legal.privacyLocalBody}</p>
              </div>
              <div className="help-step-card">
                <h3>{t.legal.privacyCloudflareTitle}</h3>
                <p>{t.legal.privacyCloudflareBody}</p>
              </div>
              <div className="help-step-card">
                <h3>{t.legal.privacySupabaseTitle}</h3>
                <p>{t.legal.privacySupabaseBody}</p>
              </div>
              <div className="help-step-card">
                <h3>{t.legal.privacyVoiceTitle}</h3>
                <p>{t.legal.privacyVoiceBody}</p>
              </div>
              <div className="help-step-card">
                <h3>{t.legal.privacyPaypalTitle}</h3>
                <p>{t.legal.privacyPaypalBody}</p>
              </div>
              <div className="help-step-card">
                <h3>{t.legal.privacyRightsTitle}</h3>
                <p>{formatTemplate(t.legal.privacyRightsBody, legalVars)}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
