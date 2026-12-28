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
  matchSpokenSurahName,
  tokenizeSpokenArabic,
  useVoiceReveal,
} from '../services/voiceReveal';

type QuizSource = 'notebook' | 'preloaded' | 'quran';
type QuizType = 'guess_verse' | 'next_verse' | 'prev_verse' | 'guess_surah' | 'surah_order';
type SurahOrderSubMode = 'num_to_name' | 'name_to_num' | 'chain_next';
type StarterHintMode = 'none' | 'one' | 'two' | 'three';
type NextPrevHintMode = 'none' | 'first' | 'last';

const QUIZ_HINT_PREFS_KEY = 'tathbit_quiz_hint_prefs_v1';
const QUIZ_STATE_KEY = 'tathbit_quiz_state_v2';

interface SavedQuizHintPrefs {
  starterHint: StarterHintMode;
  hideSurahAyah: boolean;
  nextVerseHint: NextPrevHintMode;
  prevVerseHint: NextPrevHintMode;
  continueVoiceChain: boolean;
}

interface SavedQuizState extends SavedQuizHintPrefs {
  source?: QuizSource;
  quizType: QuizType;
  selectedCatId: string;
  surahFrom: number | null;
  surahTo: number | null;
  ayahFrom: number | null;
  ayahTo: number | null;
  juzFrom: number | null;
  juzTo: number | null;
  hizbFrom: number | null;
  hizbTo: number | null;
  pageFrom: number | null;
  pageTo: number | null;
  surahOrderFrom: number;
  surahOrderTo: number;
  surahSubMode: SurahOrderSubMode;
  surahOrderRandom: boolean;
  surahChainStart: number;
  activeSurahNum?: number;
}

function clampIntOrNull(val: unknown, min: number, max: number): number | null {
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  const n = Math.trunc(val);
  return n >= min && n <= max ? n : null;
}

function loadSavedQuizState(): SavedQuizState {
  const defaults: SavedQuizState = {
    source: undefined,
    quizType: 'guess_verse',
    selectedCatId: 'ALL',
    surahFrom: null,
    surahTo: null,
    ayahFrom: null,
    ayahTo: null,
    juzFrom: null,
    juzTo: null,
    hizbFrom: null,
    hizbTo: null,
    pageFrom: null,
    pageTo: null,
    starterHint: 'three',
    hideSurahAyah: true,
    nextVerseHint: 'none',
    prevVerseHint: 'none',
    continueVoiceChain: false,
    surahOrderFrom: 1,
    surahOrderTo: 114,
    surahSubMode: 'num_to_name',
    surahOrderRandom: false,
    surahChainStart: 1,
  };
  try {
    const rawV2 = localStorage.getItem(QUIZ_STATE_KEY);
    const rawV1 = localStorage.getItem(QUIZ_HINT_PREFS_KEY);
    const parsed = (
      rawV2 ? JSON.parse(rawV2) : rawV1 ? JSON.parse(rawV1) : {}
    ) as Partial<SavedQuizState>;

    const validSource: QuizSource | undefined =
      parsed.source === 'notebook' || parsed.source === 'preloaded' || parsed.source === 'quran'
        ? parsed.source
        : undefined;
    const validQuizType: QuizType =
      parsed.quizType === 'guess_verse' ||
      parsed.quizType === 'next_verse' ||
      parsed.quizType === 'prev_verse' ||
      parsed.quizType === 'guess_surah' ||
      parsed.quizType === 'surah_order'
        ? parsed.quizType
        : defaults.quizType;
    const validStarter: StarterHintMode =
      parsed.starterHint === 'none' ||
      parsed.starterHint === 'one' ||
      parsed.starterHint === 'two' ||
      parsed.starterHint === 'three'
        ? parsed.starterHint
        : defaults.starterHint;
    const validNext: NextPrevHintMode =
      parsed.nextVerseHint === 'none' ||
      parsed.nextVerseHint === 'first' ||
      parsed.nextVerseHint === 'last'
        ? parsed.nextVerseHint
        : defaults.nextVerseHint;
    const validPrev: NextPrevHintMode =
      parsed.prevVerseHint === 'none' ||
      parsed.prevVerseHint === 'first' ||
      parsed.prevVerseHint === 'last'
        ? parsed.prevVerseHint
        : defaults.prevVerseHint;
    const validSubMode: SurahOrderSubMode =
      parsed.surahSubMode === 'num_to_name' ||
      parsed.surahSubMode === 'name_to_num' ||
      parsed.surahSubMode === 'chain_next'
        ? parsed.surahSubMode
        : defaults.surahSubMode;

    const orderFrom = clampIntOrNull(parsed.surahOrderFrom, 1, 114) ?? 1;
    const orderTo = Math.max(orderFrom, clampIntOrNull(parsed.surahOrderTo, 1, 114) ?? 114);
    const chainStart = Math.min(
      orderTo,
      Math.max(orderFrom, clampIntOrNull(parsed.surahChainStart, 1, 114) ?? orderFrom),
    );
    const activeSurah = clampIntOrNull(parsed.activeSurahNum, orderFrom, orderTo) ?? undefined;

    return {
      source: validSource,
      quizType: validQuizType,
      selectedCatId: typeof parsed.selectedCatId === 'string' ? parsed.selectedCatId : 'ALL',
      surahFrom: clampIntOrNull(parsed.surahFrom, 1, 114),
      surahTo: clampIntOrNull(parsed.surahTo, 1, 114),
      ayahFrom: clampIntOrNull(parsed.ayahFrom, 1, 286),
      ayahTo: clampIntOrNull(parsed.ayahTo, 1, 286),
      juzFrom: clampIntOrNull(parsed.juzFrom, 1, 30),
      juzTo: clampIntOrNull(parsed.juzTo, 1, 30),
      hizbFrom: clampIntOrNull(parsed.hizbFrom, 1, 60),
      hizbTo: clampIntOrNull(parsed.hizbTo, 1, 60),
      pageFrom: clampIntOrNull(parsed.pageFrom, 1, 604),
      pageTo: clampIntOrNull(parsed.pageTo, 1, 604),
      starterHint: validStarter,
      hideSurahAyah:
        typeof parsed.hideSurahAyah === 'boolean' ? parsed.hideSurahAyah : defaults.hideSurahAyah,
      nextVerseHint: validNext,
      prevVerseHint: validPrev,
      continueVoiceChain:
        typeof parsed.continueVoiceChain === 'boolean'
          ? parsed.continueVoiceChain
          : defaults.continueVoiceChain,
      surahOrderFrom: orderFrom,
      surahOrderTo: orderTo,
      surahSubMode: validSubMode,
      surahOrderRandom: Boolean(parsed.surahOrderRandom),
      surahChainStart: chainStart,
      activeSurahNum: activeSurah,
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
  const [initialSaved] = useState<SavedQuizState>(() => loadSavedQuizState());
  const [source, setSource] = useState<QuizSource>(() => {
    if (initialSaved.source) {
      if (initialSaved.source === 'preloaded' && !showPreloadedNotebook) {
        return entries.length > 0 ? 'notebook' : 'quran';
      }
      return initialSaved.source;
    }
    return entries.length > 0 ? 'notebook' : 'quran';
  });
  const [quizType, setQuizType] = useState<QuizType>(() => initialSaved.quizType);
  const [selectedCatId, setSelectedCatId] = useState<string>(() => initialSaved.selectedCatId);

  const [juzFrom, setJuzFrom] = useState<number | null>(() => initialSaved.juzFrom);
  const [juzTo, setJuzTo] = useState<number | null>(() => initialSaved.juzTo);
  const [hizbFrom, setHizbFrom] = useState<number | null>(() => initialSaved.hizbFrom);
  const [hizbTo, setHizbTo] = useState<number | null>(() => initialSaved.hizbTo);
  const [pageFrom, setPageFrom] = useState<number | null>(() => initialSaved.pageFrom);
  const [pageTo, setPageTo] = useState<number | null>(() => initialSaved.pageTo);
  const [surahFrom, setSurahFrom] = useState<number | null>(() => initialSaved.surahFrom);
  const [surahTo, setSurahTo] = useState<number | null>(() => initialSaved.surahTo);
  const [ayahFrom, setAyahFrom] = useState<number | null>(() => initialSaved.ayahFrom);
  const [ayahTo, setAyahTo] = useState<number | null>(() => initialSaved.ayahTo);
  const [starterHint, setStarterHint] = useState<StarterHintMode>(initialSaved.starterHint);
  const [hideSurahAyah, setHideSurahAyah] = useState<boolean>(initialSaved.hideSurahAyah);
  const [nextVerseHint, setNextVerseHint] = useState<NextPrevHintMode>(initialSaved.nextVerseHint);
  const [prevVerseHint, setPrevVerseHint] = useState<NextPrevHintMode>(initialSaved.prevVerseHint);
  const [continueVoiceChain, setContinueVoiceChain] = useState<boolean>(
    initialSaved.continueVoiceChain,
  );
  const [showPrevHint, setShowPrevHint] = useState(false);
  const [extraAfterCount, setExtraAfterCount] = useState(0);

  // Continuous voice chaining state (forward in guess_verse/next_verse, backward in prev_verse)
  const [completedChainVerses, setCompletedChainVerses] = useState<QuranVerse[]>([]);
  const [activeChainVerse, setActiveChainVerse] = useState<QuranVerse | null>(null);

  // 5th Quiz Mode: Surah Order & Numbers state (restored from last session!)
  const [surahOrderFrom, setSurahOrderFrom] = useState<number>(() => initialSaved.surahOrderFrom);
  const [surahOrderTo, setSurahOrderTo] = useState<number>(() => initialSaved.surahOrderTo);
  const [surahSubMode, setSurahSubMode] = useState<SurahOrderSubMode>(
    () => initialSaved.surahSubMode,
  );
  const [surahOrderRandom, setSurahOrderRandom] = useState<boolean>(
    () => initialSaved.surahOrderRandom,
  );
  const [surahChainStart, setSurahChainStart] = useState<number>(() => initialSaved.surahChainStart);
  const [activeSurahNum, setActiveSurahNum] = useState<number>(
    () => initialSaved.activeSurahNum ?? initialSaved.surahOrderFrom,
  );
  const [surahAnswerRevealed, setSurahAnswerRevealed] = useState<boolean>(false);
  const [surahNumberInput, setSurahNumberInput] = useState<string>('');
  const [surahInputFeedback, setSurahInputFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [surahChainTrail, setSurahChainTrail] = useState<number[]>([]);
  const surahOrderHydratedRef = useRef<boolean>(false);

  // Persist ALL Quiz settings & last active state across app reloads
  useEffect(() => {
    try {
      const fullState: SavedQuizState = {
        source,
        quizType,
        selectedCatId,
        surahFrom,
        surahTo,
        ayahFrom,
        ayahTo,
        juzFrom,
        juzTo,
        hizbFrom,
        hizbTo,
        pageFrom,
        pageTo,
        starterHint,
        hideSurahAyah,
        nextVerseHint,
        prevVerseHint,
        continueVoiceChain,
        surahOrderFrom,
        surahOrderTo,
        surahSubMode,
        surahOrderRandom,
        surahChainStart,
        activeSurahNum,
      };
      localStorage.setItem(QUIZ_STATE_KEY, JSON.stringify(fullState));
      const hintMirror: SavedQuizHintPrefs = {
        starterHint,
        hideSurahAyah,
        nextVerseHint,
        prevVerseHint,
        continueVoiceChain,
      };
      localStorage.setItem(QUIZ_HINT_PREFS_KEY, JSON.stringify(hintMirror));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    source,
    quizType,
    selectedCatId,
    surahFrom,
    surahTo,
    ayahFrom,
    ayahTo,
    juzFrom,
    juzTo,
    hizbFrom,
    hizbTo,
    pageFrom,
    pageTo,
    starterHint,
    hideSurahAyah,
    nextVerseHint,
    prevVerseHint,
    continueVoiceChain,
    surahOrderFrom,
    surahOrderTo,
    surahSubMode,
    surahOrderRandom,
    surahChainStart,
    activeSurahNum,
  ]);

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

  const getAdjacentVerse = useCallback(
    (anchor: QuranVerse | null, delta: 1 | -1): QuranVerse | null => {
      if (!anchor || !activeDataset) return null;
      const idx = verseIndexMap.get(`${anchor.surah}:${anchor.ayah}`);
      if (idx === undefined) return null;
      const targetIdx = idx + delta;
      if (targetIdx < 0 || targetIdx >= activeDataset.verses.length) return null;
      return activeDataset.verses[targetIdx];
    },
    [activeDataset, verseIndexMap],
  );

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

  // Surah voice target (enabled in num_to_name and chain_next; strictly disabled in name_to_num!)
  const surahVoiceTargetNum = useMemo<number | null>(() => {
    if (quizType !== 'surah_order') return null;
    if (surahSubMode === 'num_to_name') return activeSurahNum;
    if (surahSubMode === 'chain_next') {
      const limit = surahOrderRandom ? Math.min(114, Math.max(surahOrderTo, activeSurahNum + 1)) : surahOrderTo;
      return activeSurahNum < limit && activeSurahNum < 114 ? activeSurahNum + 1 : null;
    }
    return null;
  }, [quizType, surahSubMode, surahOrderRandom, activeSurahNum, surahOrderTo]);

  // Keep microphone allowed continuously across cards (including Guess Surah and Surah Order A/C)
  const voiceQuizAllowed =
    (Boolean(activeVoiceTargetVerse) &&
      (quizType === 'guess_verse' || quizType === 'next_verse' || quizType === 'prev_verse')) ||
    (quizType === 'guess_surah' && Boolean(currentCard)) ||
    (quizType === 'surah_order' && surahVoiceTargetNum !== null);

  const quizTypeRef = useRef<QuizType>(quizType);
  quizTypeRef.current = quizType;
  const currentCardRef = useRef<QuizCandidate | null>(currentCard);
  currentCardRef.current = currentCard;
  const surahPillRevealedRef = useRef<boolean>(revealed.has('surah'));
  surahPillRevealedRef.current = revealed.has('surah');
  const quizVoiceTargetRef = useRef<QuranVerse | null>(activeVoiceTargetVerse);
  quizVoiceTargetRef.current = activeVoiceTargetVerse;
  const quizStarterSkipRef = useRef<number>(quizStarterSkipCount);
  quizStarterSkipRef.current = quizStarterSkipCount;
  const answerRevealedRef = useRef<boolean>(revealed.has('answer'));
  answerRevealedRef.current = revealed.has('answer');
  const continueVoiceChainRef = useRef<boolean>(continueVoiceChain);
  continueVoiceChainRef.current = continueVoiceChain;
  const activeChainVerseRef = useRef<QuranVerse | null>(activeChainVerse);
  activeChainVerseRef.current = activeChainVerse;
  const getAdjacentVerseRef = useRef(getAdjacentVerse);
  getAdjacentVerseRef.current = getAdjacentVerse;
  const surahVoiceTargetNumRef = useRef<number | null>(surahVoiceTargetNum);
  surahVoiceTargetNumRef.current = surahVoiceTargetNum;
  const surahSubModeRef = useRef<SurahOrderSubMode>(surahSubMode);
  surahSubModeRef.current = surahSubMode;
  const surahOrderRandomRef = useRef<boolean>(surahOrderRandom);
  surahOrderRandomRef.current = surahOrderRandom;
  const surahAnswerRevealedRef = useRef<boolean>(surahAnswerRevealed);
  surahAnswerRevealedRef.current = surahAnswerRevealed;
  const surahMapRef = useRef(surahMap);
  surahMapRef.current = surahMap;
  const quizVoiceResetRef = useRef<() => void>(() => {});

  const quizVoice = useVoiceReveal({
    enabled: voiceQuizAllowed,
    transcriptMode: 'full',
    onSessionStart: () => {
      setVoiceFeedback('none');
    },
    onTranscript: (text, isFinal) => {
      // Mode 4: Verse -> Guess Surah by Voice (checks ONLY Surah name and reveals Surah pill!)
      if (quizTypeRef.current === 'guess_surah') {
        if (surahPillRevealedRef.current) return;
        const card = currentCardRef.current;
        if (!card) return;
        const sm = surahMapRef.current.get(card.surah);
        if (!sm) return;
        if (matchSpokenSurahName(text, sm.number, sm.nameAr)) {
          setRevealed((prev) => {
            const next = new Set(prev);
            next.add('surah');
            return next;
          });
          setVoiceFeedback('matched');
        } else if (isFinal && tokenizeSpokenArabic(text).length >= 1) {
          setVoiceFeedback('not-close');
        }
        return;
      }

      // Mode 5: Surah Order & Numbers voice checking (num_to_name & chain_next only!)
      if (quizTypeRef.current === 'surah_order') {
        const targetNum = surahVoiceTargetNumRef.current;
        if (!targetNum) return;
        if (
          (surahSubModeRef.current === 'num_to_name' || surahOrderRandomRef.current) &&
          surahAnswerRevealedRef.current
        ) {
          return;
        }
        const sm = surahMapRef.current.get(targetNum);
        if (!sm) return;

        if (matchSpokenSurahName(text, sm.number, sm.nameAr)) {
          if (surahSubModeRef.current === 'chain_next' && !surahOrderRandomRef.current) {
            // Sequential chain: advance immediately to the recited Surah so the user can keep reciting hands-free!
            setSurahChainTrail((prev) => [...prev.slice(-7), targetNum]);
            setActiveSurahNum(targetNum);
            setSurahAnswerRevealed(false);
            setKnownCount((c) => c + 1);
            setStreak((s) => s + 1);
            setSessionItems((prev) => [
              ...prev,
              {
                surah: sm.number,
                ayah: 1,
                verseText: `سورة ${sm.nameAr}`,
                quizType: 'surah_order',
                outcome: 'known',
                timestamp: Date.now(),
              },
            ]);
            setVoiceFeedback('matched');
            quizVoiceResetRef.current();
          } else {
            // num_to_name OR Random single-step Next Surah: reveal the answer & show matched!
            setSurahAnswerRevealed(true);
            setVoiceFeedback('matched');
          }
        } else if (isFinal && tokenizeSpokenArabic(text).length >= 1) {
          setVoiceFeedback('not-close');
        }
        return;
      }

      // Modes 1, 2, 3: Primary target verse OR active chained verse (when continuous voice chaining is enabled)
      const isChaining =
        answerRevealedRef.current &&
        continueVoiceChainRef.current &&
        Boolean(activeChainVerseRef.current);

      if (answerRevealedRef.current && !isChaining) return;

      const target = isChaining ? activeChainVerseRef.current : quizVoiceTargetRef.current;
      if (!target) return;
      const skipCount = isChaining ? 0 : quizStarterSkipRef.current;

      const evalRes = evaluateQuizVoiceRecitation(text, target, skipCount);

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
        const delta: 1 | -1 = quizTypeRef.current === 'prev_verse' ? -1 : 1;
        if (!isChaining) {
          setRevealed((prev) => {
            const next = new Set(prev);
            next.add('answer');
            return next;
          });
          if (continueVoiceChainRef.current) {
            const nextHidden = getAdjacentVerseRef.current(target, delta);
            setActiveChainVerse(nextHidden);
            setVoiceRevealedIndices(new Set());
            quizVoiceResetRef.current();
          }
          setVoiceFeedback('matched');
        } else {
          // Chained verse matched! Commit it and queue the next (or previous) hidden verse seamlessly
          setCompletedChainVerses((prev) => [...prev, target]);
          const nextHidden = getAdjacentVerseRef.current(target, delta);
          setActiveChainVerse(nextHidden);
          setVoiceRevealedIndices(new Set());
          setVoiceFeedback('matched');
          quizVoiceResetRef.current();
        }
      } else if (isFinal && tokenizeSpokenArabic(text).length >= 2) {
        setVoiceFeedback('not-close');
      }
    },
  });
  quizVoiceResetRef.current = quizVoice.resetSession;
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
      const sLo =
        surahFrom !== null && surahTo !== null
          ? Math.min(surahFrom, surahTo)
          : surahFrom;
      const sHi =
        surahFrom !== null && surahTo !== null
          ? Math.max(surahFrom, surahTo)
          : surahTo !== null
            ? surahTo
            : surahFrom;
      const singleSurahActive =
        surahFrom !== null && (surahTo === null || surahTo === surahFrom);
      for (const v of activeDataset.verses) {
        if (sLo !== null && v.surah < sLo) continue;
        if (sHi !== null && v.surah > sHi) continue;
        if (singleSurahActive && ayahFrom !== null && v.ayah < ayahFrom) continue;
        if (singleSurahActive && ayahTo !== null && v.ayah > ayahTo) continue;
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
    surahFrom,
    surahTo,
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
      setCompletedChainVerses([]);
      setActiveChainVerse(null);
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

  // Surah Order & Numbers helpers
  const drawNextSurahCard = useCallback(
    (avoidNum?: number) => {
      const lo = Math.max(1, Math.min(surahOrderFrom, surahOrderTo));
      const hi = Math.min(114, Math.max(surahOrderFrom, surahOrderTo));
      quizVoiceResetRef.current();
      setVoiceFeedback('none');
      setSurahAnswerRevealed(false);
      setSurahNumberInput('');
      setSurahInputFeedback('none');

      if (surahSubMode === 'chain_next') {
        setSurahChainTrail([]);
        if (surahOrderRandom) {
          // Pure Random single-step mode: pick ONE random Surah S where S+1 exists inside [lo, hi]
          const maxAnchor = hi > lo ? Math.min(113, hi - 1) : Math.min(113, lo);
          const minAnchor = Math.min(lo, maxAnchor);
          const span = maxAnchor - minAnchor + 1;
          if (span <= 1) {
            setActiveSurahNum(minAnchor);
          } else {
            let pick = minAnchor + Math.floor(Math.random() * span);
            if (avoidNum !== undefined && pick === avoidNum) {
              pick = minAnchor + ((pick - minAnchor + 1) % span);
            }
            setActiveSurahNum(pick);
          }
          return;
        }
        const clampedStart = Math.max(lo, Math.min(hi, surahChainStart));
        setActiveSurahNum(clampedStart);
        return;
      }

      if (surahOrderRandom) {
        const span = hi - lo + 1;
        if (span <= 1) {
          setActiveSurahNum(lo);
        } else {
          let pick = lo + Math.floor(Math.random() * span);
          if (avoidNum !== undefined && pick === avoidNum) {
            pick = lo + ((pick - lo + 1) % span);
          }
          setActiveSurahNum(pick);
        }
      } else {
        if (avoidNum === undefined || avoidNum < lo || avoidNum >= hi) {
          setActiveSurahNum(lo);
        } else {
          setActiveSurahNum(avoidNum + 1);
        }
      }
    },
    [surahOrderFrom, surahOrderTo, surahSubMode, surahOrderRandom, surahChainStart],
  );

  useEffect(() => {
    if (quizType === 'surah_order') {
      if (!surahOrderHydratedRef.current) {
        surahOrderHydratedRef.current = true;
        // Preserve restored activeSurahNum on first load if valid for current range
        if (
          initialSaved.activeSurahNum !== undefined &&
          initialSaved.activeSurahNum >= surahOrderFrom &&
          initialSaved.activeSurahNum <= surahOrderTo &&
          !(surahSubMode === 'chain_next' && surahOrderRandom && initialSaved.activeSurahNum >= 114)
        ) {
          return;
        }
      }
      drawNextSurahCard();
    } else {
      surahOrderHydratedRef.current = true;
      drawNextCard();
    }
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
    surahFrom,
    surahTo,
    ayahFrom,
    ayahTo,
    surahOrderFrom,
    surahOrderTo,
    surahSubMode,
    surahOrderRandom,
    surahChainStart,
    activeDataset?.meta.id,
  ]);

  // Keep continuous voice chaining synced if the user toggles the checkbox mid-card
  useEffect(() => {
    if (quizType !== 'guess_verse' && quizType !== 'next_verse' && quizType !== 'prev_verse') {
      return;
    }
    if (!continueVoiceChain) {
      setActiveChainVerse(null);
      return;
    }
    if (revealed.has('answer') && !activeChainVerse && activeVoiceTargetVerse) {
      const delta: 1 | -1 = quizType === 'prev_verse' ? -1 : 1;
      const lastAnchor =
        completedChainVerses.length > 0
          ? completedChainVerses[completedChainVerses.length - 1]
          : activeVoiceTargetVerse;
      const nextHidden = getAdjacentVerse(lastAnchor, delta);
      if (nextHidden) {
        setActiveChainVerse(nextHidden);
        setVoiceRevealedIndices(new Set());
        quizVoiceResetRef.current();
      }
    }
  }, [
    continueVoiceChain,
    revealed,
    activeChainVerse,
    activeVoiceTargetVerse,
    completedChainVerses,
    quizType,
    getAdjacentVerse,
  ]);

  const toggleReveal = (key: string) => {
    if (key === 'answer') {
      setVoiceFeedback('none');
      setVoiceRevealedIndices(new Set());
    }
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
        if (key === 'answer') {
          setCompletedChainVerses([]);
          setActiveChainVerse(null);
        }
      } else {
        next.add(key);
        if (key === 'answer' && continueVoiceChain && activeVoiceTargetVerse) {
          const delta: 1 | -1 = quizType === 'prev_verse' ? -1 : 1;
          setActiveChainVerse(getAdjacentVerse(activeVoiceTargetVerse, delta));
          quizVoiceResetRef.current();
        }
      }
      return next;
    });
  };

  const revealActiveChainVerseManually = () => {
    if (!activeChainVerse) return;
    const delta: 1 | -1 = quizType === 'prev_verse' ? -1 : 1;
    const revealedNow = activeChainVerse;
    setCompletedChainVerses((prev) => [...prev, revealedNow]);
    setVoiceRevealedIndices(new Set());
    setVoiceFeedback('none');
    quizVoiceResetRef.current();
    if (continueVoiceChain) {
      setActiveChainVerse(getAdjacentVerse(revealedNow, delta));
    } else {
      setActiveChainVerse(null);
    }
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

  const handleSurahOrderOutcome = (outcome: 'known' | 'missed') => {
    const targetNum =
      surahSubMode === 'chain_next'
        ? Math.min(surahOrderTo, activeSurahNum + 1)
        : activeSurahNum;
    const sm = surahMap.get(targetNum);
    if (sm) {
      setSessionItems((prev) => [
        ...prev,
        {
          surah: sm.number,
          ayah: 1,
          verseText: `سورة ${sm.nameAr}`,
          quizType: 'surah_order',
          outcome,
          timestamp: Date.now(),
        },
      ]);
    }
    if (outcome === 'known') {
      setKnownCount((c) => c + 1);
      setStreak((s) => s + 1);
    } else {
      setMissedCount((c) => c + 1);
      setStreak(0);
    }

    if (surahSubMode === 'chain_next' && !surahOrderRandom) {
      if (activeSurahNum < surahOrderTo) {
        const nextNum = activeSurahNum + 1;
        setSurahChainTrail((prev) => [...prev.slice(-7), nextNum]);
        setActiveSurahNum(nextNum);
        setSurahAnswerRevealed(false);
        setVoiceFeedback('none');
        quizVoiceResetRef.current();
      } else {
        drawNextSurahCard();
      }
    } else {
      drawNextSurahCard(activeSurahNum);
    }
  };

  const handleGotIt = () => {
    if (quizType === 'surah_order') {
      handleSurahOrderOutcome('known');
      return;
    }
    if (!currentCard) return;
    recordAttempt(currentCard, 'known');
    setKnownCount((c) => c + 1);
    setStreak((s) => s + 1);
    setReviewQueue((q) => q.filter((item) => item.key !== currentCard.key));
    drawNextCard(currentCard.key);
  };

  const handlePracticeAgain = () => {
    if (quizType === 'surah_order') {
      handleSurahOrderOutcome('missed');
      return;
    }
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
    setCompletedChainVerses([]);
    setActiveChainVerse(null);
    setShowPrevHint(false);
    setExtraAfterCount(0);
    if (quizType === 'surah_order') {
      drawNextSurahCard();
    } else {
      drawNextCard();
    }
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

  const renderSurahOrderCard = () => {
    const activeSurah = surahMap.get(activeSurahNum);
    if (!activeSurah) {
      return (
        <div className="state-card">
          <GraduationCap size={34} style={{ color: 'var(--text-muted)' }} />
          <p>{t.quiz.noQuranVerses}</p>
        </div>
      );
    }

    const nextInChain =
      surahSubMode === 'chain_next' &&
      activeSurahNum < 114 &&
      (surahOrderRandom || activeSurahNum < surahOrderTo)
        ? surahMap.get(activeSurahNum + 1) ?? null
        : null;
    const chainDone = surahSubMode === 'chain_next' && !surahOrderRandom && !nextInChain;
    const surahVoiceEnabledHere =
      surahSubMode === 'num_to_name' || (surahSubMode === 'chain_next' && Boolean(nextInChain));

    const formatSurahFull = (num: number) => {
      const s = surahMap.get(num);
      if (!s) return `${formatNumber(num, lang)}`;
      return lang === 'ar'
        ? `${formatNumber(s.number, lang)}. سورة ${s.nameAr}`
        : `${formatNumber(s.number, lang)}. ${s.nameEn} · ${s.nameAr}`;
    };

    const submitSurahNumberCheck = () => {
      const parsed = Number(surahNumberInput.trim());
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 114) {
        setSurahInputFeedback('wrong');
        return;
      }
      if (parsed === activeSurah.number) {
        setSurahInputFeedback('correct');
        setSurahAnswerRevealed(true);
      } else {
        setSurahInputFeedback('wrong');
      }
    };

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
      <div className="quiz-card">
        <div className="quiz-card-prompt-row">
          <span className="quiz-prompt-label">
            {surahSubMode === 'num_to_name' && t.quiz.surahPromptNumToName}
            {surahSubMode === 'name_to_num' && t.quiz.surahPromptNameToNum}
            {surahSubMode === 'chain_next' && t.quiz.surahPromptChain}
          </span>
          <span className="meta-pill">
            {formatNumber(surahOrderFrom, lang)}–{formatNumber(surahOrderTo, lang)}
          </span>
        </div>

        {/* Sub-mode A: Number -> Surah Name (WITH Voice in footer + Reveal) */}
        {surahSubMode === 'num_to_name' && (
          <>
            <div className="quiz-surah-hero-box">
              <span className="quiz-surah-big-number">
                #{formatNumber(activeSurah.number, lang)}
              </span>
            </div>

            {(quizVoice.isActive || voiceFeedback !== 'none' || errMsg) && (
              <div className="quiz-voice-row">
                {quizVoice.isActive && !surahAnswerRevealed && (
                  <span className="voice-inline-badge">
                    <span className="voice-live-dot" />
                    <span>{t.quiz.surahVoiceListening}</span>
                  </span>
                )}
                {voiceFeedback === 'matched' && surahAnswerRevealed && (
                  <span className="status-chip ok">{t.quiz.surahVoiceMatched}</span>
                )}
                {voiceFeedback === 'not-close' && !surahAnswerRevealed && (
                  <span className="meta-pill">{t.quiz.surahVoiceNotClose}</span>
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
            )}

            {surahAnswerRevealed ? (
              <div className="quiz-answer-reveal-box quiz-surah-answer-box">
                <div className="quran-text quiz-surah-name-ar" dir="rtl" lang="ar">
                  سورة {activeSurah.nameAr}
                </div>
                {lang !== 'ar' && (
                  <div className="quiz-surah-name-en">{activeSurah.nameEn}</div>
                )}
              </div>
            ) : (
              <button
                type="button"
                className="study-full-verse-cover"
                onClick={() => setSurahAnswerRevealed(true)}
              >
                <Eye size={18} />
                <span>{t.quiz.surahRevealNameBtn}</span>
              </button>
            )}
          </>
        )}

        {/* Sub-mode B: Surah Name -> Number (NO Voice — Type Number with Wrong feedback OR Reveal) */}
        {surahSubMode === 'name_to_num' && (
          <>
            <div className="quiz-surah-hero-box">
              <div className="quran-text quiz-surah-name-ar" dir="rtl" lang="ar">
                سورة {activeSurah.nameAr}
              </div>
              {lang !== 'ar' && (
                <div className="quiz-surah-name-en">{activeSurah.nameEn}</div>
              )}
            </div>

            <form
              className="quiz-surah-input-row"
              onSubmit={(e) => {
                e.preventDefault();
                submitSurahNumberCheck();
              }}
            >
              <input
                type="number"
                className={`range-input quiz-surah-num-input ${
                  surahInputFeedback === 'wrong'
                    ? 'is-wrong'
                    : surahInputFeedback === 'correct'
                      ? 'is-correct'
                      : ''
                }`}
                min={1}
                max={114}
                inputMode="numeric"
                placeholder={t.quiz.surahNumberInputPlaceholder}
                value={surahNumberInput}
                onChange={(e) => {
                  setSurahNumberInput(e.target.value);
                  if (surahInputFeedback !== 'none') setSurahInputFeedback('none');
                }}
              />
              <button type="submit" className="icon-btn primary">
                <CheckCircle2 size={15} />
                <span>{t.quiz.surahCheckBtn}</span>
              </button>
              {!surahAnswerRevealed && (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setSurahAnswerRevealed(true)}
                >
                  <Eye size={15} />
                  <span>{t.quiz.surahRevealNumberBtn}</span>
                </button>
              )}
            </form>

            {surahInputFeedback === 'wrong' && !surahAnswerRevealed && (
              <div className="quiz-surah-feedback is-wrong" role="alert">
                <XCircle size={15} />
                <span>{t.quiz.surahWrongBadge}</span>
              </div>
            )}

            {surahAnswerRevealed && (
              <div className="quiz-answer-reveal-box quiz-surah-answer-box">
                <span className="quiz-surah-big-number">
                  #{formatNumber(activeSurah.number, lang)}
                </span>
                {surahInputFeedback === 'correct' && (
                  <span className="status-chip ok">{t.quiz.surahCorrectBadge}</span>
                )}
              </div>
            )}
          </>
        )}

        {/* Sub-mode C: Next Surah in Order (Sequential chain OR pure Random single-step + Voice + Reveal) */}
        {surahSubMode === 'chain_next' && (
          <>
            {!surahOrderRandom && surahChainTrail.length > 0 && (
              <div className="quiz-surah-trail">
                {surahChainTrail.map((n, idx) => (
                  <span key={`${n}-${idx}`} className="status-chip ok">
                    {formatSurahFull(n)}
                  </span>
                ))}
              </div>
            )}

            <div className="quiz-surah-hero-box">
              <span className="surah-ref-badge" style={{ fontSize: '0.95rem' }}>
                #{formatNumber(activeSurah.number, lang)}
              </span>
              <div className="quran-text quiz-surah-name-ar" dir="rtl" lang="ar">
                سورة {activeSurah.nameAr}
              </div>
              {lang !== 'ar' && (
                <div className="quiz-surah-name-en">{activeSurah.nameEn}</div>
              )}
            </div>

            {chainDone ? (
              <div className="quiz-answer-reveal-box quiz-surah-answer-box">
                <span className="status-chip ok">
                  {formatTemplate(t.quiz.surahChainComplete, {
                    to: formatNumber(surahOrderTo, lang),
                  })}
                </span>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.6rem' }}>
                  <button
                    type="button"
                    className="icon-btn primary"
                    onClick={() => drawNextSurahCard()}
                  >
                    <RotateCcw size={14} />
                    <span>{t.quiz.surahRestartChainBtn}</span>
                  </button>
                </div>
              </div>
            ) : (
              nextInChain && (
                <>
                  {(quizVoice.isActive || voiceFeedback !== 'none' || errMsg) && (
                    <div className="quiz-voice-row">
                      {quizVoice.isActive && (!surahOrderRandom || !surahAnswerRevealed) && (
                        <span className="voice-inline-badge">
                          <span className="voice-live-dot" />
                          <span>{t.quiz.surahVoiceListening}</span>
                        </span>
                      )}
                      {voiceFeedback === 'matched' && (
                        <span className="status-chip ok">{t.quiz.surahVoiceMatched}</span>
                      )}
                      {voiceFeedback === 'not-close' && !surahAnswerRevealed && (
                        <span className="meta-pill">{t.quiz.surahVoiceNotClose}</span>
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
                  )}

                  {surahAnswerRevealed ? (
                    <div className="quiz-answer-reveal-box quiz-surah-answer-box">
                      <span className="surah-ref-badge">
                        #{formatNumber(nextInChain.number, lang)}
                      </span>
                      <div className="quran-text quiz-surah-name-ar" dir="rtl" lang="ar">
                        سورة {nextInChain.nameAr}
                      </div>
                      {lang !== 'ar' && (
                        <div className="quiz-surah-name-en">{nextInChain.nameEn}</div>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="study-full-verse-cover"
                      onClick={() => setSurahAnswerRevealed(true)}
                    >
                      <Eye size={18} />
                      <span>{t.quiz.surahRevealNextBtn}</span>
                    </button>
                  )}
                </>
              )
            )}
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
            onClick={() => drawNextSurahCard(activeSurahNum)}
          >
            <Shuffle size={15} />
            <span>{t.quiz.skipBtn}</span>
          </button>
          {surahVoiceEnabledHere && (
            <button
              type="button"
              className={`icon-btn ${quizVoice.isActive ? 'active' : ''}`}
              onClick={quizVoice.toggle}
              aria-pressed={quizVoice.isActive}
            >
              {quizVoice.isActive ? <MicOff size={15} /> : <Mic size={15} />}
              <span>{quizVoice.isActive ? t.quiz.voiceStopBtn : t.quiz.voiceCheckBtn}</span>
            </button>
          )}
          <button type="button" className="icon-btn primary" onClick={handleGotIt}>
            <CheckCircle2 size={15} />
            <span>{t.quiz.knewItBtn}</span>
          </button>
        </div>
      </div>
    );
  };

  const renderCardContent = () => {
    if (quizType === 'surah_order') {
      return renderSurahOrderCard();
    }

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
    const isChainMode =
      quizType === 'guess_verse' || quizType === 'next_verse' || quizType === 'prev_verse';

    const renderQuizVoiceBar = () => {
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

      if (quizType === 'guess_surah') {
        const isListeningSurah = quizVoice.isActive && !revealed.has('surah');
        const showMatchedSurah = voiceFeedback === 'matched' && revealed.has('surah');
        const showNotCloseSurah = voiceFeedback === 'not-close' && isListeningSurah;
        if (!isListeningSurah && !showMatchedSurah && !showNotCloseSurah && !errMsg) return null;
        return (
          <div className="quiz-voice-row">
            {isListeningSurah && (
              <span className="voice-inline-badge">
                <span className="voice-live-dot" />
                <span>{t.quiz.surahVoiceListening}</span>
              </span>
            )}
            {showMatchedSurah && (
              <span className="status-chip ok">{t.quiz.surahVoiceMatched}</span>
            )}
            {showNotCloseSurah && (
              <span className="meta-pill">{t.quiz.surahVoiceNotClose}</span>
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
      }

      const isActivelyListening =
        quizVoice.isActive &&
        (!revealed.has('answer') || (continueVoiceChain && Boolean(activeChainVerse)));

      return (
        <div className="quiz-voice-row">
          {isChainMode && (
            <label className="quiz-chain-toggle">
              <input
                type="checkbox"
                checked={continueVoiceChain}
                onChange={(e) => setContinueVoiceChain(e.target.checked)}
              />
              <span>
                {quizType === 'prev_verse'
                  ? t.quiz.continueVoicePrevLabel
                  : t.quiz.continueVoiceNextLabel}
              </span>
            </label>
          )}

          {isActivelyListening && (
            <span className="voice-inline-badge">
              <span className="voice-live-dot" />
              <span>
                {revealed.has('answer') && activeChainVerse
                  ? quizType === 'prev_verse'
                    ? t.quiz.voiceChainPrevBadge
                    : t.quiz.voiceChainNextBadge
                  : t.quiz.voiceListening}
              </span>
            </span>
          )}

          {voiceFeedback === 'matched' && revealed.has('answer') && (
            <span className="status-chip ok">{t.quiz.voiceMatched}</span>
          )}

          {voiceFeedback === 'not-close' && isActivelyListening && (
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

    const renderPartialVoiceOrCover = (
      targetVerse: QuranVerse,
      extraMarginBottom?: string,
      onManualReveal?: () => void,
      forceWordByWord?: boolean,
      headerBadge?: string,
    ) => {
      const revealAction = onManualReveal ?? (() => toggleReveal('answer'));
      const showWordByWord = forceWordByWord || quizVoice.isActive || voiceRevealedIndices.size > 0;
      if (!showWordByWord) {
        return (
          <button
            type="button"
            className="study-full-verse-cover"
            style={extraMarginBottom ? { marginBottom: extraMarginBottom } : undefined}
            onClick={revealAction}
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
          {headerBadge && <div className="field-label">{headerBadge}</div>}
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
            onClick={revealAction}
          >
            <Eye size={13} />
            <span>{t.quiz.revealAnswer}</span>
          </button>
        </div>
      );
    };

    const renderChainedVersesBlock = (direction: 'forward' | 'backward') => {
      if (completedChainVerses.length === 0 && !activeChainVerse) return null;
      const orderedCompleted =
        direction === 'backward' ? [...completedChainVerses].reverse() : completedChainVerses;

      const renderCompletedList = () =>
        orderedCompleted.map((cv) => {
          const cvSurah = surahMap.get(cv.surah);
          return (
            <div key={cv.id} className="quiz-chain-completed-item">
              <div className="field-label">
                {cvSurah
                  ? lang === 'ar'
                    ? `سورة ${cvSurah.nameAr}`
                    : `${cvSurah.nameEn} · ${cvSurah.nameAr}`
                  : cv.surah}{' '}
                ({formatNumber(cv.surah, lang)}:{formatNumber(cv.ayah, lang)})
              </div>
              <div className="quran-text" dir="rtl" lang="ar">
                {cv.text}
                <span className="ayah-end-ornament">﴿{toArabicDigits(cv.ayah)}﴾</span>
              </div>
            </div>
          );
        });

      const activeHeader = activeChainVerse
        ? `${direction === 'backward' ? t.quiz.voiceChainPrevBadge : t.quiz.voiceChainNextBadge} (${formatNumber(activeChainVerse.surah, lang)}:${formatNumber(activeChainVerse.ayah, lang)})`
        : undefined;

      const renderActiveHidden = () =>
        activeChainVerse ? (
          <div style={{ marginTop: direction === 'forward' ? '0.65rem' : 0, marginBottom: direction === 'backward' ? '0.65rem' : 0 }}>
            {renderPartialVoiceOrCover(
              activeChainVerse,
              undefined,
              revealActiveChainVerseManually,
              true,
              activeHeader,
            )}
          </div>
        ) : null;

      return (
        <div className="quiz-chain-stack">
          {direction === 'backward' ? (
            <>
              {renderActiveHidden()}
              {renderCompletedList()}
            </>
          ) : (
            <>
              {renderCompletedList()}
              {renderActiveHidden()}
            </>
          )}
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
            {canShowPrevHint && quizType !== 'guess_verse' && (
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

        {/* Top strip: Continue-by-Voice checkbox (Modes 1–3) + live Voice status badges (Modes 1–4) */}
        {renderQuizVoiceBar()}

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
                  {revealed.has('page') ? pageLabel : t.quiz.revealPage}
                </span>
              </button>

              <button
                type="button"
                className={`quiz-answer-pill ${revealed.has('juz') ? 'revealed' : ''}`}
                onClick={() => toggleReveal('juz')}
              >
                {revealed.has('juz') ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>
                  {revealed.has('juz') ? juzLabel : t.quiz.revealJuz}
                </span>
              </button>

              <button
                type="button"
                className={`quiz-answer-pill ${revealed.has('hizb') ? 'revealed' : ''}`}
                onClick={() => toggleReveal('hizb')}
              >
                {revealed.has('hizb') ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>
                  {revealed.has('hizb') ? hizbLabel : t.quiz.revealHizb}
                </span>
              </button>
            </div>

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

            {revealed.has('answer') ? (
              <div className="quiz-answer-reveal-box">
                <div className="quran-text" dir="rtl" lang="ar">
                  {v.text}
                  <span className="ayah-end-ornament">﴿{toArabicDigits(v.ayah)}﴾</span>
                </div>
                {renderChainedVersesBlock('forward')}
                {!continueVoiceChain && renderExtraContinuation(v.surah, v.ayah)}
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
                {renderChainedVersesBlock('forward')}
                {!continueVoiceChain && renderExtraContinuation(nextVerse.surah, nextVerse.ayah)}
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
            {revealed.has('answer') ? (
              <>
                {renderChainedVersesBlock('backward')}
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
              </>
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

          {quizType === 'guess_verse' && canShowPrevHint && (
            <button
              type="button"
              className={`icon-btn ${showPrevHint ? 'active' : ''}`}
              title={showPrevHint ? t.quiz.hidePrevAyahHintBtn : t.quiz.prevAyahHintBtn}
              onClick={() => setShowPrevHint((prev) => !prev)}
            >
              {showPrevHint ? <EyeOff size={15} /> : <Eye size={15} />}
              <span>{t.quiz.hintShortBtn}</span>
            </button>
          )}

          {voiceQuizAllowed && (
            <button
              type="button"
              className={`icon-btn ${quizVoice.isActive ? 'active' : ''}`}
              onClick={quizVoice.toggle}
              aria-pressed={quizVoice.isActive}
            >
              {quizVoice.isActive ? <MicOff size={15} /> : <Mic size={15} />}
              <span>{quizVoice.isActive ? t.quiz.voiceStopBtn : t.quiz.voiceCheckBtn}</span>
            </button>
          )}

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
          {quizType !== 'surah_order' && (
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
          )}

          <div className="control-group">
            <span className="group-label">{t.quiz.typeLabel}</span>
            {(
              ['guess_verse', 'next_verse', 'prev_verse', 'guess_surah', 'surah_order'] as QuizType[]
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

          {quizType === 'surah_order' ? (
            <>
              <div className="control-group">
                <span className="group-label">{t.quiz.surahSubModeLabel}</span>
                {(
                  [
                    { id: 'num_to_name', label: t.quiz.surahModeNumToName },
                    { id: 'name_to_num', label: t.quiz.surahModeNameToNum },
                    { id: 'chain_next', label: t.quiz.surahModeChain },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`pill-btn ${surahSubMode === opt.id ? 'active' : ''}`}
                    onClick={() => setSurahSubMode(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="quiz-quran-scope-row">
                <div className="quiz-surah-range-stack">
                  <div className="quiz-surah-range-line">
                    <span className="quiz-range-sublabel">{t.search.from}:</span>
                    <select
                      className="range-input quiz-surah-select"
                      aria-label={`${t.quiz.surahRangeLabel} (${t.search.from})`}
                      value={surahOrderFrom}
                      onChange={(e) => {
                        const nextFrom = Math.min(114, Math.max(1, Number(e.target.value) || 1));
                        setSurahOrderFrom(nextFrom);
                        if (nextFrom > surahOrderTo) setSurahOrderTo(nextFrom);
                        if (surahChainStart < nextFrom) setSurahChainStart(nextFrom);
                      }}
                    >
                      {(activeDataset?.surahs ?? []).map((s) => (
                        <option key={s.number} value={s.number}>
                          {formatNumber(s.number, lang)}. {lang === 'ar' ? s.nameAr : `${s.nameEn} · ${s.nameAr}`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="quiz-surah-range-line">
                    <span className="quiz-range-sublabel">{t.search.to}:</span>
                    <select
                      className="range-input quiz-surah-select"
                      aria-label={`${t.quiz.surahRangeLabel} (${t.search.to})`}
                      value={surahOrderTo}
                      onChange={(e) => {
                        const nextTo = Math.min(114, Math.max(1, Number(e.target.value) || 114));
                        setSurahOrderTo(nextTo);
                        if (nextTo < surahOrderFrom) setSurahOrderFrom(nextTo);
                        if (surahChainStart > nextTo) setSurahChainStart(nextTo);
                      }}
                    >
                      {(activeDataset?.surahs ?? []).map((s) => (
                        <option key={s.number} value={s.number}>
                          {formatNumber(s.number, lang)}. {lang === 'ar' ? s.nameAr : `${s.nameEn} · ${s.nameAr}`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {surahSubMode === 'chain_next' && !surahOrderRandom && (
                  <div className="quiz-surah-range-line">
                    <span className="quiz-range-sublabel">{t.quiz.surahStartFromLabel}:</span>
                    <select
                      className="range-input quiz-surah-select"
                      value={Math.max(surahOrderFrom, Math.min(surahOrderTo, surahChainStart))}
                      onChange={(e) => {
                        const n = Number(e.target.value) || surahOrderFrom;
                        setSurahChainStart(n);
                      }}
                    >
                      {(activeDataset?.surahs ?? [])
                        .filter((s) => s.number >= surahOrderFrom && s.number <= surahOrderTo)
                        .map((s) => (
                          <option key={s.number} value={s.number}>
                            {formatNumber(s.number, lang)}. {lang === 'ar' ? s.nameAr : `${s.nameEn} · ${s.nameAr}`}
                          </option>
                        ))}
                    </select>
                  </div>
                )}

                <div className="control-group" style={{ gap: '0.35rem' }}>
                  <button
                    type="button"
                    className={`pill-btn ${!surahOrderRandom ? 'active' : ''}`}
                    onClick={() => setSurahOrderRandom(false)}
                  >
                    {t.quiz.surahOrderSeq}
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${surahOrderRandom ? 'active' : ''}`}
                    onClick={() => setSurahOrderRandom(true)}
                  >
                    <Shuffle size={13} />
                    <span>{t.quiz.surahOrderRandom}</span>
                  </button>
                </div>
              </div>
            </>
          ) : source === 'notebook' || source === 'preloaded' ? (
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
              <div className="quiz-surah-range-stack">
                <div className="quiz-surah-range-line">
                  <span className="quiz-range-sublabel">
                    {t.browse.surahLabel} ({t.search.from}):
                  </span>
                  <select
                    className="range-input quiz-surah-select"
                    value={surahFrom ?? ''}
                    onChange={(e) => {
                      const next = e.target.value ? Number(e.target.value) : null;
                      setSurahFrom(next);
                      if (next === null) {
                        setSurahTo(null);
                        setAyahFrom(null);
                        setAyahTo(null);
                      } else if (surahTo !== null && next > surahTo) {
                        setSurahTo(next);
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
                {surahFrom !== null && (
                  <div className="quiz-surah-range-line">
                    <span className="quiz-range-sublabel">
                      {t.browse.surahLabel} ({t.search.to}):
                    </span>
                    <select
                      className="range-input quiz-surah-select"
                      value={surahTo ?? ''}
                      onChange={(e) => {
                        const next = e.target.value ? Number(e.target.value) : null;
                        if (next !== null && next < surahFrom) {
                          setSurahTo(surahFrom);
                        } else {
                          setSurahTo(next);
                        }
                        if (next !== null && next !== surahFrom) {
                          setAyahFrom(null);
                          setAyahTo(null);
                        }
                      }}
                    >
                      <option value="">{t.quiz.singleSurahOnly}</option>
                      {(activeDataset?.surahs ?? [])
                        .filter((s) => s.number >= surahFrom)
                        .map((s) => (
                          <option key={s.number} value={s.number}>
                            {formatNumber(s.number, lang)}. {lang === 'ar' ? s.nameAr : `${s.nameEn} · ${s.nameAr}`}
                          </option>
                        ))}
                    </select>
                  </div>
                )}
              </div>
              {surahFrom !== null && (surahTo === null || surahTo === surahFrom) && (
                <div className="quiz-mini-range">
                  <span>{t.quiz.verseRangeLabel}:</span>
                  <input
                    type="number"
                    className="range-input"
                    min={1}
                    max={surahMap.get(surahFrom)?.ayahCount ?? 286}
                    placeholder={t.search.from}
                    value={ayahFrom ?? ''}
                    onChange={(e) =>
                      setAyahFrom(
                        parseBound(e.target.value, 1, surahMap.get(surahFrom)?.ayahCount ?? 286),
                      )
                    }
                  />
                  <input
                    type="number"
                    className="range-input"
                    min={1}
                    max={surahMap.get(surahFrom)?.ayahCount ?? 286}
                    placeholder={t.search.to}
                    value={ayahTo ?? ''}
                    onChange={(e) =>
                      setAyahTo(
                        parseBound(e.target.value, 1, surahMap.get(surahFrom)?.ayahCount ?? 286),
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
