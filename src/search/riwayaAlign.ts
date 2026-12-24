import type { QuranVerse, RiwayaDataset, SavedVerseEntry } from '../types/quran.ts';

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

export interface ResolvedSavedEntryDisplay {
  verses: QuranVerse[];
  text: string;
  page: number;
  pageEnd?: number;
  juz: number;
  hizb: number;
  hizbQuarter: number;
  hafsRef?: string;
  shownRiwayaId: string;
  displayAyah: number;
  displayAyahEnd?: number;
}

/**
 * Indexes every verse of a RiwayaDataset by ALL canonical Hafs "surah:ayah" keys it overlaps.
 * Because split verses (e.g. Warsh 7:136 + 7:137 -> Hafs 7:137, or Warsh 2:253 + 2:254 -> Hafs 2:255)
 * map multiple verses to the same Hafs key, each entry stores an ordered QuranVerse[] array.
 */
export function buildHafsSpanLookup(
  dataset: RiwayaDataset | null,
): Map<string, QuranVerse[]> {
  const map = new Map<string, QuranVerse[]>();
  if (!dataset) return map;
  const isKufi = dataset.meta.numberingSystem === 'Kufi';
  for (const v of dataset.verses) {
    const sp = getVerseHafsSpan(v, isKufi);
    for (let a = sp.start; a <= sp.end; a++) {
      const key = `${sp.surah}:${a}`;
      const list = map.get(key);
      if (list) {
        if (!list.some((existing) => existing.id === v.id)) list.push(v);
      } else {
        map.set(key, [v]);
      }
    }
  }
  return map;
}

function getSavedEntryHafsSpan(entry: SavedVerseEntry): HafsSpan {
  if (entry.hafsRef) {
    const range = entry.hafsRef.match(/^(\d+):(\d+)-(\d+)$/);
    if (range) {
      return { surah: Number(range[1]), start: Number(range[2]), end: Number(range[3]) };
    }
    const single = entry.hafsRef.match(/^(\d+):(\d+)$/);
    if (single) {
      const a = Number(single[2]);
      return { surah: Number(single[1]), start: a, end: a };
    }
  }
  return { surah: entry.surah, start: entry.ayah, end: entry.ayah };
}

/**
 * Resolves a SavedVerseEntry into the active RiwayaDataset using full canonical Hafs-span coverage:
 * - Same Riwaya: returns the exact saved verse.
 * - Different Riwaya where 1 saved verse spans 2+ verses in the active Riwaya
 *   (e.g. Hafs 7:137 -> Warsh 7:136–137, Hafs 2:255 -> Warsh 2:253–254, Warsh 2:1 -> Hafs 2:1–2):
 *   returns ALL matching verses combined so the second half is NEVER lost.
 * - Different Riwaya where 2 verses merge into 1 larger verse (e.g. Warsh 7:136 -> Hafs 7:137):
 *   returns the complete larger verse.
 * - Unnumbered verse in target Riwaya (e.g. Hafs 1:1 Bismillah in Warsh):
 *   falls back cleanly to the saved snapshot instead of mis-mapping to 1:1 (Al-Hamd).
 */
export function resolveSavedEntryInDataset(
  entry: SavedVerseEntry,
  activeDataset: RiwayaDataset | null,
  activeVerseLookup: Map<string, QuranVerse>,
  hafsSpanLookup: Map<string, QuranVerse[]>,
): ResolvedSavedEntryDisplay {
  if (activeDataset) {
    if (entry.riwayaId === activeDataset.meta.id) {
      const exact = activeVerseLookup.get(`${entry.surah}:${entry.ayah}`);
      if (exact) {
        return {
          verses: [exact],
          text: exact.text,
          page: exact.page,
          pageEnd: exact.pageEnd,
          juz: exact.juz,
          hizb: exact.hizb,
          hizbQuarter: exact.hizbQuarter,
          hafsRef: exact.hafsRef,
          shownRiwayaId: activeDataset.meta.id,
          displayAyah: exact.ayah,
        };
      }
    } else {
      const isTargetKufi = activeDataset.meta.numberingSystem === 'Kufi';
      const entrySpan = getSavedEntryHafsSpan(entry);
      let start = entrySpan.start;
      let end = entrySpan.end;
      const surah = entrySpan.surah;

      // Collect all verses overlapping [start..end] and expand once if a matched verse covers a wider span
      const collected = new Map<string, QuranVerse>();
      let changed = true;
      let guard = 0;
      while (changed && guard < 6) {
        changed = false;
        guard++;
        for (let a = start; a <= end; a++) {
          const hits = hafsSpanLookup.get(`${surah}:${a}`);
          if (!hits) continue;
          for (const v of hits) {
            if (!collected.has(v.id)) {
              collected.set(v.id, v);
              const vSpan = getVerseHafsSpan(v, isTargetKufi);
              if (vSpan.start < start) {
                start = vSpan.start;
                changed = true;
              }
              if (vSpan.end > end) {
                end = vSpan.end;
                changed = true;
              }
            }
          }
        }
      }

      const matched = [...collected.values()].sort((a, b) => a.ayah - b.ayah);
      if (matched.length > 0) {
        const first = matched[0];
        const last = matched[matched.length - 1];
        const computedPageEnd =
          last.pageEnd ?? (last.page !== first.page ? last.page : first.pageEnd);
        const computedHafsRef =
          matched.length === 1
            ? first.hafsRef
            : start === end
              ? `${surah}:${start}`
              : `${surah}:${start}-${end}`;

        return {
          verses: matched,
          text: matched.map((v) => v.text).join(' '),
          page: first.page,
          pageEnd: computedPageEnd,
          juz: first.juz,
          hizb: first.hizb,
          hizbQuarter: first.hizbQuarter,
          hafsRef: computedHafsRef,
          shownRiwayaId: activeDataset.meta.id,
          displayAyah: first.ayah,
          displayAyahEnd: matched.length > 1 ? last.ayah : undefined,
        };
      }
    }
  }

  return {
    verses: [],
    text: entry.verseTextSnapshot,
    page: entry.page,
    pageEnd: entry.pageEnd,
    juz: entry.juz,
    hizb: entry.hizb,
    hizbQuarter: entry.hizbQuarter,
    hafsRef: entry.hafsRef,
    shownRiwayaId: entry.riwayaId,
    displayAyah: entry.ayah,
  };
}
