import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  VoiceRevealDebugInfo,
  VoiceRevealEngineAdapter,
  VoiceRevealEngineId,
  VoiceRevealErrorCode,
  VoiceRevealModelProgress,
  VoiceRevealStatus,
} from './types';
import { isWebSpeechSupported, WebSpeechEngine } from './webSpeechEngine';
import { OfflineWhisperEngine } from './offlineWhisperEngine';

export interface UseVoiceRevealOptions {
  /** Strictly true ONLY when Flow mode + Hifz mode are both active */
  enabled: boolean;
  /** Selected engine from App Settings */
  engineId: VoiceRevealEngineId;
  /** Called with recognized Arabic text chunks to feed into the deterministic guided matcher */
  onTranscript: (text: string, isFinal: boolean) => void;
  /** Optional callback fired when a fresh listening session begins (resets initial anchor lock) */
  onSessionStart?: () => void;
}

export interface UseVoiceRevealReturn {
  status: VoiceRevealStatus;
  isActive: boolean;
  audioLevel: number;
  downloadProgress: VoiceRevealModelProgress | null;
  lastDebug: VoiceRevealDebugInfo | null;
  errorCode: VoiceRevealErrorCode | null;
  errorDetail: string | null;
  webSpeechAvailable: boolean;
  start: () => Promise<void>;
  stop: () => void;
  toggle: () => void;
  clearError: () => void;
}

export function useVoiceReveal({
  enabled,
  engineId,
  onTranscript,
  onSessionStart,
}: UseVoiceRevealOptions): UseVoiceRevealReturn {
  const [status, setStatus] = useState<VoiceRevealStatus>('idle');
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [downloadProgress, setDownloadProgress] = useState<VoiceRevealModelProgress | null>(null);
  const [lastDebug, setLastDebug] = useState<VoiceRevealDebugInfo | null>(null);
  const [errorCode, setErrorCode] = useState<VoiceRevealErrorCode | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const adapterRef = useRef<VoiceRevealEngineAdapter | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;
  const onSessionStartRef = useRef(onSessionStart);
  onSessionStartRef.current = onSessionStart;

  const stop = useCallback(() => {
    if (adapterRef.current) {
      adapterRef.current.stop();
      adapterRef.current = null;
    }
    setStatus('idle');
    setAudioLevel(0);
    setDownloadProgress(null);
  }, []);

  const clearError = useCallback(() => {
    setErrorCode(null);
    setErrorDetail(null);
    setStatus((prev) => (prev === 'error' ? 'idle' : prev));
  }, []);

  const start = useCallback(async () => {
    if (!enabled) return;
    stop();
    setErrorCode(null);
    setErrorDetail(null);
    setDownloadProgress(null);
    setLastDebug(null);
    onSessionStartRef.current?.();

    const adapter: VoiceRevealEngineAdapter =
      engineId === 'offline-whisper' ? new OfflineWhisperEngine() : new WebSpeechEngine();
    adapterRef.current = adapter;

    await adapter.start({
      onTranscript: (chunk) => {
        setLastDebug((prev) =>
          engineId === 'web-speech'
            ? {
                rawText: chunk.text,
                engine: 'web-speech',
                timestamp: chunk.timestamp,
              }
            : prev,
        );
        onTranscriptRef.current(chunk.text, chunk.isFinal);
      },
      onLevel: (lvl) => {
        setAudioLevel(lvl);
      },
      onStatus: (nextStatus) => {
        setStatus(nextStatus);
        if (nextStatus === 'listening') {
          setDownloadProgress(null);
        }
      },
      onProgress: (p) => {
        setDownloadProgress(p);
      },
      onDebug: (info) => {
        setLastDebug(info);
      },
      onError: (code, detail) => {
        setErrorCode(code);
        setErrorDetail(detail ?? null);
        setDownloadProgress(null);
        setAudioLevel(0);
      },
    });
  }, [enabled, engineId, stop]);

  const toggle = useCallback(() => {
    if (status === 'listening' || status === 'processing' || status === 'downloading') {
      stop();
    } else {
      void start();
    }
  }, [status, start, stop]);

  useEffect(() => {
    if (!enabled) {
      stop();
      setErrorCode(null);
      setErrorDetail(null);
      setLastDebug(null);
    }
  }, [enabled, stop]);

  useEffect(() => {
    stop();
    setErrorCode(null);
    setErrorDetail(null);
    setLastDebug(null);
  }, [engineId, stop]);

  useEffect(() => {
    return () => {
      if (adapterRef.current) {
        adapterRef.current.stop();
        adapterRef.current = null;
      }
    };
  }, []);

  const isActive = status === 'listening' || status === 'processing' || status === 'downloading';

  return {
    status,
    isActive,
    audioLevel,
    downloadProgress,
    lastDebug,
    errorCode,
    errorDetail,
    webSpeechAvailable: isWebSpeechSupported(),
    start,
    stop,
    toggle,
    clearError,
  };
}
