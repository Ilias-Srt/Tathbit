import type {
  VoiceRevealEngineAdapter,
  VoiceRevealEngineCallbacks,
  VoiceRevealErrorCode,
} from './types';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  readonly length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike {
  readonly error: string;
  readonly message?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onsoundstart: (() => void) | null;
  onsoundend: (() => void) | null;
  onspeechstart: (() => void) | null;
  onspeechend: (() => void) | null;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isWebSpeechSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

/**
 * Fast Online Voice Reveal Engine powered by the browser's native Web Speech API.
 * Uses `ar-SA`, `continuous: true`, `interimResults: true` for ultra-low-latency streaming.
 * Automatically restarts on transient silence stops (common on Android Chrome) while active,
 * and cleanly releases the microphone the instant `stop()` is called.
 */
// Module-level cooldown tracker so rapid sequential WebSpeechEngine sessions never collide
// inside Chrome's single shared SpeechRecognitionService!
let lastEngineStoppedAt = 0;

export class WebSpeechEngine implements VoiceRevealEngineAdapter {
  readonly id = 'web-speech' as const;

  private recognition: SpeechRecognitionLike | null = null;
  private active = false;
  private restartTimer: number | null = null;
  private startCooldownTimer: number | null = null;
  private pulseTimer: number | null = null;
  private speechDetected = false;
  private callbacks: VoiceRevealEngineCallbacks | null = null;
  private lastResultIdx = -1;
  private lastSentLength = 0;
  private transcriptMode: 'delta' | 'full';
  private retryAttempted = false;

  constructor(options?: { transcriptMode?: 'delta' | 'full' }) {
    this.transcriptMode = options?.transcriptMode ?? 'delta';
  }

  async start(callbacks: VoiceRevealEngineCallbacks): Promise<void> {
    this.stop();

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      callbacks.onStatus('error');
      callbacks.onError('not-supported');
      return;
    }

    this.callbacks = callbacks;
    this.active = true;
    this.retryAttempted = false;
    this.lastResultIdx = -1;
    this.lastSentLength = 0;

    // Immediately report listening state so UI toggles cleanly even before Chrome fires onstart
    callbacks.onStatus('listening');
    callbacks.onLevel(0.14);

    // If a previous SpeechRecognition just stopped, wait briefly so Chrome finishes releasing
    // the OS microphone stream before spawning the next recognition instance!
    const sinceLastStop = Date.now() - lastEngineStoppedAt;
    if (sinceLastStop < 220) {
      const waitMs = 220 - sinceLastStop;
      this.startCooldownTimer = window.setTimeout(() => {
        this.startCooldownTimer = null;
        if (this.active) this.spawnSession(Ctor);
      }, waitMs);
    } else {
      this.spawnSession(Ctor);
    }
  }

  private spawnSession(Ctor: SpeechRecognitionCtor) {
    if (!this.active || !this.callbacks) return;

    const cb = this.callbacks;
    const rec = new Ctor();
    rec.lang = 'ar-SA';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      if (!this.active) return;
      cb.onStatus('listening');
      cb.onLevel(0.18);
    };

    rec.onsoundstart = () => {
      if (!this.active) return;
      this.speechDetected = true;
      cb.onLevel(0.55);
    };

    rec.onspeechstart = () => {
      if (!this.active) return;
      this.speechDetected = true;
      cb.onLevel(0.8);
    };

    rec.onspeechend = () => {
      if (!this.active) return;
      this.speechDetected = false;
      cb.onLevel(0.15);
    };

    rec.onsoundend = () => {
      if (!this.active) return;
      this.speechDetected = false;
      cb.onLevel(0.1);
    };

    rec.onresult = (ev: SpeechRecognitionEventLike) => {
      if (!this.active) return;
      // Gently pulse level indicator on incoming words
      cb.onLevel(0.85);
      if (this.pulseTimer !== null) window.clearTimeout(this.pulseTimer);
      this.pulseTimer = window.setTimeout(() => {
        if (this.active) cb.onLevel(this.speechDetected ? 0.45 : 0.14);
      }, 280);

      if (this.transcriptMode === 'full') {
        const parts: string[] = [];
        let allFinal = true;
        for (let i = 0; i < ev.results.length; i++) {
          const res = ev.results[i];
          const text = res?.[0]?.transcript?.trim() ?? '';
          if (text) parts.push(text);
          if (!res?.isFinal) allFinal = false;
        }
        const joined = parts.join(' ').trim();
        if (joined) {
          cb.onTranscript({ text: joined, isFinal: allFinal, timestamp: Date.now() });
        }
        return;
      }

      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const res = ev.results[i];
        const text = res?.[0]?.transcript?.trim() ?? '';
        if (!text) continue;

        // Avoid re-emitting identical unchanged prefixes within the same interim slot,
        // while always delivering newly grown words immediately.
        if (i === this.lastResultIdx && !res.isFinal) {
          const delta = text.slice(Math.max(0, this.lastSentLength - 12)).trim();
          this.lastSentLength = text.length;
          if (delta) {
            cb.onTranscript({ text: delta, isFinal: false, timestamp: Date.now() });
          }
        } else {
          this.lastResultIdx = i;
          this.lastSentLength = res.isFinal ? 0 : text.length;
          cb.onTranscript({ text, isFinal: res.isFinal, timestamp: Date.now() });
        }
      }
    };

    rec.onerror = (ev: SpeechRecognitionErrorEventLike) => {
      if (!this.active) return;
      const err = ev.error;

      // Benign transient pauses on Chrome/Android: let onend auto-restart seamlessly
      if (err === 'no-speech' || err === 'aborted') {
        return;
      }

      let code: VoiceRevealErrorCode = 'unknown';
      if (err === 'not-allowed' || err === 'service-not-allowed') {
        code = 'permission-denied';
      } else if (err === 'audio-capture') {
        code = 'no-mic';
      } else if (err === 'network') {
        code = 'network';
      }

      this.active = false;
      this.cleanupRecognitionOnly();
      cb.onLevel(0);
      cb.onStatus('error');
      cb.onError(code, ev.message || err);
    };

    rec.onend = () => {
      if (!this.active) return;
      // Continuous mode on mobile/Chrome still ends after prolonged silence; restart smoothly
      this.lastResultIdx = -1;
      this.lastSentLength = 0;
      const NextCtor = getSpeechRecognitionCtor();
      if (!NextCtor) return;
      this.restartTimer = window.setTimeout(() => {
        if (this.active) {
          this.spawnSession(NextCtor);
        }
      }, 180);
    };

    this.recognition = rec;
    try {
      rec.start();
    } catch (err) {
      // Chrome occasionally throws InvalidStateError if the prior native recognizer is still
      // finalizing teardown -> retry once cleanly after 260ms before surfacing an error!
      this.cleanupRecognitionOnly();
      if (!this.retryAttempted && this.active) {
        this.retryAttempted = true;
        this.restartTimer = window.setTimeout(() => {
          this.restartTimer = null;
          if (this.active) this.spawnSession(Ctor);
        }, 260);
        return;
      }
      this.active = false;
      cb.onStatus('error');
      cb.onError('unknown', err instanceof Error ? err.message : String(err));
    }
  }

  /**
   * Clears accumulated browser recognition results (e.g. when advancing to the next Quiz card)
   * while keeping the microphone continuously listening without requiring a manual restart.
   */
  resetTranscript(): void {
    if (!this.active) return;
    this.lastResultIdx = -1;
    this.lastSentLength = 0;
    if (this.restartTimer !== null) {
      window.clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    this.cleanupRecognitionOnly();
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    this.restartTimer = window.setTimeout(() => {
      if (this.active) {
        this.spawnSession(Ctor);
      }
    }, 90);
  }

  private cleanupRecognitionOnly() {
    if (this.startCooldownTimer !== null) {
      window.clearTimeout(this.startCooldownTimer);
      this.startCooldownTimer = null;
    }
    if (this.restartTimer !== null) {
      window.clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    if (this.pulseTimer !== null) {
      window.clearTimeout(this.pulseTimer);
      this.pulseTimer = null;
    }
    if (this.recognition) {
      const r = this.recognition;
      this.recognition = null;
      lastEngineStoppedAt = Date.now();
      r.onstart = null;
      r.onsoundstart = null;
      r.onsoundend = null;
      r.onspeechstart = null;
      r.onspeechend = null;
      r.onresult = null;
      r.onerror = null;
      r.onend = null;
      // Prefer graceful r.stop() FIRST — calling r.abort() synchronously inside onresult on Chrome
      // can wedge the browser's SpeechRecognitionService until page reload!
      try {
        r.stop();
      } catch {
        try {
          r.abort();
        } catch {
          // Ignore already stopped
        }
      }
    }
  }

  stop(): void {
    this.active = false;
    this.speechDetected = false;
    this.cleanupRecognitionOnly();
    if (this.callbacks) {
      this.callbacks.onLevel(0);
      this.callbacks.onStatus('idle');
    }
    this.callbacks = null;
  }
}
