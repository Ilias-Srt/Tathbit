import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const DATA_RIWAYAT_DIR = path.join(ROOT, 'data', 'riwayat');
const DATA_META_DIR = path.join(ROOT, 'data', 'metadata');
const PUBLIC_FONTS_DIR = path.join(ROOT, 'public', 'fonts');
const SRC_FONTS_CSS = path.join(ROOT, 'src', 'styles', 'fonts.css');

const KFGQPC_BASE = 'https://raw.githubusercontent.com/thetruetruth/quran-data-kfgqpc/main/';
const TANZIL_META_URL = 'https://tanzil.net/res/text/metadata/quran-data.xml';

const RIWAYAT_SOURCES = [
  {
    id: 'hafs',
    nameEn: "Hafs 'an 'Asim",
    nameAr: 'حفص عن عاصم',
    shortEn: 'Hafs',
    shortAr: 'حفص',
    numberingSystem: 'Kufi',
    numberingSystemAr: 'العد الكوفي',
    expectedVerses: 6236,
    dataPath: 'hafs/data/hafsData_v18.json',
    fontPath: 'hafs/font/hafs.18.woff2',
    fontFile: 'kfgqpc-hafs.woff2',
    fontFamily: 'KFGQPC Hafs',
    sourceVersion: 'KFGQPC Uthmanic Hafs v18',
    isDefault: true,
  },
  {
    id: 'warsh',
    nameEn: "Warsh 'an Nafi'",
    nameAr: 'ورش عن نافع',
    shortEn: 'Warsh',
    shortAr: 'ورش',
    numberingSystem: 'Madani Akhir',
    numberingSystemAr: 'العد المدني الأخير',
    expectedVerses: 6214,
    dataPath: 'warsh/data/warshData_v10.json',
    fontPath: 'warsh/font/warsh.10.woff2',
    fontFile: 'kfgqpc-warsh.woff2',
    fontFamily: 'KFGQPC Warsh',
    sourceVersion: 'KFGQPC Uthmanic Warsh v10',
    isDefault: false,
  },
  {
    id: 'qalun',
    nameEn: "Qalun 'an Nafi'",
    nameAr: 'قالون عن نافع',
    shortEn: 'Qalun',
    shortAr: 'قالون',
    numberingSystem: 'Madani Akhir',
    numberingSystemAr: 'العد المدني الأخير',
    expectedVerses: 6214,
    dataPath: 'qaloon/data/QaloonData_v10.json',
    fontPath: 'qaloon/font/qaloon.10.woff2',
    fontFile: 'kfgqpc-qalun.woff2',
    fontFamily: 'KFGQPC Qalun',
    sourceVersion: 'KFGQPC Uthmanic Qalun v10',
    isDefault: false,
  },
  {
    id: 'shubah',
    nameEn: "Shu'bah 'an 'Asim",
    nameAr: 'شعبة عن عاصم',
    shortEn: "Shu'bah",
    shortAr: 'شعبة',
    numberingSystem: 'Kufi',
    numberingSystemAr: 'العد الكوفي',
    expectedVerses: 6236,
    dataPath: 'shouba/data/ShoubaData08.json',
    fontPath: 'shouba/font/shouba.8.woff2',
    fontFile: 'kfgqpc-shubah.woff2',
    fontFamily: 'KFGQPC Shubah',
    sourceVersion: 'KFGQPC Uthmanic Shubah v08',
    isDefault: false,
  },
  {
    id: 'duri',
    nameEn: "Al-Duri 'an Abi 'Amr",
    nameAr: 'الدوري عن أبي عمرو',
    shortEn: 'Al-Duri',
    shortAr: 'الدوري',
    numberingSystem: 'Basri',
    numberingSystemAr: 'العد البصري',
    expectedVerses: 6217,
    dataPath: 'doori/data/DooriData_v09.json',
    fontPath: 'doori/font/doori.9.woff2',
    fontFile: 'kfgqpc-duri.woff2',
    fontFamily: 'KFGQPC Duri',
    sourceVersion: 'KFGQPC Uthmanic Duri v09',
    isDefault: false,
  },
  {
    id: 'susi',
    nameEn: "As-Susi 'an Abi 'Amr",
    nameAr: 'السوسي عن أبي عمرو',
    shortEn: 'As-Susi',
    shortAr: 'السوسي',
    numberingSystem: 'Basri',
    numberingSystemAr: 'العد البصري',
    expectedVerses: 6217,
    dataPath: 'soosi/data/SoosiData09.json',
    fontPath: 'soosi/font/soosi.9.woff2',
    fontFile: 'kfgqpc-susi.woff2',
    fontFamily: 'KFGQPC Susi',
    sourceVersion: 'KFGQPC Uthmanic Susi v09',
    isDefault: false,
  },
  {
    id: 'bazzi',
    nameEn: "Al-Bazzi 'an Ibn Kathir",
    nameAr: 'البزي عن ابن كثير',
    shortEn: 'Al-Bazzi',
    shortAr: 'البزي',
    numberingSystem: 'Makki',
    numberingSystemAr: 'العد المكي',
    expectedVerses: 6220,
    dataPath: 'bazzi/data/BazziData_v07.json',
    fontPath: 'bazzi/font/bazzi.7.woff2',
    fontFile: 'kfgqpc-bazzi.woff2',
    fontFamily: 'KFGQPC Bazzi',
    sourceVersion: 'KFGQPC Uthmanic Bazzi v07',
    isDefault: false,
  },
  {
    id: 'qunbul',
    nameEn: "Qunbul 'an Ibn Kathir",
    nameAr: 'قنبل عن ابن كثير',
    shortEn: 'Qunbul',
    shortAr: 'قنبل',
    numberingSystem: 'Makki',
    numberingSystemAr: 'العد المكي',
    expectedVerses: 6220,
    dataPath: 'qumbul/data/QumbulData_v07.json',
    fontPath: 'qumbul/font/qumbul.7.woff2',
    fontFile: 'kfgqpc-qunbul.woff2',
    fontFamily: 'KFGQPC Qunbul',
    sourceVersion: 'KFGQPC Uthmanic Qunbul v07',
    isDefault: false,
  },
];

const MOROCCAN_MUHAMMADI_FONT_URL =
  'https://raw.githubusercontent.com/Zizwar/mushaf-mauri/main/assets/fonts/maghribi.otf';

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

async function fetchBuffer(url, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function fetchText(url, headers = {}) {
  const buf = await fetchBuffer(url, headers);
  return buf.toString('utf8');
}

/**
 * Parse Tanzil quran-data.xml for:
 * - 114 suras (index, ayas, name, tname, ename, type)
 * - 30 juzs (index, sura, aya)
 * - 240 hizb_quarters (index, sura, aya)
 * - 604 pages (index, sura, aya)
 */
function parseTanzilMetadata(xml) {
  const extractTags = (sectionName, tagName) => {
    const secRe = new RegExp(`<${sectionName}\\b[^>]*>([\\s\\S]*?)<\\/${sectionName}>`);
    const secMatch = xml.match(secRe);
    if (!secMatch) throw new Error(`Missing <${sectionName}> in Tanzil XML`);
    const items = [];
    const tagRe = new RegExp(`<${tagName}\\s+([^/>]+?)\\s*\\/>`, 'g');
    let m;
    while ((m = tagRe.exec(secMatch[1])) !== null) {
      const attrs = {};
      const attrRe = /(\w+)="([^"]*)"/g;
      let a;
      while ((a = attrRe.exec(m[1])) !== null) {
        attrs[a[1]] = a[2];
      }
      items.push(attrs);
    }
    return items;
  };

  const suras = extractTags('suras', 'sura').map((s) => ({
    index: Number(s.index),
    ayas: Number(s.ayas),
    start: Number(s.start),
    nameAr: s.name,
    tname: s.tname,
    ename: s.ename,
    type: s.type,
    order: Number(s.order),
    rukus: Number(s.rukus),
  }));

  const juzs = extractTags('juzs', 'juz').map((j) => ({
    index: Number(j.index),
    sura: Number(j.sura),
    aya: Number(j.aya),
  }));

  const quarters = extractTags('hizbs', 'quarter').map((q) => ({
    index: Number(q.index),
    sura: Number(q.sura),
    aya: Number(q.aya),
  }));

  const pages = extractTags('pages', 'page').map((p) => ({
    index: Number(p.index),
    sura: Number(p.sura),
    aya: Number(p.aya),
  }));

  if (suras.length !== 114) throw new Error(`Expected 114 suras, got ${suras.length}`);
  if (juzs.length !== 30) throw new Error(`Expected 30 juzs, got ${juzs.length}`);
  if (quarters.length !== 240) throw new Error(`Expected 240 hizb quarters, got ${quarters.length}`);
  if (pages.length !== 604) throw new Error(`Expected 604 pages, got ${pages.length}`);

  return { suras, juzs, quarters, pages };
}

function compareSurahAyah(s1, a1, s2, a2) {
  if (s1 !== s2) return s1 - s2;
  return a1 - a2;
}

/**
 * Binary search the highest marker whose (sura, aya) <= (sura, aya).
 */
function lookupMarker(markers, sura, aya) {
  let lo = 0;
  let hi = markers.length - 1;
  let best = markers[0];
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const cmp = compareSurahAyah(markers[mid].sura, markers[mid].aya, sura, aya);
    if (cmp <= 0) {
      best = markers[mid];
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best.index;
}

/**
 * Cleanly strip ONLY the trailing KFGQPC verse number suffix (NBSP/space + Arabic-Indic digits)
 * without altering a single Arabic letter or diacritic of the Quranic text.
 */
function stripTrailingAyahNumber(rawText) {
  return rawText.replace(/[\u00A0\s]+[\u0660-\u0669\u06F0-\u06F9]+[\u00A0\s]*$/, '').trim();
}

/**
 * Lightweight skeleton for aligning non-Kufi Riwayat ayahs to Hafs ayahs within the same Surah.
 */
function skeleton(text) {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DD\u06DE]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[ؤئء]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function wordOverlapScore(a, b) {
  const wa = new Set(skeleton(a).split(' ').filter(Boolean));
  const wb = new Set(skeleton(b).split(' ').filter(Boolean));
  if (wa.size === 0 || wb.size === 0) return 0;
  let common = 0;
  for (const w of wa) {
    if (wb.has(w)) common++;
  }
  return (2 * common) / (wa.size + wb.size);
}

/**
 * Align verses of a non-Kufi Riwaya within a single Surah to Hafs ayahs
 * so we get accurate Hafs reference numbers (for differing-numbering tooltips)
 * and accurate Tanzil Hizb Quarter mapping.
 */
function alignSurahToHafs(riwayaVerses, hafsVerses) {
  const n = riwayaVerses.length;
  const m = hafsVerses.length;
  if (n === m) {
    // Check if 1-to-1 numbering matches (true for almost all equal-length surahs,
    // except Al-Fatihah where Kufi counts Bismillah as 1 and Madani/Basri splits verse 7)
    let totalOverlap = 0;
    for (let i = 0; i < n; i++) {
      totalOverlap += wordOverlapScore(riwayaVerses[i].text, hafsVerses[i].text);
    }
    if (totalOverlap / n > 0.65) {
      return riwayaVerses.map((_, i) => ({
        hafsAyahStart: hafsVerses[i].ayah,
        hafsAyahEnd: hafsVerses[i].ayah,
      }));
    }
  }

  // Monotonic alignment with local window matching (handles ±8 ayah offset, merges, splits)
  const result = [];
  let hIdx = 0;
  for (let rIdx = 0; rIdx < n; rIdx++) {
    const rText = riwayaVerses[rIdx].text;
    const expected = Math.round((rIdx / Math.max(1, n - 1)) * (m - 1));
    const minH = Math.max(0, Math.min(hIdx, expected) - 3);
    const maxH = Math.min(m - 1, Math.max(hIdx, expected) + 4);

    let bestScore = -1;
    let bestStart = Math.min(hIdx, m - 1);
    let bestEnd = bestStart;

    for (let s = minH; s <= maxH; s++) {
      // Single Hafs verse match
      const sc1 = wordOverlapScore(rText, hafsVerses[s].text);
      if (sc1 > bestScore) {
        bestScore = sc1;
        bestStart = s;
        bestEnd = s;
      }
      // Merged two Hafs verses match (e.g. Warsh 2:1 = Hafs 2:1 + 2:2)
      if (s + 1 < m) {
        const sc2 = wordOverlapScore(rText, `${hafsVerses[s].text} ${hafsVerses[s + 1].text}`);
        if (sc2 > bestScore + 0.05) {
          bestScore = sc2;
          bestStart = s;
          bestEnd = s + 1;
        }
      }
    }

    result.push({
      hafsAyahStart: hafsVerses[bestStart].ayah,
      hafsAyahEnd: hafsVerses[bestEnd].ayah,
    });
    hIdx = Math.min(m - 1, bestEnd + 1);
  }
  return result;
}

function parsePageField(rawPage) {
  const str = String(rawPage ?? '').trim();
  const parts = str.split(/[-–]/).map((x) => parseInt(x.trim(), 10)).filter((x) => !Number.isNaN(x));
  if (parts.length === 0) return { page: 1, pageEnd: undefined };
  return {
    page: parts[0],
    pageEnd: parts.length > 1 && parts[parts.length - 1] !== parts[0] ? parts[parts.length - 1] : undefined,
  };
}

function validateRiwayaDataset(dataset) {
  const surahSet = new Set();
  let tashkeelVerses = 0;
  const tashkeelRe = /[\u064B-\u0652\u0670]/;

  for (const v of dataset.verses) {
    if (v.surah < 1 || v.surah > 114) {
      throw new Error(`[${dataset.meta.id}] Invalid surah number: ${v.surah}`);
    }
    if (v.ayah < 1) {
      throw new Error(`[${dataset.meta.id}] Invalid ayah number at ${v.surah}:${v.ayah}`);
    }
    if (!v.text || v.text.length === 0) {
      throw new Error(`[${dataset.meta.id}] Empty text at ${v.surah}:${v.ayah}`);
    }
    if (v.page < 1 || v.page > 604) {
      throw new Error(`[${dataset.meta.id}] Out-of-range Madani page ${v.page} at ${v.surah}:${v.ayah}`);
    }
    if (v.juz < 1 || v.juz > 30) {
      throw new Error(`[${dataset.meta.id}] Out-of-range Juz ${v.juz} at ${v.surah}:${v.ayah}`);
    }
    if (v.hizb < 1 || v.hizb > 60) {
      throw new Error(`[${dataset.meta.id}] Out-of-range Hizb ${v.hizb} at ${v.surah}:${v.ayah}`);
    }
    if (v.hizbQuarter < 1 || v.hizbQuarter > 4) {
      throw new Error(`[${dataset.meta.id}] Out-of-range HizbQuarter ${v.hizbQuarter} at ${v.surah}:${v.ayah}`);
    }
    surahSet.add(v.surah);
    if (tashkeelRe.test(v.text)) tashkeelVerses++;
  }

  if (surahSet.size !== 114) {
    throw new Error(`[${dataset.meta.id}] Expected 114 surahs, found ${surahSet.size}`);
  }
  if (dataset.verses.length !== dataset.meta.expectedVerses) {
    throw new Error(
      `[${dataset.meta.id}] Expected ${dataset.meta.expectedVerses} verses, found ${dataset.verses.length}`,
    );
  }
  const tashkeelRatio = tashkeelVerses / dataset.verses.length;
  if (tashkeelRatio < 0.99) {
    throw new Error(`[${dataset.meta.id}] Incomplete Tashkeel coverage: ${(tashkeelRatio * 100).toFixed(2)}%`);
  }

  return {
    surahCount: surahSet.size,
    verseCount: dataset.verses.length,
    tashkeelCoverage: Number((tashkeelRatio * 100).toFixed(2)),
  };
}

/**
 * Download Google Fonts (Amiri Quran, Scheherazade New, Inter, IBM Plex Sans Arabic)
 * locally as WOFF2 files so the PWA works 100% offline with zero external requests.
 */
async function downloadGoogleFontPack(cssUrl, prefix) {
  const css = await fetchText(cssUrl, {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });

  const blocks = [...css.matchAll(/@font-face\s*\{[\s\S]*?\}/g)].map((m) => m[0]);
  const rewrittenBlocks = [];
  let idx = 0;

  for (const block of blocks) {
    const urlMatch = block.match(/url\((https:\/\/[^)]+\.woff2)\)/);
    if (!urlMatch) continue;
    idx++;
    const remoteUrl = urlMatch[1];
    const filename = `${prefix}-${idx}.woff2`;
    const localPath = path.join(PUBLIC_FONTS_DIR, filename);
    if (!fs.existsSync(localPath)) {
      const buf = await fetchBuffer(remoteUrl);
      fs.writeFileSync(localPath, buf);
    }
    rewrittenBlocks.push(block.replace(remoteUrl, `/fonts/${filename}`));
  }

  return rewrittenBlocks.join('\n\n');
}

async function main() {
  ensureDir(DATA_RIWAYAT_DIR);
  ensureDir(DATA_META_DIR);
  ensureDir(PUBLIC_FONTS_DIR);
  ensureDir(path.dirname(SRC_FONTS_CSS));

  console.log('1/4 Downloading official Tanzil Madani-604 metadata (quran-data.xml)...');
  const tanzilXml = await fetchText(TANZIL_META_URL);
  const madaniMeta = parseTanzilMetadata(tanzilXml);
  const suraByIndex = new Map(madaniMeta.suras.map((s) => [s.index, s]));

  fs.writeFileSync(
    path.join(DATA_META_DIR, 'madani-604.json'),
    JSON.stringify(
      {
        source: 'Tanzil Project (tanzil.net/res/text/metadata/quran-data.xml)',
        mushaf: 'King Fahd Complex 15-Line Madani Mushaf (604 pages)',
        ...madaniMeta,
      },
      null,
      2,
    ),
    'utf8',
  );
  console.log('    Saved data/metadata/madani-604.json (114 suras, 604 pages, 30 juzs, 240 hizb quarters).');

  console.log('2/4 Downloading & validating all 6 KFGQPC Riwayat...');
  const rawById = new Map();
  for (const src of RIWAYAT_SOURCES) {
    console.log(`    Fetching ${src.nameEn} (${src.dataPath})...`);
    const rawJson = JSON.parse(await fetchText(KFGQPC_BASE + src.dataPath));
    rawById.set(src.id, rawJson);
  }

  // First build Hafs as canonical Kufi reference for alignment of non-Kufi Riwayat
  const hafsVersesBySurah = new Map();
  const buildDataset = (src, isHafsReference) => {
    const raw = rawById.get(src.id);
    const grouped = new Map();

    for (const row of raw) {
      const surah = Number('sora' in row ? row.sora : row.sura_no);
      const ayah = Number(row.aya_no);
      const text = stripTrailingAyahNumber(row.aya_text);
      const { page: kfgqpcPage, pageEnd } = parsePageField(row.page);
      const kfgqpcJuz = Number(row.jozz);

      if (!grouped.has(surah)) grouped.set(surah, []);
      grouped.get(surah).push({
        surah,
        ayah,
        text,
        kfgqpcPage,
        pageEnd,
        kfgqpcJuz,
      });
    }

    const verses = [];
    const surahCounts = {};

    for (let s = 1; s <= 114; s++) {
      const list = (grouped.get(s) || []).sort((a, b) => a.ayah - b.ayah);
      surahCounts[s] = list.length;

      let alignments = null;
      if (!isHafsReference && src.numberingSystem !== 'Kufi') {
        alignments = alignSurahToHafs(list, hafsVersesBySurah.get(s));
      }

      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const hafsStart = alignments ? alignments[i].hafsAyahStart : item.ayah;
        const hafsEnd = alignments ? alignments[i].hafsAyahEnd : item.ayah;
        const differsFromHafs = hafsStart !== item.ayah || hafsEnd !== item.ayah;

        const page =
          src.numberingSystem === 'Kufi'
            ? lookupMarker(madaniMeta.pages, s, item.ayah)
            : item.kfgqpcPage;
        const juz =
          src.numberingSystem === 'Kufi'
            ? lookupMarker(madaniMeta.juzs, s, item.ayah)
            : item.kfgqpcJuz;

        let quarterIdx = lookupMarker(madaniMeta.quarters, s, hafsStart);
        // Keep Hizb strictly coherent with the verse's Juz (each Juz has 8 quarters = 2 Hizbs)
        const minQ = (juz - 1) * 8 + 1;
        const maxQ = juz * 8;
        if (quarterIdx < minQ) quarterIdx = minQ;
        if (quarterIdx > maxQ) quarterIdx = maxQ;

        const hizb = Math.floor((quarterIdx - 1) / 4) + 1;
        const hizbQuarter = ((quarterIdx - 1) % 4) + 1;

        const verseObj = {
          id: `${s}:${item.ayah}`,
          surah: s,
          ayah: item.ayah,
          text: item.text,
          page,
          ...(item.pageEnd ? { pageEnd: item.pageEnd } : {}),
          juz,
          hizb,
          hizbQuarter,
          ...(differsFromHafs
            ? {
                hafsRef: hafsStart === hafsEnd ? `${s}:${hafsStart}` : `${s}:${hafsStart}-${hafsEnd}`,
              }
            : {}),
        };
        verses.push(verseObj);
      }

      if (isHafsReference) {
        hafsVersesBySurah.set(s, list);
      }
    }

    const surahs = madaniMeta.suras.map((s) => ({
      number: s.index,
      nameAr: s.nameAr,
      nameEn: s.tname,
      englishMeaning: s.ename,
      revelationType: s.type,
      ayahCount: surahCounts[s.index] || s.ayas,
      hafsAyahCount: s.ayas,
    }));

    return {
      schemaVersion: 1,
      meta: {
        id: src.id,
        nameEn: src.nameEn,
        nameAr: src.nameAr,
        shortEn: src.shortEn,
        shortAr: src.shortAr,
        numberingSystem: src.numberingSystem,
        numberingSystemAr: src.numberingSystemAr,
        expectedVerses: src.expectedVerses,
        verseCount: verses.length,
        surahCount: 114,
        fontFamily: src.fontFamily,
        source: `King Fahd Glorious Quran Printing Complex (${src.sourceVersion}) via github.com/thetruetruth/quran-data-kfgqpc`,
        metadataSource: 'Tanzil Project quran-data.xml + KFGQPC Madani 604-page metadata',
        fetchedAt: new Date().toISOString(),
        isBuiltIn: true,
      },
      surahs,
      verses,
    };
  };

  const manifestEntries = [];
  const hafsSource = RIWAYAT_SOURCES[0];
  const hafsDataset = buildDataset(hafsSource, true);
  const hafsStats = validateRiwayaDataset(hafsDataset);
  fs.writeFileSync(path.join(DATA_RIWAYAT_DIR, `${hafsSource.id}.json`), JSON.stringify(hafsDataset), 'utf8');
  console.log(`    ✓ ${hafsSource.nameEn}: ${hafsStats.verseCount} verses, ${hafsStats.surahCount} surahs, ${hafsStats.tashkeelCoverage}% tashkeel.`);
  manifestEntries.push({
    ...hafsDataset.meta,
    file: `/data/riwayat/${hafsSource.id}.json`,
    isDefault: hafsSource.isDefault,
    tashkeelCoverage: hafsStats.tashkeelCoverage,
  });

  for (const src of RIWAYAT_SOURCES.slice(1)) {
    const dataset = buildDataset(src, false);
    const stats = validateRiwayaDataset(dataset);
    fs.writeFileSync(path.join(DATA_RIWAYAT_DIR, `${src.id}.json`), JSON.stringify(dataset), 'utf8');
    console.log(`    ✓ ${src.nameEn}: ${stats.verseCount} verses, ${stats.surahCount} surahs, ${stats.tashkeelCoverage}% tashkeel.`);
    manifestEntries.push({
      ...dataset.meta,
      file: `/data/riwayat/${src.id}.json`,
      isDefault: src.isDefault,
      tashkeelCoverage: stats.tashkeelCoverage,
    });
  }

  fs.writeFileSync(
    path.join(DATA_RIWAYAT_DIR, 'manifest.json'),
    JSON.stringify(
      {
        schemaVersion: 1,
        generatedAt: new Date().toISOString(),
        riwayat: manifestEntries,
      },
      null,
      2,
    ),
    'utf8',
  );

  console.log('3/4 Downloading official KFGQPC Uthmanic WOFF2 fonts & Moroccan Muhammadi (AALMAGHRIBI) font...');
  const kfgqpcCssBlocks = [];
  for (const src of RIWAYAT_SOURCES) {
    const localPath = path.join(PUBLIC_FONTS_DIR, src.fontFile);
    if (!fs.existsSync(localPath)) {
      console.log(`    Fetching ${src.fontFile}...`);
      const buf = await fetchBuffer(KFGQPC_BASE + src.fontPath);
      fs.writeFileSync(localPath, buf);
    }
    kfgqpcCssBlocks.push(`@font-face {
  font-family: '${src.fontFamily}';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('/fonts/${src.fontFile}') format('woff2');
}`);
  }

  // Official Moroccan Mushaf Al-Muhammadi (AALMAGHRIBI — Foundation Mohammed VI)
  const moroccanFontPath = path.join(PUBLIC_FONTS_DIR, 'moroccan-muhammadi.otf');
  if (!fs.existsSync(moroccanFontPath)) {
    console.log('    Fetching moroccan-muhammadi.otf (Mushaf Al-Muhammadi / AALMAGHRIBI)...');
    const buf = await fetchBuffer(MOROCCAN_MUHAMMADI_FONT_URL);
    fs.writeFileSync(moroccanFontPath, buf);
  }
  kfgqpcCssBlocks.push(`@font-face {
  font-family: 'Moroccan Muhammadi';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('/fonts/moroccan-muhammadi.otf') format('opentype');
}`);

  console.log('4/4 Downloading offline UI & Quran fallback webfonts (Amiri Quran, Scheherazade New, Inter, IBM Plex Sans Arabic)...');
  const amiriCss = await downloadGoogleFontPack(
    'https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap',
    'amiri-quran',
  );
  const scheherazadeCss = await downloadGoogleFontPack(
    'https://fonts.googleapis.com/css2?family=Scheherazade+New:wght@400;700&display=swap',
    'scheherazade-new',
  );
  const interCss = await downloadGoogleFontPack(
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
    'inter',
  );
  const ibmArabicCss = await downloadGoogleFontPack(
    'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap',
    'ibm-plex-arabic',
  );

  const fullFontsCss = [
    '/* Auto-generated local offline fonts by scripts/fetch-data.mjs */',
    '',
    '/* === KFGQPC Official Riwaya Uthmanic Fonts === */',
    kfgqpcCssBlocks.join('\n\n'),
    '',
    '/* === Amiri Quran === */',
    amiriCss,
    '',
    '/* === Scheherazade New === */',
    scheherazadeCss,
    '',
    '/* === Inter (Latin UI) === */',
    interCss,
    '',
    '/* === IBM Plex Sans Arabic (Arabic UI) === */',
    ibmArabicCss,
    '',
  ].join('\n');

  fs.writeFileSync(SRC_FONTS_CSS, fullFontsCss, 'utf8');
  console.log('    Saved src/styles/fonts.css and local WOFF2 files in public/fonts/.');
  console.log('Done! All Riwayat, Madani-604 metadata, and offline fonts are ready.');
}

main().catch((err) => {
  console.error('Setup failed:', err);
  process.exit(1);
});
