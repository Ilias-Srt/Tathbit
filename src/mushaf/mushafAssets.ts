import type { MushafPageEditionId } from '../types/quran';
import { getCachedMushafAsset, putCachedMushafAsset } from '../storage/db';

const FONT_CACHE_NAME = 'tathbit-mushaf-assets-v1';
const QURAN_API_BASE = 'https://api.quran.com/api/v4';
const QCF_FONT_BASE = 'https://verses.quran.foundation/fonts/quran/hafs';
const SVG_CDN_BASE = 'https://cdn.quran.ws/svg/pages/v1.1.1';

export interface MushafEditionOption {
  id: MushafPageEditionId;
  kind: 'qcf-v1' | 'qcf-v4' | 'svg' | 'custom-images';
  labelEn: string;
  labelAr: string;
  supportsWordInteraction: boolean;
  supportsTajweedToggle: boolean;
  svgSlug?: string;
}

export interface QcfWordItem {
  id: number;
  surah: number;
  ayah: number;
  wordIndex: number; // 0-based index within the verse (matching tokenizeVerse order for words)
  isAyahEnd: boolean;
  codeV1: string;
  codeV2: string;
  textUthmani: string;
  lineNumber: number;
}

export interface QcfPageLine {
  lineNumber: number;
  kind: 'words' | 'surah-header' | 'bismillah';
  surahNumber?: number;
  words?: QcfWordItem[];
}

export interface QcfPageData {
  page: number;
  lines: QcfPageLine[];
  surahsOnPage: number[];
  versesOnPage: Array<{ surah: number; ayah: number }>;
  allWords: QcfWordItem[];
}

const SVG_EDITION_MAP: Partial<Record<MushafPageEditionId, string>> = {
  'hafs-svg': 'hafs-kfqc',
  'warsh-svg': 'warsh-kfqc',
  'qalun-svg': 'qalon-kfqc',
  'shubah-svg': 'shubah-kfqc',
  'duri-svg': 'douri-kfqc',
};

export function getAvailableMushafEditions(
  riwayaId: string,
  customImageCount: number,
): MushafEditionOption[] {
  const list: MushafEditionOption[] = [];

  if (riwayaId === 'hafs') {
    list.push(
      {
        id: 'hafs-v1',
        kind: 'qcf-v1',
        labelEn: 'Hafs Classic (Old 1405H · KFGQPC V1)',
        labelAr: 'حفص الكلاسيكي (طبعة ١٤٠٥هـ · V1)',
        supportsWordInteraction: true,
        supportsTajweedToggle: false,
      },
      {
        id: 'hafs-v4-tajweed',
        kind: 'qcf-v4',
        labelEn: 'Hafs Tajweed (New 1441H · KFGQPC V4)',
        labelAr: 'حفص بالتجويد (طبعة ١٤٤١هـ · V4)',
        supportsWordInteraction: true,
        supportsTajweedToggle: true,
      },
      {
        id: 'hafs-svg',
        kind: 'svg',
        labelEn: 'Hafs Vector Page (KFGQPC SVG)',
        labelAr: 'حفص المتجهي (مجمع الملك فهد SVG)',
        supportsWordInteraction: false,
        supportsTajweedToggle: false,
        svgSlug: 'hafs-kfqc',
      },
    );
  } else if (riwayaId === 'warsh') {
    list.push({
      id: 'warsh-svg',
      kind: 'svg',
      labelEn: 'Warsh Madani (KFGQPC 604 Pages)',
      labelAr: 'ورش المدني (٦٠٤ صفحات · مجمع الملك فهد)',
      supportsWordInteraction: false,
      supportsTajweedToggle: false,
      svgSlug: 'warsh-kfqc',
    });
  } else if (riwayaId === 'qalun') {
    list.push({
      id: 'qalun-svg',
      kind: 'svg',
      labelEn: 'Qalun Madani (KFGQPC 604 Pages)',
      labelAr: 'قالون المدني (٦٠٤ صفحات · مجمع الملك فهد)',
      supportsWordInteraction: false,
      supportsTajweedToggle: false,
      svgSlug: 'qalon-kfqc',
    });
  } else if (riwayaId === 'shubah') {
    list.push({
      id: 'shubah-svg',
      kind: 'svg',
      labelEn: "Shu'bah Madani (KFGQPC 604 Pages)",
      labelAr: 'شعبة المدني (٦٠٤ صفحات · مجمع الملك فهد)',
      supportsWordInteraction: false,
      supportsTajweedToggle: false,
      svgSlug: 'shubah-kfqc',
    });
  } else if (riwayaId === 'duri') {
    list.push({
      id: 'duri-svg',
      kind: 'svg',
      labelEn: 'Al-Duri Madani (KFGQPC 604 Pages)',
      labelAr: 'الدوري المدني (٦٠٤ صفحات · مجمع الملك فهد)',
      supportsWordInteraction: false,
      supportsTajweedToggle: false,
      svgSlug: 'douri-kfqc',
    });
  }

  if (customImageCount > 0) {
    list.push({
      id: 'custom-images',
      kind: 'custom-images',
      labelEn: `My Local 604-Page Pack (${customImageCount})`,
      labelAr: `مصحفي المحلي المستورد (${customImageCount})`,
      supportsWordInteraction: false,
      supportsTajweedToggle: false,
    });
  }

  return list;
}

// === In-memory dedup caches ===
const loadedFontsMap = new Map<string, Promise<string>>();
const pageJsonMemoryCache = new Map<number, QcfPageData>();
const svgMemoryCache = new Map<string, string>();

interface RawQuranComWord {
  id: number;
  position: number;
  char_type_name: string;
  code_v1?: string;
  code_v2?: string;
  text_uthmani?: string;
  line_number: number;
}

interface RawQuranComVerse {
  verse_key: string;
  words: RawQuranComWord[];
}

function buildQcfLines(page: number, rawVerses: RawQuranComVerse[]): QcfPageData {
  const wordsByLine = new Map<number, QcfWordItem[]>();
  const surahsSet = new Set<number>();
  const versesOnPage: Array<{ surah: number; ayah: number }> = [];
  const allWords: QcfWordItem[] = [];
  const surahStartLine = new Map<number, number>();

  for (const rv of rawVerses) {
    const [sStr, aStr] = rv.verse_key.split(':');
    const surah = Number(sStr);
    const ayah = Number(aStr);
    surahsSet.add(surah);
    versesOnPage.push({ surah, ayah });

    let wordIdx = 0;
    for (const rw of rv.words) {
      const isEnd = rw.char_type_name === 'end';
      const item: QcfWordItem = {
        id: rw.id,
        surah,
        ayah,
        wordIndex: isEnd ? -1 : wordIdx,
        isAyahEnd: isEnd,
        codeV1: rw.code_v1 ?? rw.text_uthmani ?? '',
        codeV2: rw.code_v2 ?? rw.code_v1 ?? rw.text_uthmani ?? '',
        textUthmani: rw.text_uthmani ?? '',
        lineNumber: rw.line_number,
      };
      if (!isEnd) wordIdx++;

      if (ayah === 1 && !surahStartLine.has(surah)) {
        surahStartLine.set(surah, rw.line_number);
      }

      const arr = wordsByLine.get(rw.line_number) ?? [];
      arr.push(item);
      wordsByLine.set(rw.line_number, arr);
      allWords.push(item);
    }
  }

  // Determine exact lines for Surah Headers & Bismillah banners
  const headerByLine = new Map<number, number>();
  const bismillahByLine = new Map<number, number>();
  const preLineHeaders: Array<{ kind: 'surah-header' | 'bismillah'; surahNumber: number }> = [];

  for (const [surah, firstLine] of surahStartLine.entries()) {
    const hasBismillahLine = surah !== 1 && surah !== 9;
    if (hasBismillahLine) {
      if (firstLine >= 3 && !wordsByLine.has(firstLine - 2) && !wordsByLine.has(firstLine - 1)) {
        headerByLine.set(firstLine - 2, surah);
        bismillahByLine.set(firstLine - 1, surah);
      } else if (firstLine === 2 && !wordsByLine.has(1)) {
        // Surah header sat on previous page bottom, Bismillah sits on line 1
        bismillahByLine.set(1, surah);
      } else {
        preLineHeaders.push({ kind: 'surah-header', surahNumber: surah });
        preLineHeaders.push({ kind: 'bismillah', surahNumber: surah });
      }
    } else {
      // Surah 1 (Al-Fatiha) or Surah 9 (At-Tawbah): Header only, no separate Bismillah line
      if (firstLine >= 2 && !wordsByLine.has(firstLine - 1)) {
        headerByLine.set(firstLine - 1, surah);
      } else {
        preLineHeaders.push({ kind: 'surah-header', surahNumber: surah });
      }
    }
  }

  const maxLine = page <= 2 ? 8 : 15;
  const lines: QcfPageLine[] = [];

  for (const pre of preLineHeaders) {
    lines.push({ lineNumber: 0, kind: pre.kind, surahNumber: pre.surahNumber });
  }

  for (let ln = 1; ln <= maxLine; ln++) {
    if (headerByLine.has(ln)) {
      lines.push({ lineNumber: ln, kind: 'surah-header', surahNumber: headerByLine.get(ln) });
    } else if (bismillahByLine.has(ln)) {
      lines.push({ lineNumber: ln, kind: 'bismillah', surahNumber: bismillahByLine.get(ln) });
    } else if (wordsByLine.has(ln)) {
      lines.push({ lineNumber: ln, kind: 'words', words: wordsByLine.get(ln) });
    }
  }

  return {
    page,
    lines,
    surahsOnPage: [...surahsSet],
    versesOnPage,
    allWords,
  };
}

export async function loadQcfPageData(page: number): Promise<QcfPageData> {
  const safePage = Math.min(604, Math.max(1, Math.trunc(page)));
  const mem = pageJsonMemoryCache.get(safePage);
  if (mem) return mem;

  const cacheKey = `qcf_page_v2_${safePage}`;
  const cached = await getCachedMushafAsset<QcfPageData>(cacheKey);
  if (cached && Array.isArray(cached.lines) && cached.lines.length > 0) {
    pageJsonMemoryCache.set(safePage, cached);
    return cached;
  }

  const url = `${QURAN_API_BASE}/verses/by_page/${safePage}?words=true&word_fields=code_v1,code_v2,text_uthmani,line_number,page_number&per_page=50`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Could not load Madani page ${safePage} (HTTP ${res.status})`);
  }
  const json = (await res.json()) as { verses?: RawQuranComVerse[] };
  if (!Array.isArray(json.verses) || json.verses.length === 0) {
    throw new Error(`Empty page data for page ${safePage}`);
  }

  const parsed = buildQcfLines(safePage, json.verses);
  pageJsonMemoryCache.set(safePage, parsed);
  void putCachedMushafAsset(cacheKey, parsed);
  return parsed;
}

export async function ensureQcfPageFont(
  edition: 'hafs-v1' | 'hafs-v4-tajweed',
  page: number,
  tajweedOn: boolean,
  useDarkTajweedFont: boolean,
): Promise<string> {
  const safePage = Math.min(604, Math.max(1, Math.trunc(page)));
  let variantKey: string;
  let fontUrl: string;

  if (edition === 'hafs-v1') {
    variantKey = `tathbit-qcf-v1-p${safePage}`;
    fontUrl = `${QCF_FONT_BASE}/v1/woff2/p${safePage}.woff2`;
  } else if (!tajweedOn) {
    variantKey = `tathbit-qcf-v2-p${safePage}`;
    fontUrl = `${QCF_FONT_BASE}/v2/woff2/p${safePage}.woff2`;
  } else if (useDarkTajweedFont) {
    variantKey = `tathbit-qcf-v4d-p${safePage}`;
    fontUrl = `${QCF_FONT_BASE}/v4/ot-svg/dark/woff2/p${safePage}.woff2`;
  } else {
    variantKey = `tathbit-qcf-v4c-p${safePage}`;
    fontUrl = `${QCF_FONT_BASE}/v4/colrv1/woff2/p${safePage}.woff2`;
  }

  const existing = loadedFontsMap.get(variantKey);
  if (existing) return existing;

  const task = (async () => {
    let buf: ArrayBuffer | null = null;
    if (typeof caches !== 'undefined') {
      try {
        const cache = await caches.open(FONT_CACHE_NAME);
        const matched = await cache.match(fontUrl);
        if (matched) {
          buf = await matched.arrayBuffer();
        } else {
          const res = await fetch(fontUrl);
          if (!res.ok) throw new Error(`Font HTTP ${res.status}`);
          const copy = res.clone();
          void cache.put(fontUrl, copy);
          buf = await res.arrayBuffer();
        }
      } catch {
        // Fallback to direct fetch if Cache Storage is restricted
      }
    }

    if (!buf) {
      const res = await fetch(fontUrl);
      if (!res.ok) throw new Error(`Could not fetch Mushaf font for page ${safePage}`);
      buf = await res.arrayBuffer();
    }

    const face = new FontFace(variantKey, buf);
    await face.load();
    document.fonts.add(face);
    return variantKey;
  })();

  loadedFontsMap.set(variantKey, task);
  task.catch(() => {
    loadedFontsMap.delete(variantKey);
  });
  return task;
}

function sanitizeMushafSvg(svgText: string): string {
  return svgText
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*["'][^"']*["']/gi, '');
}

export async function loadSvgMushafPage(
  editionId: MushafPageEditionId,
  page: number,
): Promise<string> {
  const safePage = Math.min(604, Math.max(1, Math.trunc(page)));
  const slug = SVG_EDITION_MAP[editionId];
  if (!slug) {
    throw new Error(`Unsupported SVG edition: ${editionId}`);
  }

  const memKey = `${slug}:${safePage}`;
  const mem = svgMemoryCache.get(memKey);
  if (mem) return mem;

  const cacheKey = `svg_page_v1_${slug}_${safePage}`;
  const cached = await getCachedMushafAsset<string>(cacheKey);
  if (cached && cached.includes('<svg')) {
    svgMemoryCache.set(memKey, cached);
    return cached;
  }

  const padded = String(safePage).padStart(3, '0');
  const url = `${SVG_CDN_BASE}/${slug}/${padded}.svg`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Could not load SVG Mushaf page ${safePage} (HTTP ${res.status})`);
  }
  const cleanSvg = sanitizeMushafSvg(await res.text());
  svgMemoryCache.set(memKey, cleanSvg);
  void putCachedMushafAsset(cacheKey, cleanSvg);
  return cleanSvg;
}

export function preloadNeighborMushafPages(
  editionId: MushafPageEditionId,
  currentPage: number,
  tajweedOn: boolean,
  useDarkTajweedFont: boolean,
): void {
  if (editionId === 'custom-images') return;
  const neighbors = [currentPage + 1, currentPage - 1, currentPage + 2].filter(
    (p) => p >= 1 && p <= 604,
  );
  for (const p of neighbors) {
    if (editionId === 'hafs-v1' || editionId === 'hafs-v4-tajweed') {
      void loadQcfPageData(p).catch(() => {});
      void ensureQcfPageFont(editionId, p, tajweedOn, useDarkTajweedFont).catch(() => {});
    } else if (SVG_EDITION_MAP[editionId]) {
      void loadSvgMushafPage(editionId, p).catch(() => {});
    }
  }
}
