import type {
  VoiceRevealEngineAdapter,
  VoiceRevealEngineCallbacks,
  VoiceRevealModelProgress,
} from './types';

const TARGET_SAMPLE_RATE = 16000;
const WINDOW_SAMPLES = Math.round(TARGET_SAMPLE_RATE * 2.0); // 2.0s audio window
const STEP_SAMPLES = Math.round(TARGET_SAMPLE_RATE * 1.35); // 1.35s hop (0.65s overlap)
const VAD_RMS_THRESHOLD = 0.012; // Silence gate to skip idle CPU work
const TAIL_SILENCE_MS = 900; // Flush remaining speech briefly after pausing
const MODEL_CACHE_FLAG_KEY = 'tathbit_voice_whisper_ready_v1';

interface WorkerMessage {
  type: 'progress' | 'ready' | 'result' | 'error';
  requestId?: number;
  progress?: number;
  file?: string;
  loaded?: number;
  total?: number;
  status?: string;
  text?: string;
  message?: string;
}

let sharedWorker: Worker | null = null;
let sharedModelReady = false;
let reqCounter = 1;

function getOrCreateWorker(): Worker {
  if (!sharedWorker) {
    sharedWorker = new Worker(new URL('./whisperWorker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return sharedWorker;
}

/**
 * Checks whether the quantized Offline Quran AI model is already cached in browser Cache Storage.
 */
export async function isOfflineModelCached(): Promise<boolean> {
  if (sharedModelReady) return true;
  try {
    if (typeof caches !== 'undefined') {
      const cache = await caches.open('transformers-cache');
      const keys = await cache.keys();
      const hasQuranOnnx = keys.some(
        (req) =>
          (req.url.includes('whisper-base-ar-quran-onnx') ||
            req.url.includes('tarteel-ai-onnx-whisper-base-ar-quran')) &&
          req.url.includes('.onnx'),
      );
      if (hasQuranOnnx) {
        try {
          localStorage.setItem(MODEL_CACHE_FLAG_KEY, '1');
        } catch {
          // ignore
        }
        return true;
      }
    }
  } catch {
    // Fallback to flag below
  }
  try {
    return localStorage.getItem(MODEL_CACHE_FLAG_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Pre-downloads and compiles the Offline Quran AI ONNX model inside the Web Worker,
 * reporting progress from 0..100%. Cached persistently in `transformers-cache`.
 */
export function preloadOfflineModel(
  onProgress?: (progress: VoiceRevealModelProgress) => void,
): Promise<void> {
  if (sharedModelReady) {
    onProgress?.({ progress: 100, status: 'ready' });
    return Promise.resolve();
  }

  return new Promise<void>((resolve, reject) => {
    const worker = getOrCreateWorker();
    const requestId = ++reqCounter;

    const handleMsg = (ev: MessageEvent<WorkerMessage>) => {
      const msg = ev.data;
      if (!msg) return;
      if (msg.type === 'progress') {
        onProgress?.({
          progress: msg.progress ?? 0,
          file: msg.file,
          loaded: msg.loaded,
          total: msg.total,
          status: msg.status,
        });
      } else if (msg.type === 'ready' && msg.requestId === requestId) {
        worker.removeEventListener('message', handleMsg);
        worker.removeEventListener('error', handleErr);
        sharedModelReady = true;
        try {
          localStorage.setItem(MODEL_CACHE_FLAG_KEY, '1');
        } catch {
          // ignore
        }
        onProgress?.({ progress: 100, status: 'ready' });
        resolve();
      } else if (msg.type === 'error' && msg.requestId === requestId) {
        worker.removeEventListener('message', handleMsg);
        worker.removeEventListener('error', handleErr);
        reject(new Error(msg.message || 'Model download failed'));
      }
    };

    const handleErr = (ev: ErrorEvent) => {
      worker.removeEventListener('message', handleMsg);
      worker.removeEventListener('error', handleErr);
      reject(new Error(ev.message || 'Worker error'));
    };

    worker.addEventListener('message', handleMsg);
    worker.addEventListener('error', handleErr);
    worker.postMessage({ type: 'preload', requestId });
  });
}

/**
 * Deletes the cached Offline Quran AI model from browser Cache Storage to free disk space.
 */
export async function clearOfflineModelCache(): Promise<void> {
  sharedModelReady = false;
  if (sharedWorker) {
    sharedWorker.terminate();
    sharedWorker = null;
  }
  try {
    localStorage.removeItem(MODEL_CACHE_FLAG_KEY);
  } catch {
    // ignore
  }
  try {
    if (typeof caches !== 'undefined') {
      const cache = await caches.open('transformers-cache');
      const keys = await cache.keys();
      await Promise.all(
        keys
          .filter(
            (req) =>
              req.url.includes('whisper-base-ar-quran-onnx') ||
              req.url.includes('tarteel-ai-onnx-whisper-base-ar-quran'),
          )
          .map((req) => cache.delete(req)),
      );
    }
  } catch {
    // ignore
  }
}

/**
 * Linearly resamples mono Float32 PCM from `srcRate` down to 16 kHz for Whisper.
 */
function downsampleTo16k(input: Float32Array, srcRate: number): Float32Array {
  if (srcRate === TARGET_SAMPLE_RATE) return input.slice();
  const ratio = srcRate / TARGET_SAMPLE_RATE;
  const outLen = Math.max(1, Math.floor(input.length / ratio));
  const out = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const s0 = input[idx] ?? 0;
    const s1 = input[Math.min(input.length - 1, idx + 1)] ?? s0;
    out[i] = s0 + (s1 - s0) * frac;
  }
  return out;
}

function computeRms(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = samples[i];
    sum += v * v;
  }
  return Math.sqrt(sum / samples.length);
}

/**
 * 100% Local & Offline Quran AI Engine (Quantized Whisper ONNX in Web Worker).
 * - Captures microphone PCM audio, downsamples to 16 kHz mono
 * - Uses RMS Voice Activity Detection (VAD) so silence never wastes CPU
 * - Emits overlapping 2.0s windows (0.65s overlap) to the Web Worker without blocking UI
 * - Guarantees immediate microphone track release when `stop()` is called
 */
export class OfflineWhisperEngine implements VoiceRevealEngineAdapter {
  readonly id = 'offline-whisper' as const;

  private active = false;
  private callbacks: VoiceRevealEngineCallbacks | null = null;
  private stream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private silentGain: GainNode | null = null;
  private workerMsgHandler: ((ev: MessageEvent<WorkerMessage>) => void) | null = null;

  private pcmRing: Float32Array = new Float32Array(0);
  private samplesSinceEmit = 0;
  private lastSpeechAt = 0;
  private hadSpeechSinceEmit = false;
  private workerBusy = false;
  private pendingWindow: Float32Array | null = null;
  private silenceTimer: number | null = null;

  async start(callbacks: VoiceRevealEngineCallbacks): Promise<void> {
    this.stop();
    this.callbacks = callbacks;
    this.active = true;

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      this.active = false;
      callbacks.onStatus('error');
      callbacks.onError('not-supported');
      return;
    }

    // 1. Lazy-load / download the ONNX Quran model in the Web Worker first
    try {
      callbacks.onStatus('downloading');
      await preloadOfflineModel((p) => {
        if (this.active) callbacks.onProgress?.(p);
      });
    } catch (err) {
      if (!this.active) return;
      this.active = false;
      callbacks.onStatus('error');
      callbacks.onError('model-load-failed', err instanceof Error ? err.message : String(err));
      return;
    }

    if (!this.active) return;

    // 2. Request microphone access
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch (err) {
      if (!this.active) return;
      this.active = false;
      const name = err instanceof DOMException ? err.name : '';
      const code =
        name === 'NotAllowedError' || name === 'PermissionDeniedError'
          ? 'permission-denied'
          : name === 'NotFoundError' || name === 'DevicesNotFoundError'
            ? 'no-mic'
            : 'unknown';
      callbacks.onStatus('error');
      callbacks.onError(code, err instanceof Error ? err.message : String(err));
      return;
    }

    // User may have stopped while permission prompt was open
    if (!this.active) {
      for (const track of stream.getTracks()) track.stop();
      return;
    }

    this.stream = stream;

    // 3. Wire up Web Audio 16kHz downsampler + VAD ring buffer
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    this.audioCtx = ctx;

    const source = ctx.createMediaStreamSource(stream);
    const processor = ctx.createScriptProcessor(4096, 1, 1);
    const silentGain = ctx.createGain();
    silentGain.gain.value = 0;

    this.sourceNode = source;
    this.processorNode = processor;
    this.silentGain = silentGain;

    this.pcmRing = new Float32Array(0);
    this.samplesSinceEmit = 0;
    this.hadSpeechSinceEmit = false;
    this.workerBusy = false;
    this.pendingWindow = null;

    // Attach worker result listener
    const worker = getOrCreateWorker();
    const onWorkerMsg = (ev: MessageEvent<WorkerMessage>) => {
      if (!this.active) return;
      const msg = ev.data;
      if (!msg) return;
      if (msg.type === 'result') {
        this.workerBusy = false;
        if (msg.text) {
          this.callbacks?.onTranscript({
            text: msg.text,
            isFinal: true,
            timestamp: Date.now(),
          });
        }
        if (this.pendingWindow) {
          const nextWin = this.pendingWindow;
          this.pendingWindow = null;
          this.dispatchWindow(nextWin);
        } else {
          this.callbacks?.onStatus('listening');
        }
      } else if (msg.type === 'error') {
        this.workerBusy = false;
        this.callbacks?.onStatus('listening');
      }
    };
    this.workerMsgHandler = onWorkerMsg;
    worker.addEventListener('message', onWorkerMsg);

    processor.onaudioprocess = (ev) => {
      if (!this.active) return;
      const input = ev.inputBuffer.getChannelData(0);
      const rms = computeRms(input);
      // Scale RMS into comfortable visual 0..1 level
      const normLevel = Math.min(1, rms * 8);
      this.callbacks?.onLevel(normLevel);

      const resampled = downsampleTo16k(input, ctx.sampleRate);
      if (rms >= VAD_RMS_THRESHOLD) {
        this.lastSpeechAt = Date.now();
        this.hadSpeechSinceEmit = true;
      }

      // Append to rolling ring buffer capped at WINDOW_SAMPLES
      const combinedLen = this.pcmRing.length + resampled.length;
      const nextRing = new Float32Array(Math.min(WINDOW_SAMPLES, combinedLen));
      if (combinedLen <= WINDOW_SAMPLES) {
        nextRing.set(this.pcmRing, 0);
        nextRing.set(resampled, this.pcmRing.length);
      } else {
        const overflow = combinedLen - WINDOW_SAMPLES;
        if (overflow < this.pcmRing.length) {
          const keepOld = this.pcmRing.subarray(overflow);
          nextRing.set(keepOld, 0);
          nextRing.set(resampled, keepOld.length);
        } else {
          nextRing.set(resampled.subarray(resampled.length - WINDOW_SAMPLES), 0);
        }
      }
      this.pcmRing = nextRing;
      this.samplesSinceEmit += resampled.length;

      // Emit overlapping window once enough new audio arrived AND speech was active
      if (
        this.samplesSinceEmit >= STEP_SAMPLES &&
        this.pcmRing.length >= Math.round(TARGET_SAMPLE_RATE * 0.9) &&
        this.hadSpeechSinceEmit
      ) {
        const snapshot = this.pcmRing.slice();
        this.samplesSinceEmit = 0;
        this.hadSpeechSinceEmit = false;
        this.queueOrDispatchWindow(snapshot);
      }
    };

    source.connect(processor);
    processor.connect(silentGain);
    silentGain.connect(ctx.destination);

    // Tail flush: if user finishes a short phrase and pauses for ~0.9s, flush immediately
    this.silenceTimer = window.setInterval(() => {
      if (!this.active || !this.hadSpeechSinceEmit) return;
      if (
        Date.now() - this.lastSpeechAt >= TAIL_SILENCE_MS &&
        this.pcmRing.length >= Math.round(TARGET_SAMPLE_RATE * 0.5)
      ) {
        const snapshot = this.pcmRing.slice();
        this.samplesSinceEmit = 0;
        this.hadSpeechSinceEmit = false;
        this.queueOrDispatchWindow(snapshot);
      }
    }, 350);

    callbacks.onStatus('listening');
  }

  private queueOrDispatchWindow(audio: Float32Array) {
    if (!this.active) return;
    if (this.workerBusy) {
      // Keep only the freshest audio window so slow devices never build latency backlog
      this.pendingWindow = audio;
      return;
    }
    this.dispatchWindow(audio);
  }

  private dispatchWindow(audio: Float32Array) {
    if (!this.active) return;
    const worker = getOrCreateWorker();
    this.workerBusy = true;
    this.callbacks?.onStatus('processing');
    const requestId = ++reqCounter;
    worker.postMessage({ type: 'transcribe', requestId, audio }, [audio.buffer]);
  }

  stop(): void {
    this.active = false;
    this.workerBusy = false;
    this.pendingWindow = null;
    this.hadSpeechSinceEmit = false;

    if (this.silenceTimer !== null) {
      window.clearInterval(this.silenceTimer);
      this.silenceTimer = null;
    }

    if (this.workerMsgHandler && sharedWorker) {
      sharedWorker.removeEventListener('message', this.workerMsgHandler);
    }
    this.workerMsgHandler = null;

    if (this.processorNode) {
      this.processorNode.onaudioprocess = null;
      try {
        this.processorNode.disconnect();
      } catch {
        // ignore
      }
      this.processorNode = null;
    }

    if (this.sourceNode) {
      try {
        this.sourceNode.disconnect();
      } catch {
        // ignore
      }
      this.sourceNode = null;
    }

    if (this.silentGain) {
      try {
        this.silentGain.disconnect();
      } catch {
        // ignore
      }
      this.silentGain = null;
    }

    if (this.audioCtx) {
      const ctx = this.audioCtx;
      this.audioCtx = null;
      void ctx.close().catch(() => {});
    }

    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        try {
          track.stop();
        } catch {
          // ignore
        }
      }
      this.stream = null;
    }

    if (this.callbacks) {
      this.callbacks.onLevel(0);
      this.callbacks.onStatus('idle');
    }
    this.callbacks = null;
  }
}
