import type { QuranVerse, RiwayaDataset, RiwayaMeta, RiwayatManifest, SurahMeta } from '../types/quran';
import { getCachedRiwaya, saveRiwayaToDb } from '../storage/db';

const TASHKEEL_RE = /[\u064B-\u0652\u0670]/;

export interface ValidationReport {
  valid: boolean;
  surahCount: number;
  verseCount: number;
  tashkeelCoverage: number;
  errors: string[];
}

/**
 * Validates any loaded or user-imported Riwaya dataset:
 * - Surahs 1..114 all present
 * - Complete Tashkeel coverage (>= 99% of verses vocalized)
 * - Valid verse numbering and Madani-604 page / Juz / Hizb bounds
 * - Matches expected verse count when specified
 */
export function validateRiwayaDataset(dataset: RiwayaDataset): ValidationReport {
  const errors: string[] = [];
  if (!dataset || !dataset.meta || !Array.isArray(dataset.verses)) {
    return {
      valid: false,
      surahCount: 0,
      verseCount: 0,
      tashkeelCoverage: 0,
      errors: ['Missing meta or verses array.'],
    };
  }

  const surahSet = new Set<number>();
  const seenKeys = new Set<string>();
  let tashkeelCount = 0;

  for (const v of dataset.verses) {
    if (!Number.isInteger(v.surah) || v.surah < 1 || v.surah > 114) {
      errors.push(`Invalid surah number: ${String(v.surah)}`);
      if (errors.length >= 10) break;
      continue;
    }
    if (!Number.isInteger(v.ayah) || v.ayah < 1) {
      errors.push(`Invalid ayah number at ${v.surah}:${String(v.ayah)}`);
      if (errors.length >= 10) break;
      continue;
    }
    const key = `${v.surah}:${v.ayah}`;
    if (seenKeys.has(key)) {
      errors.push(`Duplicate verse ${key}`);
      if (errors.length >= 10) break;
    }
    seenKeys.add(key);
    surahSet.add(v.surah);

    if (typeof v.text !== 'string' || v.text.trim().length === 0) {
      errors.push(`Empty verse text at ${key}`);
      if (errors.length >= 10) break;
    } else if (TASHKEEL_RE.test(v.text)) {
      tashkeelCount++;
    }

    if (v.page < 1 || v.page > 604) {
      errors.push(`Out-of-range Madani page (${v.page}) at ${key}`);
      if (errors.length >= 10) break;
    }
    if (v.juz < 1 || v.juz > 30) {
      errors.push(`Out-of-range Juz (${v.juz}) at ${key}`);
      if (errors.length >= 10) break;
    }
    if (v.hizb < 1 || v.hizb > 60) {
      errors.push(`Out-of-range Hizb (${v.hizb}) at ${key}`);
      if (errors.length >= 10) break;
    }
  }

  if (surahSet.size !== 114) {
    errors.push(`Expected all 114 surahs, found ${surahSet.size}.`);
  }

  if (dataset.meta.expectedVerses > 0 && dataset.verses.length !== dataset.meta.expectedVerses) {
    errors.push(
      `Expected ${dataset.meta.expectedVerses} verses for ${dataset.meta.nameEn}, found ${dataset.verses.length}.`,
    );
  }

  const tashkeelCoverage =
    dataset.verses.length > 0 ? Number(((tashkeelCount / dataset.verses.length) * 100).toFixed(2)) : 0;
  if (tashkeelCoverage < 99) {
    errors.push(`Incomplete Tashkeel coverage (${tashkeelCoverage}% < 99%).`);
  }

  return {
    valid: errors.length === 0,
    surahCount: surahSet.size,
    verseCount: dataset.verses.length,
    tashkeelCoverage,
    errors,
  };
}

export async function fetchRiwayatManifest(): Promise<RiwayatManifest> {
  // Strictly relative path works on root "/" AND any GitHub Pages subpath (e.g. /tathbit/)
  try {
    const res = await fetch('./data/riwayat/manifest.json?v=8', { cache: 'no-store' });
    if (res.ok) {
      return (await res.json()) as RiwayatManifest;
    }
  } catch {
    // Fallback below (e.g. strict offline SW cache match on unversioned URL)
  }
  const fallbackRes = await fetch('./data/riwayat/manifest.json');
  if (!fallbackRes.ok) {
    throw new Error(`Failed to fetch Riwayat manifest (HTTP ${fallbackRes.status})`);
  }
  return (await fallbackRes.json()) as RiwayatManifest;
}

export {
  buildAlignedRiwayaBlocks,
  getVerseHafsSpan,
  type AlignedRiwayaEntry,
  type AlignedVerseSpanBlock,
  type HafsSpan,
} from '../search/riwayaAlign';

/**
 * Finds the matching verse in another Riwaya dataset across differing verse numbering systems
 * (Kufi / Madani Akhir / Basri / Makki) using canonical hafsRef mapping.
 */
export function findMatchingVerseInDataset(
  dataset: RiwayaDataset,
  surah: number,
  ayah: number,
  hafsRef?: string,
): QuranVerse | undefined {
  const canonicalHafsKey = hafsRef ? hafsRef.split('-')[0] : `${surah}:${ayah}`;

  if (dataset.meta.numberingSystem === 'Kufi') {
    return (
      dataset.verses.find((v) => v.id === canonicalHafsKey) ??
      dataset.verses.find((v) => v.surah === surah && v.ayah === ayah)
    );
  }

  const byRef = dataset.verses.find((v) => {
    if (v.hafsRef === canonicalHafsKey) return true;
    if (v.hafsRef) {
      const m = v.hafsRef.match(/^(\d+):(\d+)-(\d+)$/);
      if (m) {
        const s = Number(m[1]);
        const start = Number(m[2]);
        const end = Number(m[3]);
        const [cs, ca] = canonicalHafsKey.split(':').map(Number);
        if (s === cs && ca >= start && ca <= end) return true;
      }
    }
    return !v.hafsRef && v.id === canonicalHafsKey;
  });
  return byRef ?? dataset.verses.find((v) => v.surah === surah && v.ayah === ayah);
}

/**
 * Loads a Riwaya from IndexedDB first (instant offline), falling back to /data/riwayat/<id>.json,
 * validates it strictly, and persists it in IndexedDB.
 */
export async function loadRiwayaDataset(
  id: string,
  options: { forceReload?: boolean } = {},
): Promise<{ dataset: RiwayaDataset; report: ValidationReport; fromCache: boolean }> {
  if (!options.forceReload) {
    try {
      const cached = await getCachedRiwaya(id);
      if (cached) {
        const report = validateRiwayaDataset(cached);
        if (report.valid) {
          return { dataset: cached, report, fromCache: true };
        }
      }
    } catch {
      // Fall through to fetch from bundled ./data/riwayat/<id>.json
    }
  }

  const res = await fetch(`./data/riwayat/${id}.json`);
  if (!res.ok) {
    throw new Error(`Could not load ./data/riwayat/${id}.json (HTTP ${res.status})`);
  }
  const dataset = (await res.json()) as RiwayaDataset;
  const report = validateRiwayaDataset(dataset);
  if (!report.valid) {
    throw new Error(`Riwaya "${id}" failed validation: ${report.errors.join('; ')}`);
  }

  try {
    await saveRiwayaToDb(dataset);
  } catch {
    // Non-fatal: dataset is already loaded in memory
  }
  return { dataset, report, fromCache: false };
}

/**
 * Parses and normalizes either:
 * 1) A native Tathbit RiwayaDataset JSON, OR
 * 2) A raw KFGQPC JSON array (rows with sora/sura_no, aya_no, aya_text, page, jozz)
 * Validates it strictly before persisting to IndexedDB.
 */
export function parseImportedRiwayaJson(
  rawJson: unknown,
  fileName: string,
  fallbackSurahs: SurahMeta[],
): { dataset: RiwayaDataset; report: ValidationReport } {
  const baseName = fileName.replace(/\.json$/i, '').trim() || 'custom-riwaya';
  const safeId = `custom-${baseName.toLowerCase().replace(/[^a-z0-9_-]+/g, '-')}-${Date.now().toString(36)}`;

  let dataset: RiwayaDataset;

  if (
    rawJson &&
    typeof rawJson === 'object' &&
    !Array.isArray(rawJson) &&
    'verses' in rawJson &&
    Array.isArray((rawJson as RiwayaDataset).verses)
  ) {
    const incoming = rawJson as RiwayaDataset;
    const meta: RiwayaMeta = {
      id: incoming.meta?.id ? `custom-${incoming.meta.id}` : safeId,
      nameEn: incoming.meta?.nameEn || baseName,
      nameAr: incoming.meta?.nameAr || incoming.meta?.nameEn || baseName,
      shortEn: incoming.meta?.shortEn || baseName,
      shortAr: incoming.meta?.shortAr || baseName,
      numberingSystem: incoming.meta?.numberingSystem || 'Custom',
      numberingSystemAr: incoming.meta?.numberingSystemAr || 'مخصص',
      expectedVerses: incoming.verses.length,
      verseCount: incoming.verses.length,
      surahCount: 114,
      fontFamily: incoming.meta?.fontFamily || 'Amiri Quran',
      source: incoming.meta?.source || `Imported file (${fileName})`,
      metadataSource: incoming.meta?.metadataSource || 'Imported JSON',
      fetchedAt: new Date().toISOString(),
      isBuiltIn: false,
    };

    dataset = {
      schemaVersion: 1,
      meta,
      surahs: Array.isArray(incoming.surahs) && incoming.surahs.length === 114 ? incoming.surahs : fallbackSurahs,
      verses: incoming.verses,
    };
  } else if (Array.isArray(rawJson)) {
    // Support raw KFGQPC JSON array imports
    const verses: QuranVerse[] = rawJson.map((row: Record<string, unknown>) => {
      const surah = Number(row.sora ?? row.sura_no ?? row.surah ?? 0);
      const ayah = Number(row.aya_no ?? row.ayah ?? 0);
      const rawText = String(row.aya_text ?? row.text ?? '');
      const text = rawText.replace(/[\u00A0\s]+[\u0660-\u0669\u06F0-\u06F9]+[\u00A0\s]*$/, '').trim();
      const pageStr = String(row.page ?? '1');
      const page = parseInt(pageStr.split(/[-–]/)[0] ?? '1', 10) || 1;
      const juz = Number(row.jozz ?? row.juz ?? 1) || 1;
      const hizb = Number(row.hizb ?? Math.min(60, Math.max(1, (juz - 1) * 2 + 1)));
      const hizbQuarter = Number(row.hizbQuarter ?? 1);
      return {
        id: `${surah}:${ayah}`,
        surah,
        ayah,
        text,
        page,
        juz,
        hizb,
        hizbQuarter,
      };
    });

    dataset = {
      schemaVersion: 1,
      meta: {
        id: safeId,
        nameEn: baseName,
        nameAr: baseName,
        shortEn: baseName,
        shortAr: baseName,
        numberingSystem: 'Imported',
        numberingSystemAr: 'مستورد',
        expectedVerses: verses.length,
        verseCount: verses.length,
        surahCount: 114,
        fontFamily: 'Amiri Quran',
        source: `User imported JSON (${fileName})`,
        metadataSource: 'Derived from imported JSON',
        fetchedAt: new Date().toISOString(),
        isBuiltIn: false,
      },
      surahs: fallbackSurahs,
      verses,
    };
  } else {
    throw new Error('Unrecognized JSON format. Expected a RiwayaDataset object or KFGQPC verse array.');
  }

  const report = validateRiwayaDataset(dataset);
  return { dataset, report };
}
