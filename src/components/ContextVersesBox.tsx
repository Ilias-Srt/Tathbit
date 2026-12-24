import type { QuranVerse } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { toArabicDigits } from '../i18n';

interface ContextVersesBoxProps {
  surah: number;
  ayah: number;
  radius: 1 | 2;
  position: 'before' | 'after';
  verseLookup: Map<string, QuranVerse>;
  t: TranslationDict;
}

export function ContextVersesBox({
  surah,
  ayah,
  radius,
  position,
  verseLookup,
  t,
}: ContextVersesBoxProps) {
  const verses: QuranVerse[] = [];

  if (position === 'before') {
    for (let offset = radius; offset >= 1; offset--) {
      const v = verseLookup.get(`${surah}:${ayah - offset}`);
      if (v) verses.push(v);
    }
  } else {
    for (let offset = 1; offset <= radius; offset++) {
      const v = verseLookup.get(`${surah}:${ayah + offset}`);
      if (v) verses.push(v);
    }
  }

  if (verses.length === 0) {
    return (
      <div className={`context-verse-box context-empty ${position}`}>
        <span>
          {position === 'before' ? t.verse.contextStartOfSurah : t.verse.contextEndOfSurah}
        </span>
      </div>
    );
  }

  return (
    <div className={`context-verse-box ${position}`} dir="rtl" lang="ar">
      {verses.map((v) => (
        <div key={v.id} className="context-verse-line">
          <span className="quran-text context-quran-text" dir="rtl" lang="ar">
            {v.text}
            <span className="ayah-end-ornament context-ornament">
              ﴿{toArabicDigits(v.ayah)}﴾
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}
