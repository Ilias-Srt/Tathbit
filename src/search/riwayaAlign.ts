import type { QuranVerse, RiwayaDataset } from '../types/quran.ts';

export interface HafsSpan {
  surah: number;
  start: number;
  end: number;
}

export interface AlignedRiwayaEntry {
  riwayaId: string;
  verses: QuranVerse[];
  combinedText: string;
  ayahRangeLabel: string;
}

export interface AlignedVerseSpanBlock {
  spanKey: string;
  surah: number;
  hafsStart: number;
  hafsEnd: number;
  page: number;
  juz: number;
  hizb: number;
  boundaryDiffers: boolean;
  entries: AlignedRiwayaEntry[];
}

export function getVerseHafsSpan(v: QuranVerse, isKufi: boolean): HafsSpan {
  if (!isKufi && v.hafsRef) {
    const range = v.hafsRef.match(/^(\d+):(\d+)-(\d+)$/);
    if (range) {
      return { surah: Number(range[1]), start: Number(range[2]), end: Number(range[3]) };
    }
    const single = v.hafsRef.match(/^(\d+):(\d+)$/);
    if (single) {
      const a = Number(single[2]);
      return { surah: Number(single[1]), start: a, end: a };
    }
  }
  return { surah: v.surah, start: v.ayah, end: v.ayah };
}

/**
 * Aligns one or more anchor verses across multiple Riwayat so differing verse boundaries
 * (merged verses like Warsh 2:1 = Hafs 2:1-2, split verses like Warsh 1:6-7 = Hafs 1:7 or
 * Warsh 2:253-254 = Hafs 2:255, or Bismillah 1:1 not counted as a separate verse in Madani/Basri)
 * are grouped onto the EXACT same Quranic span — eliminating false half-verse diffs.
 */
export function buildAlignedRiwayaBlocks(
  anchorVerses: readonly QuranVerse[],
  anchorIsKufi: boolean,
  datasets: readonly RiwayaDataset[],
): AlignedVerseSpanBlock[] {
  if (anchorVerses.length === 0 || datasets.length === 0) return [];

  const indexedByDataset = datasets.map((ds) => {
    const isKufi = ds.meta.numberingSystem === 'Kufi';
    const bySurah = new Map<number, Array<{ verse: QuranVerse; span: HafsSpan }>>();
    for (const v of ds.verses) {
      const list = bySurah.get(v.surah) ?? [];
      list.push({ verse: v, span: getVerseHafsSpan(v, isKufi) });
      bySurah.set(v.surah, list);
    }
    return { ds, bySurah };
  });

  const blocks: AlignedVerseSpanBlock[] = [];
  const emittedSpanKeys = new Set<string>();

  for (const anchor of anchorVerses) {
    const initSpan = getVerseHafsSpan(anchor, anchorIsKufi);
    let start = initSpan.start;
    let end = initSpan.end;
    const surah = initSpan.surah;

    // Transitively expand [start..end] until every dataset aligns on clean verse boundaries
    let changed = true;
    let guard = 0;
    while (changed && guard < 12) {
      changed = false;
      guard++;
      for (const { bySurah } of indexedByDataset) {
        const list = bySurah.get(surah) ?? [];
        for (const item of list) {
          if (item.span.start <= end && item.span.end >= start) {
            if (item.span.start < start) {
              start = item.span.start;
              changed = true;
            }
            if (item.span.end > end) {
              end = item.span.end;
              changed = true;
            }
          }
        }
      }
    }

    const spanKey = `${surah}:${start}-${end}`;
    if (emittedSpanKeys.has(spanKey)) continue;
    emittedSpanKeys.add(spanKey);

    const entries: AlignedRiwayaEntry[] = indexedByDataset.map(({ ds, bySurah }) => {
      const list = bySurah.get(surah) ?? [];
      const matched = list
        .filter((item) => item.span.start <= end && item.span.end >= start)
        .map((item) => item.verse)
        .sort((a, b) => a.ayah - b.ayah);

      const ayahRangeLabel =
        matched.length === 0
          ? ''
          : matched.length === 1
            ? `${surah}:${matched[0].ayah}`
            : `${surah}:${matched[0].ayah}–${matched[matched.length - 1].ayah}`;

      return {
        riwayaId: ds.meta.id,
        verses: matched,
        combinedText: matched.map((v) => v.text).join(' '),
        ayahRangeLabel,
      };
    });

    const distinctCounts = new Set(entries.map((e) => e.verses.length));
    const boundaryDiffers = distinctCounts.size > 1 || start !== end;

    blocks.push({
      spanKey,
      surah,
      hafsStart: start,
      hafsEnd: end,
      page: anchor.page,
      juz: anchor.juz,
      hizb: anchor.hizb,
      boundaryDiffers,
      entries,
    });
  }

  return blocks;
}
