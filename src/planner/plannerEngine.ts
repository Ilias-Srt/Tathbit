import type {
  PlannerBacklogSegment,
  PlannerDayLog,
  PlannerDirection,
  PlannerRecoveryStrategyId,
  PlannerTrack,
  PlannerTrackKind,
} from '../types/quran.ts';

export const PLANNER_KIND_DEFAULTS: Record<
  PlannerTrackKind,
  { color: string; minutesPerPage: number; defaultDailyPages: number }
> = {
  tilawah: { color: '#059669', minutesPerPage: 2.0, defaultDailyPages: 20 },
  hifz: { color: '#4F46E5', minutesPerPage: 16.0, defaultDailyPages: 1 },
  murajaah: { color: '#D97706', minutesPerPage: 3.5, defaultDailyPages: 10 },
  catchup: { color: '#DC2626', minutesPerPage: 2.5, defaultDailyPages: 4 },
};

export const ALL_WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + deltaDays);
  return toLocalDateKey(dt);
}

export function compareDateKeys(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function normalizeWeekdays(days?: number[]): number[] {
  const valid = (days ?? ALL_WEEKDAYS).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6);
  return valid.length > 0 ? [...new Set(valid)].sort((a, b) => a - b) : [...ALL_WEEKDAYS];
}

/**
 * Counts scheduled active days in [fromKey, toKey] (inclusive when includeEnd=true).
 */
export function countActiveDaysBetween(
  fromKey: string,
  toKey: string,
  activeWeekdays: number[],
  includeEnd = true,
): number {
  const cmp = compareDateKeys(fromKey, toKey);
  if (cmp > 0 || (cmp === 0 && !includeEnd)) return 0;
  const set = new Set(normalizeWeekdays(activeWeekdays));
  const cur = parseDateKey(fromKey);
  let count = 0;
  let guard = 0;
  while (guard < 4000) {
    const curKey = toLocalDateKey(cur);
    const done = includeEnd ? curKey > toKey : curKey >= toKey;
    if (done) break;
    if (set.has(cur.getDay())) count++;
    cur.setDate(cur.getDate() + 1);
    guard++;
  }
  return count;
}

/**
 * Advances from startKey across `neededActiveDays` scheduled active days (1 = startKey itself if active)
 * and returns the resulting targetDateKey.
 */
export function addActiveDays(
  startKey: string,
  neededActiveDays: number,
  activeWeekdays: number[],
): string {
  const targetCount = Math.max(1, Math.ceil(neededActiveDays));
  const set = new Set(normalizeWeekdays(activeWeekdays));
  const cur = parseDateKey(startKey);
  let counted = 0;
  let guard = 0;
  while (guard < 4000) {
    if (set.has(cur.getDay())) {
      counted++;
      if (counted >= targetCount) return toLocalDateKey(cur);
    }
    cur.setDate(cur.getDate() + 1);
    guard++;
  }
  return toLocalDateKey(cur);
}

/**
 * Maps a 0-based page offset range [offsetStart, offsetEnd) along a track
 * onto actual Madani Mushaf pages [fromPage, toPage] (ordered in reading direction).
 */
export function offsetRangeToPages(
  startPage: number,
  endPage: number,
  direction: PlannerDirection,
  offsetStart: number,
  offsetLength: number,
): { fromPage: number; toPage: number; minPage: number; maxPage: number } {
  const total = Math.max(1, endPage - startPage + 1);
  const clampedStart = Math.min(total - 1, Math.max(0, Math.floor(offsetStart)));
  const span = Math.max(1, Math.ceil(offsetLength));
  const clampedEndIdx = Math.min(total - 1, clampedStart + span - 1);

  if (direction === 'reverse') {
    const fromPage = endPage - clampedStart;
    const toPage = endPage - clampedEndIdx;
    return {
      fromPage,
      toPage,
      minPage: Math.min(fromPage, toPage),
      maxPage: Math.max(fromPage, toPage),
    };
  }
  const fromPage = startPage + clampedStart;
  const toPage = startPage + clampedEndIdx;
  return {
    fromPage,
    toPage,
    minPage: Math.min(fromPage, toPage),
    maxPage: Math.max(fromPage, toPage),
  };
}

export type PlannerEffortBand = 'light' | 'balanced' | 'intensive' | 'very_heavy';

export interface PlanEstimateResult {
  totalPages: number;
  activeDaysCount: number;
  dailyPages: number;
  hizbsPerDay: number;
  estimatedMinutesPerDay: number;
  effortBand: PlannerEffortBand;
  targetDateKey: string;
  prayerSplitPages: number | null; // pages per each of the 5 daily prayers if >= 2.5 pages/day
}

export function roundPace(pages: number): number {
  if (pages <= 0) return 0.5;
  if (pages < 2) return Math.max(0.5, Math.round(pages * 2) / 2); // 0.5 increments for Hifz
  if (pages < 10) return Math.round(pages * 2) / 2;
  return Math.round(pages * 10) / 10;
}

export function computePlanEstimate(params: {
  kind: PlannerTrackKind;
  startPage: number;
  endPage: number;
  startDateKey: string;
  activeWeekdays: number[];
  mode: 'by_days' | 'by_pace';
  targetDays?: number;
  dailyPages?: number;
}): PlanEstimateResult {
  const s = Math.min(604, Math.max(1, Math.round(params.startPage)));
  const e = Math.min(604, Math.max(s, Math.round(params.endPage)));
  const totalPages = e - s + 1;
  const weekdays = normalizeWeekdays(params.activeWeekdays);
  const minsPerPage = PLANNER_KIND_DEFAULTS[params.kind].minutesPerPage;

  let activeDaysCount: number;
  let dailyPages: number;
  let targetDateKey: string;

  if (params.mode === 'by_days') {
    const rawDays = Math.max(1, Math.round(params.targetDays ?? 30));
    targetDateKey = addDaysToDateKey(params.startDateKey, rawDays - 1);
    activeDaysCount = Math.max(1, countActiveDaysBetween(params.startDateKey, targetDateKey, weekdays, true));
    dailyPages = roundPace(totalPages / activeDaysCount);
  } else {
    dailyPages = Math.max(0.5, params.dailyPages ?? PLANNER_KIND_DEFAULTS[params.kind].defaultDailyPages);
    activeDaysCount = Math.max(1, Math.ceil(totalPages / dailyPages));
    targetDateKey = addActiveDays(params.startDateKey, activeDaysCount, weekdays);
  }

  const estimatedMinutesPerDay = Math.max(3, Math.round(dailyPages * minsPerPage));
  let effortBand: PlannerEffortBand = 'balanced';
  if (estimatedMinutesPerDay <= 15) effortBand = 'light';
  else if (estimatedMinutesPerDay <= 40) effortBand = 'balanced';
  else if (estimatedMinutesPerDay <= 75) effortBand = 'intensive';
  else effortBand = 'very_heavy';

  const prayerSplitPages =
    params.kind !== 'hifz' && dailyPages >= 2.5 ? Math.round((dailyPages / 5) * 10) / 10 : null;

  return {
    totalPages,
    activeDaysCount,
    dailyPages,
    hizbsPerDay: Math.round((dailyPages / 10) * 100) / 100,
    estimatedMinutesPerDay,
    effortBand,
    targetDateKey,
    prayerSplitPages,
  };
}

export interface TrackProgressAnalysis {
  totalPages: number;
  backlogPages: number;
  completedPages: number;
  remainingPages: number;
  progressPct: number;
  isComplete: boolean;
  isActiveToday: boolean;
  expectedOffsetBeforeToday: number;
  behindPages: number;
  aheadPages: number;
  daysBehind: number;
  status: 'completed' | 'ahead' | 'on_track' | 'behind';
  todayLoggedPages: number;
  todayRemainingPages: number;
  todaySpan: { fromPage: number; toPage: number; minPage: number; maxPage: number };
  remainingActiveDays: number;
  projectedFinishDateKey: string;
  streakDays: number;
  estimatedMinutesToday: number;
}

export function sumBacklogPages(backlog: readonly PlannerBacklogSegment[]): number {
  let sum = 0;
  for (const seg of backlog) {
    sum += Math.max(0, seg.endPage - seg.startPage + 1);
  }
  return sum;
}

export function computeTrackStreak(track: PlannerTrack, todayKey: string): number {
  if (track.logs.length === 0) return 0;
  const loggedDates = new Set(track.logs.filter((l) => l.pagesDone > 0).map((l) => l.dateKey));
  const weekdays = new Set(normalizeWeekdays(track.activeWeekdays));
  let cur = todayKey;
  let streak = 0;

  // If today hasn't been logged yet, start checking from yesterday
  if (!loggedDates.has(cur)) {
    cur = addDaysToDateKey(cur, -1);
  }

  for (let i = 0; i < 400; i++) {
    if (loggedDates.has(cur)) {
      streak++;
      cur = addDaysToDateKey(cur, -1);
    } else if (!weekdays.has(parseDateKey(cur).getDay())) {
      // Scheduled rest day does not break streak
      cur = addDaysToDateKey(cur, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function analyzeTrackProgress(
  track: PlannerTrack,
  todayKey: string = toLocalDateKey(),
  allTracks?: readonly PlannerTrack[],
): TrackProgressAnalysis {
  const totalPages = Math.max(1, track.endPage - track.startPage + 1);
  // Include remaining pages of any linked Catch-Up plan so the parent Khatmah's completedPages
  // stays 100% honest and live-updates page-by-page as you finish the Catch-Up plan!
  let linkedCatchupRemaining = 0;
  if (track.kind !== 'catchup' && allTracks && allTracks.length > 0) {
    for (const other of allTracks) {
      if (other.kind === 'catchup' && other.sourceTrackId === track.id) {
        const otherTotal = Math.max(1, other.endPage - other.startPage + 1);
        linkedCatchupRemaining += Math.max(
          0,
          Number((otherTotal - other.currentOffsetPages).toFixed(1)),
        );
      }
    }
  }
  const backlogPages = Number((sumBacklogPages(track.backlog) + linkedCatchupRemaining).toFixed(1));
  const offset = Math.min(totalPages, Math.max(0, track.currentOffsetPages));
  const completedPages = Math.max(0, Math.min(totalPages, Number((offset - backlogPages).toFixed(1))));
  const remainingPages = Math.max(0, Number((totalPages - completedPages).toFixed(1)));
  const progressPct = Math.min(100, Math.round((completedPages / totalPages) * 100));
  const isComplete = offset >= totalPages && backlogPages === 0;

  const weekdays = normalizeWeekdays(track.activeWeekdays);
  const beforeStartDate = compareDateKeys(todayKey, track.startDateKey) < 0;
  const isActiveToday = !beforeStartDate && weekdays.includes(parseDateKey(todayKey).getDay());

  // Scheduled active days strictly BEFORE today determine how far along the user "should" be starting today
  const elapsedActiveDays = beforeStartDate
    ? 0
    : countActiveDaysBetween(track.startDateKey, todayKey, weekdays, false);
  const expectedOffsetBeforeToday = Math.min(
    totalPages,
    Number((elapsedActiveDays * track.dailyTargetPages).toFixed(1)),
  );

  const behindPages = isComplete
    ? 0
    : Math.max(0, Number((expectedOffsetBeforeToday - offset).toFixed(1)));
  const aheadPages = isComplete
    ? 0
    : Math.max(0, Number((offset - expectedOffsetBeforeToday).toFixed(1)));
  const daysBehind =
    track.dailyTargetPages > 0 && behindPages >= 0.5
      ? Math.max(1, Math.ceil(behindPages / track.dailyTargetPages))
      : 0;

  const status: TrackProgressAnalysis['status'] = isComplete
    ? 'completed'
    : behindPages >= 0.5
      ? 'behind'
      : aheadPages >= track.dailyTargetPages
        ? 'ahead'
        : 'on_track';

  const todayLoggedPages = Number(
    track.logs
      .filter((l) => l.dateKey === todayKey)
      .reduce((acc, l) => acc + l.pagesDone, 0)
      .toFixed(1),
  );
  const pagesLeftOnCursor = Math.max(0, totalPages - offset);
  const scheduledEndOfToday = Math.min(
    totalPages,
    Number((expectedOffsetBeforeToday + (isActiveToday ? track.dailyTargetPages : 0)).toFixed(1)),
  );
  const remainingToReachTodayGoal = Math.max(0, Number((scheduledEndOfToday - offset).toFixed(1)));
  const todayTarget = isActiveToday ? Math.min(track.dailyTargetPages, pagesLeftOnCursor + todayLoggedPages) : 0;
  const todayRemainingPages = isActiveToday
    ? Math.min(
        Math.max(0, Number((todayTarget - todayLoggedPages).toFixed(1))),
        remainingToReachTodayGoal,
      )
    : 0;

  const todaySpan = offsetRangeToPages(
    track.startPage,
    track.endPage,
    track.direction,
    offset,
    Math.max(1, todayRemainingPages || track.dailyTargetPages),
  );

  const remainingActiveDays = Math.max(
    1,
    countActiveDaysBetween(todayKey, track.targetDateKey, weekdays, true),
  );

  const activeDaysNeeded = Math.max(1, Math.ceil(pagesLeftOnCursor / Math.max(0.5, track.dailyTargetPages)));
  const projectedFinishDateKey = isComplete
    ? todayKey
    : addActiveDays(todayKey, activeDaysNeeded, weekdays);

  const minsPerPage = PLANNER_KIND_DEFAULTS[track.kind].minutesPerPage;
  const estimatedMinutesToday = Math.max(
    0,
    Math.round((todayRemainingPages > 0 ? todayRemainingPages : track.dailyTargetPages) * minsPerPage),
  );

  return {
    totalPages,
    backlogPages,
    completedPages,
    remainingPages,
    progressPct,
    isComplete,
    isActiveToday,
    expectedOffsetBeforeToday,
    behindPages,
    aheadPages,
    daysBehind,
    status,
    todayLoggedPages,
    todayRemainingPages,
    todaySpan,
    remainingActiveDays,
    projectedFinishDateKey,
    streakDays: computeTrackStreak(track, todayKey),
    estimatedMinutesToday,
  };
}

export interface RecoveryStrategyOption {
  id: PlannerRecoveryStrategyId;
  recommended: boolean;
  newDailyPages: number;
  extraDailyPages: number;
  newTargetDateKey: string;
  extraDays: number;
  backlogFromPage: number;
  backlogToPage: number;
  backlogPages: number;
  resumeFromPage: number;
  weekendSessions: number;
  weekendPagesPerSession: number;
}

/**
 * Generates up to 4 smart, humane recovery/adjustment strategies with exact numbers
 * calculated from the user's real progress, remaining Khatmah days, and daily pace.
 *
 * Works in TWO situations:
 *  - Default (`includeTodayRemainder = false`): triggered automatically when behind schedule from past days.
 *  - Same-day (`includeTodayRemainder = true`): triggered when the user taps "Adjust Today" because they
 *    won't finish today's remaining pages — spreads across ALL remaining active days starting tomorrow!
 */
export function buildRecoveryStrategies(
  track: PlannerTrack,
  todayKey: string = toLocalDateKey(),
  options?: { includeTodayRemainder?: boolean },
): RecoveryStrategyOption[] {
  const analysis = analyzeTrackProgress(track, todayKey);
  if (analysis.isComplete) return [];

  const isBehind = analysis.behindPages >= 0.5;
  const isSameDayAdjust = !isBehind && Boolean(options?.includeTodayRemainder) && analysis.todayRemainingPages >= 0.5;
  if (!isBehind && !isSameDayAdjust) return [];

  const shortfallPages = isBehind ? analysis.behindPages : analysis.todayRemainingPages;
  const weekdays = normalizeWeekdays(track.activeWeekdays);
  const tomorrowKey = addDaysToDateKey(todayKey, 1);
  const anchorStartDay = isSameDayAdjust ? tomorrowKey : todayKey;

  const remainingFromCursor = Math.max(0.5, analysis.totalPages - track.currentOffsetPages);
  // Spread across ALL remaining active days of the entire Khatmah up to targetDateKey!
  const spreadDays = Math.max(
    1,
    countActiveDaysBetween(anchorStartDay, track.targetDateKey, weekdays, true),
  );
  const spreadDaily = roundPace(remainingFromCursor / spreadDays);
  const spreadExtra = Math.max(0, Number((spreadDaily - track.dailyTargetPages).toFixed(1)));

  // Strategy: Stay on Track + Park Skipped/Remaining Pages into Catch-Up Queue
  const missedSpan = offsetRangeToPages(
    track.startPage,
    track.endPage,
    track.direction,
    track.currentOffsetPages,
    shortfallPages,
  );
  const nextResumeOffset = isSameDayAdjust
    ? Math.min(analysis.totalPages, Number((track.currentOffsetPages + shortfallPages).toFixed(1)))
    : analysis.expectedOffsetBeforeToday;
  const resumeSpan = offsetRangeToPages(
    track.startPage,
    track.endPage,
    track.direction,
    nextResumeOffset,
    track.dailyTargetPages,
  );

  // Strategy: Shift Deadline (keep exact daily pace, zero extra pressure)
  const neededDaysAtSamePace = Math.max(
    1,
    Math.ceil(remainingFromCursor / Math.max(0.5, track.dailyTargetPages)),
  );
  const shiftedTargetDateKey = addActiveDays(anchorStartDay, neededDaysAtSamePace, weekdays);
  const extraDays = Math.max(
    1,
    Math.round(
      (parseDateKey(shiftedTargetDateKey).getTime() - parseDateKey(track.targetDateKey).getTime()) /
        86400000,
    ),
  );

  // Strategy: Use Free / Inactive Days or Weekend
  const weekendSessions = shortfallPages > track.dailyTargetPages * 1.5 ? 2 : 1;
  const weekendPagesPerSession = roundPace(shortfallPages / weekendSessions);

  // Catch-up plans: NEVER recursively park, and ALWAYS recommend Shift Deadline so load never piles up!
  if (track.kind === 'catchup') {
    return [
      {
        id: 'shift_deadline',
        recommended: true,
        newDailyPages: track.dailyTargetPages,
        extraDailyPages: 0,
        newTargetDateKey: shiftedTargetDateKey,
        extraDays,
        backlogFromPage: missedSpan.minPage,
        backlogToPage: missedSpan.maxPage,
        backlogPages: 0,
        resumeFromPage: analysis.todaySpan.fromPage,
        weekendSessions: 0,
        weekendPagesPerSession: 0,
      },
      {
        id: 'spread_gently',
        recommended: false,
        newDailyPages: spreadDaily,
        extraDailyPages: spreadExtra,
        newTargetDateKey: track.targetDateKey,
        extraDays: 0,
        backlogFromPage: missedSpan.minPage,
        backlogToPage: missedSpan.maxPage,
        backlogPages: 0,
        resumeFromPage: analysis.todaySpan.fromPage,
        weekendSessions: 0,
        weekendPagesPerSession: 0,
      },
    ];
  }

  // Main plans: ALWAYS recommend "Stay on Track + Catch-Up" so you never lose your daily rhythm or overload future days!
  return [
    {
      id: 'stay_on_track_backlog',
      recommended: true,
      newDailyPages: track.dailyTargetPages,
      extraDailyPages: 0,
      newTargetDateKey: track.targetDateKey,
      extraDays: 0,
      backlogFromPage: missedSpan.minPage,
      backlogToPage: missedSpan.maxPage,
      backlogPages: Math.max(1, Math.round(shortfallPages)),
      resumeFromPage: resumeSpan.fromPage,
      weekendSessions: 0,
      weekendPagesPerSession: 0,
    },
    {
      id: 'spread_gently',
      recommended: false,
      newDailyPages: spreadDaily,
      extraDailyPages: spreadExtra,
      newTargetDateKey: track.targetDateKey,
      extraDays: 0,
      backlogFromPage: missedSpan.minPage,
      backlogToPage: missedSpan.maxPage,
      backlogPages: 0,
      resumeFromPage: analysis.todaySpan.fromPage,
      weekendSessions: 0,
      weekendPagesPerSession: 0,
    },
    {
      id: 'shift_deadline',
      recommended: false,
      newDailyPages: track.dailyTargetPages,
      extraDailyPages: 0,
      newTargetDateKey: shiftedTargetDateKey,
      extraDays,
      backlogFromPage: missedSpan.minPage,
      backlogToPage: missedSpan.maxPage,
      backlogPages: 0,
      resumeFromPage: analysis.todaySpan.fromPage,
      weekendSessions: 0,
      weekendPagesPerSession: 0,
    },
    {
      id: 'weekend_boost',
      recommended: false,
      newDailyPages: track.dailyTargetPages,
      extraDailyPages: 0,
      newTargetDateKey: track.targetDateKey,
      extraDays: 0,
      backlogFromPage: missedSpan.minPage,
      backlogToPage: missedSpan.maxPage,
      backlogPages: Math.max(1, Math.round(shortfallPages)),
      resumeFromPage: resumeSpan.fromPage,
      weekendSessions,
      weekendPagesPerSession,
    },
  ];
}

function mergeBacklogSegments(segments: PlannerBacklogSegment[]): PlannerBacklogSegment[] {
  if (segments.length <= 1) return segments;
  const sorted = [...segments].sort((a, b) => a.startPage - b.startPage || a.endPage - b.endPage);
  const out: PlannerBacklogSegment[] = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const prev = out[out.length - 1];
    const cur = sorted[i];
    if (cur.startPage <= prev.endPage + 1) {
      out[out.length - 1] = {
        ...prev,
        endPage: Math.max(prev.endPage, cur.endPage),
      };
    } else {
      out.push(cur);
    }
  }
  return out;
}

/**
 * Re-anchors startDateKey so that `expectedOffsetBeforeToday` equals `currentOffsetPages`
 * right after re-pacing or shifting a deadline (keeps the plan clean & immediately green).
 */
function reanchorStartDateForOffset(
  todayKey: string,
  currentOffsetPages: number,
  dailyTargetPages: number,
  activeWeekdays: number[],
): string {
  const completedScheduledDays = Math.floor(currentOffsetPages / Math.max(0.5, dailyTargetPages));
  if (completedScheduledDays <= 0) return todayKey;
  const set = new Set(normalizeWeekdays(activeWeekdays));
  const cur = parseDateKey(todayKey);
  let found = 0;
  let guard = 0;
  while (found < completedScheduledDays && guard < 4000) {
    cur.setDate(cur.getDate() - 1);
    if (set.has(cur.getDay())) found++;
    guard++;
  }
  return toLocalDateKey(cur);
}

/**
 * Applies one of the 4 smart recovery/adjustment strategies deterministically
 * (works both when behind from past days AND for same-day remainder adjustments!).
 */
export function applyRecoveryStrategy(
  track: PlannerTrack,
  strategyId: PlannerRecoveryStrategyId,
  todayKey: string = toLocalDateKey(),
  now: number = Date.now(),
  options?: { includeTodayRemainder?: boolean },
): PlannerTrack {
  const analysis = analyzeTrackProgress(track, todayKey);
  const isBehind = analysis.behindPages >= 0.5;
  const isSameDayAdjust = !isBehind && Boolean(options?.includeTodayRemainder) && analysis.todayRemainingPages >= 0.5;
  const strategies = buildRecoveryStrategies(track, todayKey, options);
  const chosen = strategies.find((s) => s.id === strategyId);
  if (!chosen) return track;

  const anchorDay = isSameDayAdjust ? addDaysToDateKey(todayKey, 1) : todayKey;

  if (strategyId === 'stay_on_track_backlog' || strategyId === 'weekend_boost') {
    if (track.kind === 'catchup') return track;
    const newSegment: PlannerBacklogSegment = {
      id: `bl-${now}-${Math.random().toString(36).slice(2, 6)}`,
      startPage: chosen.backlogFromPage,
      endPage: chosen.backlogToPage,
      createdDateKey: todayKey,
      label: strategyId === 'weekend_boost' ? 'weekend' : undefined,
    };
    const nextBacklog = mergeBacklogSegments([...track.backlog, newSegment]);
    const nextOffset = isSameDayAdjust
      ? Math.min(
          analysis.totalPages,
          Number((track.currentOffsetPages + analysis.todayRemainingPages).toFixed(1)),
        )
      : analysis.expectedOffsetBeforeToday;
    return {
      ...track,
      currentOffsetPages: nextOffset,
      backlog: nextBacklog,
      updatedAt: now,
    };
  }

  if (strategyId === 'spread_gently') {
    const nextDaily = Math.max(0.5, chosen.newDailyPages);
    const reanchoredStart = reanchorStartDateForOffset(
      anchorDay,
      track.currentOffsetPages,
      nextDaily,
      track.activeWeekdays,
    );
    return {
      ...track,
      dailyTargetPages: nextDaily,
      startDateKey: reanchoredStart,
      updatedAt: now,
    };
  }

  // shift_deadline
  const reanchoredStart = reanchorStartDateForOffset(
    anchorDay,
    track.currentOffsetPages,
    track.dailyTargetPages,
    track.activeWeekdays,
  );
  return {
    ...track,
    startDateKey: reanchoredStart,
    targetDateKey: chosen.newTargetDateKey,
    updatedAt: now,
  };
}

/**
 * Logs completed pages along the main track cursor (supports partial, full, or extra ahead pages).
 */
export function logPagesOnTrack(
  track: PlannerTrack,
  pagesDone: number,
  todayKey: string = toLocalDateKey(),
  note?: string,
  now: number = Date.now(),
): PlannerTrack {
  const totalPages = Math.max(1, track.endPage - track.startPage + 1);
  const remainingOnCursor = Math.max(0, Number((totalPages - track.currentOffsetPages).toFixed(1)));
  if (remainingOnCursor <= 0 && !track.autoRepeat) return track;

  const requested = Math.max(0.5, Number(pagesDone.toFixed(1)));
  const safePages = track.autoRepeat ? requested : Math.min(remainingOnCursor, requested);
  if (safePages <= 0) return track;
  const span = offsetRangeToPages(
    track.startPage,
    track.endPage,
    track.direction,
    track.currentOffsetPages,
    safePages,
  );

  const entry: PlannerDayLog = {
    dateKey: todayKey,
    pagesDone: safePages,
    fromPage: span.fromPage,
    toPage: span.toPage,
    ...(note?.trim() ? { note: note.trim() } : {}),
    loggedAt: now,
  };

  let nextOffset = Number((track.currentOffsetPages + safePages).toFixed(1));
  let nextCycleCount = track.cycleCount ?? 0;
  let nextStartDate = track.startDateKey;
  let nextTargetDate = track.targetDateKey;

  if (nextOffset >= totalPages) {
    if (track.autoRepeat && track.backlog.length === 0) {
      nextCycleCount += 1;
      nextOffset = 0;
      const daysNeeded = Math.max(1, Math.ceil(totalPages / Math.max(0.5, track.dailyTargetPages)));
      nextStartDate = addDaysToDateKey(todayKey, 1);
      nextTargetDate = addActiveDays(nextStartDate, daysNeeded, track.activeWeekdays);
    } else {
      nextOffset = totalPages;
    }
  }

  return {
    ...track,
    currentOffsetPages: nextOffset,
    cycleCount: nextCycleCount,
    startDateKey: nextStartDate,
    targetDateKey: nextTargetDate,
    logs: [entry, ...track.logs].slice(0, 400),
    updatedAt: now,
  };
}

/**
 * Completes an entire backlog segment (or `pagesCompleted` from its start) and logs it.
 */
export function completeBacklogSegment(
  track: PlannerTrack,
  segmentId: string,
  pagesCompleted?: number,
  todayKey: string = toLocalDateKey(),
  now: number = Date.now(),
): PlannerTrack {
  const seg = track.backlog.find((b) => b.id === segmentId);
  if (!seg) return track;
  const segLen = seg.endPage - seg.startPage + 1;
  const done = pagesCompleted ? Math.min(segLen, Math.max(1, Math.round(pagesCompleted))) : segLen;

  const nextBacklog: PlannerBacklogSegment[] = [];
  for (const b of track.backlog) {
    if (b.id !== segmentId) {
      nextBacklog.push(b);
    } else if (done < segLen) {
      nextBacklog.push({ ...b, startPage: b.startPage + done });
    }
  }

  const logEntry: PlannerDayLog = {
    dateKey: todayKey,
    pagesDone: done,
    fromPage: seg.startPage,
    toPage: seg.startPage + done - 1,
    note: 'backlog',
    loggedAt: now,
  };

  return {
    ...track,
    backlog: nextBacklog,
    logs: [logEntry, ...track.logs].slice(0, 400),
    updatedAt: now,
  };
}

/**
 * Spins off a track's parked backlog into its own dedicated Catch-up Track
 * and clears it from the source track's backlog list.
 */
export function spinOffBacklogAsTrack(
  sourceTrack: PlannerTrack,
  title: string,
  dailyPages: number,
  todayKey: string = toLocalDateKey(),
  now: number = Date.now(),
): { updatedSource: PlannerTrack; catchupTrack: PlannerTrack } | null {
  if (sourceTrack.backlog.length === 0) return null;
  const minPage = Math.min(...sourceTrack.backlog.map((b) => b.startPage));
  const maxPage = Math.max(...sourceTrack.backlog.map((b) => b.endPage));
  const totalPages = maxPage - minPage + 1;
  const safeDaily = Math.max(0.5, dailyPages);
  const days = Math.max(1, Math.ceil(totalPages / safeDaily));
  const targetDateKey = addActiveDays(todayKey, days, ALL_WEEKDAYS);

  const catchupTrack: PlannerTrack = {
    id: `plan-${now}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    kind: 'catchup',
    color: PLANNER_KIND_DEFAULTS.catchup.color,
    startPage: minPage,
    endPage: maxPage,
    direction: sourceTrack.direction,
    startDateKey: todayKey,
    targetDateKey,
    activeWeekdays: [...ALL_WEEKDAYS],
    dailyTargetPages: safeDaily,
    currentOffsetPages: 0,
    backlog: [],
    logs: [],
    sourceTrackId: sourceTrack.id,
    createdAt: now,
    updatedAt: now,
  };

  const updatedSource: PlannerTrack = {
    ...sourceTrack,
    backlog: [],
    updatedAt: now,
  };

  return { updatedSource, catchupTrack };
}

/**
 * Sanitizes a track after editing its page range so currentOffsetPages and backlog segments
 * can never exceed the new bounds (prevents >100% progress or out-of-range backlog items).
 */
export function sanitizeEditedTrack(track: PlannerTrack): PlannerTrack {
  const s = Math.min(604, Math.max(1, Math.round(track.startPage)));
  const e = Math.min(604, Math.max(s, Math.round(track.endPage)));
  const total = e - s + 1;
  const clampedOffset = Math.min(total, Math.max(0, Number(track.currentOffsetPages.toFixed(1))));
  const validBacklog =
    track.kind === 'catchup'
      ? []
      : mergeBacklogSegments(
          track.backlog
            .map((seg) => ({
              ...seg,
              startPage: Math.max(s, seg.startPage),
              endPage: Math.min(e, seg.endPage),
            }))
            .filter((seg) => seg.startPage <= seg.endPage),
        );
  return {
    ...track,
    startPage: s,
    endPage: e,
    currentOffsetPages: clampedOffset,
    backlog: validBacklog,
  };
}

/**
 * Parks whatever remains of today's portion into the track's Catch-Up backlog
 * so tomorrow continues right on schedule without falling behind.
 * Never allows recursive parking on a catchup track!
 */
export function parkTodayRemainderToCatchUp(
  track: PlannerTrack,
  todayKey: string = toLocalDateKey(),
  now: number = Date.now(),
): PlannerTrack {
  if (track.kind === 'catchup') return track;
  const analysis = analyzeTrackProgress(track, todayKey);
  if (analysis.todayRemainingPages <= 0) return track;
  const rem = analysis.todayRemainingPages;
  const span = offsetRangeToPages(
    track.startPage,
    track.endPage,
    track.direction,
    track.currentOffsetPages,
    rem,
  );
  const newSeg: PlannerBacklogSegment = {
    id: `bl-${now}-${Math.random().toString(36).slice(2, 6)}`,
    startPage: span.minPage,
    endPage: span.maxPage,
    createdDateKey: todayKey,
  };
  const totalPages = Math.max(1, track.endPage - track.startPage + 1);
  return {
    ...track,
    currentOffsetPages: Math.min(totalPages, Number((track.currentOffsetPages + rem).toFixed(1))),
    backlog: mergeBacklogSegments([...track.backlog, newSeg]),
    updatedAt: now,
  };
}

export interface UnifiedCatchUpItem {
  entryKind: 'backlog' | 'catchup_track';
  trackId: string;
  trackTitle: string;
  trackKind: PlannerTrackKind;
  trackColor: string;
  segment: PlannerBacklogSegment;
  pageCount: number;
}

/**
 * Aggregates ALL outstanding Catch-Up items across BOTH parked backlog segments AND active
 * scheduled catch-up tracks (single source of truth, zero double-counting!), sorted smallest-first
 * so the app always suggests the quickest win first.
 */
export function collectUnifiedCatchUpQueue(tracks: readonly PlannerTrack[]): UnifiedCatchUpItem[] {
  const items: UnifiedCatchUpItem[] = [];
  for (const tr of tracks) {
    if (tr.kind === 'catchup') {
      const total = Math.max(1, tr.endPage - tr.startPage + 1);
      const remaining = Math.max(0, Number((total - tr.currentOffsetPages).toFixed(1)));
      if (remaining >= 0.5) {
        const span = offsetRangeToPages(
          tr.startPage,
          tr.endPage,
          tr.direction,
          tr.currentOffsetPages,
          remaining,
        );
        items.push({
          entryKind: 'catchup_track',
          trackId: tr.id,
          trackTitle: tr.title,
          trackKind: 'catchup',
          trackColor: tr.color,
          segment: {
            id: `track-${tr.id}`,
            startPage: span.minPage,
            endPage: span.maxPage,
            createdDateKey: tr.startDateKey,
          },
          pageCount: remaining,
        });
      }
      continue;
    }

    for (const seg of tr.backlog) {
      const pageCount = Math.max(1, seg.endPage - seg.startPage + 1);
      items.push({
        entryKind: 'backlog',
        trackId: tr.id,
        trackTitle: tr.title,
        trackKind: tr.kind,
        trackColor: tr.color,
        segment: seg,
        pageCount,
      });
    }
  }
  return items.sort((a, b) => a.pageCount - b.pageCount || a.segment.startPage - b.segment.startPage);
}

export interface EligibleTrackForPage {
  track: PlannerTrack;
  pagesToAdvance: number;
  targetOffset: number;
}

/**
 * Returns ONLY active plans where `page` is within the plan's range AND strictly ahead of
 * current progress (never allows marking a verse/page that lies behind progress!).
 */
export function getEligibleTracksForPage(
  tracks: readonly PlannerTrack[],
  page: number,
  todayKey: string = toLocalDateKey(),
): EligibleTrackForPage[] {
  const safePage = Math.min(604, Math.max(1, Math.round(page)));
  const eligible: EligibleTrackForPage[] = [];
  for (const tr of tracks) {
    if (safePage < tr.startPage || safePage > tr.endPage) continue;
    const analysis = analyzeTrackProgress(tr, todayKey);
    if (analysis.isComplete) continue;

    const targetOffset =
      tr.direction === 'reverse'
        ? tr.endPage - safePage + 1
        : safePage - tr.startPage + 1;
    const delta = Number((targetOffset - tr.currentOffsetPages).toFixed(1));
    if (delta > 0) {
      eligible.push({ track: tr, pagesToAdvance: delta, targetOffset });
    }
  }
  return eligible;
}

/**
 * Advances `track` so that the user has reached `page` (inclusive).
 * Safe no-op if `page` is out of range or behind current progress.
 */
export function markPlanReachedPage(
  track: PlannerTrack,
  page: number,
  todayKey: string = toLocalDateKey(),
  now: number = Date.now(),
): PlannerTrack {
  const match = getEligibleTracksForPage([track], page, todayKey)[0];
  if (!match || match.pagesToAdvance <= 0) return track;
  return logPagesOnTrack(track, match.pagesToAdvance, todayKey, 'reached', now);
}
