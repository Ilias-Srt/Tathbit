import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookA, Clock, Filter, HelpCircle, Keyboard, Mic, MicOff, Search, X } from 'lucide-react';
import type {
  Language,
  MatchPosition,
  NavigationUnit,
  RiwayaDataset,
  SearchFilterScope,
  SearchMode,
  SearchOptions,
  SurahMeta,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, formatTemplate } from '../i18n';
import type { LatinPhraseSuggestion } from '../search/latinTransliteration';
import {
  buildDatasetVerseSearchIndex,
  cleanSpokenArabicForSearch,
  findApproximateSearchSuggestions,
  useVoiceReveal,
  type PreparedVerseSearchEntry,
} from '../services/voiceReveal';
import { ArabicKeyboard } from './ArabicKeyboard';
import { LatinGuideModal } from './LatinGuideModal';

interface SearchToolbarProps {
  query: string;
  isLatinInput: boolean;
  latinSuggestions: LatinPhraseSuggestion[];
  activeArabicQuery: string;
  options: SearchOptions;
  preferredFilterUnits: NavigationUnit[];
  surahs: SurahMeta[];
  activeDataset?: RiwayaDataset | null;
  searchHitCount?: number;
  voiceDidYouMean?: boolean;
  lang: Language;
  t: TranslationDict;
  onQueryChange: (q: string) => void;
  onSelectLatinSuggestion: (arabic: string) => void;
  onOptionsChange: (patch: Partial<SearchOptions>) => void;
  onScopeChange: (patch: Partial<SearchFilterScope>) => void;
  onClearScope: () => void;
  onChangePreferredFilterUnits: (units: NavigationUnit[]) => void;
}

const RECENT_SEARCHES_KEY = 'tathbit_recent_searches_v1';
const MAX_RECENT_SEARCHES = 5;

function loadRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

const QUICK_EXAMPLES = [
  'الصلاة',
  'الرحمن',
  'السماوات',
  'يا أيها',
  'ذلك',
  'إبراهيم',
  'غفور رحيم',
];

export function SearchToolbar({
  query,
  isLatinInput,
  latinSuggestions,
  activeArabicQuery,
  options,
  preferredFilterUnits,
  surahs,
  activeDataset = null,
  searchHitCount = 0,
  voiceDidYouMean = true,
  lang,
  t,
  onQueryChange,
  onSelectLatinSuggestion,
  onOptionsChange,
  onScopeChange,
  onClearScope,
  onChangePreferredFilterUnits,
}: SearchToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [scopeOpen, setScopeOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [latinGuideOpen, setLatinGuideOpen] = useState(false);
  const [surahFilterText, setSurahFilterText] = useState('');
  const [dismissedDidYouMean, setDismissedDidYouMean] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => loadRecentSearches());
  const verseIndexCacheRef = useRef<{ id: string; index: PreparedVerseSearchEntry[] } | null>(null);

  const pushRecentSearch = useCallback((rawTerm: string) => {
    const clean = rawTerm.trim();
    if (clean.length < 2) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((item) => item !== clean)].slice(0, MAX_RECENT_SEARCHES);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const removeRecentSearch = useCallback((term: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((item) => item !== term);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  // Save completed searches (debounced 900ms after typing pauses) — keeps the last 5 searches
  useEffect(() => {
    const clean = query.trim();
    if (clean.length < 2) return;
    const timer = window.setTimeout(() => {
      pushRecentSearch(clean);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [query, pushRecentSearch]);

  // Voice Search — ONLY enabled when a No-Tashkeel mode is active (never in exact_tashkeel)!
  const voiceSearchAllowed = options.mode !== 'exact_tashkeel';
  const voiceSearchStopRef = useRef<() => void>(() => {});
  const voiceSearch = useVoiceReveal({
    enabled: voiceSearchAllowed,
    transcriptMode: 'full',
    onSessionStart: () => {
      setDismissedDidYouMean(false);
    },
    onTranscript: (text, isFinal) => {
      const cleaned = cleanSpokenArabicForSearch(text);
      if (cleaned) {
        setDismissedDidYouMean(false);
        onQueryChange(cleaned);
      }
      if (isFinal && cleaned) {
        voiceSearchStopRef.current();
      }
    },
  });
  voiceSearchStopRef.current = voiceSearch.stop;

  useEffect(() => {
    setDismissedDidYouMean(false);
  }, [query]);

  // 0-hit approximate extrapolation for BOTH normal typed Arabic AND Voice Search:
  // ONLY appears when exact Search returned 0 hits (never shown when real Mutashabihat hits already exist!)
  const approximateSearchDidYouMean = useMemo(() => {
    const trimmed = query.trim();
    if (
      !voiceDidYouMean ||
      dismissedDidYouMean ||
      !activeDataset ||
      isLatinInput ||
      options.mode === 'exact_tashkeel' ||
      trimmed.length < 2 ||
      searchHitCount > 0
    ) {
      return [];
    }
    if (!verseIndexCacheRef.current || verseIndexCacheRef.current.id !== activeDataset.meta.id) {
      verseIndexCacheRef.current = {
        id: activeDataset.meta.id,
        index: buildDatasetVerseSearchIndex(activeDataset.verses),
      };
    }
    return findApproximateSearchSuggestions(trimmed, verseIndexCacheRef.current.index, 0);
  }, [
    voiceDidYouMean,
    dismissedDidYouMean,
    activeDataset,
    isLatinInput,
    options.mode,
    query,
    searchHitCount,
  ]);

  const activeFilterCount = useMemo(() => {
    const s = options.scope;
    let c = 0;
    if (s.surahs.length > 0) c++;
    if (s.juzFrom !== null || s.juzTo !== null) c++;
    if (s.hizbFrom !== null || s.hizbTo !== null) c++;
    if (s.pageFrom !== null || s.pageTo !== null) c++;
    return c;
  }, [options.scope]);

  const filteredSurahs = useMemo(() => {
    const q = surahFilterText.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        String(s.number) === q ||
        s.nameAr.includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.englishMeaning.toLowerCase().includes(q),
    );
  }, [surahs, surahFilterText]);

  const toggleSurah = (num: number) => {
    const exists = options.scope.surahs.includes(num);
    const next = exists
      ? options.scope.surahs.filter((n) => n !== num)
      : [...options.scope.surahs, num].sort((a, b) => a - b);
    onScopeChange({ surahs: next });
  };

  const parseBound = (raw: string, min: number, max: number): number | null => {
    if (raw.trim() === '') return null;
    const n = Number(raw);
    if (!Number.isFinite(n)) return null;
    return Math.min(max, Math.max(min, Math.trunc(n)));
  };

  const handleKeyboardInsert = (ch: string) => {
    const el = inputRef.current;
    if (!el) {
      onQueryChange(query + ch);
      return;
    }
    const start = el.selectionStart ?? query.length;
    const end = el.selectionEnd ?? query.length;
    const next = query.slice(0, start) + ch + query.slice(end);
    onQueryChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + ch.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleKeyboardBackspace = () => {
    const el = inputRef.current;
    if (!el) {
      onQueryChange(query.slice(0, -1));
      return;
    }
    const start = el.selectionStart ?? query.length;
    const end = el.selectionEnd ?? query.length;
    if (start !== end) {
      const next = query.slice(0, start) + query.slice(end);
      onQueryChange(next);
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start, start);
      });
    } else if (start > 0) {
      const next = query.slice(0, start - 1) + query.slice(end);
      onQueryChange(next);
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start - 1, start - 1);
      });
    }
  };

  return (
    <section className="search-panel" aria-label={t.search.modeLabel}>
      {/* Main Search Input + Optional Arabic Keyboard & Latin Guide Buttons */}
      <div className="search-input-row" data-tour="search-box">
        <div className="search-input-wrap" style={{ flex: 1 }}>
          <Search size={20} className="search-input-icon" />
          <input
            ref={inputRef}
            type="search"
            className="search-input"
            dir="auto"
            value={query}
            placeholder={t.search.placeholder}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim().length >= 2) {
                pushRecentSearch(query);
              }
            }}
          />
          {query && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onQueryChange('')}
              aria-label={t.search.clear}
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="search-input-extras">
          {voiceSearchAllowed && (
            <button
              type="button"
              className={`icon-btn touch-target ${voiceSearch.isActive ? 'active' : ''}`}
              title={voiceSearch.isActive ? t.voiceReveal.stopBtn : t.search.voiceSearchBtn}
              aria-pressed={voiceSearch.isActive}
              onClick={voiceSearch.toggle}
            >
              {voiceSearch.isActive ? <MicOff size={16} /> : <Mic size={16} />}
              <span className="hide-on-xs">
                {voiceSearch.isActive ? t.voiceReveal.stopBtn : t.search.voiceSearchBtn}
              </span>
            </button>
          )}

          <button
            type="button"
            className={`icon-btn touch-target ${keyboardOpen ? 'active' : ''}`}
            title={t.search.keyboardBtn}
            onClick={() => setKeyboardOpen((v) => !v)}
          >
            <Keyboard size={16} />
            <span className="hide-on-xs">{t.search.keyboardBtn}</span>
          </button>

          <button
            type="button"
            className="icon-btn touch-target"
            title={t.tooltips.latinSearch}
            onClick={() => setLatinGuideOpen(true)}
          >
            <BookA size={16} />
            <span className="hide-on-xs">{t.search.latinGuideBtn}</span>
          </button>
        </div>
      </div>

      {/* Live Voice Search status / error strip (No-Tashkeel mode only) */}
      {voiceSearchAllowed && (voiceSearch.isActive || voiceSearch.errorCode) && (
        <div
          className={`voice-inline-strip ${voiceSearch.errorCode ? 'is-error' : ''}`}
          role="status"
          aria-live="polite"
        >
          {voiceSearch.errorCode ? (
            <>
              <span>
                {voiceSearch.errorCode === 'not-supported'
                  ? t.voiceReveal.errorNotSupported
                  : voiceSearch.errorCode === 'permission-denied'
                    ? t.voiceReveal.errorPermissionDenied
                    : voiceSearch.errorCode === 'no-mic'
                      ? t.voiceReveal.errorNoMic
                      : voiceSearch.errorCode === 'network'
                        ? t.voiceReveal.errorNetwork
                        : t.voiceReveal.errorUnknown}
              </span>
              <button
                type="button"
                className="tiny-icon-btn"
                onClick={voiceSearch.clearError}
                aria-label={t.notebook.close}
              >
                <X size={13} />
              </button>
            </>
          ) : (
            <>
              <span className="voice-live-dot" />
              <span>{t.search.voiceSearchListening}</span>
            </>
          )}
        </div>
      )}

      {/* Approximate 0-hit "Did you mean...?" chips (ONLY when Search got 0 exact hits) */}
      {approximateSearchDidYouMean.length > 0 && (
        <div className="latin-suggestions-bar" role="region" aria-label={t.voiceReveal.didYouMeanTitle}>
          <span className="latin-detected-label">{t.voiceReveal.didYouMeanTitle}</span>
          <div className="latin-chips-list">
            {approximateSearchDidYouMean.map((phrase) => (
              <button
                key={phrase}
                type="button"
                dir="rtl"
                lang="ar"
                className="latin-suggestion-chip"
                onClick={() => onQueryChange(phrase)}
              >
                {phrase}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="tiny-icon-btn"
            style={{ marginInlineStart: 'auto' }}
            onClick={() => setDismissedDidYouMean(true)}
            aria-label={t.notebook.close}
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Live Latin / Maghreb-Arabizi -> Arabic Suggestion Bar */}
      {isLatinInput && (
        <div className="latin-suggestions-bar">
          <span className="latin-detected-label">{t.search.latinDetectedLabel}</span>
          {latinSuggestions.length > 0 ? (
            <div className="latin-chips-list">
              {latinSuggestions.map((s) => (
                <button
                  key={s.arabicQuery}
                  type="button"
                  dir="rtl"
                  lang="ar"
                  className={`latin-suggestion-chip ${activeArabicQuery === s.arabicQuery ? 'active' : ''}`}
                  onClick={() => onSelectLatinSuggestion(s.arabicQuery)}
                >
                  {s.arabicQuery}
                </button>
              ))}
            </div>
          ) : (
            <span className="latin-no-match">
              {t.search.latinNoMatch}{' '}
              <button
                type="button"
                className="inline-link-btn"
                onClick={() => setLatinGuideOpen(true)}
              >
                {t.search.latinGuideBtn}
              </button>
            </span>
          )}
        </div>
      )}

      {/* Collapsible On-Screen Arabic Keyboard */}
      {keyboardOpen && (
        <ArabicKeyboard
          t={t}
          onInsert={handleKeyboardInsert}
          onBackspace={handleKeyboardBackspace}
          onClear={() => onQueryChange('')}
          onClose={() => setKeyboardOpen(false)}
        />
      )}

      {/* Recent Searches (Last 5, persisted across reloads) */}
      {recentSearches.length > 0 && (
        <div className="quick-examples recent-searches-row">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
            <Clock size={12} />
            <span>{t.search.recentSearchesLabel}</span>
          </span>
          {recentSearches.map((term) => (
            <span key={term} className="recent-search-chip">
              <button
                type="button"
                className="recent-search-chip-btn"
                dir="auto"
                onClick={() => onQueryChange(term)}
              >
                {term}
              </button>
              <button
                type="button"
                className="recent-search-chip-remove"
                aria-label={t.search.clear}
                onClick={() => removeRecentSearch(term)}
              >
                <X size={11} />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Quick Example Chips */}
      <div className="quick-examples">
        <span>{t.search.quickExamples}</span>
        {QUICK_EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            className="example-chip"
            dir="rtl"
            lang="ar"
            onClick={() => onQueryChange(ex)}
          >
            {ex}
          </button>
        ))}
      </div>

      {/* Search Mode, Match Position, Options, Scope Toggle */}
      <div className="controls-grid">
        <div className="control-group">
          <span className="group-label">{t.search.modeLabel}</span>
          {(['tolerant', 'rasm', 'exact_tashkeel'] as SearchMode[]).map((mode) => {
            const tip =
              mode === 'rasm'
                ? t.tooltips.rasm
                : mode === 'exact_tashkeel'
                  ? t.tooltips.tashkeel
                  : t.search.modeHints.tolerant;
            return (
              <button
                key={mode}
                type="button"
                title={tip}
                className={`pill-btn ${options.mode === mode ? 'active' : ''}`}
                onClick={() => onOptionsChange({ mode })}
              >
                <span>{t.search.modes[mode]}</span>
                {mode !== 'tolerant' && (
                  <HelpCircle size={12} style={{ marginInlineStart: 4, opacity: 0.75, verticalAlign: 'middle' }} />
                )}
              </button>
            );
          })}
        </div>

        <p className="mode-hint">{t.search.modeHints[options.mode]}</p>

        <div className="control-group">
          <span className="group-label">{t.search.matchLabel}</span>
          {(
            [
              'contains',
              'whole_word',
              'word_start',
              'word_end',
              'verse_start',
              'verse_end',
            ] as MatchPosition[]
          ).map((mp) => (
            <button
              key={mp}
              type="button"
              className={`pill-btn ${options.matchPosition === mp ? 'active' : ''}`}
              onClick={() => onOptionsChange({ matchPosition: mp })}
            >
              {t.search.matches[mp]}
            </button>
          ))}
        </div>

        <div className="control-group" style={{ justifyContent: 'space-between' }}>
          <div className="control-group">
            {options.mode === 'tolerant' && (
              <>
                <span className="group-label">{t.search.optionsLabel}</span>
                <label className="toggle-chip">
                  <input
                    type="checkbox"
                    checked={options.normalizeTaMarbuta}
                    onChange={(e) => onOptionsChange({ normalizeTaMarbuta: e.target.checked })}
                  />
                  <span>{t.search.optTaMarbuta}</span>
                </label>
                <label className="toggle-chip">
                  <input
                    type="checkbox"
                    checked={options.normalizeAlifMaqsura}
                    onChange={(e) => onOptionsChange({ normalizeAlifMaqsura: e.target.checked })}
                  />
                  <span>{t.search.optAlifMaqsura}</span>
                </label>
              </>
            )}
          </div>

          <div className="control-group">
            {activeFilterCount > 0 && (
              <button type="button" className="mini-btn" onClick={onClearScope}>
                {t.search.scopeClear}
              </button>
            )}
            <button
              type="button"
              className={`icon-btn ${scopeOpen || activeFilterCount > 0 ? 'active' : ''}`}
              onClick={() => setScopeOpen((v) => !v)}
            >
              <Filter size={15} />
              <span>{t.search.scopeToggle}</span>
              {activeFilterCount > 0 && (
                <span className="badge-count">{formatNumber(activeFilterCount, lang)}</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Scope Filters */}
      {scopeOpen && (
        <div className="scope-drawer">
          <div className="scope-units-bar">
            <span className="group-label">{t.backup.filterPrefsShort}</span>
            {(['surah', 'page', 'juz', 'hizb'] as NavigationUnit[]).map((unit) => {
              const active = preferredFilterUnits.includes(unit);
              const disabled = active && preferredFilterUnits.length <= 1;
              return (
                <button
                  key={unit}
                  type="button"
                  disabled={disabled}
                  className={`pill-btn ${active ? 'active' : ''}`}
                  onClick={() => {
                    if (active) {
                      if (preferredFilterUnits.length <= 1) return;
                      onChangePreferredFilterUnits(preferredFilterUnits.filter((u) => u !== unit));
                      // Also clear hidden scope bounds so hidden filters don't unexpectedly restrict results
                      if (unit === 'surah') onScopeChange({ surahs: [] });
                      if (unit === 'juz') onScopeChange({ juzFrom: null, juzTo: null });
                      if (unit === 'hizb') onScopeChange({ hizbFrom: null, hizbTo: null });
                      if (unit === 'page') onScopeChange({ pageFrom: null, pageTo: null });
                    } else {
                      const order: NavigationUnit[] = ['surah', 'page', 'juz', 'hizb'];
                      onChangePreferredFilterUnits(
                        [...preferredFilterUnits, unit].sort(
                          (a, b) => order.indexOf(a) - order.indexOf(b),
                        ),
                      );
                    }
                  }}
                >
                  {t.backup.filterUnits[unit]}
                </button>
              );
            })}
          </div>

          {preferredFilterUnits.includes('juz') && (
            <div className="scope-block">
              <div className="scope-block-title">{t.search.scopeJuz}</div>
              <div className="range-inputs">
                <input
                  type="number"
                  className="range-input"
                  min={1}
                  max={30}
                  placeholder={t.search.from}
                  value={options.scope.juzFrom ?? ''}
                  onChange={(e) => onScopeChange({ juzFrom: parseBound(e.target.value, 1, 30) })}
                />
                <input
                  type="number"
                  className="range-input"
                  min={1}
                  max={30}
                  placeholder={t.search.to}
                  value={options.scope.juzTo ?? ''}
                  onChange={(e) => onScopeChange({ juzTo: parseBound(e.target.value, 1, 30) })}
                />
              </div>
            </div>
          )}

          {preferredFilterUnits.includes('hizb') && (
            <div className="scope-block">
              <div className="scope-block-title">{t.search.scopeHizb}</div>
              <div className="range-inputs">
                <input
                  type="number"
                  className="range-input"
                  min={1}
                  max={60}
                  placeholder={t.search.from}
                  value={options.scope.hizbFrom ?? ''}
                  onChange={(e) => onScopeChange({ hizbFrom: parseBound(e.target.value, 1, 60) })}
                />
                <input
                  type="number"
                  className="range-input"
                  min={1}
                  max={60}
                  placeholder={t.search.to}
                  value={options.scope.hizbTo ?? ''}
                  onChange={(e) => onScopeChange({ hizbTo: parseBound(e.target.value, 1, 60) })}
                />
              </div>
            </div>
          )}

          {preferredFilterUnits.includes('page') && (
            <div className="scope-block">
              <div className="scope-block-title" title={t.tooltips.madani}>
                <span>{t.search.scopePage}</span>
                <HelpCircle size={12} style={{ opacity: 0.7 }} />
              </div>
              <div className="range-inputs">
                <input
                  type="number"
                  className="range-input"
                  min={1}
                  max={604}
                  placeholder={t.search.from}
                  value={options.scope.pageFrom ?? ''}
                  onChange={(e) => onScopeChange({ pageFrom: parseBound(e.target.value, 1, 604) })}
                />
                <input
                  type="number"
                  className="range-input"
                  min={1}
                  max={604}
                  placeholder={t.search.to}
                  value={options.scope.pageTo ?? ''}
                  onChange={(e) => onScopeChange({ pageTo: parseBound(e.target.value, 1, 604) })}
                />
              </div>
            </div>
          )}

          {preferredFilterUnits.includes('surah') && (
            <div className="scope-block surah-multiselect">
              <div className="scope-block-title">
                <span>{t.search.scopeSurahs}</span>
                <span>
                  {options.scope.surahs.length === 0
                    ? t.search.scopeAll
                    : formatTemplate(t.search.scopeSurahsSelected, {
                        count: formatNumber(options.scope.surahs.length, lang),
                      })}
                </span>
              </div>
              <input
                type="text"
                className="range-input"
                placeholder={t.search.scopeSurahSearch}
                value={surahFilterText}
                onChange={(e) => setSurahFilterText(e.target.value)}
              />
              <div className="surah-chips-scroll">
                {filteredSurahs.map((s) => {
                  const selected = options.scope.surahs.includes(s.number);
                  return (
                    <button
                      key={s.number}
                      type="button"
                      className={`surah-chip ${selected ? 'selected' : ''}`}
                      onClick={() => toggleSurah(s.number)}
                    >
                      <span>{formatNumber(s.number, lang)}.</span>
                      <span>{lang === 'ar' ? s.nameAr : `${s.nameEn} (${s.nameAr})`}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {latinGuideOpen && (
        <LatinGuideModal
          lang={lang}
          t={t}
          onTryExample={(latin) => onQueryChange(latin)}
          onClose={() => setLatinGuideOpen(false)}
        />
      )}
    </section>
  );
}
