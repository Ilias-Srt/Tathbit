import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  VoiceRevealDebugInfo,
  VoiceRevealEngineAdapter,
  VoiceRevealErrorCode,
  VoiceRevealStatus,
} from './types';
import { isWebSpeechSupported, WebSpeechEngine } from './webSpeechEngine';

export interface UseVoiceRevealOptions {
  /** Whether voice capture is allowed in the current UI state */
  enabled: boolean;
  /** 'delta' streams newly spoken chunks for continuous Hifz reading; 'full' emits the full session transcript for Search & Quiz */
  transcriptMode?: 'delta' | 'full';
  /** Called with recognized Arabic text chunks to feed into the deterministic guided matcher */
  onTranscript: (text: string, isFinal: boolean) => void;
  /** Optional callback fired when a fresh listening session begins (resets initial anchor lock) */
  onSessionStart?: () => void;
}

export interface UseVoiceRevealReturn {
  status: VoiceRevealStatus;
  isActive: boolean;
  audioLevel: number;
  lastDebug: VoiceRevealDebugInfo | null;
  errorCode: VoiceRevealErrorCode | null;
  errorDetail: string | null;
  webSpeechAvailable: boolean;
  start: () => Promise<void>;
  stop: () => void;
  toggle: () => void;
  resetSession: () => void;
  clearError: () => void;
}

export function useVoiceReveal({
  enabled,
  transcriptMode = 'delta',
  onTranscript,
  onSessionStart,
}: UseVoiceRevealOptions): UseVoiceRevealReturn {
  const [status, setStatus] = useState<VoiceRevealStatus>('idle');
  const [audioLevel, setAudioLevel] = useState<number>(0);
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
    setLastDebug(null);
    onSessionStartRef.current?.();

    const adapter: VoiceRevealEngineAdapter = new WebSpeechEngine({ transcriptMode });
    adapterRef.current = adapter;

    await adapter.start({
      onTranscript: (chunk) => {
        setLastDebug({
          rawText: chunk.text,
          engine: 'web-speech',
          timestamp: chunk.timestamp,
        });
        onTranscriptRef.current(chunk.text, chunk.isFinal);
      },
      onLevel: (lvl) => {
        setAudioLevel(lvl);
      },
      onStatus: (nextStatus) => {
        setStatus(nextStatus);
      },
      onDebug: (info) => {
        setLastDebug(info);
      },
      onError: (code, detail) => {
        setErrorCode(code);
        setErrorDetail(detail ?? null);
        setAudioLevel(0);
      },
    });
  }, [enabled, stop, transcriptMode]);

  const toggle = useCallback(() => {
    if (status === 'listening' || status === 'processing') {
      stop();
    } else {
      void start();
    }
  }, [status, start, stop]);

  const resetSession = useCallback(() => {
    if (adapterRef.current?.resetTranscript) {
      adapterRef.current.resetTranscript();
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      stop();
      setErrorCode(null);
      setErrorDetail(null);
      setLastDebug(null);
    }
  }, [enabled, stop]);

  useEffect(() => {
    return () => {
      if (adapterRef.current) {
        adapterRef.current.stop();
        adapterRef.current = null;
      }
    };
  }, []);

  const isActive = status === 'listening' || status === 'processing';

  return {
    status,
    isActive,
    audioLevel,
    lastDebug,
    errorCode,
    errorDetail,
    webSpeechAvailable: isWebSpeechSupported(),
    start,
    stop,
    toggle,
    resetSession,
    clearError,
  };
}
