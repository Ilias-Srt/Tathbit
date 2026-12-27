import { useState } from 'react';
import { Bug, Check, Copy, Heart, Lightbulb, Mail, MessageSquare, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/en';
import { LEGAL_EMAIL, SUPPORT_ENABLED, SUPPORT_PAYPAL_URL } from '../config/legal';
import { APP_VERSION } from '../utils/updateChecker';

type FeedbackKind = 'bug' | 'idea' | 'general';

interface SupportFeedbackModalProps {
  activeRiwayaId: string;
  activeView: string;
  t: TranslationDict;
  onClose: () => void;
}

export function SupportFeedbackModal({
  activeRiwayaId,
  activeView,
  t,
  onClose,
}: SupportFeedbackModalProps) {
  const [kind, setKind] = useState<FeedbackKind>('bug');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const kindLabel =
    kind === 'bug'
      ? t.support.kindBug
      : kind === 'idea'
        ? t.support.kindIdea
        : t.support.kindGeneral;

  const handleSendEmail = () => {
    const subject = `[Tathbit v${APP_VERSION}] ${kindLabel}`;
    const bodyLines = [
      message.trim() || t.support.messagePlaceholder,
      '',
      '---',
      `App: Tathbit v${APP_VERSION}`,
      `View: ${activeView} | Riwaya: ${activeRiwayaId}`,
    ];
    const mailto = `mailto:${encodeURIComponent(LEGAL_EMAIL)}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
    window.location.href = mailto;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(LEGAL_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback prompt if clipboard unavailable
      window.prompt(t.support.copyEmailBtn, LEGAL_EMAIL);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        style={{ width: 'min(520px, 100%)' }}
        role="dialog"
        aria-modal="true"
        aria-label={t.support.modalTitle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>{t.support.modalTitle}</h2>
            <p>{t.support.modalSubtitle}</p>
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
          {/* Card 1: Voluntary Support Status (Coming Soon while disabled) */}
          <div className="backup-box">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
              <Heart size={16} style={{ color: 'var(--accent)' }} />
              <span>{t.support.supportCardTitle}</span>
              {!SUPPORT_ENABLED && (
                <span className="meta-pill gold">{t.support.comingSoonBadge}</span>
              )}
            </h3>
            <p style={{ marginTop: '0.4rem' }}>
              {SUPPORT_ENABLED && SUPPORT_PAYPAL_URL
                ? t.support.settingsDesc
                : t.support.comingSoonBody}
            </p>
            {SUPPORT_ENABLED && SUPPORT_PAYPAL_URL && (
              <a
                href={SUPPORT_PAYPAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn primary"
              >
                <Heart size={15} />
                <span>{t.support.paypalBtn}</span>
              </a>
            )}
          </div>

          {/* Card 2: Report a Problem / Feedback via Email */}
          <div className="backup-box">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
              <MessageSquare size={16} />
              <span>{t.support.feedbackTitle}</span>
            </h3>
            <p style={{ marginTop: '0.35rem' }}>{t.support.feedbackDesc}</p>

            <div className="pill-row" style={{ marginTop: '0.5rem', marginBottom: '0.6rem' }}>
              <button
                type="button"
                className={`pill-btn ${kind === 'bug' ? 'active' : ''}`}
                onClick={() => setKind('bug')}
              >
                <Bug size={13} />
                <span>{t.support.kindBug}</span>
              </button>
              <button
                type="button"
                className={`pill-btn ${kind === 'idea' ? 'active' : ''}`}
                onClick={() => setKind('idea')}
              >
                <Lightbulb size={13} />
                <span>{t.support.kindIdea}</span>
              </button>
              <button
                type="button"
                className={`pill-btn ${kind === 'general' ? 'active' : ''}`}
                onClick={() => setKind('general')}
              >
                <MessageSquare size={13} />
                <span>{t.support.kindGeneral}</span>
              </button>
            </div>

            <textarea
              className="note-textarea"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.support.messagePlaceholder}
              style={{ width: '100%', marginBottom: '0.65rem' }}
            />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <button type="button" className="icon-btn primary" onClick={handleSendEmail}>
                <Mail size={15} />
                <span>{t.support.sendEmailBtn}</span>
              </button>

              <button type="button" className="icon-btn" onClick={() => void handleCopyEmail()}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? t.support.emailCopied : LEGAL_EMAIL}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
