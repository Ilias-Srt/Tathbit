import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Flame,
  GraduationCap,
  Languages,
  Mic,
  MicOff,
  RotateCcw,
  Save,
  Shuffle,
  SlidersHorizontal,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import type {
  Language,
  NotebookCategory,
  QuranVerse,
  QuizSessionItem,
  QuizSessionRecord,
  RiwayaDataset,
  SavedVerseEntry,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate, toArabicDigits } from '../i18n';
import { getCategoryDisplayName } from '../notebook/notebookLogic';
import { isSearchableToken, tokenizeVerse } from '../search/arabicNormalize';
import {
  buildHafsSpanLookup,
  resolveSavedEntryInDataset,
} from '../search/riwayaAlign';
import {
  evaluateQuizVoiceRecitation,
  tokenizeSpokenArabic,
  useVoiceReveal,
} from '../services/voiceReveal';

type QuizSource = 'notebook' | 'preloaded' | 'quran';
type QuizType = 'guess_verse' | 'next_verse' | 'prev_verse' | 'guess_surah';
type StarterHintMode = 'none' | 'one' | 'two' | 'three';
type NextPrevHintMode = 'none' | 'first' | 'last';

const QUIZ_HINT_PREFS_KEY = 'tathbit_quiz_hint_prefs_v1';

interface SavedQuizHintPrefs {
  starterHint: StarterHintMode;
  hideSurahAyah: boolean;
  nextVerseHint: NextPrevHintMode;
  prevVerseHint: NextPrevHintMode;
}

function loadSavedQuizHintPrefs(): SavedQuizHintPrefs {
  const defaults: SavedQuizHintPrefs = {
    starterHint: 'three',
    hideSurahAyah: true,
    nextVerseHint: 'none',
    prevVerseHint: 'none',
  };
  try {
    const raw = localStorage.getItem(QUIZ_HINT_PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SavedQuizHintPrefs>;
    const validStarter =
      parsed.starterHint === 'none' ||
      parsed.starterHint === 'one' ||
      parsed.starterHint === 'two' ||
      parsed.starterHint === 'three'
        ? parsed.starterHint
        : defaults.starterHint;
    const validNext =
      parsed.nextVerseHint === 'none' ||
      parsed.nextVerseHint === 'first' ||
      parsed.nextVerseHint === 'last'
        ? parsed.nextVerseHint
        : defaults.nextVerseHint;
    const validPrev =
      parsed.prevVerseHint === 'none' ||
      parsed.prevVerseHint === 'first' ||
      parsed.prevVerseHint === 'last'
        ? parsed.prevVerseHint
        : defaults.prevVerseHint;
    return {
      starterHint: validStarter,
      hideSurahAyah:
        typeof parsed.hideSurahAyah === 'boolean' ? parsed.hideSurahAyah : defaults.hideSurahAyah,
      nextVerseHint: validNext,
      prevVerseHint: validPrev,
    };
  } catch {
    return defaults;
  }
}

interface QuizCandidate {
  key: string;
  surah: number;
  ayah: number;
  verse: QuranVerse;
  entry?: SavedVerseEntry;
}

interface QuizViewProps {
  categories: NotebookCategory[];
  entries: SavedVerseEntry[];
  preloadedCategories: NotebookCategory[];
  preloadedEntries: SavedVerseEntry[];
  showPreloadedNotebook: boolean;
  sessions: QuizSessionRecord[];
  activeDataset: RiwayaDataset | null;
  activeVerseLookup: Map<string, QuranVerse>;
  focusMode: boolean;
  onExitFocusMode: () => void;
  lang: Language;
  t: TranslationDict;
  onCompareRiwayat: (verse: QuranVerse) => void;
  onSaveSession: (session: QuizSessionRecord) => Promise<void>;
  onDeleteSession: (id: string) => Promise<void>;
  onClearSessions: () => Promise<void>;
}

function getLocalDateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function computeDailyStreak(sessions: readonly QuizSessionRecord[]): number {
  if (sessions.length === 0) return 0;
  const dateSet = new Set(sessions.map((s) => s.dateKey));
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let cursor = new Date(today);
  const todayKey = getLocalDateKey(cursor.getTime());
  if (!dateSet.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dateSet.has(getLocalDateKey(cursor.getTime()))) {
      return 0;
    }
  }

  let streak = 0;
  while (dateSet.has(getLocalDateKey(cursor.getTime()))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function QuizView({
  categories,
  entries,
  preloadedCategories,
  preloadedEntries,
  showPreloadedNotebook,
  sessions,
  activeDataset,
  activeVerseLookup,
  focusMode,
  onExitFocusMode,
  lang,
  t,
  onCompareRiwayat,
  onSaveSession,
  onDeleteSession,
  onClearSessions,
}: QuizViewProps) {
  const [source, setSource] = useState<QuizSource>(() =>
    entries.length > 0 ? 'notebook' : 'quran',
  );
  const [quizType, setQuizType] = useState<QuizType>('guess_verse');
  const [selectedCatId, setSelectedCatId] = useState<string>('ALL');

  const [juzFrom, setJuzFrom] = useState<number | null>(null);
  const [juzTo, setJuzTo] = useState<number | null>(null);
  const [hizbFrom, setHizbFrom] = useState<number | null>(null);
  const [hizbTo, setHizbTo] = useState<number | null>(null);
  const [pageFrom, setPageFrom] = useState<number | null>(null);
  const [pageTo, setPageTo] = useState<number | null>(null);
  const [surahNum, setSurahNum] = useState<number | null>(null);
  const [ayahFrom, setAyahFrom] = useState<number | null>(null);
  const [ayahTo, setAyahTo] = useState<number | null>(null);
  const [initialHintPrefs] = useState<SavedQuizHintPrefs>(() => loadSavedQuizHintPrefs());
  const [starterHint, setStarterHint] = useState<StarterHintMode>(initialHintPrefs.starterHint);
  const [hideSurahAyah, setHideSurahAyah] = useState<boolean>(initialHintPrefs.hideSurahAyah);
  const [nextVerseHint, setNextVerseHint] = useState<NextPrevHintMode>(
    initialHintPrefs.nextVerseHint,
  );
  const [prevVerseHint, setPrevVerseHint] = useState<NextPrevHintMode>(
    initialHintPrefs.prevVerseHint,
  );
  const [showPrevHint, setShowPrevHint] = useState(false);
  const [extraAfterCount, setExtraAfterCount] = useState(0);

  // Remember the user's last-chosen Quiz hints as their new automatic default
  useEffect(() => {
    try {
      const payload: SavedQuizHintPrefs = {
        starterHint,
        hideSurahAyah,
        nextVerseHint,
        prevVerseHint,
      };
      localStorage.setItem(QUIZ_HINT_PREFS_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [starterHint, hideSurahAyah, nextVerseHint, prevVerseHint]);

  // Active session state
  const [currentCard, setCurrentCard] = useState<QuizCandidate | null>(null);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [reviewQueue, setReviewQueue] = useState<QuizCandidate[]>([]);
  const [knownCount, setKnownCount] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [sessionItems, setSessionItems] = useState<QuizSessionItem[]>([]);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [voiceFeedback, setVoiceFeedback] = useState<'none' | 'matched' | 'not-close'>('none');
  const [voiceRevealedIndices, setVoiceRevealedIndices] = useState<Set<number>>(new Set());

  // Target verse for voice verification in guess_verse, next_verse, and prev_verse
  const activeVoiceTargetVerse = useMemo<QuranVerse | null>(() => {
    if (!currentCard) return null;
    if (quizType === 'guess_verse') return currentCard.verse;
    if (quizType === 'next_verse') {
      return activeVerseLookup.get(`${currentCard.surah}:${currentCard.ayah + 1}`) ?? null;
    }
    if (quizType === 'prev_verse') {
      return activeVerseLookup.get(`${currentCard.surah}:${currentCard.ayah - 1}`) ?? null;
    }
    return null;
  }, [currentCard, quizType, activeVerseLookup]);

  const quizStarterSkipCount =
    quizType === 'guess_verse'
      ? starterHint === 'one'
        ? 1
        : starterHint === 'two'
          ? 2
          : starterHint === 'three'
            ? 3
            : 0
      : quizType === 'next_verse' && nextVerseHint === 'first'
        ? 1
        : quizType === 'prev_verse' && prevVerseHint === 'first'
          ? 1
          : 0;

  // Keep microphone allowed continuously across cards (including after an answer is revealed)
  // so pressing "Got it" / "Next" lets the learner immediately recite the next verse hands-free!
  const voiceQuizAllowed =
    Boolean(activeVoiceTargetVerse) &&
    (quizType === 'guess_verse' || quizType === 'next_verse' || quizType === 'prev_verse');

  const quizVoiceTargetRef = useRef<QuranVerse | null>(activeVoiceTargetVerse);
  quizVoiceTargetRef.current = activeVoiceTargetVerse;
  const quizStarterSkipRef = useRef<number>(quizStarterSkipCount);
  quizStarterSkipRef.current = quizStarterSkipCount;
  const answerRevealedRef = useRef<boolean>(revealed.has('answer'));
  answerRevealedRef.current = revealed.has('answer');
  const quizVoiceResetRef = useRef<() => void>(() => {});

  const quizVoice = useVoiceReveal({
    enabled: voiceQuizAllowed,
    transcriptMode: 'full',
    onSessionStart: () => {
      setVoiceFeedback('none');
    },
    onTranscript: (text, isFinal) => {
      // Once the current card's answer is fully revealed, ignore stray speech until the user taps Got it / Next
      if (answerRevealedRef.current) return;
      const target = quizVoiceTargetRef.current;
      if (!target) return;
      const evalRes = evaluateQuizVoiceRecitation(text, target, quizStarterSkipRef.current);

      if (evalRes.revealedTokenIndices.length > 0) {
        setVoiceRevealedIndices((prev) => {
          let changed = false;
          for (const idx of evalRes.revealedTokenIndices) {
            if (!prev.has(idx)) {
              changed = true;
              break;
            }
          }
          if (!changed) return prev;
          const next = new Set(prev);
          for (const idx of evalRes.revealedTokenIndices) next.add(idx);
          return next;
        });
      }

      if (evalRes.matched) {
        setRevealed((prev) => {
          const next = new Set(prev);
          next.add('answer');
          return next;
        });
        setVoiceFeedback('matched');
        // Keep mic continuously ON (do NOT stop!) so user can tap "Got it" and recite the next card right away
      } else if (isFinal && tokenizeSpokenArabic(text).length >= 2) {
        setVoiceFeedback('not-close');
      }
    },
  });
  quizVoiceResetRef.current = quizVoice.resetSession;

  const surahMap = useMemo(
    () => new Map((activeDataset?.surahs ?? []).map((s) => [s.number, s])),
    [activeDataset],
  );
  const verseIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    const list = activeDataset?.verses ?? [];
    for (let i = 0; i < list.length; i++) {
      map.set(`${list[i].surah}:${list[i].ayah}`, i);
    }
    return map;
  }, [activeDataset]);
  const hafsSpanLookup = useMemo(
    () => buildHafsSpanLookup(activeDataset),
    [activeDataset],
  );
  const categoryMap = useMemo(
    () => new Map([...preloadedCategories, ...categories].map((c) => [c.id, c])),
    [categories, preloadedCategories],
  );

  const totalAnswered = knownCount + missedCount;
  const accuracyPct = totalAnswered > 0 ? Math.round((knownCount / totalAnswered) * 100) : 0;
  const dailyStreak = useMemo(() => computeDailyStreak(sessions), [sessions]);

  const pool = useMemo<QuizCandidate[]>(() => {
    if (!activeDataset) return [];
    let raw: QuizCandidate[] = [];

    if (source === 'notebook' || source === 'preloaded') {
      const sourceEntries = source === 'preloaded' ? preloadedEntries : entries;
      const filtered =
        selectedCatId === 'ALL'
          ? sourceEntries
          : sourceEntries.filter((e) => e.categoryId === selectedCatId);
      for (const e of filtered) {
        const resolved = resolveSavedEntryInDataset(
          e,
          activeDataset,
          activeVerseLookup,
          hafsSpanLookup,
        );
        const verse: QuranVerse = {
          id: `${e.surah}:${resolved.displayAyah}`,
          surah: e.surah,
          ayah: resolved.displayAyah,
          text: resolved.text,
          page: resolved.page,
          pageEnd: resolved.pageEnd,
          juz: resolved.juz,
          hizb: resolved.hizb,
          hizbQuarter: resolved.hizbQuarter,
          hafsRef: resolved.hafsRef,
        };
        raw.push({ key: e.id, surah: verse.surah, ayah: verse.ayah, verse, entry: e });
      }
    } else {
      for (const v of activeDataset.verses) {
        if (surahNum !== null && v.surah !== surahNum) continue;
        if (ayahFrom !== null && v.ayah < ayahFrom) continue;
        if (ayahTo !== null && v.ayah > ayahTo) continue;
        if (juzFrom !== null && v.juz < juzFrom) continue;
        if (juzTo !== null && v.juz > juzTo) continue;
        if (hizbFrom !== null && v.hizb < hizbFrom) continue;
        if (hizbTo !== null && v.hizb > hizbTo) continue;
        if (pageFrom !== null && v.page < pageFrom) continue;
        if (pageTo !== null && v.page > pageTo) continue;
        raw.push({ key: v.id, surah: v.surah, ayah: v.ayah, verse: v });
      }
    }

    if (quizType === 'next_verse') {
      raw = raw.filter((c) => activeVerseLookup.has(`${c.surah}:${c.ayah + 1}`));
    } else if (quizType === 'prev_verse') {
      raw = raw.filter((c) => activeVerseLookup.has(`${c.surah}:${c.ayah - 1}`));
    }

    return raw;
  }, [
    activeDataset,
    activeVerseLookup,
    hafsSpanLookup,
    source,
    selectedCatId,
    entries,
    preloadedEntries,
    juzFrom,
    juzTo,
    hizbFrom,
    hizbTo,
    pageFrom,
    pageTo,
    surahNum,
    ayahFrom,
    ayahTo,
    quizType,
  ]);

  const drawNextCard = useCallback(
    (avoidKey?: string) => {
      // Keep mic ON across questions, just flush previous card's speech transcript buffer!
      quizVoiceResetRef.current();
      setVoiceFeedback('none');
      setVoiceRevealedIndices(new Set());
      setRevealed(new Set());
      setShowPrevHint(false);
      setExtraAfterCount(0);
      if (pool.length === 0) {
        setCurrentCard(null);
        return;
      }

      if (reviewQueue.length > 0 && Math.random() < 0.38) {
        const idx = reviewQueue.findIndex((c) => c.key !== avoidKey);
        const pick = idx >= 0 ? reviewQueue[idx] : reviewQueue[0];
        if (pool.some((p) => p.key === pick.key)) {
          setCurrentCard(pick);
          return;
        }
      }

      const candidates =
        pool.length > 1 && avoidKey ? pool.filter((p) => p.key !== avoidKey) : pool;
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      setCurrentCard(picked);
    },
    [pool, reviewQueue],
  );

  useEffect(() => {
    drawNextCard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    source,
    quizType,
    selectedCatId,
    juzFrom,
    juzTo,
    hizbFrom,
    hizbTo,
    pageFrom,
    pageTo,
    surahNum,
    ayahFrom,
    ayahTo,
    activeDataset?.meta.id,
  ]);

  const toggleReveal = (key: string) => {
    if (key === 'answer') {
      setVoiceFeedback('none');
      setVoiceRevealedIndices(new Set());
    }
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const recordAttempt = (card: QuizCandidate, outcome: 'known' | 'missed') => {
    const cat = card.entry ? categoryMap.get(card.entry.categoryId) : undefined;
    const item: QuizSessionItem = {
      surah: card.surah,
      ayah: card.ayah,
      verseText: card.verse.text,
      categoryId: card.entry?.categoryId,
      categoryLabel: cat ? getCategoryDisplayName(cat, lang) : undefined,
      quizType,
      outcome,
      timestamp: Date.now(),
    };
    setSessionItems((prev) => [...prev, item]);
  };

  const handleGotIt = () => {
    if (!currentCard) return;
    recordAttempt(currentCard, 'known');
    setKnownCount((c) => c + 1);
    setStreak((s) => s + 1);
    setReviewQueue((q) => q.filter((item) => item.key !== currentCard.key));
    drawNextCard(currentCard.key);
  };

  const handlePracticeAgain = () => {
    if (!currentCard) return;
    recordAttempt(currentCard, 'missed');
    setMissedCount((c) => c + 1);
    setStreak(0);
    setReviewQueue((q) =>
      q.some((item) => item.key === currentCard.key) ? q : [...q, currentCard],
    );
    drawNextCard(currentCard.key);
  };

  const handleResetSession = () => {
    setKnownCount(0);
    setMissedCount(0);
    setStreak(0);
    setReviewQueue([]);
    setSessionItems([]);
    setRevealed(new Set());
    setShowPrevHint(false);
    setExtraAfterCount(0);
    drawNextCard();
  };

  const handleSaveCurrentSession = async () => {
    if (totalAnswered === 0) return;
    const now = Date.now();
    const cat = selectedCatId !== 'ALL' ? categoryMap.get(selectedCatId) : undefined;
    const record: QuizSessionRecord = {
      id: `qs-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: now,
      dateKey: getLocalDateKey(now),
      source,
      categoryLabel: cat ? getCategoryDisplayName(cat, lang) : undefined,
      quizType,
      knownCount,
      practiceCount: missedCount,
      totalAnswered,
      accuracyPct,
      items: sessionItems,
    };
    await onSaveSession(record);
    handleResetSession();
  };

  const parseBound = (raw: string, min: number, max: number): number | null => {
    if (raw.trim() === '') return null;
    const n = Number(raw);
    if (!Number.isFinite(n)) return null;
    return Math.min(max, Math.max(min, Math.trunc(n)));
  };

  const renderCardContent = () => {
    if (!currentCard) {
      return (
        <div className="state-card">
          <GraduationCap size={34} style={{ color: 'var(--text-muted)' }} />
          <p>{source === 'notebook' ? t.quiz.noNotebookVerses : t.quiz.noQuranVerses}</p>
        </div>
      );
    }

    const v = currentCard.verse;
    const sm = surahMap.get(v.surah);
    const surahTitle = sm
      ? lang === 'ar'
        ? `سورة ${sm.nameAr}`
        : `${sm.nameEn} · ${sm.nameAr}`
      : `${v.surah}`;
    const quarterKey = Math.min(4, Math.max(1, v.hizbQuarter)) as 1 | 2 | 3 | 4;
    const pageLabel = formatTemplate(t.verse.page, { page: formatNumber(v.page, lang) });
    const juzLabel = formatTemplate(t.verse.juz, { juz: formatNumber(v.juz, lang) });
    const hizbLabel = `${formatTemplate(t.verse.hizb, { hizb: formatNumber(v.hizb, lang) })}${
      quarterKey > 1 ? ` · ${t.verse.quarters[quarterKey]}` : ''
    }`;
    const cat = currentCard.entry ? categoryMap.get(currentCard.entry.categoryId) : undefined;

    const nextVerse = activeVerseLookup.get(`${v.surah}:${v.ayah + 1}`);
    const prevVerse = activeVerseLookup.get(`${v.surah}:${v.ayah - 1}`);
    const tokens = tokenizeVerse(v.text);
    const starterWordCount =
      starterHint === 'one' ? 1 : starterHint === 'two' ? 2 : starterHint === 'three' ? 3 : 0;

    const getExtraAfterVerses = (anchorSurah: number, anchorAyah: number): QuranVerse[] => {
      if (extraAfterCount <= 0 || !activeDataset) return [];
      const startIdx = verseIndexMap.get(`${anchorSurah}:${anchorAyah}`);
      if (startIdx === undefined) return [];
      return activeDataset.verses.slice(startIdx + 1, startIdx + 1 + extraAfterCount);
    };

    const hasMoreAfter = (anchorSurah: number, anchorAyah: number): boolean => {
      if (!activeDataset) return false;
      const startIdx = verseIndexMap.get(`${anchorSurah}:${anchorAyah}`);
      if (startIdx === undefined) return false;
      return startIdx + 1 + extraAfterCount < activeDataset.verses.length;
    };

    const renderExtraContinuation = (anchorSurah: number, anchorAyah: number) => {
      const extras = getExtraAfterVerses(anchorSurah, anchorAyah);
      const canLoadMore = hasMoreAfter(anchorSurah, anchorAyah);
      return (
        <>
          {extras.length > 0 && (
            <div style={{ marginTop: '0.7rem', paddingTop: '0.65rem', borderTop: '1px dashed var(--border)' }}>
              {extras.map((ev) => {
                const evSurah = surahMap.get(ev.surah);
                const crossedSurah = ev.ayah === 1 && ev.surah !== anchorSurah;
                return (
                  <div key={ev.id} style={{ marginBottom: '0.45rem' }}>
                    {crossedSurah && evSurah && (
                      <div className="field-label" style={{ marginBottom: '0.25rem' }}>
                        {lang === 'ar' ? `سورة ${evSurah.nameAr}` : `${evSurah.nameEn} · ${evSurah.nameAr}`}
                      </div>
                    )}
                    <div className="quran-text" dir="rtl" lang="ar">
                      {ev.text}
                      <span className="ayah-end-ornament">﴿{toArabicDigits(ev.ayah)}﴾</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.65rem' }}>
            {canLoadMore && (
              <button
                type="button"
                className="mini-btn"
                onClick={() => setExtraAfterCount((c) => c + 1)}
              >
                <span>{t.quiz.readMoreAfterBtn}</span>
              </button>
            )}
            {extraAfterCount > 0 && (
              <button
                type="button"
                className="mini-btn"
                onClick={() => setExtraAfterCount(0)}
              >
                <EyeOff size={13} />
                <span>{t.quiz.hideExtraAfterBtn}</span>
              </button>
            )}
          </div>
        </>
      );
    };

    const canShowPrevHint = Boolean(prevVerse) && quizType !== 'prev_verse';

    const renderQuizVoiceBar = () => {
      if (quizType === 'guess_surah') return null;
      const errMsg = quizVoice.errorCode
        ? quizVoice.errorCode === 'not-supported'
          ? t.voiceReveal.errorNotSupported
          : quizVoice.errorCode === 'permission-denied'
            ? t.voiceReveal.errorPermissionDenied
            : quizVoice.errorCode === 'no-mic'
              ? t.voiceReveal.errorNoMic
              : quizVoice.errorCode === 'network'
                ? t.voiceReveal.errorNetwork
                : t.voiceReveal.errorUnknown
        : null;

      return (
        <div className="quiz-voice-row">
          <button
            type="button"
            className={`icon-btn ${quizVoice.isActive ? 'primary' : ''}`}
            onClick={quizVoice.toggle}
            aria-pressed={quizVoice.isActive}
          >
            {quizVoice.isActive ? <MicOff size={15} /> : <Mic size={15} />}
            <span>{quizVoice.isActive ? t.quiz.voiceStopBtn : t.quiz.voiceCheckBtn}</span>
          </button>

          {quizVoice.isActive && !revealed.has('answer') && (
            <span className="voice-inline-badge">
              <span className="voice-live-dot" />
              <span>{t.quiz.voiceListening}</span>
            </span>
          )}

          {voiceFeedback === 'matched' && revealed.has('answer') && (
            <span className="status-chip ok">{t.quiz.voiceMatched}</span>
          )}

          {voiceFeedback === 'not-close' && !revealed.has('answer') && (
            <span className="meta-pill">{t.quiz.voiceNotClose}</span>
          )}

          {errMsg && (
            <span className="voice-inline-badge is-error">
              <span>{errMsg}</span>
              <button
                type="button"
                className="tiny-icon-btn"
                onClick={quizVoice.clearError}
                aria-label={t.notebook.close}
              >
                <X size={12} />
              </button>
            </span>
          )}
        </div>
      );
    };

    const renderPartialVoiceOrCover = (targetVerse: QuranVerse, extraMarginBottom?: string) => {
      const showWordByWord = quizVoice.isActive || voiceRevealedIndices.size > 0;
      if (!showWordByWord) {
        return (
          <button
            type="button"
            className="study-full-verse-cover"
            style={extraMarginBottom ? { marginBottom: extraMarginBottom } : undefined}
            onClick={() => toggleReveal('answer')}
          >
            <Eye size={18} />
            <span>{t.quiz.revealAnswer}</span>
          </button>
        );
      }

      const targetTokens = tokenizeVerse(targetVerse.text);
      return (
        <div
          className="quiz-answer-reveal-box"
          style={extraMarginBottom ? { marginBottom: extraMarginBottom } : undefined}
        >
          <div className="quran-text quiz-voice-partial-line" dir="rtl" lang="ar">
            {targetTokens.map((tok, idx) => {
              const searchable = isSearchableToken(tok);
              const isRevealedWord = !searchable || voiceRevealedIndices.has(idx);
              if (isRevealedWord) {
                return (
                  <span
                    key={idx}
                    className={searchable ? 'quiz-voice-word-hit' : undefined}
                  >
                    {tok}{' '}
                  </span>
                );
              }
              return (
                <button
                  key={idx}
                  type="button"
                  className="quiz-voice-word-hidden"
                  onClick={() =>
                    setVoiceRevealedIndices((prev) => {
                      const next = new Set(prev);
                      next.add(idx);
                      return next;
                    })
                  }
                  aria-label={t.quiz.revealAnswer}
                >
                  <span className="quiz-voice-word-ghost" aria-hidden="true">
                    {tok}
                  </span>
                </button>
              );
            })}
            <span className="ayah-end-ornament">﴿{toArabicDigits(targetVerse.ayah)}﴾</span>
          </div>
          <button
            type="button"
            className="mini-btn"
            style={{ marginTop: '0.65rem' }}
            onClick={() => toggleReveal('answer')}
          >
            <Eye size={13} />
            <span>{t.quiz.revealAnswer}</span>
          </button>
        </div>
      );
    };

    return (
      <div className="quiz-card">
        <div className="quiz-card-prompt-row">
          <span className="quiz-prompt-label">
            {quizType === 'guess_surah' && t.quiz.promptGuessSurah}
            {quizType === 'guess_verse' &&
              (hideSurahAyah ? t.quiz.promptGuessVerseHiddenRef : t.quiz.promptGuessVerse)}
            {quizType === 'next_verse' && t.quiz.promptNextVerse}
            {quizType === 'prev_verse' && t.quiz.promptPrevVerse}
          </span>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {canShowPrevHint && (
              <button
                type="button"
                className={`card-action-btn ${showPrevHint ? 'active' : ''}`}
                onClick={() => setShowPrevHint((prev) => !prev)}
              >
                {showPrevHint ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>{showPrevHint ? t.quiz.hidePrevAyahHintBtn : t.quiz.prevAyahHintBtn}</span>
              </button>
            )}
            <button
              type="button"
              className="card-action-btn"
              onClick={() => onCompareRiwayat(v)}
            >
              <Languages size={14} />
              <span>{t.verse.compareRiwayatBtn}</span>
            </button>
          </div>
        </div>

        {canShowPrevHint && showPrevHint && prevVerse && (
          <div
            className="quiz-answer-reveal-box"
            style={{ marginBottom: '0.75rem', opacity: 0.92 }}
          >
            <div className="field-label">
              {t.quiz.prevAyahHintLabel}
              {(!hideSurahAyah || revealed.has('answer') || revealed.has('ref') || revealed.has('surah')) &&
                ` (${formatNumber(prevVerse.surah, lang)}:${formatNumber(prevVerse.ayah, lang)})`}
            </div>
            <div className="quran-text" dir="rtl" lang="ar">
              {prevVerse.text}
              <span className="ayah-end-ornament">﴿{toArabicDigits(prevVerse.ayah)}﴾</span>
            </div>
          </div>
        )}

        {quizType === 'guess_surah' && (
          <>
            <div className="quran-text quiz-verse-display" dir="rtl" lang="ar">
              {v.text}
            </div>

            <div className="quiz-reveal-pills">
              <button
                type="button"
                className={`quiz-answer-pill ${revealed.has('surah') ? 'revealed' : ''}`}
                onClick={() => toggleReveal('surah')}
              >
                {revealed.has('surah') ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>
                  {revealed.has('surah')
                    ? `${surahTitle} — ${formatNumber(v.surah, lang)}:${formatNumber(v.ayah, lang)}`
                    : t.quiz.revealSurah}
                </span>
              </button>

              <button
                type="button"
                className={`quiz-answer-pill ${revealed.has('page') ? 'revealed' : ''}`}
                onClick={() => toggleReveal('page')}
              >
                {revealed.has('page') ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>
                  {revealed.has('page')
                    ? `${pageLabel} · ${juzLabel} · ${hizbLabel}`
                    : t.quiz.revealPage}
                </span>
              </button>

              {cat && (
                <button
                  type="button"
                  className={`quiz-answer-pill ${revealed.has('cat') ? 'revealed' : ''}`}
                  onClick={() => toggleReveal('cat')}
                >
                  {revealed.has('cat') ? <EyeOff size={14} /> : <Eye size={14} />}
                  <span>
                    {revealed.has('cat')
                      ? getCategoryDisplayName(cat, lang)
                      : t.quiz.revealCategory}
                  </span>
                </button>
              )}
            </div>

            {revealed.has('cat') && currentCard.entry?.note.trim() && (
              <div className="quiz-note-box">
                <strong>{t.quiz.yourNoteLabel}</strong> {currentCard.entry.note}
              </div>
            )}

            {renderExtraContinuation(v.surah, v.ayah)}
          </>
        )}

        {quizType === 'guess_verse' && (
          <>
            {!hideSurahAyah || revealed.has('answer') || revealed.has('ref') ? (
              <div className="quiz-ref-hero">
                <span className="surah-ref-badge" style={{ fontSize: '1.05rem', padding: '0.4rem 0.95rem' }}>
                  {surahTitle} · {formatNumber(v.surah, lang)}:{formatNumber(v.ayah, lang)}
                </span>
                <span className="meta-pill gold">{pageLabel}</span>
                <span className="meta-pill">{juzLabel}</span>
                <span className="meta-pill">{hizbLabel}</span>
              </div>
            ) : (
              <div className="quiz-ref-hero">
                <button
                  type="button"
                  className="quiz-answer-pill"
                  onClick={() => toggleReveal('ref')}
                >
                  <Eye size={14} />
                  <span>{t.quiz.revealSurah}</span>
                </button>
              </div>
            )}

            {starterWordCount > 0 && !revealed.has('answer') && (
              <div className="quran-text quiz-starter-hint" dir="rtl" lang="ar">
                {tokens.slice(0, starterWordCount).join(' ')} ...
              </div>
            )}

            {renderQuizVoiceBar()}

            {revealed.has('answer') ? (
              <div className="quiz-answer-reveal-box">
                <div className="quran-text" dir="rtl" lang="ar">
                  {v.text}
                  <span className="ayah-end-ornament">﴿{toArabicDigits(v.ayah)}﴾</span>
                </div>
                {renderExtraContinuation(v.surah, v.ayah)}
                <button
                  type="button"
                  className="mini-btn"
                  style={{ marginTop: '0.65rem' }}
                  onClick={() => toggleReveal('answer')}
                >
                  <EyeOff size={13} />
                  <span>{t.quiz.hideAnswer}</span>
                </button>
              </div>
            ) : (
              renderPartialVoiceOrCover(v)
            )}
          </>
        )}

        {quizType === 'next_verse' && nextVerse && (
          <>
            <div className="quiz-ref-hero">
              <span className="surah-ref-badge">
                {surahTitle} · {formatNumber(v.surah, lang)}:{formatNumber(v.ayah, lang)}
              </span>
              <span className="meta-pill gold">{pageLabel}</span>
            </div>
            <div className="quran-text quiz-verse-display" dir="rtl" lang="ar">
              {v.text}
              <span className="ayah-end-ornament">﴿{toArabicDigits(v.ayah)}﴾</span>
            </div>

            {nextVerseHint !== 'none' && !revealed.has('answer') && (() => {
              const nt = tokenizeVerse(nextVerse.text).filter(isSearchableToken);
              if (nt.length === 0) return null;
              return (
                <div className="quran-text quiz-starter-hint" dir="rtl" lang="ar">
                  {nextVerseHint === 'first' ? `${nt[0]} ...` : `... ${nt[nt.length - 1]}`}
                </div>
              );
            })()}

            {renderQuizVoiceBar()}

            {revealed.has('answer') ? (
              <div className="quiz-answer-reveal-box">
                <div className="field-label">
                  {t.quiz.answerLabel} ({formatNumber(nextVerse.surah, lang)}:
                  {formatNumber(nextVerse.ayah, lang)})
                </div>
                <div className="quran-text" dir="rtl" lang="ar">
                  {nextVerse.text}
                  <span className="ayah-end-ornament">﴿{toArabicDigits(nextVerse.ayah)}﴾</span>
                </div>
                {renderExtraContinuation(nextVerse.surah, nextVerse.ayah)}
                <button
                  type="button"
                  className="mini-btn"
                  style={{ marginTop: '0.65rem' }}
                  onClick={() => toggleReveal('answer')}
                >
                  <EyeOff size={13} />
                  <span>{t.quiz.hideAnswer}</span>
                </button>
              </div>
            ) : (
              renderPartialVoiceOrCover(nextVerse)
            )}
          </>
        )}

        {quizType === 'prev_verse' && prevVerse && (
          <>
            {prevVerseHint !== 'none' && !revealed.has('answer') && (() => {
              const pt = tokenizeVerse(prevVerse.text).filter(isSearchableToken);
              if (pt.length === 0) return null;
              return (
                <div className="quran-text quiz-starter-hint" dir="rtl" lang="ar">
                  {prevVerseHint === 'first' ? `${pt[0]} ...` : `... ${pt[pt.length - 1]}`}
                </div>
              );
            })()}
            {renderQuizVoiceBar()}
            {revealed.has('answer') ? (
              <div className="quiz-answer-reveal-box" style={{ marginBottom: '0.85rem' }}>
                <div className="field-label">
                  {t.quiz.answerLabel} ({formatNumber(prevVerse.surah, lang)}:
                  {formatNumber(prevVerse.ayah, lang)})
                </div>
                <div className="quran-text" dir="rtl" lang="ar">
                  {prevVerse.text}
                  <span className="ayah-end-ornament">﴿{toArabicDigits(prevVerse.ayah)}﴾</span>
                </div>
                <button
                  type="button"
                  className="mini-btn"
                  style={{ marginTop: '0.65rem' }}
                  onClick={() => toggleReveal('answer')}
                >
                  <EyeOff size={13} />
                  <span>{t.quiz.hideAnswer}</span>
                </button>
              </div>
            ) : (
              renderPartialVoiceOrCover(prevVerse, '0.85rem')
            )}

            <div className="quiz-ref-hero">
              <span className="surah-ref-badge">
                {surahTitle} · {formatNumber(v.surah, lang)}:{formatNumber(v.ayah, lang)}
              </span>
              <span className="meta-pill gold">{pageLabel}</span>
            </div>
            <div className="quran-text quiz-verse-display" dir="rtl" lang="ar">
              {v.text}
              <span className="ayah-end-ornament">﴿{toArabicDigits(v.ayah)}﴾</span>
            </div>
            {revealed.has('answer') && renderExtraContinuation(v.surah, v.ayah)}
          </>
        )}

        <div className="quiz-footer-actions">
          <button type="button" className="icon-btn" onClick={handlePracticeAgain}>
            <RotateCcw size={15} />
            <span>{t.quiz.practiceAgainBtn}</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={() => drawNextCard(currentCard.key)}
          >
            <Shuffle size={15} />
            <span>{t.quiz.newCardBtn}</span>
          </button>

          <button type="button" className="icon-btn primary" onClick={handleGotIt}>
            <CheckCircle2 size={15} />
            <span>{t.quiz.knewItBtn}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <section className={`quiz-workspace ${focusMode ? 'is-focus-mode' : ''}`}>
      {focusMode ? (
        <div className="mushaf-focus-bar no-print">
          <button type="button" className="mini-btn" onClick={onExitFocusMode}>
            <SlidersHorizontal size={14} />
            <span>{t.mushaf.exitFocusBtn}</span>
          </button>
          <span className="mushaf-focus-label">
            {t.quiz.types[quizType]} · {formatNumber(knownCount, lang)}/{formatNumber(totalAnswered, lang)}
          </span>
          <span className="meta-pill gold">{formatNumber(accuracyPct, lang)}%</span>
        </div>
      ) : (
        <div className="notebook-top-card">
        <div className="notebook-top-row">
          <div>
            <h2 className="notebook-view-title">
              <GraduationCap size={22} style={{ color: 'var(--accent)' }} />
              <span>{t.quiz.title}</span>
            </h2>
            <p className="notebook-view-desc">{t.quiz.subtitle}</p>
          </div>

          <div className="quiz-stats-pills">
            <span className="status-chip ok">
              {formatTemplate(t.quiz.statsKnown, { count: formatNumber(knownCount, lang) })}
            </span>
            <span className="status-chip neutral">
              {formatTemplate(t.quiz.statsReview, { count: formatNumber(missedCount, lang) })}
            </span>
            <span className="meta-pill">
              {formatTemplate(t.quiz.statsAccuracy, { pct: formatNumber(accuracyPct, lang) })}
            </span>
            <span className="meta-pill gold">
              {formatTemplate(t.quiz.statsStreak, { count: formatNumber(streak, lang) })}
            </span>
            <span className="meta-pill gold">
              <Flame size={12} />
              {formatTemplate(t.quiz.statsDailyStreak, { days: formatNumber(dailyStreak, lang) })}
            </span>
          </div>
        </div>

        {/* Session Controls: Save Session & 1-click Reset Session */}
        <div className="quiz-session-actions-bar">
          <button
            type="button"
            className="icon-btn primary"
            disabled={totalAnswered === 0}
            onClick={handleSaveCurrentSession}
          >
            <Save size={14} />
            <span>{t.quiz.saveSessionBtn}</span>
          </button>
          <button
            type="button"
            className="icon-btn"
            disabled={totalAnswered === 0 && reviewQueue.length === 0}
            onClick={handleResetSession}
          >
            <RotateCcw size={14} />
            <span>{t.quiz.resetSessionBtn}</span>
          </button>
        </div>

        {/* Source & Mode Selector */}
        <div className="controls-grid" style={{ marginTop: '0.85rem' }}>
          <div className="control-group">
            <span className="group-label">{t.quiz.sourceLabel}</span>
            <button
              type="button"
              className={`pill-btn ${source === 'notebook' ? 'active' : ''}`}
              onClick={() => {
                setSource('notebook');
                setSelectedCatId('ALL');
              }}
            >
              {t.quiz.sourceNotebook} ({formatNumber(entries.length, lang)})
            </button>
            {showPreloadedNotebook && (
              <button
                type="button"
                className={`pill-btn ${source === 'preloaded' ? 'active' : ''}`}
                onClick={() => {
                  setSource('preloaded');
                  setSelectedCatId('ALL');
                }}
              >
                {t.quiz.sourcePreloaded} ({formatNumber(preloadedEntries.length, lang)})
              </button>
            )}
            <button
              type="button"
              className={`pill-btn ${source === 'quran' ? 'active' : ''}`}
              onClick={() => setSource('quran')}
            >
              {t.quiz.sourceQuran}
            </button>
          </div>

          <div className="control-group">
            <span className="group-label">{t.quiz.typeLabel}</span>
            {(
              ['guess_verse', 'next_verse', 'prev_verse', 'guess_surah'] as QuizType[]
            ).map((qt) => (
              <button
                key={qt}
                type="button"
                className={`pill-btn ${quizType === qt ? 'active' : ''}`}
                onClick={() => setQuizType(qt)}
              >
                {t.quiz.types[qt]}
              </button>
            ))}
          </div>

          {source === 'notebook' || source === 'preloaded' ? (
            <div className="control-group">
              <span className="group-label">{t.quiz.categoryFilter}</span>
              <select
                className="bulk-target-select"
                value={selectedCatId}
                onChange={(e) => setSelectedCatId(e.target.value)}
              >
                <option value="ALL">{t.quiz.allCategories}</option>
                {(source === 'preloaded' ? preloadedCategories : categories).map((c) => (
                  <option key={c.id} value={c.id}>
                    {getCategoryDisplayName(c, lang)}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="quiz-quran-scope-row">
              <div className="quiz-mini-range">
                <span>{t.browse.surahLabel}:</span>
                <select
                  className="range-input"
                  style={{ width: 'auto', maxWidth: '13rem' }}
                  value={surahNum ?? ''}
                  onChange={(e) => {
                    const next = e.target.value ? Number(e.target.value) : null;
                    setSurahNum(next);
                    if (next === null) {
                      setAyahFrom(null);
                      setAyahTo(null);
                    }
                  }}
                >
                  <option value="">{t.search.scopeAll}</option>
                  {(activeDataset?.surahs ?? []).map((s) => (
                    <option key={s.number} value={s.number}>
                      {formatNumber(s.number, lang)}. {lang === 'ar' ? s.nameAr : `${s.nameEn} · ${s.nameAr}`}
                    </option>
                  ))}
                </select>
              </div>
              {surahNum !== null && (
                <div className="quiz-mini-range">
                  <span>{t.quiz.verseRangeLabel}:</span>
                  <input
                    type="number"
                    className="range-input"
                    min={1}
                    max={surahMap.get(surahNum)?.ayahCount ?? 286}
                    placeholder={t.search.from}
                    value={ayahFrom ?? ''}
                    onChange={(e) =>
                      setAyahFrom(
                        parseBound(e.target.value, 1, surahMap.get(surahNum)?.ayahCount ?? 286),
                      )
                    }
                  />
                  <input
                    type="number"
                    className="range-input"
                    min={1}
                    max={surahMap.get(surahNum)?.ayahCount ?? 286}
                    placeholder={t.search.to}
                    value={ayahTo ?? ''}
                    onChange={(e) =>
                      setAyahTo(
                        parseBound(e.target.value, 1, surahMap.get(surahNum)?.ayahCount ?? 286),
                      )
                    }
                  />
                </div>
              )}
              <div className="quiz-mini-range">
                <span>{t.search.scopeJuz}:</span>
                <input
                  type="number"
                  className="range-input"
                  min={1}
                  max={30}
                  placeholder={t.search.from}
                  value={juzFrom ?? ''}
                  onChange={(e) => setJuzFrom(parseBound(e.target.value, 1, 30))}
                />
                <input
                  type="number"
                  className="range-input"
                  min={1}
                  max={30}
                  placeholder={t.search.to}
                  value={juzTo ?? ''}
                  onChange={(e) => setJuzTo(parseBound(e.target.value, 1, 30))}
                />
              </div>
              <div className="quiz-mini-range">
                <span>{t.search.scopeHizb}:</span>
                <input
                  type="number"
                  className="range-input"
                  min={1}
                  max={60}
                  placeholder={t.search.from}
                  value={hizbFrom ?? ''}
                  onChange={(e) => setHizbFrom(parseBound(e.target.value, 1, 60))}
                />
                <input
                  type="number"
                  className="range-input"
                  min={1}
                  max={60}
                  placeholder={t.search.to}
                  value={hizbTo ?? ''}
                  onChange={(e) => setHizbTo(parseBound(e.target.value, 1, 60))}
                />
              </div>
              <div className="quiz-mini-range">
                <span>{t.search.scopePage}:</span>
                <input
                  type="number"
                  className="range-input"
                  min={1}
                  max={604}
                  placeholder={t.search.from}
                  value={pageFrom ?? ''}
                  onChange={(e) => setPageFrom(parseBound(e.target.value, 1, 604))}
                />
                <input
                  type="number"
                  className="range-input"
                  min={1}
                  max={604}
                  placeholder={t.search.to}
                  value={pageTo ?? ''}
                  onChange={(e) => setPageTo(parseBound(e.target.value, 1, 604))}
                />
              </div>
            </div>
          )}

          {/* Starter Hint selector for Recite Verse: None | 1st Word | 2 Words | 3 Words + Hide Surah & Ayah */}
          {quizType === 'guess_verse' && (
            <div className="control-group">
              <span className="group-label">{t.quiz.starterHintLabel}</span>
              {(
                [
                  { id: 'none', label: t.quiz.starterNone },
                  { id: 'one', label: t.quiz.starterOneWord },
                  { id: 'two', label: t.quiz.starterTwoWords },
                  { id: 'three', label: t.quiz.starterThreeWords },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`pill-btn ${starterHint === opt.id ? 'active' : ''}`}
                  onClick={() => {
                    setStarterHint(opt.id);
                    if (opt.id === 'none') setHideSurahAyah(false);
                  }}
                >
                  {opt.label}
                </button>
              ))}
              <button
                type="button"
                className={`pill-btn ${hideSurahAyah ? 'active' : ''}`}
                onClick={() => {
                  const next = !hideSurahAyah;
                  setHideSurahAyah(next);
                  if (next && starterHint === 'none') setStarterHint('three');
                }}
              >
                {hideSurahAyah ? <EyeOff size={13} /> : <Eye size={13} />}
                <span>{t.quiz.hideSurahAyah}</span>
              </button>
            </div>
          )}

          {/* First / Last Word Hint selector for Continue Next Verse & Find Previous Verse (auto-saved as default!) */}
          {(quizType === 'next_verse' || quizType === 'prev_verse') && (
            <div className="control-group">
              <span className="group-label">{t.quiz.starterHintLabel}</span>
              {(
                [
                  { id: 'none', label: t.quiz.starterNone },
                  { id: 'first', label: t.quiz.hintFirstWord },
                  { id: 'last', label: t.quiz.hintLastWord },
                ] as const
              ).map((opt) => {
                const activeVal = quizType === 'next_verse' ? nextVerseHint : prevVerseHint;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`pill-btn ${activeVal === opt.id ? 'active' : ''}`}
                    onClick={() => {
                      if (quizType === 'next_verse') setNextVerseHint(opt.id);
                      else setPrevVerseHint(opt.id);
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      )}

      {renderCardContent()}

      {/* Saved Quiz Sessions History (hidden in Focus Mode so only the active quiz verse shows) */}
      {!focusMode && (
      <div className="notebook-top-card">
        <div className="notebook-top-row" style={{ marginBottom: '0.65rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.98rem' }}>{t.quiz.historyTitle}</h3>
          {sessions.length > 0 && (
            <button
              type="button"
              className="card-action-btn danger-hover"
              onClick={() => {
                if (window.confirm(t.quiz.clearHistoryConfirm)) void onClearSessions();
              }}
            >
              <Trash2 size={13} />
              <span>{t.quiz.clearHistoryBtn}</span>
            </button>
          )}
        </div>

        {sessions.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            {t.quiz.historyEmpty}
          </p>
        ) : (
          <div className="quiz-history-list">
            {sessions.map((s) => {
              const dt = new Date(s.timestamp);
              const locale =
                lang === 'ar'
                  ? 'ar-SA'
                  : lang === 'de'
                    ? 'de-DE'
                    : lang === 'fr'
                      ? 'fr-FR'
                      : lang === 'tr'
                        ? 'tr-TR'
                        : lang === 'id'
                          ? 'id-ID'
                          : lang === 'ur'
                            ? 'ur-PK'
                            : 'en-US';
              const dateStr = dt.toLocaleDateString(locale, {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              });
              const timeStr = dt.toLocaleTimeString(locale, {
                hour: '2-digit',
                minute: '2-digit',
              });
              const typeName = t.quiz.types[s.quizType as QuizType] ?? s.quizType;
              const isExpanded = expandedSessionId === s.id;
              const itemsList = s.items ?? [];

              return (
                <div key={s.id} className="quiz-history-card">
                  <div
                    className="quiz-history-row clickable"
                    role="button"
                    tabIndex={0}
                    onClick={() => setExpandedSessionId(isExpanded ? null : s.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setExpandedSessionId(isExpanded ? null : s.id);
                      }
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                        {dateStr} · {timeStr}{' '}
                        <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                          (
                          {s.source === 'notebook'
                            ? t.quiz.sourceNotebook
                            : s.source === 'preloaded'
                              ? t.quiz.sourcePreloaded
                              : t.quiz.sourceQuran}
                          {s.categoryLabel ? ` · ${s.categoryLabel}` : ''})
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--text-secondary)',
                          marginTop: '0.15rem',
                        }}
                      >
                        {typeName}
                      </div>
                    </div>

                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}
                    >
                      <span className="status-chip ok">
                        {formatNumber(s.knownCount, lang)}/{formatNumber(s.totalAnswered, lang)}
                      </span>
                      <span className="meta-pill gold">{formatNumber(s.accuracyPct, lang)}%</span>
                      <span className="tiny-icon-btn" aria-hidden="true">
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </span>
                      <button
                        type="button"
                        className="tiny-icon-btn danger"
                        onClick={(e) => {
                          e.stopPropagation();
                          void onDeleteSession(s.id);
                        }}
                        aria-label={t.notebook.removeEntry}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="quiz-session-details">
                      {itemsList.length === 0 ? (
                        <div className="quiz-detail-empty">{t.quiz.sessionNoDetails}</div>
                      ) : (
                        itemsList.map((it, idx) => {
                          const sm = surahMap.get(it.surah);
                          const liveCat = it.categoryId ? categoryMap.get(it.categoryId) : undefined;
                          const catLabel = liveCat
                            ? getCategoryDisplayName(liveCat, lang)
                            : it.categoryLabel;
                          const itemMode =
                            t.quiz.types[it.quizType as QuizType] ?? it.quizType;
                          return (
                            <div
                              key={`${it.surah}:${it.ayah}:${idx}`}
                              className={`quiz-detail-item ${it.outcome}`}
                            >
                              <div className="quiz-detail-meta">
                                <span
                                  className={`status-chip ${it.outcome === 'known' ? 'ok' : 'diff-alert'}`}
                                >
                                  {it.outcome === 'known' ? (
                                    <CheckCircle2 size={12} />
                                  ) : (
                                    <XCircle size={12} />
                                  )}
                                  <span>
                                    {it.outcome === 'known'
                                      ? t.quiz.outcomeCorrect
                                      : t.quiz.outcomeMissed}
                                  </span>
                                </span>
                                <span className="surah-ref-badge">
                                  {sm
                                    ? lang === 'ar'
                                      ? `سورة ${sm.nameAr}`
                                      : `${sm.nameEn}`
                                    : it.surah}{' '}
                                  {formatNumber(it.surah, lang)}:{formatNumber(it.ayah, lang)}
                                </span>
                                {catLabel && <span className="meta-pill">{catLabel}</span>}
                                <span className="meta-pill" style={{ opacity: 0.85 }}>
                                  {itemMode}
                                </span>
                              </div>
                              <div
                                className="quran-text quiz-detail-verse"
                                dir="rtl"
                                lang="ar"
                              >
                                {it.verseText}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}
    </section>
  );
}
