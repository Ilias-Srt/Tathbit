/// <reference lib="webworker" />

/**
 * Dedicated Web Worker for Offline Quran AI (Whisper ONNX via @huggingface/transformers).
 *
 * - Dynamic import ensures @huggingface/transformers is NEVER bundled into the main app chunk.
 * - Uses browser Cache Storage (`transformers-cache`) so the ~80–100 MB quantized model is
 *   downloaded only once and works 100% offline thereafter.
 * - Runs primary Quran-fine-tuned ONNX model (`Mustanad/whisper-base-ar-quran-onnx`, Apache-2.0,
 *   8-bit quantized conversion of `tarteel-ai/whisper-base-ar-quran`) with fallback if unreachable.
 */

const PRIMARY_MODEL_ID = 'Mustanad/whisper-base-ar-quran-onnx';
const FALLBACK_MODEL_ID = 'ilmara99/whisper-base-ar-quran-onnx';

type WorkerRequest =
  | { type: 'preload'; requestId: number }
  | { type: 'transcribe'; requestId: number; audio: Float32Array };

type AsrPipeline = (
  audio: Float32Array,
  options?: Record<string, unknown>,
) => Promise<{ text?: string } | Array<{ text?: string }>>;

let asrInstance: AsrPipeline | null = null;
let loadingPromise: Promise<AsrPipeline> | null = null;

// Track per-file progress so overall download percentage rises smoothly from 0..100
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
      // Mustanad/whisper-base-ar-quran-onnx uses 8-bit quantized ONNX weights (`q8`),
      // which run with best accuracy and universal support on `wasm` (avoids WebGPU q8 glitches).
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
    try {
      const asr = await loadPipeline();
      // Do NOT pass language/task overrides to Tarteel's monolingual Quran Whisper checkpoint
      const out = await asr(msg.audio);
      const text = Array.isArray(out) ? out.map((x) => x.text ?? '').join(' ') : out?.text ?? '';
      self.postMessage({
        type: 'result',
        requestId: msg.requestId,
        text: text.trim(),
      });
    } catch (err) {
      self.postMessage({
        type: 'error',
        requestId: msg.requestId,
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }
};
