import {
  putCustomMushafPageImagesBatch,
  type CustomMushafPageImage,
} from '../storage/db';

const IMAGE_EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  svg: 'image/svg+xml',
};

function parsePageNumberFromName(fileName: string): { page: number; mime: string } | null {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  if (base.startsWith('.') || base.startsWith('__MACOSX')) return null;
  const extMatch = base.match(/\.([a-zA-Z0-9]+)$/);
  if (!extMatch) return null;
  const ext = extMatch[1].toLowerCase();
  const mime = IMAGE_EXT_TO_MIME[ext];
  if (!mime) return null;

  const numMatches = base.replace(/\.[^.]+$/, '').match(/\d+/g);
  if (!numMatches || numMatches.length === 0) return null;
  const page = Number(numMatches[numMatches.length - 1]);
  if (!Number.isInteger(page) || page < 1 || page > 604) return null;
  return { page, mime };
}

async function inflateRawBytes(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('ZIP decompression is not supported in this browser — please select extracted image files instead.');
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  await writer.write(new Uint8Array(compressed));
  await writer.close();
  const ab = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(ab);
}

/**
 * Lightweight 100% client-side ZIP reader (supports Stored=0 & Deflate=8 entries)
 * so users can drop a private local 604-page ZIP without any external server or upload.
 */
async function extractImagesFromZip(
  file: File,
  onProgress?: (done: number, total: number) => void,
): Promise<CustomMushafPageImage[]> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const view = new DataView(buf);

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  const minOffset = Math.max(0, bytes.length - 65558);
  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error('Invalid ZIP file (could not find ZIP directory).');
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const decoder = new TextDecoder('utf-8');

  interface ZipEntryMeta {
    name: string;
    page: number;
    mime: string;
    method: number;
    compSize: number;
    localHeaderOffset: number;
  }

  const targets: ZipEntryMeta[] = [];
  let cursor = cdOffset;
  for (let i = 0; i < totalEntries && cursor + 46 <= bytes.length; i++) {
    if (view.getUint32(cursor, true) !== 0x02014b50) break;
    const method = view.getUint16(cursor + 10, true);
    const compSize = view.getUint32(cursor + 20, true);
    const nameLen = view.getUint16(cursor + 28, true);
    const extraLen = view.getUint16(cursor + 30, true);
    const commentLen = view.getUint16(cursor + 32, true);
    const localHeaderOffset = view.getUint32(cursor + 42, true);
    const name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLen));
    cursor += 46 + nameLen + extraLen + commentLen;

    const parsed = parsePageNumberFromName(name);
    if (parsed && (method === 0 || method === 8)) {
      targets.push({
        name,
        page: parsed.page,
        mime: parsed.mime,
        method,
        compSize,
        localHeaderOffset,
      });
    }
  }

  const imported: CustomMushafPageImage[] = [];
  const now = Date.now();
  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    const lh = t.localHeaderOffset;
    if (lh + 30 > bytes.length || view.getUint32(lh, true) !== 0x04034b50) continue;
    const lhNameLen = view.getUint16(lh + 26, true);
    const lhExtraLen = view.getUint16(lh + 28, true);
    const dataStart = lh + 30 + lhNameLen + lhExtraLen;
    const compSlice = bytes.subarray(dataStart, dataStart + t.compSize);
    const rawBytes = t.method === 0 ? compSlice : await inflateRawBytes(compSlice);
    imported.push({
      page: t.page,
      blob: new Blob([new Uint8Array(rawBytes)], { type: t.mime }),
      mime: t.mime,
      name: t.name,
      importedAt: now,
    });
    if (onProgress && (i % 10 === 0 || i === targets.length - 1)) {
      onProgress(i + 1, targets.length);
    }
  }
  return imported;
}

/**
 * Imports user-selected local page images (001.jpg..604.jpg) OR a .zip archive into IndexedDB.
 */
export async function importCustomMushafFiles(
  files: FileList | File[],
  onProgress?: (done: number, total: number) => void,
): Promise<{ importedCount: number; skippedCount: number }> {
  const fileArr = Array.from(files);
  const allItems: CustomMushafPageImage[] = [];
  let skippedCount = 0;

  if (fileArr.length === 1 && fileArr[0].name.toLowerCase().endsWith('.zip')) {
    const zipItems = await extractImagesFromZip(fileArr[0], onProgress);
    allItems.push(...zipItems);
  } else {
    const now = Date.now();
    for (let i = 0; i < fileArr.length; i++) {
      const f = fileArr[i];
      const parsed = parsePageNumberFromName(f.name);
      if (!parsed) {
        skippedCount++;
        continue;
      }
      allItems.push({
        page: parsed.page,
        blob: f,
        mime: f.type || parsed.mime,
        name: f.name,
        importedAt: now,
      });
      if (onProgress && (i % 15 === 0 || i === fileArr.length - 1)) {
        onProgress(i + 1, fileArr.length);
      }
    }
  }

  // Persist in batches of 30 to keep IndexedDB transactions snappy
  for (let i = 0; i < allItems.length; i += 30) {
    await putCustomMushafPageImagesBatch(allItems.slice(i, i + 30));
  }

  return { importedCount: allItems.length, skippedCount };
}
