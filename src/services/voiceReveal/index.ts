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
  type PreparedTargetWord,
  type PageGuidedMatchOptions,
  type PageGuidedMatchResult,
} from './guidedMatcher';
export { isWebSpeechSupported, WebSpeechEngine } from './webSpeechEngine';
export {
  useVoiceReveal,
  type UseVoiceRevealOptions,
  type UseVoiceRevealReturn,
} from './useVoiceReveal';
