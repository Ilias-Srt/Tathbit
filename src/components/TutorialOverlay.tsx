import { useEffect, useState } from 'react';
import type { Language } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate } from '../i18n';

interface TutorialOverlayProps {
  lang: Language;
  t: TranslationDict;
  onClose: () => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function TutorialOverlay({ lang, t, onClose }: TutorialOverlayProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);

  const steps = t.tour.steps;
  const current = steps[stepIdx];

  useEffect(() => {
    if (!current) return;
    const measure = () => {
      const el = document.querySelector(`[data-tour="${current.target}"]`) as HTMLElement | null;
      if (!el) {
        setRect(null);
        return;
      }
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const r = el.getBoundingClientRect();
      const pad = 6;
      setRect({
        top: Math.max(4, r.top - pad),
        left: Math.max(4, r.left - pad),
        width: r.width + pad * 2,
        height: r.height + pad * 2,
      });
    };

    const timer = window.setTimeout(measure, 120);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [current]);

  if (!current) return null;

  const isLast = stepIdx === steps.length - 1;
  const cardTop = rect
    ? rect.top + rect.height + 16 < window.innerHeight - 210
      ? rect.top + rect.height + 14
      : Math.max(16, rect.top - 215)
    : window.innerHeight / 2 - 110;
  const cardLeft = rect
    ? Math.min(Math.max(16, rect.left), Math.max(16, window.innerWidth - 380))
    : Math.max(16, window.innerWidth / 2 - 180);

  return (
    <div className="tour-overlay-root no-print" role="dialog" aria-modal="true">
      {/* Dark backdrop if target isn't found, or spotlight cutout around target */}
      {rect ? (
        <div
          className="tour-spotlight-ring"
          style={{
            top: `${rect.top}px`,
            left: `${rect.left}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
          }}
        />
      ) : (
        <div className="tour-full-dim" />
      )}

      {/* Floating Tour Card */}
      <div
        className="tour-popover-card"
        style={{ top: `${cardTop}px`, left: `${cardLeft}px` }}
      >
        <div className="tour-step-badge">
          {formatTemplate(t.tour.stepCounter, {
            current: formatNumber(stepIdx + 1, lang),
            total: formatNumber(steps.length, lang),
          })}
        </div>
        <h3>{current.title}</h3>
        <p>{current.body}</p>

        <div className="tour-actions">
          <button type="button" className="mini-btn" onClick={onClose}>
            {t.tour.skip}
          </button>

          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {stepIdx > 0 && (
              <button
                type="button"
                className="icon-btn"
                onClick={() => setStepIdx((i) => i - 1)}
              >
                {t.tour.back}
              </button>
            )}
            <button
              type="button"
              className="icon-btn primary"
              onClick={() => {
                if (isLast) onClose();
                else setStepIdx((i) => i + 1);
              }}
            >
              {isLast ? t.tour.finish : t.tour.next}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
