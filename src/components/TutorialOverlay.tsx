import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate } from '../i18n';

interface TutorialOverlayProps {
  lang: Language;
  t: TranslationDict;
  onSetMobileSidebarOpen?: (open: boolean) => void;
  onClose: () => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const MOBILE_DRAWER_TARGETS = new Set(['sidebar-categories', 'sidebar-tools']);

function isMobileViewport(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
}

export function TutorialOverlay({
  lang,
  t,
  onSetMobileSidebarOpen,
  onClose,
}: TutorialOverlayProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [cardHeight, setCardHeight] = useState(215);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const steps = t.tour.steps;
  const current = steps[stepIdx];

  const handleFinish = useCallback(() => {
    onSetMobileSidebarOpen?.(false);
    onClose();
  }, [onClose, onSetMobileSidebarOpen]);

  // Close mobile drawer automatically if the overlay unmounts
  useEffect(() => {
    return () => {
      onSetMobileSidebarOpen?.(false);
    };
  }, [onSetMobileSidebarOpen]);

  // Measure actual card height so mobile placement never clips buttons
  useEffect(() => {
    if (cardRef.current) {
      setCardHeight(cardRef.current.offsetHeight || 215);
    }
  }, [stepIdx, rect]);

  useEffect(() => {
    if (!current) return;

    const mobile = isMobileViewport();
    const needsMobileDrawer = mobile && MOBILE_DRAWER_TARGETS.has(current.target);
    onSetMobileSidebarOpen?.(needsMobileDrawer);

    const findTargetEl = (): HTMLElement | null => {
      if (isMobileViewport()) {
        const mobileOverride = document.querySelector(
          `[data-tour-mobile="${current.target}"]`,
        ) as HTMLElement | null;
        if (mobileOverride) return mobileOverride;
      }
      return document.querySelector(`[data-tour="${current.target}"]`) as HTMLElement | null;
    };

    const measure = (shouldScroll: boolean) => {
      const el = findTargetEl();
      if (!el) {
        setRect(null);
        return;
      }

      if (shouldScroll) {
        const blockMode: ScrollLogicalPosition =
          current.target === 'sidebar-categories'
            ? 'start'
            : current.target === 'sidebar-tools'
              ? 'end'
              : 'center';
        el.scrollIntoView({ behavior: 'auto', block: blockMode });
      }

      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) {
        setRect(null);
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pad = 6;
      const top = Math.max(4, Math.min(r.top - pad, vh - 24));
      const left = Math.max(4, Math.min(r.left - pad, vw - 24));
      const right = Math.min(vw - 4, r.right + pad);
      const bottom = Math.min(vh - 4, r.bottom + pad);

      setRect({
        top,
        left,
        width: Math.max(20, right - left),
        height: Math.max(20, bottom - top),
      });
    };

    // Wait for mobile drawer slide-in CSS transition (220ms) when opening drawer
    const initialDelay = needsMobileDrawer ? 280 : 120;
    const timer = window.setTimeout(() => measure(true), initialDelay);
    const settleTimer = window.setTimeout(() => measure(false), initialDelay + 180);

    const onResize = () => {
      const nowMobile = isMobileViewport();
      onSetMobileSidebarOpen?.(nowMobile && MOBILE_DRAWER_TARGETS.has(current.target));
      measure(false);
    };
    const onScroll = () => measure(false);

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(settleTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [current, onSetMobileSidebarOpen]);

  if (!current) return null;

  const isLast = stepIdx === steps.length - 1;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
  const mobile = vw <= 767;
  const cardWidth = Math.min(360, vw - 24);
  const safeCardH = Math.min(cardHeight, vh - 24);

  let cardTop: number;
  if (!rect) {
    cardTop = Math.max(12, Math.round((vh - safeCardH) / 2));
  } else {
    const spaceBelow = vh - (rect.top + rect.height);
    const spaceAbove = rect.top;
    if (spaceBelow >= safeCardH + 22) {
      cardTop = rect.top + rect.height + 14;
    } else if (spaceAbove >= safeCardH + 22) {
      cardTop = rect.top - safeCardH - 14;
    } else if (rect.top + rect.height / 2 > vh / 2) {
      // Target is in the lower half -> dock card cleanly near top
      cardTop = 12;
    } else {
      // Target is in the upper/full area -> dock card cleanly near bottom
      cardTop = Math.max(12, vh - safeCardH - 12);
    }
  }
  cardTop = Math.max(12, Math.min(cardTop, vh - safeCardH - 12));

  const cardLeft = mobile
    ? Math.max(12, Math.round((vw - cardWidth) / 2))
    : rect
      ? Math.min(Math.max(16, rect.left), Math.max(16, vw - cardWidth - 16))
      : Math.max(16, Math.round((vw - cardWidth) / 2));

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
        ref={cardRef}
        className="tour-popover-card"
        style={{ top: `${cardTop}px`, left: `${cardLeft}px`, width: `${cardWidth}px` }}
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
          <button type="button" className="mini-btn" onClick={handleFinish}>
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
                if (isLast) handleFinish();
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
