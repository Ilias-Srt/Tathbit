import { useEffect, useMemo, useState } from 'react';
import { Check, GitCompareArrows, Languages, Loader2, X } from 'lucide-react';
import type {
  Language,
  NotebookCategory,
  QuranVerse,
  RiwayaDataset,
  RiwayaMeta,
  SurahMeta,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate, toArabicDigits } from '../i18n';
import {
  compareVersesDeterministic,
  type DiffPrecision,
} from '../search/verseDiff';
import { buildAlignedRiwayaBlocks, loadRiwayaDataset } from '../data/riwayatRegistry';
import { getCategoryDisplayName } from '../notebook/notebookLogic';

export interface ComparableVerseItem {
  id: string;
  surah: number;
  ayah: number;
  categoryId?: string;
  hafsRef?: string;
  page: number;
  juz: number;
  hizb: number;
  text: string;
}

interface CompareVersesModalProps {
  items: ComparableVerseItem[];
  categories?: NotebookCategory[];
  initialCategoryId?: string | 'ALL';
  allowCategoryVerseDiff: boolean;
  initialTab?: 'verses' | 'riwayat';
  initialRiwayaVerseId?: string;
  riwayatList: RiwayaMeta[];
  activeRiwayaId: string;
  surahMap: Map<number, SurahMeta>;
  lang: Language;
  t: TranslationDict;
  onClose: () => void;
}

const QARI_PAIRS: Array<{ key: 'asim' | 'nafi' | 'abuAmr' | 'ibnKathir'; ids: string[] }> = [
  { key: 'asim', ids: ['hafs', 'shubah'] },
  { key: 'nafi', ids: ['warsh', 'qalun'] },
  { key: 'abuAmr', ids: ['duri', 'susi'] },
  { key: 'ibnKathir', ids: ['bazzi', 'qunbul'] },
];

export function CompareVersesModal({
  items,
  categories = [],
  initialCategoryId = 'ALL',
  allowCategoryVerseDiff,
  initialTab,
  initialRiwayaVerseId,
  riwayatList,
  activeRiwayaId,
  surahMap,
  lang,
  t,
  onClose,
}: CompareVersesModalProps) {
  // Categories that actually have >= 2 comparable verses
  const eligibleCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const it of items) {
      if (it.categoryId) counts.set(it.categoryId, (counts.get(it.categoryId) ?? 0) + 1);
    }
    return categories.filter((c) => (counts.get(c.id) ?? 0) >= 2);
  }, [items, categories]);

  const [pickedCategoryId, setPickedCategoryId] = useState<string>(() => {
    if (initialCategoryId && initialCategoryId !== 'ALL') return initialCategoryId;
    return eligibleCategories[0]?.id ?? '';
  });

  // Verses belonging ONLY to the chosen single category (never mixing different categories!)
  const categoryScopedItems = useMemo(() => {
    if (!pickedCategoryId) return items;
    return items.filter((it) => !it.categoryId || it.categoryId === pickedCategoryId);
  }, [items, pickedCategoryId]);

  const canShowVerseTab = allowCategoryVerseDiff && (categoryScopedItems.length >= 2 || eligibleCategories.length > 0);
  const defaultTab: 'verses' | 'riwayat' =
    initialTab ?? (canShowVerseTab ? 'verses' : 'riwayat');
  const [activeTab, setActiveTab] = useState<'verses' | 'riwayat'>(defaultTab);

  // Tab 1 state: 2..5 verses within the selected single category
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    categoryScopedItems.slice(0, Math.min(2, categoryScopedItems.length)).map((x) => x.id),
  );
  const [precision, setPrecision] = useState<DiffPrecision>(
    defaultTab === 'riwayat' ? 'tashkeel' : 'words',
  );
  const [includeWaqf, setIncludeWaqf] = useState<boolean>(false);

  // Reset selected verse IDs when switching the compared category
  const handlePickCategory = (catId: string) => {
    setPickedCategoryId(catId);
    const nextList = items.filter((it) => it.categoryId === catId);
    setSelectedIds(nextList.slice(0, Math.min(2, nextList.length)).map((x) => x.id));
  };

  // Tab 2 state: Riwayat comparison for 1 chosen verse
  const [riwayaTargetId, setRiwayaTargetId] = useState<string>(
    initialRiwayaVerseId || items[0]?.id || '',
  );
  const [selectedRiwayatIds, setSelectedRiwayatIds] = useState<string[]>(() => {
    const defaults = [activeRiwayaId];
    for (const candidate of ['hafs', 'warsh', 'qalun', 'duri']) {
      if (!defaults.includes(candidate) && riwayatList.some((r) => r.id === candidate)) {
        defaults.push(candidate);
      }
      if (defaults.length >= 3) break;
    }
    return defaults;
  });
  const [loadedDatasets, setLoadedDatasets] = useState<Record<string, RiwayaDataset>>({});
  const [loadingRiwayat, setLoadingRiwayat] = useState(false);

  useEffect(() => {
    if (activeTab !== 'riwayat') return;
    const missing = selectedRiwayatIds.filter((id) => !loadedDatasets[id]);
    if (missing.length === 0) return;

    let cancelled = false;
    setLoadingRiwayat(true);
    Promise.all(missing.map((id) => loadRiwayaDataset(id).then((res) => [id, res.dataset] as const)))
      .then((pairs) => {
        if (cancelled) return;
        setLoadedDatasets((prev) => {
          const next = { ...prev };
          for (const [id, ds] of pairs) next[id] = ds;
          return next;
        });
      })
      .finally(() => {
        if (!cancelled) setLoadingRiwayat(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, selectedRiwayatIds, loadedDatasets]);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 5) return prev;
      return [...prev, id];
    });
  };

  const toggleRiwaya = (id: string) => {
    setSelectedRiwayatIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
  };

  const applyQariPreset = (ids: string[]) => {
    const valid = ids.filter((id) => riwayatList.some((r) => r.id === id));
    if (valid.length >= 2) setSelectedRiwayatIds(valid);
  };

  const selectedVerses = useMemo(
    () => categoryScopedItems.filter((item) => selectedIds.includes(item.id)),
    [categoryScopedItems, selectedIds],
  );

  const verseDiffResults = useMemo(() => {
    if (activeTab !== 'verses' || selectedVerses.length < 2) return [];
    return compareVersesDeterministic(selectedVerses, precision, { includeWaqf });
  }, [activeTab, selectedVerses, precision, includeWaqf]);

  const targetVerseForRiwayat = useMemo(
    () => items.find((x) => x.id === riwayaTargetId) ?? items[0],
    [items, riwayaTargetId],
  );

  const riwayatAlignedBlock = useMemo(() => {
    if (activeTab !== 'riwayat' || !targetVerseForRiwayat) return null;
    const loadedList = selectedRiwayatIds
      .map((rid) => ({ rid, ds: loadedDatasets[rid], meta: riwayatList.find((r) => r.id === rid) }))
      .filter((x): x is { rid: string; ds: RiwayaDataset; meta: RiwayaMeta } =>
        Boolean(x.ds && x.meta),
      );
    if (loadedList.length < 2) return null;

    const anchorVerse: QuranVerse = {
      id: `${targetVerseForRiwayat.surah}:${targetVerseForRiwayat.ayah}`,
      surah: targetVerseForRiwayat.surah,
      ayah: targetVerseForRiwayat.ayah,
      text: targetVerseForRiwayat.text,
      page: targetVerseForRiwayat.page,
      juz: targetVerseForRiwayat.juz,
      hizb: targetVerseForRiwayat.hizb,
      hizbQuarter: 1,
      hafsRef: targetVerseForRiwayat.hafsRef,
    };
    const activeMeta = riwayatList.find((r) => r.id === activeRiwayaId);
    const anchorIsKufi = !activeMeta || activeMeta.numberingSystem === 'Kufi';
    const blocks = buildAlignedRiwayaBlocks(
      [anchorVerse],
      anchorIsKufi,
      loadedList.map((x) => x.ds),
    );
    const block = blocks[0];
    if (!block) return null;

    const nonEmpty = block.entries.filter((e) => e.verses.length > 0);
    const diffByRiwaya = new Map<string, ReturnType<typeof compareVersesDeterministic>[number]>();
    if (nonEmpty.length >= 2) {
      const diffs = compareVersesDeterministic(
        nonEmpty.map((e) => ({
          id: e.riwayaId,
          surah: block.surah,
          ayah: e.verses[0].ayah,
          text: e.combinedText,
        })),
        precision,
        { includeWaqf },
      );
      for (const d of diffs) diffByRiwaya.set(d.id, d);
    }

    return {
      block,
      rows: block.entries.map((entry) => ({
        entry,
        riwaya: riwayatList.find((r) => r.id === entry.riwayaId)!,
        diff: diffByRiwaya.get(entry.riwayaId) ?? null,
      })),
    };
  }, [
    activeTab,
    targetVerseForRiwayat,
    selectedRiwayatIds,
    loadedDatasets,
    riwayatList,
    activeRiwayaId,
    precision,
    includeWaqf,
  ]);

  const itemMap = useMemo(() => new Map(items.map((x) => [x.id, x])), [items]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog compare-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={t.compare.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <GitCompareArrows size={18} />
              <span>{t.compare.title}</span>
            </h2>
            <p>{t.compare.subtitle}</p>
          </div>
          <button type="button" className="mini-btn" onClick={onClose} aria-label={t.notebook.close}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {/* Always show both tabs whenever opened from Notebook (All or single category) */}
          {allowCategoryVerseDiff && (
            <div className="compare-tabs">
              <button
                type="button"
                className={`pill-btn ${activeTab === 'verses' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('verses');
                  setPrecision('words');
                }}
              >
                <GitCompareArrows size={13} style={{ verticalAlign: 'middle', marginInlineEnd: 5 }} />
                {t.compare.tabCategoryVerses}
              </button>
              <button
                type="button"
                className={`pill-btn ${activeTab === 'riwayat' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('riwayat');
                  setPrecision('tashkeel');
                }}
              >
                <Languages size={13} style={{ verticalAlign: 'middle', marginInlineEnd: 5 }} />
                {t.compare.tabRiwayat}
              </button>
            </div>
          )}

          {activeTab === 'verses' ? (
            eligibleCategories.length === 0 && categoryScopedItems.length < 2 ? (
              <div className="state-card" style={{ marginTop: 0, padding: '1.5rem' }}>
                <p>{t.compare.noCategoryWithTwoVerses}</p>
              </div>
            ) : (
              <div className="compare-picker-box">
                {/* Category picker when opened from "All Saved Verses" (ensures same-category comparison only!) */}
                {initialCategoryId === 'ALL' && eligibleCategories.length > 0 && (
                  <div style={{ marginBottom: '0.65rem' }}>
                    <label className="field-label">{t.compare.pickCategoryLabel}</label>
                    <select
                      className="select-full"
                      value={pickedCategoryId}
                      onChange={(e) => handlePickCategory(e.target.value)}
                    >
                      {eligibleCategories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.icon ? `${c.icon} ` : ''}
                          {getCategoryDisplayName(c, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="compare-picker-header">
                  <span>
                    {formatTemplate(t.compare.selectHint, {
                      min: formatNumber(2, lang),
                      max: formatNumber(5, lang),
                      selected: formatNumber(selectedIds.length, lang),
                    })}
                  </span>
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    {selectedIds.length >= 5 && (
                      <span className="status-chip neutral">{t.compare.maxReached}</span>
                    )}
                    {selectedIds.length > 0 && (
                      <button type="button" className="mini-btn" onClick={() => setSelectedIds([])}>
                        {t.compare.clearSelection}
                      </button>
                    )}
                  </div>
                </div>

                <div className="compare-chips-scroll">
                  {categoryScopedItems.map((item) => {
                    const active = selectedIds.includes(item.id);
                    const disabled = !active && selectedIds.length >= 5;
                    const sm = surahMap.get(item.surah);
                    const label = sm
                      ? `${lang === 'ar' ? sm.nameAr : sm.nameEn} ${formatNumber(item.surah, lang)}:${formatNumber(item.ayah, lang)}`
                      : `${formatNumber(item.surah, lang)}:${formatNumber(item.ayah, lang)}`;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={disabled}
                        className={`compare-verse-chip ${active ? 'active' : ''}`}
                        onClick={() => toggleItem(item.id)}
                      >
                        {active && <Check size={12} />}
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          ) : (
            <div className="compare-picker-box">
              {items.length > 1 && (
                <div style={{ marginBottom: '0.65rem' }}>
                  <label className="field-label">{t.compare.selectVerseForRiwayat}</label>
                  <select
                    className="select-full"
                    value={targetVerseForRiwayat?.id ?? ''}
                    onChange={(e) => setRiwayaTargetId(e.target.value)}
                  >
                    {items.map((it) => {
                      const sm = surahMap.get(it.surah);
                      return (
                        <option key={it.id} value={it.id}>
                          {sm ? (lang === 'ar' ? sm.nameAr : `${sm.nameEn} · ${sm.nameAr}`) : it.surah}{' '}
                          {formatNumber(it.surah, lang)}:{formatNumber(it.ayah, lang)}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              {/* Qari Pair Quick Presets */}
              <div className="qari-pairs-bar">
                <span className="field-label" style={{ marginBottom: 0 }}>
                  {t.compare.qariPairsLabel}
                </span>
                {QARI_PAIRS.map((qp) => {
                  const isActive =
                    selectedRiwayatIds.length === qp.ids.length &&
                    qp.ids.every((id) => selectedRiwayatIds.includes(id));
                  return (
                    <button
                      key={qp.key}
                      type="button"
                      className={`mini-btn ${isActive ? 'active-chip' : ''}`}
                      onClick={() => applyQariPreset(qp.ids)}
                    >
                      {t.compare.qariPairs[qp.key]}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className={`mini-btn ${selectedRiwayatIds.length === riwayatList.length ? 'active-chip' : ''}`}
                  onClick={() => applyQariPreset(riwayatList.map((r) => r.id))}
                >
                  {t.compare.qariPairs.all8}
                </button>
              </div>

              <div className="field-label" style={{ marginTop: '0.55rem' }}>
                {t.compare.selectRiwayatHint}
              </div>
              <div className="compare-chips-scroll">
                {riwayatList.map((r) => {
                  const active = selectedRiwayatIds.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      className={`compare-verse-chip ${active ? 'active' : ''}`}
                      onClick={() => toggleRiwaya(r.id)}
                    >
                      {active && <Check size={12} />}
                      <span>{lang === 'ar' ? r.nameAr : `${r.shortEn} · ${r.shortAr}`}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Precision Switch + Legend */}
          <div className="compare-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span className="group-label" style={{ minWidth: 'auto' }}>
                {t.compare.modeLabel}:
              </span>
              <button
                type="button"
                className={`pill-btn ${precision === 'words' ? 'active' : ''}`}
                onClick={() => setPrecision('words')}
              >
                {t.compare.modeWords}
              </button>
              <button
                type="button"
                className={`pill-btn ${precision === 'tashkeel' ? 'active' : ''}`}
                onClick={() => setPrecision('tashkeel')}
              >
                {t.compare.modeTashkeel}
              </button>
              <label className="toggle-chip">
                <input
                  type="checkbox"
                  checked={includeWaqf}
                  onChange={(e) => setIncludeWaqf(e.target.checked)}
                />
                <span>{t.compare.includeWaqfToggle}</span>
              </label>
            </div>

            <div className="compare-legend">
              <span className="legend-item">
                <span className="legend-swatch common" />
                {t.compare.legendCommon}
              </span>
              <span className="legend-item">
                <span className="legend-swatch partial" />
                {t.compare.legendPartial}
              </span>
              <span className="legend-item">
                <span className="legend-swatch unique" />
                {t.compare.legendUnique}
              </span>
            </div>
          </div>

          {/* Diff Results */}
          {activeTab === 'verses' ? (
            verseDiffResults.length < 2 ? (
              <div className="state-card" style={{ marginTop: 0, padding: '1.6rem' }}>
                <p>{t.compare.needAtLeastTwo}</p>
              </div>
            ) : (
              <div className="compare-stack">
                {verseDiffResults.map((res) => {
                  const orig = itemMap.get(res.id);
                  const sm = surahMap.get(res.surah);
                  return (
                    <div key={res.id} className="compare-row-card">
                      <div className="compare-row-meta">
                        <span className="surah-ref-badge">
                          <span>
                            {sm
                              ? lang === 'ar'
                                ? `سورة ${sm.nameAr}`
                                : `${sm.nameEn} · ${sm.nameAr}`
                              : res.surah}
                          </span>
                          <span>
                            {formatNumber(res.surah, lang)}:{formatNumber(res.ayah, lang)}
                          </span>
                        </span>
                        {orig && (
                          <span className="meta-pill gold">
                            {formatTemplate(t.verse.page, { page: formatNumber(orig.page, lang) })}
                          </span>
                        )}
                      </div>

                      <div className="quran-text" dir="rtl" lang="ar">
                        {res.tokens.map((tok, idx) => (
                          <span key={idx}>
                            <span className={`diff-token diff-${tok.status}`}>{tok.raw}</span>
                            {idx < res.tokens.length - 1 ? ' ' : ''}
                          </span>
                        ))}
                        <span className="ayah-end-ornament">﴿{toArabicDigits(res.ayah)}﴾</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : loadingRiwayat && !riwayatAlignedBlock ? (
            <div className="state-card" style={{ marginTop: 0, padding: '1.6rem' }}>
              <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--accent)' }} />
              <p>{t.compare.loadingRiwayat}</p>
            </div>
          ) : !riwayatAlignedBlock || riwayatAlignedBlock.rows.length < 2 ? (
            <div className="state-card" style={{ marginTop: 0, padding: '1.6rem' }}>
              <p>{t.compare.needAtLeastTwo}</p>
            </div>
          ) : (
            <div className="compare-stack">
              {riwayatAlignedBlock.block.boundaryDiffers && (
                <div className="alert-banner neutral" style={{ marginBottom: 0 }}>
                  {t.compare.boundaryDiffHint}
                </div>
              )}
              {riwayatAlignedBlock.rows.map(({ entry, riwaya, diff }) => {
                const sm = surahMap.get(riwayatAlignedBlock.block.surah);
                const firstVerse = entry.verses[0];
                return (
                  <div key={riwaya.id} className="compare-row-card">
                    <div className="compare-row-meta">
                      <span className="surah-ref-badge">
                        {lang === 'ar' ? riwaya.nameAr : `${riwaya.nameEn} · ${riwaya.nameAr}`}
                      </span>
                      {entry.ayahRangeLabel && (
                        <span className="meta-pill">
                          {sm
                            ? lang === 'ar'
                              ? sm.nameAr
                              : sm.nameEn
                            : riwayatAlignedBlock.block.surah}{' '}
                          {entry.ayahRangeLabel}
                        </span>
                      )}
                      {firstVerse && (
                        <span className="meta-pill gold">
                          {formatTemplate(t.verse.page, {
                            page: formatNumber(firstVerse.page, lang),
                          })}
                        </span>
                      )}
                    </div>

                    {entry.verses.length === 0 ? (
                      <div className="compare-uncounted-note">{t.compare.notCountedAsVerse}</div>
                    ) : (
                      <div
                        className="quran-text"
                        dir="rtl"
                        lang="ar"
                        style={{
                          fontFamily: `'${riwaya.fontFamily}', 'Amiri Quran', serif`,
                        }}
                      >
                        {diff
                          ? diff.tokens.map((tok, idx) => (
                              <span key={idx}>
                                <span className={`diff-token diff-${tok.status}`}>{tok.raw}</span>
                                {idx < diff.tokens.length - 1 ? ' ' : ''}
                              </span>
                            ))
                          : entry.combinedText}
                        <span className="ayah-end-ornament">
                          ﴿
                          {entry.verses.length === 1
                            ? toArabicDigits(entry.verses[0].ayah)
                            : `${toArabicDigits(entry.verses[0].ayah)}–${toArabicDigits(
                                entry.verses[entry.verses.length - 1].ayah,
                              )}`}
                          ﴾
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
