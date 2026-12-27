/// <reference lib="webworker" />

/**
 * Dedicated Web Worker for Offline Quran AI (Whisper ONNX via @huggingface/transformers).
 *
 * Fixes applied:
 * - Explicitly sets `env.useBrowserCache = true`, `env.useWasmCache = true`, and
 *   `numThreads = 1` when `!self.crossOriginIsolated` so ONNX Runtime Web NEVER hangs
 *   waiting for SharedArrayBuffer on Cloudflare Pages / standard HTTPS origins.
 * - Passes `max_new_tokens: 96` so Mustanad/Tarteel's `generation_config.json`
 *   (`max_length: 1024 > max_target_positions: 448`) never overflows or loops.
 * - Reports raw transcription output, inference duration, and errors cleanly for debugging.
 */

const PRIMARY_MODEL_ID = 'Mustanad/whisper-base-ar-quran-onnx';
const FALLBACK_MODEL_ID = 'ilmara99/whisper-base-ar-quran-onnx';

// CRITICAL: Hugging Face's CloudFront WAF returns 404 (without CORS headers) whenever a cross-origin
// request carries `Referer: https://*.workers.dev/`. Stripping Referer inside this isolated worker
// ensures Hugging Face & CDN fetches succeed cleanly from Cloudflare Workers Static Assets and all hosts.
const nativeWorkerFetch = globalThis.fetch.bind(globalThis);
const noReferrerFetch: typeof fetch = (input, init) => {
  if (typeof input === 'string' || input instanceof URL) {
    return nativeWorkerFetch(input, { ...init, referrerPolicy: 'no-referrer' });
  }
  return nativeWorkerFetch(new Request(input, { ...init, referrerPolicy: 'no-referrer' }));
};
globalThis.fetch = noReferrerFetch;

type WorkerRequest =
  | { type: 'preload'; requestId: number }
  | { type: 'transcribe'; requestId: number; audio: Float32Array; rms?: number; sampleRate?: number };

type AsrPipeline = (
  audio: Float32Array,
  options?: Record<string, unknown>,
) => Promise<{ text?: string } | Array<{ text?: string }>>;

let asrInstance: AsrPipeline | null = null;
let loadingPromise: Promise<AsrPipeline> | null = null;

const fileProgressMap = new Map<string, { loaded: number; total: number }>();

function reportAggregateProgress(raw: {
  status?: string;
  file?: string;
  progress?: number;
  loaded?: number;
  total?: number;
}) {
  if (raw.file && typeof raw.loaded === 'number' && typeof raw.total === 'number' && raw.total > 0) {
    fileProgressMap.set(raw.file, { loaded: raw.loaded, total: raw.total });
  }

  let totalLoaded = 0;
  let totalSize = 0;
  for (const entry of fileProgressMap.values()) {
    totalLoaded += entry.loaded;
    totalSize += entry.total;
  }

  const pct =
    totalSize > 0
      ? Math.min(100, Math.round((totalLoaded / totalSize) * 100))
      : typeof raw.progress === 'number'
        ? Math.min(100, Math.round(raw.progress))
        : 0;

  self.postMessage({
    type: 'progress',
    progress: pct,
    file: raw.file,
    loaded: totalLoaded || raw.loaded,
    total: totalSize || raw.total,
    status: raw.status,
  });
}

async function loadPipeline(): Promise<AsrPipeline> {
  if (asrInstance) return asrInstance;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    const transformers = await import('@huggingface/transformers');
    const { env, pipeline } = transformers;

    env.allowLocalModels = false;
    env.useBrowserCache = true;
    // Also force no-referrer on transformers.js's cached env.fetch reference
    if ('fetch' in env) {
      (env as { fetch?: typeof fetch }).fetch = noReferrerFetch;
    }
    // Cache downloaded ONNX Runtime WASM files in browser Cache Storage for 100% offline reuse
    if ('useWasmCache' in env) {
      (env as { useWasmCache?: boolean }).useWasmCache = true;
    }

    // Critical for Cloudflare Pages / standard HTTPS (non-COOP/COEP):
    // Keep WASM single-threaded when SharedArrayBuffer is unavailable so inference never hangs!
    const onnxWasm = (
      env.backends as {
        onnx?: { wasm?: { proxy?: boolean; numThreads?: number } };
      }
    )?.onnx?.wasm;
    if (onnxWasm) {
      onnxWasm.proxy = false;
      onnxWasm.numThreads = self.crossOriginIsolated
        ? Math.min(4, self.navigator?.hardwareConcurrency || 2)
        : 1;
    }

    const progressCallback = (data: {
      status?: string;
      file?: string;
      progress?: number;
      loaded?: number;
      total?: number;
    }) => {
      reportAggregateProgress(data);
    };

    const tryLoad = async (modelId: string): Promise<AsrPipeline> => {
      const pipe = await pipeline('automatic-speech-recognition', modelId, {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: progressCallback,
      });
      return pipe as unknown as AsrPipeline;
    };

    fileProgressMap.clear();
    try {
      asrInstance = await tryLoad(PRIMARY_MODEL_ID);
      return asrInstance;
    } catch (primaryErr) {
      fileProgressMap.clear();
      try {
        asrInstance = await tryLoad(FALLBACK_MODEL_ID);
        return asrInstance;
      } catch {
        loadingPromise = null;
        throw primaryErr;
      }
    }
  })();

  return loadingPromise;
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  if (!msg) return;

  if (msg.type === 'preload') {
    try {
      await loadPipeline();
      self.postMessage({ type: 'ready', requestId: msg.requestId });
    } catch (err) {
      self.postMessage({
        type: 'error',
        requestId: msg.requestId,
        message: err instanceof Error ? err.message : String(err),
      });
    }
    return;
  }

  if (msg.type === 'transcribe') {
    const t0 = performance.now();
    try {
      const asr = await loadPipeline();
      // Pass ONLY max_new_tokens (never language/task on monolingual Tarteel Quran Whisper!)
      // Prevents generation_config.json max_length=1024 from exceeding max_target_positions=448.
      const out = await asr(msg.audio, {
        max_new_tokens: 96,
      });
      const text = Array.isArray(out) ? out.map((x) => x.text ?? '').join(' ') : out?.text ?? '';
      self.postMessage({
        type: 'result',
        requestId: msg.requestId,
        text: text.trim(),
        durationMs: Math.round(performance.now() - t0),
        samples: msg.audio.length,
        rms: msg.rms,
        sampleRate: msg.sampleRate,
      });
    } catch (err) {
      self.postMessage({
        type: 'error',
        requestId: msg.requestId,
        message: err instanceof Error ? err.message : String(err),
        durationMs: Math.round(performance.now() - t0),
      });
    }
  }
};
