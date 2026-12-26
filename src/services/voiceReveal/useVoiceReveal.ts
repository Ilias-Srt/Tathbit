import { useCallback, useEffect, useRef, useState } from 'react';
import type {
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
}

export interface UseVoiceRevealReturn {
  status: VoiceRevealStatus;
  isActive: boolean;
  audioLevel: number;
  downloadProgress: VoiceRevealModelProgress | null;
  errorCode: VoiceRevealErrorCode | null;
  errorDetail: string | null;
  webSpeechAvailable: boolean;
  start: () => Promise<void>;
  stop: () => void;
  toggle: () => void;
  clearError: () => void;
}

/**
 * Isolated React hook managing Voice Reveal lifecycle.
 * Automatically stops & releases the microphone immediately whenever:
 * - `enabled` turns false (leaving Flow mode or disabling Hifz mode)
 * - `engineId` changes
 * - the hosting component unmounts (switching tabs)
 */
export function useVoiceReveal({
  enabled,
  engineId,
  onTranscript,
}: UseVoiceRevealOptions): UseVoiceRevealReturn {
  const [status, setStatus] = useState<VoiceRevealStatus>('idle');
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [downloadProgress, setDownloadProgress] = useState<VoiceRevealModelProgress | null>(null);
  const [errorCode, setErrorCode] = useState<VoiceRevealErrorCode | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const adapterRef = useRef<VoiceRevealEngineAdapter | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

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

    const adapter: VoiceRevealEngineAdapter =
      engineId === 'offline-whisper' ? new OfflineWhisperEngine() : new WebSpeechEngine();
    adapterRef.current = adapter;

    await adapter.start({
      onTranscript: (chunk) => {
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

  // Immediately stop & release mic when Flow/Hifz is exited, engine changes, or tab unmounts
  useEffect(() => {
    if (!enabled) {
      stop();
      setErrorCode(null);
      setErrorDetail(null);
    }
  }, [enabled, stop]);

  useEffect(() => {
    stop();
    setErrorCode(null);
    setErrorDetail(null);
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
    errorCode,
    errorDetail,
    webSpeechAvailable: isWebSpeechSupported(),
    start,
    stop,
    toggle,
    clearError,
  };
}
