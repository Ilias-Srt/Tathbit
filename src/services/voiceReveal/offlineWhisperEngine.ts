import type {
  VoiceRevealEngineAdapter,
  VoiceRevealEngineCallbacks,
  VoiceRevealModelProgress,
} from './types';

const TARGET_SAMPLE_RATE = 16000;
const WINDOW_SAMPLES = Math.round(TARGET_SAMPLE_RATE * 2.8); // 2.8s window preserves Quranic Madd vowels
const STEP_SAMPLES = Math.round(TARGET_SAMPLE_RATE * 1.2); // 1.2s hop (1.6s overlap)
const VAD_RMS_THRESHOLD = 0.006; // Sensitive enough for quiet recitation, still skips pure silence
const TAIL_SILENCE_MS = 850; // Flush shortly after pausing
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
  durationMs?: number;
  samples?: number;
  rms?: number;
  sampleRate?: number;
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
 * Anti-aliased windowed-averaging downsampler to exact 16 kHz mono Float32Array.
 * Unlike naive single-point linear sampling, averaging across each decimation bin acts as a
 * low-pass anti-aliasing filter so 48kHz/44.1kHz -> 16kHz preserves speech formants cleanly.
 */
export function downsampleTo16kAntiAliased(input: Float32Array, srcRate: number): Float32Array {
  if (srcRate === TARGET_SAMPLE_RATE) return input.slice();
  if (srcRate < TARGET_SAMPLE_RATE) {
    // Upsample linearly if device sample rate is ever below 16kHz
    const ratio = srcRate / TARGET_SAMPLE_RATE;
    const outLen = Math.max(1, Math.round(input.length / ratio));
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

  const ratio = srcRate / TARGET_SAMPLE_RATE;
  const outLen = Math.max(1, Math.floor(input.length / ratio));
  const out = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.max(start + 1, Math.floor((i + 1) * ratio)));
    let sum = 0;
    for (let j = start; j < end; j++) sum += input[j];
    out[i] = sum / (end - start);
  }
  return out;
}

/**
 * Gently normalizes quiet microphone PCM windows so Whisper's Mel filterbank
 * always receives clear speech levels without clipping loud voices.
 */
function normalizeQuietAudio(samples: Float32Array): Float32Array {
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  if (peak < 0.004 || peak >= 0.28) return samples;
  const gain = Math.min(8, 0.55 / peak);
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const v = samples[i] * gain;
    out[i] = v > 1 ? 1 : v < -1 ? -1 : v;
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

const WORKLET_PROCESSOR_CODE = `
class TathbitPcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._buf = new Float32Array(2048);
    this._offset = 0;
  }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    let i = 0;
    while (i < ch.length) {
      const space = this._buf.length - this._offset;
      const take = Math.min(space, ch.length - i);
      this._buf.set(ch.subarray(i, i + take), this._offset);
      this._offset += take;
      i += take;
      if (this._offset >= this._buf.length) {
        const copy = this._buf.slice();
        this.port.postMessage(copy, [copy.buffer]);
        this._offset = 0;
      }
    }
    return true;
  }
}
registerProcessor('tathbit-pcm-capture', TathbitPcmCaptureProcessor);
`;

/**
 * 100% Local & Offline Quran AI Engine (Quantized Whisper ONNX in Web Worker).
 * - Requests native 16 kHz AudioContext when supported (with anti-aliased fallback resampler)
 * - Captures microphone audio via AudioWorkletNode (with ScriptProcessorNode fallback)
 * - Applies RMS VAD + gentle gain normalization + 2.8s overlapping windows
 * - Surfaces raw transcription & errors via `onDebug` and never silently drops worker errors
 */
export class OfflineWhisperEngine implements VoiceRevealEngineAdapter {
  readonly id = 'offline-whisper' as const;

  private active = false;
  private callbacks: VoiceRevealEngineCallbacks | null = null;
  private stream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private silentGain: GainNode | null = null;
  private workletBlobUrl: string | null = null;
  private workerMsgHandler: ((ev: MessageEvent<WorkerMessage>) => void) | null = null;

  private pcmRing: Float32Array = new Float32Array(0);
  private samplesSinceEmit = 0;
  private lastSpeechAt = 0;
  private peakRmsSinceEmit = 0;
  private hadSpeechSinceEmit = false;
  private workerBusy = false;
  private pendingWindow: { audio: Float32Array; rms: number } | null = null;
  private silenceTimer: number | null = null;
  private consecutiveWorkerErrors = 0;

  async start(callbacks: VoiceRevealEngineCallbacks): Promise<void> {
    this.stop();
    this.callbacks = callbacks;
    this.active = true;
    this.consecutiveWorkerErrors = 0;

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

    if (!this.active) {
      for (const track of stream.getTracks()) track.stop();
      return;
    }

    this.stream = stream;

    // 3. Create AudioContext preferring native 16 kHz, falling back cleanly if browser rejects rate
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    let ctx: AudioContext;
    let source: MediaStreamAudioSourceNode;
    try {
      ctx = new AudioCtx({ sampleRate: TARGET_SAMPLE_RATE });
      source = ctx.createMediaStreamSource(stream);
    } catch {
      ctx = new AudioCtx();
      source = ctx.createMediaStreamSource(stream);
    }

    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    this.audioCtx = ctx;
    this.sourceNode = source;

    const silentGain = ctx.createGain();
    silentGain.gain.value = 0;
    this.silentGain = silentGain;

    this.pcmRing = new Float32Array(0);
    this.samplesSinceEmit = 0;
    this.peakRmsSinceEmit = 0;
    this.hadSpeechSinceEmit = false;
    this.workerBusy = false;
    this.pendingWindow = null;

    // Attach worker result & error listener
    const worker = getOrCreateWorker();
    const onWorkerMsg = (ev: MessageEvent<WorkerMessage>) => {
      if (!this.active) return;
      const msg = ev.data;
      if (!msg) return;
      if (msg.type === 'result') {
        this.workerBusy = false;
        this.consecutiveWorkerErrors = 0;
        const rawText = msg.text?.trim() ?? '';
        this.callbacks?.onDebug?.({
          rawText,
          engine: 'offline-whisper',
          timestamp: Date.now(),
          durationMs: msg.durationMs,
          sampleRate: msg.sampleRate,
          samples: msg.samples,
          rms: msg.rms,
        });
        if (rawText) {
          this.callbacks?.onTranscript({
            text: rawText,
            isFinal: true,
            timestamp: Date.now(),
          });
        }
        if (this.pendingWindow) {
          const nextWin = this.pendingWindow;
          this.pendingWindow = null;
          this.dispatchWindow(nextWin.audio, nextWin.rms, ctx.sampleRate);
        } else {
          this.callbacks?.onStatus('listening');
        }
      } else if (msg.type === 'error') {
        this.workerBusy = false;
        this.consecutiveWorkerErrors += 1;
        this.callbacks?.onDebug?.({
          rawText: '',
          engine: 'offline-whisper',
          timestamp: Date.now(),
          durationMs: msg.durationMs,
          error: msg.message || 'Worker transcription error',
        });
        if (this.consecutiveWorkerErrors >= 3) {
          const detail = msg.message || 'Offline Whisper inference error';
          this.stop();
          callbacks.onStatus('error');
          callbacks.onError('model-load-failed', detail);
        } else {
          this.callbacks?.onStatus('listening');
        }
      }
    };
    this.workerMsgHandler = onWorkerMsg;
    worker.addEventListener('message', onWorkerMsg);

    const handlePcmFrame = (rawFrame: Float32Array) => {
      if (!this.active) return;
      const rms = computeRms(rawFrame);
      const normLevel = Math.min(1, rms * 10);
      this.callbacks?.onLevel(normLevel);

      const resampled = downsampleTo16kAntiAliased(rawFrame, ctx.sampleRate);
      if (rms >= VAD_RMS_THRESHOLD) {
        this.lastSpeechAt = Date.now();
        this.hadSpeechSinceEmit = true;
        if (rms > this.peakRmsSinceEmit) this.peakRmsSinceEmit = rms;
      }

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

      if (
        this.samplesSinceEmit >= STEP_SAMPLES &&
        this.pcmRing.length >= Math.round(TARGET_SAMPLE_RATE * 0.9) &&
        this.hadSpeechSinceEmit
      ) {
        const snapshot = normalizeQuietAudio(this.pcmRing.slice());
        const peakRms = this.peakRmsSinceEmit;
        this.samplesSinceEmit = 0;
        this.peakRmsSinceEmit = 0;
        this.hadSpeechSinceEmit = false;
        this.queueOrDispatchWindow(snapshot, peakRms, ctx.sampleRate);
      }
    };

    // Prefer modern AudioWorkletNode; cleanly fall back to ScriptProcessorNode if unavailable
    let workletWired = false;
    if (typeof AudioWorkletNode !== 'undefined' && ctx.audioWorklet) {
      try {
        const blob = new Blob([WORKLET_PROCESSOR_CODE], { type: 'application/javascript' });
        const url = URL.createObjectURL(blob);
        this.workletBlobUrl = url;
        await ctx.audioWorklet.addModule(url);
        if (!this.active) return;
        const worklet = new AudioWorkletNode(ctx, 'tathbit-pcm-capture');
        worklet.port.onmessage = (ev: MessageEvent<Float32Array>) => {
          if (ev.data instanceof Float32Array) handlePcmFrame(ev.data);
        };
        source.connect(worklet);
        worklet.connect(silentGain);
        silentGain.connect(ctx.destination);
        this.workletNode = worklet;
        workletWired = true;
      } catch {
        workletWired = false;
      }
    }

    if (!workletWired && this.active) {
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      processor.onaudioprocess = (ev) => {
        handlePcmFrame(ev.inputBuffer.getChannelData(0));
      };
      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(ctx.destination);
      this.processorNode = processor;
    }

    // Tail flush when reciter pauses after speaking
    this.silenceTimer = window.setInterval(() => {
      if (!this.active || !this.hadSpeechSinceEmit) return;
      if (
        Date.now() - this.lastSpeechAt >= TAIL_SILENCE_MS &&
        this.pcmRing.length >= Math.round(TARGET_SAMPLE_RATE * 0.5)
      ) {
        const snapshot = normalizeQuietAudio(this.pcmRing.slice());
        const peakRms = this.peakRmsSinceEmit;
        this.samplesSinceEmit = 0;
        this.peakRmsSinceEmit = 0;
        this.hadSpeechSinceEmit = false;
        this.queueOrDispatchWindow(snapshot, peakRms, ctx.sampleRate);
      }
    }, 300);

    callbacks.onStatus('listening');
  }

  private queueOrDispatchWindow(audio: Float32Array, rms: number, sampleRate: number) {
    if (!this.active) return;
    if (this.workerBusy) {
      this.pendingWindow = { audio, rms };
      return;
    }
    this.dispatchWindow(audio, rms, sampleRate);
  }

  private dispatchWindow(audio: Float32Array, rms: number, sampleRate: number) {
    if (!this.active) return;
    const worker = getOrCreateWorker();
    this.workerBusy = true;
    this.callbacks?.onStatus('processing');
    const requestId = ++reqCounter;
    worker.postMessage(
      { type: 'transcribe', requestId, audio, rms: Number(rms.toFixed(4)), sampleRate },
      [audio.buffer],
    );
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

    if (this.workletNode) {
      this.workletNode.port.onmessage = null;
      try {
        this.workletNode.disconnect();
      } catch {
        // ignore
      }
      this.workletNode = null;
    }

    if (this.workletBlobUrl) {
      URL.revokeObjectURL(this.workletBlobUrl);
      this.workletBlobUrl = null;
    }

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
