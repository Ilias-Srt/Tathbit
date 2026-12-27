import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  Flame,
  FolderOutput,
  Plus,
  Repeat,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  Language,
  PlannerDirection,
  PlannerRecoveryStrategyId,
  PlannerTrack,
  PlannerTrackKind,
  RiwayaDataset,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate } from '../i18n';
import {
  ALL_WEEKDAYS,
  PLANNER_KIND_DEFAULTS,
  analyzeTrackProgress,
  applyRecoveryStrategy,
  buildRecoveryStrategies,
  collectUnifiedCatchUpQueue,
  completeBacklogSegment,
  computePlanEstimate,
  logPagesOnTrack,
  sanitizeEditedTrack,
  spinOffBacklogAsTrack,
  toLocalDateKey,
  type UnifiedCatchUpItem,
} from '../planner/plannerEngine';

interface PlannerViewProps {
  tracks: PlannerTrack[];
  hydrated?: boolean;
  activeDataset: RiwayaDataset | null;
  lang: Language;
  t: TranslationDict;
  onSaveTrack: (track: PlannerTrack) => void;
  onDeleteTrack: (trackId: string) => void;
  onSpinOffCatchup: (updatedSource: PlannerTrack, catchupTrack: PlannerTrack) => void;
  onOpenPageInMushaf: (page: number) => void;
  onToast: (msg: string) => void;
}

type ScopePreset = 'whole' | 'juz' | 'hizb' | 'surah' | 'pages';

interface EditorDraft {
  id: string | null;
  title: string;
  kind: PlannerTrackKind;
  color: string;
  scope: ScopePreset;
  startPage: number;
  endPage: number;
  juzFrom: number;
  juzTo: number;
  hizbFrom: number;
  hizbTo: number;
  surahFrom: number;
  surahTo: number;
  direction: PlannerDirection;
  planMode: 'by_days' | 'by_pace';
  targetDays: number;
  dailyPages: number;
  activeWeekdays: number[];
  autoRepeat: boolean;
}

function formatDateShort(dateKey: string, lang: Language): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  try {
    return dt.toLocaleDateString(lang === 'ar' ? 'ar-SA' : lang === 'de' ? 'de-DE' : 'en-US', {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateKey;
  }
}

export function PlannerView({
  tracks,
  hydrated = true,
  activeDataset,
  lang,
  t,
  onSaveTrack,
  onDeleteTrack,
  onSpinOffCatchup,
  onOpenPageInMushaf,
  onToast,
}: PlannerViewProps) {
  const todayKey = toLocalDateKey();
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<EditorDraft>(() => ({
    id: null,
    title: '',
    kind: 'tilawah',
    color: PLANNER_KIND_DEFAULTS.tilawah.color,
    scope: 'whole',
    startPage: 1,
    endPage: 604,
    juzFrom: 1,
    juzTo: 30,
    hizbFrom: 1,
    hizbTo: 60,
    surahFrom: 1,
    surahTo: 114,
    direction: 'forward',
    planMode: 'by_days',
    targetDays: 30,
    dailyPages: 20,
    activeWeekdays: [...ALL_WEEKDAYS],
    autoRepeat: false,
  }));
  const [customLogByTrack, setCustomLogByTrack] = useState<Record<string, string>>({});
  const [openLogsByTrack, setOpenLogsByTrack] = useState<Record<string, boolean>>({});
  const [openRecoveryByTrack, setOpenRecoveryByTrack] = useState<Record<string, boolean>>({});

  // Page -> first Surah lookup for rich page hints ("Page 41 · Al-Baqarah")
  const pageSurahMap = useMemo(() => {
    const map = new Map<number, { surah: number; nameAr: string; nameEn: string; juz: number; hizb: number }>();
    if (!activeDataset) return map;
    const sMap = new Map(activeDataset.surahs.map((s) => [s.number, s]));
    for (const v of activeDataset.verses) {
      if (!map.has(v.page)) {
        const sm = sMap.get(v.surah);
        if (sm) {
          map.set(v.page, {
            surah: v.surah,
            nameAr: sm.nameAr,
            nameEn: sm.nameEn,
            juz: v.juz,
            hizb: v.hizb,
          });
        }
      }
    }
    return map;
  }, [activeDataset]);

  // Exact Juz -> [minPage, maxPage] and Surah -> [minPage, maxPage] bounds from dataset
  const juzPageBounds = useMemo(() => {
    const map = new Map<number, { min: number; max: number }>();
    for (const v of activeDataset?.verses ?? []) {
      const cur = map.get(v.juz);
      if (!cur) map.set(v.juz, { min: v.page, max: v.page });
      else {
        if (v.page < cur.min) cur.min = v.page;
        if (v.page > cur.max) cur.max = v.page;
      }
    }
    return map;
  }, [activeDataset]);

  const hizbPageBounds = useMemo(() => {
    const map = new Map<number, { min: number; max: number }>();
    for (const v of activeDataset?.verses ?? []) {
      const cur = map.get(v.hizb);
      if (!cur) map.set(v.hizb, { min: v.page, max: v.page });
      else {
        if (v.page < cur.min) cur.min = v.page;
        if (v.page > cur.max) cur.max = v.page;
      }
    }
    return map;
  }, [activeDataset]);

  const surahPageBounds = useMemo(() => {
    const map = new Map<number, { min: number; max: number }>();
    for (const v of activeDataset?.verses ?? []) {
      const cur = map.get(v.surah);
      if (!cur) map.set(v.surah, { min: v.page, max: v.page });
      else {
        if (v.page < cur.min) cur.min = v.page;
        if (v.page > cur.max) cur.max = v.page;
      }
    }
    return map;
  }, [activeDataset]);

  const resolveDraftPages = (d: EditorDraft): { startPage: number; endPage: number } => {
    if (d.scope === 'whole') return { startPage: 1, endPage: 604 };
    if (d.scope === 'juz') {
      const lo = Math.min(d.juzFrom, d.juzTo);
      const hi = Math.max(d.juzFrom, d.juzTo);
      const bLo = juzPageBounds.get(lo);
      const bHi = juzPageBounds.get(hi);
      if (bLo && bHi) return { startPage: bLo.min, endPage: bHi.max };
      return {
        startPage: Math.max(1, (lo - 1) * 20 + 1),
        endPage: Math.min(604, hi * 20 + 4),
      };
    }
    if (d.scope === 'hizb') {
      const lo = Math.min(d.hizbFrom, d.hizbTo);
      const hi = Math.max(d.hizbFrom, d.hizbTo);
      const bLo = hizbPageBounds.get(lo);
      const bHi = hizbPageBounds.get(hi);
      if (bLo && bHi) return { startPage: bLo.min, endPage: bHi.max };
      return {
        startPage: Math.max(1, (lo - 1) * 10 + 1),
        endPage: Math.min(604, hi * 10 + 4),
      };
    }
    if (d.scope === 'surah') {
      const lo = Math.min(d.surahFrom, d.surahTo);
      const hi = Math.max(d.surahFrom, d.surahTo);
      const bLo = surahPageBounds.get(lo);
      const bHi = surahPageBounds.get(hi);
      if (bLo && bHi) return { startPage: bLo.min, endPage: bHi.max };
    }
    const s = Math.min(604, Math.max(1, Math.round(d.startPage || 1)));
    const e = Math.min(604, Math.max(s, Math.round(d.endPage || s)));
    return { startPage: s, endPage: e };
  };

  const draftResolvedPages = resolveDraftPages(draft);
  const draftEstimate = useMemo(
    () =>
      computePlanEstimate({
        kind: draft.kind,
        startPage: draftResolvedPages.startPage,
        endPage: draftResolvedPages.endPage,
        startDateKey: todayKey,
        activeWeekdays: draft.activeWeekdays,
        mode: draft.planMode,
        targetDays: draft.targetDays,
        dailyPages: draft.dailyPages,
      }),
    [
      draft.kind,
      draftResolvedPages.startPage,
      draftResolvedPages.endPage,
      todayKey,
      draft.activeWeekdays,
      draft.planMode,
      draft.targetDays,
      draft.dailyPages,
    ],
  );

  // Combined Today Overview across all active tracks (passing `tracks` so parent Khatmahs live-sync with linked Catch-Up tracks!)
  const trackAnalyses = useMemo(
    () => tracks.map((tr) => ({ track: tr, analysis: analyzeTrackProgress(tr, todayKey, tracks) })),
    [tracks, todayKey],
  );

  const unifiedCatchUp = useMemo(() => collectUnifiedCatchUpQueue(tracks), [tracks]);
  const totalCatchUpPages = useMemo(
    () => unifiedCatchUp.reduce((acc, item) => acc + item.pageCount, 0),
    [unifiedCatchUp],
  );
  const smallestCatchUp = unifiedCatchUp[0] ?? null;
  const anyTrackFinishedToday = useMemo(
    () =>
      trackAnalyses.some(
        ({ analysis }) => !analysis.isComplete && analysis.isActiveToday && analysis.todayRemainingPages === 0,
      ),
    [trackAnalyses],
  );

  const overview = useMemo(() => {
    let totalTargetToday = 0;
    let totalDoneToday = 0;
    let totalMins = 0;
    for (const { track, analysis } of trackAnalyses) {
      if (analysis.isComplete) continue;
      if (analysis.isActiveToday) {
        totalTargetToday += track.dailyTargetPages;
        totalMins += analysis.estimatedMinutesToday;
      }
      totalDoneToday += analysis.todayLoggedPages;
    }
    return {
      activeCount: trackAnalyses.filter((x) => !x.analysis.isComplete).length,
      totalTargetToday: Number(totalTargetToday.toFixed(1)),
      totalDoneToday: Number(totalDoneToday.toFixed(1)),
      totalMins: Math.round(totalMins),
    };
  }, [trackAnalyses]);

  const openCreateModal = () => {
    setDraft({
      id: null,
      title: '',
      kind: 'tilawah',
      color: PLANNER_KIND_DEFAULTS.tilawah.color,
      scope: 'whole',
      startPage: 1,
      endPage: 604,
      juzFrom: 1,
      juzTo: 30,
      hizbFrom: 1,
      hizbTo: 60,
      surahFrom: 1,
      surahTo: 114,
      direction: 'forward',
      planMode: 'by_days',
      targetDays: 30,
      dailyPages: 20,
      activeWeekdays: [...ALL_WEEKDAYS],
      autoRepeat: false,
    });
    setEditorOpen(true);
  };

  const openEditModal = (tr: PlannerTrack) => {
    const isWhole = tr.startPage === 1 && tr.endPage === 604;
    setDraft({
      id: tr.id,
      title: tr.title,
      kind: tr.kind,
      color: tr.color,
      scope: isWhole ? 'whole' : 'pages',
      startPage: tr.startPage,
      endPage: tr.endPage,
      juzFrom: 1,
      juzTo: 30,
      hizbFrom: 1,
      hizbTo: 60,
      surahFrom: 1,
      surahTo: 114,
      direction: tr.direction,
      planMode: 'by_pace',
      targetDays: Math.max(1, Math.ceil((tr.endPage - tr.startPage + 1) / Math.max(0.5, tr.dailyTargetPages))),
      dailyPages: tr.dailyTargetPages,
      activeWeekdays: [...tr.activeWeekdays],
      autoRepeat: Boolean(tr.autoRepeat),
    });
    setEditorOpen(true);
  };

  const handleSaveDraft = () => {
    const now = Date.now();
    const { startPage, endPage } = draftResolvedPages;
    const existing = draft.id ? tracks.find((x) => x.id === draft.id) : null;
    const finalTitle =
      draft.title.trim() ||
      `${t.planner.kinds[draft.kind]} (${formatNumber(startPage, lang)}–${formatNumber(endPage, lang)})`;

    const saved: PlannerTrack = existing
      ? sanitizeEditedTrack({
          ...existing,
          title: finalTitle,
          kind: draft.kind,
          color: draft.color,
          startPage,
          endPage,
          direction: draft.direction,
          activeWeekdays: draft.activeWeekdays.length > 0 ? [...draft.activeWeekdays] : [...ALL_WEEKDAYS],
          dailyTargetPages: draftEstimate.dailyPages,
          targetDateKey: draftEstimate.targetDateKey,
          autoRepeat: draft.autoRepeat,
          updatedAt: now,
        })
      : {
          id: `plan-${now}-${Math.random().toString(36).slice(2, 7)}`,
          title: finalTitle,
          kind: draft.kind,
          color: draft.color,
          startPage,
          endPage,
          direction: draft.direction,
          startDateKey: todayKey,
          targetDateKey: draftEstimate.targetDateKey,
          activeWeekdays: draft.activeWeekdays.length > 0 ? [...draft.activeWeekdays] : [...ALL_WEEKDAYS],
          dailyTargetPages: draftEstimate.dailyPages,
          currentOffsetPages: 0,
          backlog: [],
          logs: [],
          autoRepeat: draft.autoRepeat,
          cycleCount: 0,
          createdAt: now,
          updatedAt: now,
        };

    onSaveTrack(saved);
    setEditorOpen(false);
    onToast(t.planner.planSavedToast);
  };

  const createPresetTrack = (preset: 'ramadan30' | 'calm60' | 'juzAmmaHifz' | 'murajaah100') => {
    const now = Date.now();
    let cfg: {
      title: string;
      kind: PlannerTrackKind;
      startPage: number;
      endPage: number;
      direction: PlannerDirection;
      mode: 'by_days' | 'by_pace';
      targetDays?: number;
      dailyPages?: number;
      weekdays: number[];
      autoRepeat: boolean;
    };

    if (preset === 'ramadan30') {
      cfg = {
        title: t.planner.presetRamadanTitle,
        kind: 'tilawah',
        startPage: 1,
        endPage: 604,
        direction: 'forward',
        mode: 'by_days',
        targetDays: 30,
        weekdays: [...ALL_WEEKDAYS],
        autoRepeat: false,
      };
    } else if (preset === 'calm60') {
      cfg = {
        title: t.planner.presetCalmTitle,
        kind: 'tilawah',
        startPage: 1,
        endPage: 604,
        direction: 'forward',
        mode: 'by_days',
        targetDays: 60,
        weekdays: [...ALL_WEEKDAYS],
        autoRepeat: false,
      };
    } else if (preset === 'juzAmmaHifz') {
      const b30 = juzPageBounds.get(30);
      cfg = {
        title: t.planner.presetJuzAmmaTitle,
        kind: 'hifz',
        startPage: b30?.min ?? 582,
        endPage: b30?.max ?? 604,
        direction: 'reverse',
        mode: 'by_pace',
        dailyPages: 1,
        weekdays: [0, 1, 2, 3, 4, 6], // Friday (5) reserved for revision!
        autoRepeat: false,
      };
    } else {
      cfg = {
        title: t.planner.presetMurajaahTitle,
        kind: 'murajaah',
        startPage: 1,
        endPage: 100,
        direction: 'forward',
        mode: 'by_pace',
        dailyPages: 10,
        weekdays: [...ALL_WEEKDAYS],
        autoRepeat: true,
      };
    }

    const est = computePlanEstimate({
      kind: cfg.kind,
      startPage: cfg.startPage,
      endPage: cfg.endPage,
      startDateKey: todayKey,
      activeWeekdays: cfg.weekdays,
      mode: cfg.mode,
      targetDays: cfg.targetDays,
      dailyPages: cfg.dailyPages,
    });

    const track: PlannerTrack = {
      id: `plan-${now}-${Math.random().toString(36).slice(2, 7)}`,
      title: cfg.title,
      kind: cfg.kind,
      color: PLANNER_KIND_DEFAULTS[cfg.kind].color,
      startPage: cfg.startPage,
      endPage: cfg.endPage,
      direction: cfg.direction,
      startDateKey: todayKey,
      targetDateKey: est.targetDateKey,
      activeWeekdays: cfg.weekdays,
      dailyTargetPages: est.dailyPages,
      currentOffsetPages: 0,
      backlog: [],
      logs: [],
      autoRepeat: cfg.autoRepeat,
      cycleCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    onSaveTrack(track);
    onToast(t.planner.planSavedToast);
  };

  const handleCompleteUnifiedCatchUp = (item: UnifiedCatchUpItem, pages?: number) => {
    const src = tracks.find((x) => x.id === item.trackId);
    if (!src) return;
    if (item.entryKind === 'catchup_track') {
      const done = pages ? Math.min(item.pageCount, pages) : item.pageCount;
      const updated = logPagesOnTrack(src, done, todayKey, 'catchup');
      onSaveTrack(updated);
      onToast(formatTemplate(t.planner.loggedToast, { pages: formatNumber(done, lang) }));
      return;
    }
    const done = pages ? Math.min(item.pageCount, pages) : item.pageCount;
    const updated = completeBacklogSegment(src, item.segment.id, pages, todayKey);
    onSaveTrack(updated);
    onToast(formatTemplate(t.planner.loggedToast, { pages: formatNumber(done, lang) }));
  };

  const handleLog = (track: PlannerTrack, pages: number) => {
    if (!Number.isFinite(pages) || pages <= 0) return;
    const updated = logPagesOnTrack(track, pages, todayKey);
    onSaveTrack(updated);
    onToast(formatTemplate(t.planner.loggedToast, { pages: formatNumber(pages, lang) }));
  };

  const handleApplyRecovery = (
    track: PlannerTrack,
    strategyId: PlannerRecoveryStrategyId,
    includeTodayRemainder: boolean,
  ) => {
    const updated = applyRecoveryStrategy(track, strategyId, todayKey, Date.now(), {
      includeTodayRemainder,
    });
    onSaveTrack(updated);
    setOpenRecoveryByTrack((p) => ({ ...p, [track.id]: false }));
    onToast(t.planner.strategyAppliedToast);
  };

  const handleSpinOff = (track: PlannerTrack) => {
    const title = formatTemplate(t.planner.backlogSpinOffName, { title: track.title });
    const res = spinOffBacklogAsTrack(
      track,
      title,
      Math.max(2, Math.min(6, track.dailyTargetPages)),
      todayKey,
    );
    if (!res) return;
    onSpinOffCatchup(res.updatedSource, res.catchupTrack);
    onToast(t.planner.planSavedToast);
  };

  const toggleWeekday = (dayIdx: number) => {
    setDraft((prev) => {
      const has = prev.activeWeekdays.includes(dayIdx);
      const next = has
        ? prev.activeWeekdays.filter((d) => d !== dayIdx)
        : [...prev.activeWeekdays, dayIdx].sort((a, b) => a - b);
      return { ...prev, activeWeekdays: next.length > 0 ? next : prev.activeWeekdays };
    });
  };

  const surahs = activeDataset?.surahs ?? [];

  return (
    <section className="planner-workspace">
      {/* Compact Top Overview Card */}
      <div className="notebook-top-card planner-top-card">
        <div className="notebook-top-row">
          <div>
            <h2 className="notebook-view-title">
              <CalendarDays size={21} style={{ color: 'var(--accent)' }} />
              <span>{t.planner.title}</span>
            </h2>
            <p className="notebook-view-desc">{t.planner.subtitle}</p>
          </div>

          <button type="button" className="icon-btn primary" onClick={openCreateModal}>
            <Plus size={16} />
            <span>{t.planner.newPlanBtn}</span>
          </button>
        </div>

        {tracks.length > 0 && (
          <div className="planner-overview-pills">
            <span className="meta-pill">
              {formatTemplate(t.planner.todayOverviewPlans, {
                count: formatNumber(overview.activeCount, lang),
              })}
            </span>
            <span className="meta-pill gold">
              {formatTemplate(t.planner.todayOverviewPages, {
                done: formatNumber(overview.totalDoneToday, lang),
                target: formatNumber(overview.totalTargetToday, lang),
              })}
            </span>
            <span className="meta-pill">
              <Clock size={12} style={{ marginInlineEnd: 4 }} />
              {formatTemplate(t.planner.todayOverviewMins, {
                mins: formatNumber(overview.totalMins, lang),
              })}
            </span>
          </div>
        )}
      </div>

      {/* Empty State + Quick-Start Templates (strictly ONLY when zero plans exist — never when active or completed plans exist) */}
      {hydrated && tracks.length === 0 ? (
        <div className="planner-empty-card">
          <h3>{t.planner.emptyTitle}</h3>
          <p>{t.planner.emptyDesc}</p>

          <div className="planner-presets-label">{t.planner.quickPresetsTitle}</div>
          <div className="planner-presets-grid">
            <button
              type="button"
              className="planner-preset-card"
              onClick={() => createPresetTrack('ramadan30')}
            >
              <span className="planner-kind-dot" style={{ background: PLANNER_KIND_DEFAULTS.tilawah.color }} />
              <strong>{t.planner.presetRamadanTitle}</strong>
              <span>{t.planner.presetRamadanDesc}</span>
            </button>
            <button
              type="button"
              className="planner-preset-card"
              onClick={() => createPresetTrack('calm60')}
            >
              <span className="planner-kind-dot" style={{ background: PLANNER_KIND_DEFAULTS.tilawah.color }} />
              <strong>{t.planner.presetCalmTitle}</strong>
              <span>{t.planner.presetCalmDesc}</span>
            </button>
            <button
              type="button"
              className="planner-preset-card"
              onClick={() => createPresetTrack('juzAmmaHifz')}
            >
              <span className="planner-kind-dot" style={{ background: PLANNER_KIND_DEFAULTS.hifz.color }} />
              <strong>{t.planner.presetJuzAmmaTitle}</strong>
              <span>{t.planner.presetJuzAmmaDesc}</span>
            </button>
            <button
              type="button"
              className="planner-preset-card"
              onClick={() => createPresetTrack('murajaah100')}
            >
              <span className="planner-kind-dot" style={{ background: PLANNER_KIND_DEFAULTS.murajaah.color }} />
              <strong>{t.planner.presetMurajaahTitle}</strong>
              <span>{t.planner.presetMurajaahDesc}</span>
            </button>
          </div>
        </div>
      ) : tracks.length > 0 ? (
        <div className="planner-tracks-list">
          {/* === UNIFIED SMART CATCH-UP HUB (Across all Khatmah / Hifz / Revision tracks!) === */}
          {unifiedCatchUp.length > 0 && (
            <section className="planner-catchup-hub">
              <div className="planner-catchup-hub-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <Sparkles size={16} style={{ color: 'var(--accent)' }} />
                  <strong>
                    {formatTemplate(t.planner.catchUpHubTitle, {
                      pages: formatNumber(totalCatchUpPages, lang),
                    })}
                  </strong>
                </div>
                <span className="meta-pill">
                  {formatTemplate(t.planner.catchUpItemsCount, {
                    count: formatNumber(unifiedCatchUp.length, lang),
                  })}
                </span>
              </div>

              {/* Smart Next-Step Recommendation (always highlights the smallest quick-win chunk!) */}
              {smallestCatchUp && (
                <div className={`planner-catchup-suggestion ${anyTrackFinishedToday ? 'celebrate' : ''}`}>
                  <div className="planner-catchup-suggestion-text">
                    <strong>
                      {anyTrackFinishedToday
                        ? t.planner.catchUpFinishedTodayTitle
                        : t.planner.catchUpSmallestTitle}
                    </strong>
                    <span>
                      {formatTemplate(t.planner.catchUpSmallestDesc, {
                        track: smallestCatchUp.trackTitle,
                        kind: t.planner.kinds[smallestCatchUp.trackKind],
                        from: formatNumber(smallestCatchUp.segment.startPage, lang),
                        to: formatNumber(smallestCatchUp.segment.endPage, lang),
                        pages: formatNumber(smallestCatchUp.pageCount, lang),
                      })}
                    </span>
                  </div>
                  <div className="planner-catchup-suggestion-actions">
                    <button
                      type="button"
                      className="mini-btn"
                      onClick={() => onOpenPageInMushaf(smallestCatchUp.segment.startPage)}
                    >
                      <BookOpen size={13} />
                      <span>{t.planner.openInMushafBtn}</span>
                    </button>
                    <button
                      type="button"
                      className="mini-btn active"
                      onClick={() => handleCompleteUnifiedCatchUp(smallestCatchUp)}
                    >
                      <Check size={13} />
                      <span>{t.planner.backlogCompleteBtn}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Full list of outstanding Catch-Up portions across ALL plans (synced with Catch-Up tracks!) */}
              <div className="planner-catchup-list">
                {unifiedCatchUp.map((item) => (
                  <div key={`${item.trackId}-${item.segment.id}`} className="planner-catchup-row">
                    <div className="planner-catchup-row-info">
                      <span
                        className="planner-kind-pill"
                        style={{
                          color: item.trackColor,
                          borderColor: item.trackColor,
                          backgroundColor: `${item.trackColor}18`,
                        }}
                      >
                        {t.planner.kinds[item.trackKind]}
                      </span>
                      <strong>{item.trackTitle}</strong>
                      <span className="meta-pill gold">
                        {item.segment.startPage === item.segment.endPage
                          ? formatTemplate(t.planner.singlePage, {
                              page: formatNumber(item.segment.startPage, lang),
                            })
                          : formatTemplate(t.planner.pagesSpan, {
                              from: formatNumber(item.segment.startPage, lang),
                              to: formatNumber(item.segment.endPage, lang),
                            })}{' '}
                        ({formatNumber(item.pageCount, lang)})
                      </span>
                    </div>

                    <div className="planner-backlog-chip-actions">
                      <button
                        type="button"
                        className="tiny-icon-btn"
                        title={t.planner.openInMushafBtn}
                        onClick={() => onOpenPageInMushaf(item.segment.startPage)}
                      >
                        <BookOpen size={13} />
                      </button>
                      {item.pageCount > 2 && (
                        <button
                          type="button"
                          className="mini-btn"
                          onClick={() => handleCompleteUnifiedCatchUp(item, 2)}
                        >
                          {formatTemplate(t.planner.backlogChipBtn, {
                            pages: formatNumber(2, lang),
                          })}
                        </button>
                      )}
                      <button
                        type="button"
                        className="mini-btn active"
                        onClick={() => handleCompleteUnifiedCatchUp(item)}
                      >
                        <Check size={12} />
                        <span>{t.planner.backlogCompleteBtn}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {trackAnalyses.map(({ track, analysis }) => {
            const isBehind = analysis.status === 'behind';
            const canAdjustToday = !isBehind && !analysis.isComplete && analysis.todayRemainingPages >= 0.5;
            const strategies = isBehind
              ? buildRecoveryStrategies(track, todayKey)
              : canAdjustToday
                ? buildRecoveryStrategies(track, todayKey, { includeTodayRemainder: true })
                : [];
            const recoveryExpanded =
              openRecoveryByTrack[track.id] !== undefined
                ? openRecoveryByTrack[track.id]
                : isBehind;
            const showRecoveryBox = isBehind || (canAdjustToday && recoveryExpanded);
            const logsExpanded = Boolean(openLogsByTrack[track.id]);
            const startMeta = pageSurahMap.get(analysis.todaySpan.fromPage);
            const spanLabel =
              analysis.todaySpan.fromPage === analysis.todaySpan.toPage
                ? formatTemplate(t.planner.singlePage, {
                    page: formatNumber(analysis.todaySpan.fromPage, lang),
                  })
                : formatTemplate(t.planner.pagesSpan, {
                    from: formatNumber(analysis.todaySpan.fromPage, lang),
                    to: formatNumber(analysis.todaySpan.toPage, lang),
                  });

            const statusBadge =
              analysis.status === 'completed'
                ? t.planner.status.completed
                : analysis.status === 'ahead'
                  ? formatTemplate(t.planner.status.ahead, {
                      pages: formatNumber(analysis.aheadPages, lang),
                    })
                  : analysis.status === 'behind'
                    ? formatTemplate(t.planner.status.behind, {
                        pages: formatNumber(analysis.behindPages, lang),
                        days: formatNumber(analysis.daysBehind, lang),
                      })
                    : t.planner.status.on_track;

            const customVal = customLogByTrack[track.id] ?? '';

            return (
              <article
                key={track.id}
                className="planner-track-card"
                style={{ borderInlineStart: `5px solid ${track.color}` }}
              >
                {/* Track Header */}
                <div className="planner-track-head">
                  <div className="planner-track-title-group">
                    <span
                      className="planner-kind-pill"
                      style={{
                        color: track.color,
                        borderColor: track.color,
                        backgroundColor: `${track.color}18`,
                      }}
                    >
                      {t.planner.kinds[track.kind]}
                    </span>
                    <h3>{track.title}</h3>
                    <span className={`planner-status-pill status-${analysis.status}`}>
                      {statusBadge}
                    </span>
                    {analysis.streakDays > 0 && (
                      <span className="meta-pill gold">
                        <Flame size={12} style={{ marginInlineEnd: 3 }} />
                        {formatTemplate(t.planner.streakBadge, {
                          days: formatNumber(analysis.streakDays, lang),
                        })}
                      </span>
                    )}
                    {(track.cycleCount ?? 0) > 0 && (
                      <span className="meta-pill">
                        <Repeat size={11} style={{ marginInlineEnd: 3 }} />
                        {formatTemplate(t.planner.cycleBadge, {
                          count: formatNumber((track.cycleCount ?? 0) + 1, lang),
                        })}
                      </span>
                    )}
                  </div>

                  <div className="planner-track-actions">
                    <button
                      type="button"
                      className="tiny-icon-btn"
                      title={t.planner.editPlanTitle}
                      onClick={() => openEditModal(track)}
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      type="button"
                      className="tiny-icon-btn danger"
                      title={t.notebook.removeEntry}
                      onClick={() => {
                        if (
                          window.confirm(
                            formatTemplate(t.planner.deletePlanConfirm, { title: track.title }),
                          )
                        ) {
                          onDeleteTrack(track.id);
                        }
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Progress Bar + Pace Metadata */}
                <div className="planner-progress-wrap">
                  <div className="planner-progress-meta">
                    <span>
                      {formatTemplate(t.planner.progressLabel, {
                        done: formatNumber(analysis.completedPages, lang),
                        total: formatNumber(analysis.totalPages, lang),
                        pct: formatNumber(analysis.progressPct, lang),
                      })}
                    </span>
                    <span>
                      {formatTemplate(t.planner.dailyPaceBadge, {
                        pages: formatNumber(track.dailyTargetPages, lang),
                        mins: formatNumber(
                          Math.round(
                            track.dailyTargetPages * PLANNER_KIND_DEFAULTS[track.kind].minutesPerPage,
                          ),
                          lang,
                        ),
                      })}
                      {' · '}
                      {formatTemplate(t.planner.targetFinishLabel, {
                        date: formatDateShort(track.targetDateKey, lang),
                      })}
                    </span>
                  </div>
                  <div className="planner-progress-track">
                    <div
                      className="planner-progress-fill"
                      style={{ width: `${analysis.progressPct}%`, backgroundColor: track.color }}
                    />
                  </div>
                </div>

                {/* Today's Action Box */}
                {!analysis.isComplete && (
                  <div className="planner-today-box">
                    <div className="planner-today-info">
                      <span className="planner-today-label">{t.planner.todayHeading}</span>
                      {!analysis.isActiveToday ? (
                        <p className="planner-rest-note">{t.planner.restDayNote}</p>
                      ) : analysis.todayRemainingPages === 0 ? (
                        <div className="planner-today-done">
                          <CheckCircle2 size={16} />
                          <span>{t.planner.todayDoneBadge}</span>
                        </div>
                      ) : (
                        <div className="planner-today-span">
                          <strong>{spanLabel}</strong>
                          {startMeta && (
                            <span className="meta-pill">
                              {lang === 'ar' ? `سورة ${startMeta.nameAr}` : startMeta.nameEn}
                              {' · '}
                              {formatTemplate(t.verse.juz, {
                                juz: formatNumber(startMeta.juz, lang),
                              })}
                            </span>
                          )}
                          <span className="meta-pill">
                            ~{formatNumber(analysis.estimatedMinutesToday, lang)} min
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="planner-today-controls">
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={() => onOpenPageInMushaf(analysis.todaySpan.fromPage)}
                      >
                        <BookOpen size={14} />
                        <span>{t.planner.openInMushafBtn}</span>
                      </button>

                      {analysis.todayRemainingPages > 0 && (
                        <>
                          <button
                            type="button"
                            className="icon-btn primary"
                            onClick={() => handleLog(track, analysis.todayRemainingPages)}
                          >
                            <Check size={14} />
                            <span>
                              {formatTemplate(t.planner.completeTodayBtn, {
                                pages: formatNumber(analysis.todayRemainingPages, lang),
                              })}
                            </span>
                          </button>
                          {canAdjustToday && strategies.length > 0 && (
                            <button
                              type="button"
                              className={`mini-btn ${recoveryExpanded ? 'active' : ''}`}
                              onClick={() =>
                                setOpenRecoveryByTrack((p) => ({
                                  ...p,
                                  [track.id]: !recoveryExpanded,
                                }))
                              }
                            >
                              <SlidersHorizontal size={13} />
                              <span>{t.planner.adjustTodayBtn}</span>
                            </button>
                          )}
                        </>
                      )}

                      <div className="planner-custom-log">
                        <input
                          type="number"
                          min={0.5}
                          max={604}
                          step={0.5}
                          className="planner-log-input"
                          placeholder={t.planner.logCustomPlaceholder}
                          value={customVal}
                          onChange={(e) =>
                            setCustomLogByTrack((p) => ({ ...p, [track.id]: e.target.value }))
                          }
                        />
                        <button
                          type="button"
                          className="mini-btn"
                          disabled={!customVal || Number(customVal) <= 0}
                          onClick={() => {
                            const num = Number(customVal);
                            if (num > 0) {
                              handleLog(track, num);
                              setCustomLogByTrack((p) => ({ ...p, [track.id]: '' }));
                            }
                          }}
                        >
                          {t.planner.logConfirmBtn}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* SMART RECOVERY / SAME-DAY ADJUSTMENT ADVISOR (Auto-opens when behind, or 1-click "Adjust Today"!) */}
                {showRecoveryBox && strategies.length > 0 && (
                  <div className="planner-recovery-box">
                    <button
                      type="button"
                      className="planner-recovery-trigger"
                      onClick={() =>
                        setOpenRecoveryByTrack((p) => ({ ...p, [track.id]: !recoveryExpanded }))
                      }
                    >
                      <span className="planner-recovery-title">
                        {isBehind ? <AlertTriangle size={15} /> : <SlidersHorizontal size={15} />}
                        <strong>
                          {isBehind ? t.planner.recoveryTitle : t.planner.adjustTodayTitle}
                        </strong>
                      </span>
                      {recoveryExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>

                    {recoveryExpanded && (
                      <div className="planner-recovery-body">
                        <p className="planner-recovery-sub">
                          {isBehind
                            ? formatTemplate(t.planner.recoverySubtitle, {
                                pages: formatNumber(analysis.behindPages, lang),
                                days: formatNumber(analysis.daysBehind, lang),
                              })
                            : formatTemplate(t.planner.adjustTodaySubtitle, {
                                pages: formatNumber(analysis.todayRemainingPages, lang),
                              })}
                        </p>

                        <div className="planner-strategies-grid">
                          {strategies.map((st) => {
                            const copy = t.planner.strategies[st.id];
                            const rawDesc =
                              !isBehind && st.id in t.planner.strategiesSameDay
                                ? t.planner.strategiesSameDay[
                                    st.id as keyof typeof t.planner.strategiesSameDay
                                  ]
                                : copy.desc;
                            const desc = formatTemplate(rawDesc, {
                              resume: formatNumber(st.resumeFromPage, lang),
                              from: formatNumber(st.backlogFromPage, lang),
                              to: formatNumber(st.backlogToPage, lang),
                              pages: formatNumber(st.backlogPages, lang),
                              newDaily: formatNumber(st.newDailyPages, lang),
                              extra: formatNumber(st.extraDailyPages, lang),
                              date: formatDateShort(st.newTargetDateKey, lang),
                              extraDays: formatNumber(st.extraDays, lang),
                              sessions: formatNumber(st.weekendSessions, lang),
                              perSession: formatNumber(st.weekendPagesPerSession, lang),
                            });

                            return (
                              <div
                                key={st.id}
                                className={`planner-strategy-card ${st.recommended ? 'recommended' : ''}`}
                              >
                                <div className="planner-strategy-head">
                                  <strong>{copy.title}</strong>
                                  {st.recommended && (
                                    <span className="planner-rec-badge">
                                      <Sparkles size={11} />
                                      {t.planner.recommendedBadge}
                                    </span>
                                  )}
                                </div>
                                <p>{desc}</p>
                                <button
                                  type="button"
                                  className={`mini-btn ${st.recommended ? 'active' : ''}`}
                                  onClick={() => handleApplyRecovery(track, st.id, !isBehind)}
                                >
                                  <ArrowRight size={13} />
                                  <span>{t.planner.applyStrategyBtn}</span>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Parked Backlog Queue (only on main plans; Catch-up plans never have nested backlogs) */}
                {track.kind !== 'catchup' && track.backlog.length > 0 && (
                  <div className="planner-backlog-box">
                    <div className="planner-backlog-head">
                      <strong>
                        {formatTemplate(t.planner.backlogTitle, {
                          pages: formatNumber(analysis.backlogPages, lang),
                        })}
                      </strong>
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={() => handleSpinOff(track)}
                      >
                        <FolderOutput size={13} />
                        <span>{t.planner.backlogSpinOffBtn}</span>
                      </button>
                    </div>

                    <div className="planner-backlog-items">
                      {track.backlog.map((seg) => {
                        const segLen = seg.endPage - seg.startPage + 1;
                        return (
                          <div key={seg.id} className="planner-backlog-chip">
                            <span>
                              {seg.startPage === seg.endPage
                                ? formatTemplate(t.planner.singlePage, {
                                    page: formatNumber(seg.startPage, lang),
                                  })
                                : formatTemplate(t.planner.pagesSpan, {
                                    from: formatNumber(seg.startPage, lang),
                                    to: formatNumber(seg.endPage, lang),
                                  })}{' '}
                              ({formatNumber(segLen, lang)})
                            </span>
                            <div className="planner-backlog-chip-actions">
                              <button
                                type="button"
                                className="tiny-icon-btn"
                                title={t.planner.openInMushafBtn}
                                onClick={() => onOpenPageInMushaf(seg.startPage)}
                              >
                                <BookOpen size={12} />
                              </button>
                              {segLen > 2 && (
                                <button
                                  type="button"
                                  className="mini-btn"
                                  onClick={() => {
                                    const updated = completeBacklogSegment(track, seg.id, 2, todayKey);
                                    onSaveTrack(updated);
                                    onToast(
                                      formatTemplate(t.planner.loggedToast, {
                                        pages: formatNumber(2, lang),
                                      }),
                                    );
                                  }}
                                >
                                  {formatTemplate(t.planner.backlogChipBtn, {
                                    pages: formatNumber(2, lang),
                                  })}
                                </button>
                              )}
                              <button
                                type="button"
                                className="mini-btn active"
                                onClick={() => {
                                  const updated = completeBacklogSegment(track, seg.id, undefined, todayKey);
                                  onSaveTrack(updated);
                                  onToast(
                                    formatTemplate(t.planner.loggedToast, {
                                      pages: formatNumber(segLen, lang),
                                    }),
                                  );
                                }}
                              >
                                <Check size={12} />
                                <span>{t.planner.backlogCompleteBtn}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Collapsible Recent Activity Log */}
                {track.logs.length > 0 && (
                  <div className="planner-logs-wrap">
                    <button
                      type="button"
                      className="collapsible-trigger"
                      onClick={() =>
                        setOpenLogsByTrack((p) => ({ ...p, [track.id]: !logsExpanded }))
                      }
                    >
                      <span>
                        {formatTemplate(t.planner.recentLogsToggle, {
                          count: formatNumber(track.logs.length, lang),
                        })}
                      </span>
                      {logsExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    {logsExpanded && (
                      <div className="planner-logs-list">
                        {track.logs.slice(0, 10).map((lg, i) => (
                          <div key={`${lg.loggedAt}-${i}`} className="planner-log-row">
                            <span>{formatDateShort(lg.dateKey, lang)}</span>
                            <span>
                              {lg.fromPage === lg.toPage
                                ? formatTemplate(t.planner.singlePage, {
                                    page: formatNumber(lg.fromPage, lang),
                                  })
                                : formatTemplate(t.planner.pagesSpan, {
                                    from: formatNumber(lg.fromPage, lang),
                                    to: formatNumber(lg.toPage, lang),
                                  })}
                            </span>
                            <strong>+{formatNumber(lg.pagesDone, lang)}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : null}

      {/* === PLAN CREATOR / EDITOR MODAL (with Live Smart Pace Calculator) === */}
      {editorOpen && (
        <div className="modal-backdrop" onClick={() => setEditorOpen(false)}>
          <div
            className="modal-dialog planner-editor-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>{draft.id ? t.planner.editPlanTitle : t.planner.createPlanTitle}</h3>
              <button
                type="button"
                className="mini-btn"
                onClick={() => setEditorOpen(false)}
                aria-label={t.notebook.close}
              >
                <X size={15} />
              </button>
            </div>

            <div className="modal-body planner-editor-body">
              {/* Plan Name */}
              <div className="form-field">
                <label className="field-label">{t.planner.fieldTitle}</label>
                <input
                  type="text"
                  className="text-input"
                  placeholder={t.planner.fieldTitlePlaceholder}
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                />
              </div>

              {/* Track Type */}
              <div className="form-field">
                <label className="field-label">{t.planner.fieldKind}</label>
                <div className="planner-chip-row">
                  {(['tilawah', 'hifz', 'murajaah'] as PlannerTrackKind[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      className={`pill-btn ${draft.kind === k ? 'active' : ''}`}
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          kind: k,
                          color: PLANNER_KIND_DEFAULTS[k].color,
                          dailyPages: PLANNER_KIND_DEFAULTS[k].defaultDailyPages,
                          autoRepeat: k === 'murajaah' ? true : p.autoRepeat,
                        }))
                      }
                    >
                      <span
                        className="cat-dot"
                        style={{
                          backgroundColor:
                            draft.kind === k ? 'currentColor' : PLANNER_KIND_DEFAULTS[k].color,
                          marginInlineEnd: 5,
                        }}
                      />
                      {t.planner.kinds[k]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quran Scope (Whole | Juz | Hizb | Surah | Pages) */}
              <div className="form-field">
                <label className="field-label">{t.planner.fieldScope}</label>
                <div className="planner-chip-row">
                  {(['whole', 'juz', 'hizb', 'surah', 'pages'] as ScopePreset[]).map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      className={`pill-btn ${draft.scope === sc ? 'active' : ''}`}
                      onClick={() => setDraft((p) => ({ ...p, scope: sc }))}
                    >
                      {sc === 'whole'
                        ? t.planner.scopeWhole
                        : sc === 'juz'
                          ? t.planner.scopeJuz
                          : sc === 'hizb'
                            ? t.planner.scopeHizb
                            : sc === 'surah'
                              ? t.planner.scopeSurah
                              : t.planner.scopePages}
                    </button>
                  ))}
                </div>

                {draft.scope === 'hizb' && (
                  <div className="planner-range-pair">
                    <select
                      className="select-full"
                      value={draft.hizbFrom}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, hizbFrom: Number(e.target.value) }))
                      }
                    >
                      {Array.from({ length: 60 }, (_, i) => i + 1).map((h) => (
                        <option key={h} value={h}>
                          {t.search.from}:{' '}
                          {formatTemplate(t.verse.hizb, { hizb: formatNumber(h, lang) })}
                        </option>
                      ))}
                    </select>
                    <select
                      className="select-full"
                      value={draft.hizbTo}
                      onChange={(e) => setDraft((p) => ({ ...p, hizbTo: Number(e.target.value) }))}
                    >
                      {Array.from({ length: 60 }, (_, i) => i + 1).map((h) => (
                        <option key={h} value={h}>
                          {t.search.to}:{' '}
                          {formatTemplate(t.verse.hizb, { hizb: formatNumber(h, lang) })}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {draft.scope === 'juz' && (
                  <div className="planner-range-pair">
                    <select
                      className="select-full"
                      value={draft.juzFrom}
                      onChange={(e) => setDraft((p) => ({ ...p, juzFrom: Number(e.target.value) }))}
                    >
                      {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
                        <option key={j} value={j}>
                          {t.search.from}: {formatTemplate(t.verse.juz, { juz: formatNumber(j, lang) })}
                        </option>
                      ))}
                    </select>
                    <select
                      className="select-full"
                      value={draft.juzTo}
                      onChange={(e) => setDraft((p) => ({ ...p, juzTo: Number(e.target.value) }))}
                    >
                      {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
                        <option key={j} value={j}>
                          {t.search.to}: {formatTemplate(t.verse.juz, { juz: formatNumber(j, lang) })}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {draft.scope === 'surah' && (
                  <div className="planner-range-pair">
                    <select
                      className="select-full"
                      value={draft.surahFrom}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, surahFrom: Number(e.target.value) }))
                      }
                    >
                      {surahs.map((s) => (
                        <option key={s.number} value={s.number}>
                          {formatNumber(s.number, lang)}. {lang === 'ar' ? s.nameAr : s.nameEn}
                        </option>
                      ))}
                    </select>
                    <select
                      className="select-full"
                      value={draft.surahTo}
                      onChange={(e) => setDraft((p) => ({ ...p, surahTo: Number(e.target.value) }))}
                    >
                      {surahs.map((s) => (
                        <option key={s.number} value={s.number}>
                          {formatNumber(s.number, lang)}. {lang === 'ar' ? s.nameAr : s.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {draft.scope === 'pages' && (
                  <div className="planner-range-pair">
                    <input
                      type="number"
                      className="range-input"
                      min={1}
                      max={604}
                      value={draft.startPage}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, startPage: Number(e.target.value) || 1 }))
                      }
                    />
                    <input
                      type="number"
                      className="range-input"
                      min={1}
                      max={604}
                      value={draft.endPage}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, endPage: Number(e.target.value) || 604 }))
                      }
                    />
                  </div>
                )}
              </div>

              {/* Direction */}
              <div className="form-field">
                <label className="field-label">{t.planner.fieldDirection}</label>
                <div className="planner-chip-row">
                  <button
                    type="button"
                    className={`pill-btn ${draft.direction === 'forward' ? 'active' : ''}`}
                    onClick={() => setDraft((p) => ({ ...p, direction: 'forward' }))}
                  >
                    {t.planner.dirForward}
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${draft.direction === 'reverse' ? 'active' : ''}`}
                    onClick={() => setDraft((p) => ({ ...p, direction: 'reverse' }))}
                  >
                    {t.planner.dirReverse}
                  </button>
                </div>
              </div>

              {/* Bi-Directional Planning Calculator */}
              <div className="form-field">
                <label className="field-label">{t.planner.fieldPlanningMode}</label>
                <div className="planner-chip-row">
                  <button
                    type="button"
                    className={`pill-btn ${draft.planMode === 'by_days' ? 'active' : ''}`}
                    onClick={() => setDraft((p) => ({ ...p, planMode: 'by_days' }))}
                  >
                    {t.planner.planByDays}
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${draft.planMode === 'by_pace' ? 'active' : ''}`}
                    onClick={() => setDraft((p) => ({ ...p, planMode: 'by_pace' }))}
                  >
                    {t.planner.planByPace}
                  </button>
                </div>

                {draft.planMode === 'by_days' ? (
                  <div className="planner-pace-input-row">
                    <label>{t.planner.fieldTargetDays}:</label>
                    <input
                      type="number"
                      className="range-input"
                      min={1}
                      max={1000}
                      value={draft.targetDays}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, targetDays: Math.max(1, Number(e.target.value) || 1) }))
                      }
                    />
                    <div className="planner-quick-nums">
                      {[15, 30, 60, 90, 180].map((d) => (
                        <button
                          key={d}
                          type="button"
                          className="mini-btn"
                          onClick={() => setDraft((p) => ({ ...p, targetDays: d }))}
                        >
                          {formatNumber(d, lang)}d
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="planner-pace-input-row">
                    <label>{t.planner.fieldDailyPages}:</label>
                    <input
                      type="number"
                      className="range-input"
                      min={0.5}
                      max={100}
                      step={0.5}
                      value={draft.dailyPages}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          dailyPages: Math.max(0.5, Number(e.target.value) || 0.5),
                        }))
                      }
                    />
                    <div className="planner-quick-nums">
                      {[0.5, 1, 2, 4, 10, 20].map((pg) => (
                        <button
                          key={pg}
                          type="button"
                          className="mini-btn"
                          onClick={() => setDraft((p) => ({ ...p, dailyPages: pg }))}
                        >
                          {formatNumber(pg, lang)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Active Weekdays */}
              <div className="form-field">
                <label className="field-label">{t.planner.fieldWeekdays}</label>
                <div className="planner-weekdays-row">
                  {t.planner.weekdaysShort.map((label, idx) => {
                    const active = draft.activeWeekdays.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`pill-btn compact ${active ? 'active' : ''}`}
                        onClick={() => toggleWeekday(idx)}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Auto-Repeat */}
              <label className="toggle-chip">
                <input
                  type="checkbox"
                  checked={draft.autoRepeat}
                  onChange={(e) => setDraft((p) => ({ ...p, autoRepeat: e.target.checked }))}
                />
                <span>{t.planner.fieldAutoRepeat}</span>
              </label>

              {/* LIVE SMART PACE PREVIEW BOX */}
              <div className={`planner-estimate-box effort-${draftEstimate.effortBand}`}>
                <div className="planner-estimate-head">
                  <strong>
                    <Sparkles size={14} style={{ marginInlineEnd: 5 }} />
                    {t.planner.estimateSummaryTitle}
                  </strong>
                  <span className="planner-effort-badge">
                    {t.planner.effort[draftEstimate.effortBand]}
                  </span>
                </div>
                <p>
                  {formatTemplate(t.planner.estimateLine, {
                    daily: formatNumber(draftEstimate.dailyPages, lang),
                    hizb: formatNumber(draftEstimate.hizbsPerDay, lang),
                    mins: formatNumber(draftEstimate.estimatedMinutesPerDay, lang),
                    date: formatDateShort(draftEstimate.targetDateKey, lang),
                    days: formatNumber(draftEstimate.activeDaysCount, lang),
                  })}
                </p>
                {draftEstimate.prayerSplitPages !== null && (
                  <p className="planner-smart-tip">
                    {formatTemplate(t.planner.prayerSplitTip, {
                      perPrayer: formatNumber(draftEstimate.prayerSplitPages, lang),
                    })}
                  </p>
                )}
                {draft.kind === 'hifz' && draft.activeWeekdays.length === 7 && (
                  <p className="planner-smart-tip">{t.planner.hifzRestTip}</p>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="icon-btn" onClick={() => setEditorOpen(false)}>
                {t.notebook.cancel}
              </button>
              <button type="button" className="icon-btn primary" onClick={handleSaveDraft}>
                <Check size={15} />
                <span>{t.planner.savePlanBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
