import { en, type TranslationDict } from './en';
import { ar } from './ar';
import { de } from './de';
import { fr } from './fr';
import { tr } from './tr';
import { id } from './id';
import { ur } from './ur';
import { bs, es, it, nl, ru, uk } from './localesEurope';
import { bn, fa, ms, zh } from './localesAsia';
import { mergeDict } from './mergeDict';
import { v14LocalePatches } from './v14Locales';
import { voiceRevealLocaleExtensions } from './voiceRevealLocales';
import { v20LocalesEurope } from './v20LocalesEurope';
import { v20LocalesAsia } from './v20LocalesAsia';
import { v22Locales } from './v22Locales';
import { v23VoiceLocales } from './v23VoiceLocales';
import { v24TourEurope } from './v24TourEurope';
import { v24TourAsia } from './v24TourAsia';
import { v26Locales } from './v26Locales';
import { v28Locales } from './v28Locales';
import type { Language } from '../types/quran';

function withV14(code: Language, base: TranslationDict): TranslationDict {
  const patch = v14LocalePatches[code];
  let out = patch ? mergeDict(base, patch) : base;
  const vr = voiceRevealLocaleExtensions[code];
  if (vr) {
    out = mergeDict(out, {
      voiceReveal: vr.voiceReveal,
    });
  }
  const v20 = v20LocalesEurope[code] ?? v20LocalesAsia[code];
  if (v20) {
    out = mergeDict(out, v20);
  }
  const v22 = v22Locales[code];
  if (v22) {
    out = mergeDict(out, v22);
  }
  const v23 = v23VoiceLocales[code];
  if (v23) {
    out = mergeDict(out, v23);
  }
  const v24 = v24TourEurope[code] ?? v24TourAsia[code];
  if (v24) {
    out = mergeDict(out, {
      voiceReveal: v24.voiceReveal,
      tour: {
        welcomeDesc: v24.tour.welcomeDesc,
        steps: v24.tour.steps,
      },
      help: {
        sections: v24.help.sections,
      },
    });
  }
  const v26 = v26Locales[code];
  if (v26) {
    out = mergeDict(out, v26);
  }
  const v28 = v28Locales[code];
  if (v28) {
    out = mergeDict(out, v28);
  }
  return out;
}

export const translations: Record<Language, TranslationDict> = {
  en,
  ar,
  de,
  fr: withV14('fr', fr),
  es: withV14('es', es),
  it: withV14('it', it),
  nl: withV14('nl', nl),
  tr: withV14('tr', tr),
  ru: withV14('ru', ru),
  uk: withV14('uk', uk),
  bs: withV14('bs', bs),
  id: withV14('id', id),
  ms: withV14('ms', ms),
  zh: withV14('zh', zh),
  ur: withV14('ur', ur),
  bn: withV14('bn', bn),
  fa: withV14('fa', fa),
};

export interface LanguageOption {
  code: Language;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', dir: 'ltr' },
  { code: 'ar', nativeLabel: 'العربية', dir: 'rtl' },
  { code: 'de', nativeLabel: 'Deutsch', dir: 'ltr' },
  { code: 'fr', nativeLabel: 'Français', dir: 'ltr' },
  { code: 'es', nativeLabel: 'Español', dir: 'ltr' },
  { code: 'it', nativeLabel: 'Italiano', dir: 'ltr' },
  { code: 'nl', nativeLabel: 'Nederlands', dir: 'ltr' },
  { code: 'tr', nativeLabel: 'Türkçe', dir: 'ltr' },
  { code: 'ru', nativeLabel: 'Русский', dir: 'ltr' },
  { code: 'uk', nativeLabel: 'Українська', dir: 'ltr' },
  { code: 'bs', nativeLabel: 'Bosanski', dir: 'ltr' },
  { code: 'id', nativeLabel: 'Indonesia', dir: 'ltr' },
  { code: 'ms', nativeLabel: 'Melayu', dir: 'ltr' },
  { code: 'zh', nativeLabel: '中文', dir: 'ltr' },
  { code: 'ur', nativeLabel: 'اردو', dir: 'rtl' },
  { code: 'bn', nativeLabel: 'বাংলা', dir: 'ltr' },
  { code: 'fa', nativeLabel: 'فارسی', dir: 'rtl' },
];

export function isRtlLanguage(lang: Language): boolean {
  return lang === 'ar' || lang === 'ur' || lang === 'fa';
}

export function formatTemplate(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in params ? String(params[key]) : `{${key}}`,
  );
}

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => ARABIC_INDIC_DIGITS[Number(d)]);
}

export function formatNumber(value: number | string, lang: Language): string {
  return lang === 'ar' || lang === 'ur' || lang === 'fa' ? toArabicDigits(value) : String(value);
}
