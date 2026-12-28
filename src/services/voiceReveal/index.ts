export type {
  VoiceRevealEngineId,
  VoiceRevealStatus,
  VoiceRevealErrorCode,
  VoiceRevealWordItem,
  VoiceRevealTranscriptChunk,
  VoiceRevealDebugInfo,
  VoiceRevealEngineAdapter,
  VoiceRevealEngineCallbacks,
} from './types';
export {
  levenshteinDistance,
  normalizedSimilarity,
  prepareTargetWord,
  tokenizeSpokenArabic,
  matchSpokenOnActivePage,
  matchSpokenAgainstHidden,
  cleanSpokenArabicForSearch,
  buildDatasetVerseSearchIndex,
  findTopRecitedVersesInDataset,
  findRecitedVerseInDataset,
  findApproximateSearchSuggestions,
  evaluateQuizVoiceRecitation,
  matchSpokenSurahName,
  type PreparedTargetWord,
  type PageGuidedMatchOptions,
  type PageGuidedMatchResult,
  type PreparedVerseSearchEntry,
  type RecitedVerseMatch,
  type QuizVoiceEvalResult,
} from './guidedMatcher';
export { isWebSpeechSupported, WebSpeechEngine } from './webSpeechEngine';
export {
  useVoiceReveal,
  type UseVoiceRevealOptions,
  type UseVoiceRevealReturn,
} from './useVoiceReveal';
