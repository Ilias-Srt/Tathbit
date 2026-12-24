import { useRef, useState } from 'react';
import { CheckCircle2, Download, HelpCircle, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import type { Language, RiwayaMeta } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate } from '../i18n';

interface RiwayatManagerModalProps {
  riwayatList: RiwayaMeta[];
  activeRiwayaId: string;
  cachedIds: Set<string>;
  lang: Language;
  t: TranslationDict;
  onSelect: (id: string) => void;
  onReload: (id: string) => Promise<void>;
  onCacheAll: () => Promise<void>;
  onImportFile: (file: File) => Promise<{ name: string; count: number }>;
  onDeleteCustom: (id: string) => Promise<void>;
  onClose: () => void;
}

export function RiwayatManagerModal({
  riwayatList,
  activeRiwayaId,
  cachedIds,
  lang,
  t,
  onSelect,
  onReload,
  onCacheAll,
  onImportFile,
  onDeleteCustom,
  onClose,
}: RiwayatManagerModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [cachingAll, setCachingAll] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);

  const handleReload = async (id: string) => {
    setBusyId(id);
    setFeedback(null);
    try {
      await onReload(id);
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: formatTemplate(t.riwayatManager.importError, {
          error: err instanceof Error ? err.message : String(err),
        }),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleCacheAll = async () => {
    setCachingAll(true);
    setFeedback(null);
    try {
      await onCacheAll();
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setCachingAll(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    try {
      const res = await onImportFile(file);
      setFeedback({
        kind: 'success',
        message: formatTemplate(t.riwayatManager.importSuccess, {
          name: res.name,
          count: formatNumber(res.count, lang),
        }),
      });
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: formatTemplate(t.riwayatManager.importError, {
          error: err instanceof Error ? err.message : String(err),
        }),
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={t.riwayatManager.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>{t.riwayatManager.title}</h2>
            <p>{t.riwayatManager.subtitle}</p>
          </div>
          <button type="button" className="mini-btn" onClick={onClose} aria-label={t.riwayatManager.close}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="icon-btn primary"
              disabled={cachingAll}
              title={t.tooltips.cache}
              onClick={handleCacheAll}
            >
              <Download size={15} />
              <span>{cachingAll ? t.riwayatManager.cachingAll : t.riwayatManager.cacheAllBtn}</span>
              <HelpCircle size={13} style={{ opacity: 0.85 }} />
            </button>

            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="icon-btn"
              title={t.tooltips.json}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={15} />
              <span>{t.riwayatManager.importBtn}</span>
              <HelpCircle size={13} style={{ opacity: 0.7 }} />
            </button>
          </div>

          {feedback && <div className={`alert-banner ${feedback.kind}`}>{feedback.message}</div>}

          {riwayatList.map((r) => {
            const isActive = r.id === activeRiwayaId;
            const isCached = cachedIds.has(r.id);
            return (
              <div key={r.id} className={`riwaya-row ${isActive ? 'active-row' : ''}`}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                    {lang === 'ar' ? `${r.nameAr} (${r.nameEn})` : `${r.nameEn} · ${r.nameAr}`}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.35rem',
                      marginTop: '0.3rem',
                      fontSize: '0.76rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span className={`status-chip ${isCached ? 'ok' : 'neutral'}`}>
                      <CheckCircle2 size={12} />
                      {isCached ? t.riwayatManager.statusCached : t.riwayatManager.statusLocal}
                    </span>
                    {isActive && (
                      <span className="status-chip ok">{t.riwayatManager.statusActive}</span>
                    )}
                    <span className="status-chip neutral">
                      {formatTemplate(t.riwayatManager.verses, {
                        count: formatNumber(r.verseCount, lang),
                      })}
                    </span>
                    <span className="status-chip neutral">
                      {formatTemplate(t.riwayatManager.surahs, {
                        count: formatNumber(r.surahCount, lang),
                      })}
                    </span>
                    {r.tashkeelCoverage !== undefined && (
                      <span className="status-chip neutral">
                        {formatTemplate(t.riwayatManager.tashkeel, {
                          pct: formatNumber(r.tashkeelCoverage, lang),
                        })}
                      </span>
                    )}
                    <span className="status-chip neutral">
                      {lang === 'ar' ? r.numberingSystemAr : r.numberingSystem}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    {r.source}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {!isActive && (
                    <button type="button" className="icon-btn primary" onClick={() => onSelect(r.id)}>
                      {t.riwayatManager.selectBtn}
                    </button>
                  )}
                  {r.isBuiltIn ? (
                    <button
                      type="button"
                      className="icon-btn"
                      disabled={busyId === r.id}
                      onClick={() => handleReload(r.id)}
                    >
                      <RefreshCw size={14} />
                      <span>{t.riwayatManager.reloadBtn}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onDeleteCustom(r.id)}
                    >
                      <Trash2 size={14} />
                      <span>{t.riwayatManager.deleteCustom}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <div
            style={{
              marginTop: '0.25rem',
              padding: '0.75rem',
              borderRadius: '10px',
              background: 'var(--bg-app)',
              border: '1px dashed var(--border-strong)',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
            }}
          >
            <strong>{t.riwayatManager.importTitle}:</strong> {t.riwayatManager.importDesc}
          </div>
        </div>
      </div>
    </div>
  );
}
