export type {
  VoiceRevealEngineId,
  VoiceRevealStatus,
  VoiceRevealErrorCode,
  VoiceRevealModelProgress,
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
  OfflineWhisperEngine,
  downsampleTo16kAntiAliased,
  isOfflineModelCached,
  preloadOfflineModel,
  clearOfflineModelCache,
} from './offlineWhisperEngine';
export {
  useVoiceReveal,
  type UseVoiceRevealOptions,
  type UseVoiceRevealReturn,
} from './useVoiceReveal';
