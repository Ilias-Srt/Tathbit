export type VoiceRevealEngineId = 'web-speech' | 'offline-whisper';

export type VoiceRevealStatus =
  | 'idle'
  | 'downloading'
  | 'listening'
  | 'processing'
  | 'error';

export type VoiceRevealErrorCode =
  | 'not-supported'
  | 'permission-denied'
  | 'no-mic'
  | 'network'
  | 'model-load-failed'
  | 'unknown';

export interface VoiceRevealModelProgress {
  progress: number; // 0..100
  file?: string;
  loaded?: number;
  total?: number;
  status?: string;
}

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
  durationMs?: number;
  sampleRate?: number;
  samples?: number;
  rms?: number;
  error?: string;
}

export interface VoiceRevealEngineCallbacks {
  onTranscript: (chunk: VoiceRevealTranscriptChunk) => void;
  onLevel: (level: number) => void; // 0..1 normalized mic level
  onStatus: (status: VoiceRevealStatus) => void;
  onProgress?: (progress: VoiceRevealModelProgress) => void;
  onDebug?: (info: VoiceRevealDebugInfo) => void;
  onError: (code: VoiceRevealErrorCode, detail?: string) => void;
}

export interface VoiceRevealEngineAdapter {
  readonly id: VoiceRevealEngineId;
  start(callbacks: VoiceRevealEngineCallbacks): Promise<void>;
  stop(): void;
}
