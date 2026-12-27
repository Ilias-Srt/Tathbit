export type VoiceRevealEngineId = 'web-speech';

export type VoiceRevealStatus =
  | 'idle'
  | 'listening'
  | 'processing'
  | 'error';

export type VoiceRevealErrorCode =
  | 'not-supported'
  | 'permission-denied'
  | 'no-mic'
  | 'network'
  | 'unknown';

export interface VoiceRevealWordItem {
  key: string; // "surah:ayah:tokenIdx"
  verseKey: string; // "surah:ayah"
  rawText: string;
}

export interface VoiceRevealTranscriptChunk {
  text: string;
  isFinal: boolean;
  timestamp: number;
}

export interface VoiceRevealDebugInfo {
  rawText: string;
  engine: VoiceRevealEngineId;
  timestamp: number;
  error?: string;
}

export interface VoiceRevealEngineCallbacks {
  onTranscript: (chunk: VoiceRevealTranscriptChunk) => void;
  onLevel: (level: number) => void; // 0..1 normalized mic level
  onStatus: (status: VoiceRevealStatus) => void;
  onDebug?: (info: VoiceRevealDebugInfo) => void;
  onError: (code: VoiceRevealErrorCode, detail?: string) => void;
}

export interface VoiceRevealEngineAdapter {
  readonly id: VoiceRevealEngineId;
  start(callbacks: VoiceRevealEngineCallbacks): Promise<void>;
  stop(): void;
  resetTranscript?(): void;
}
