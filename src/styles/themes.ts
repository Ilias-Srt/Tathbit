import type { AccentPreset, ThemeMode } from '../types/quran.ts';

export interface ThemeDefinition {
  id: ThemeMode;
  nameEn: string;
  nameAr: string;
  isDark: boolean;
  swatchBg: string;
  swatchCard: string;
  swatchText: string;
  swatchAccent: string;
}

export const CURATED_THEMES: ThemeDefinition[] = [
  {
    id: 'warm-parchment',
    nameEn: 'Warm Parchment',
    nameAr: 'ورق دافئ',
    isDark: false,
    swatchBg: '#FAF6EE',
    swatchCard: '#FFFDF9',
    swatchText: '#1F1B16',
    swatchAccent: '#14532D',
  },
  {
    id: 'pure-ivory',
    nameEn: 'Pure Ivory',
    nameAr: 'عاجي نقي',
    isDark: false,
    swatchBg: '#F7F8FA',
    swatchCard: '#FFFFFF',
    swatchText: '#111827',
    swatchAccent: '#1E3A5F',
  },
  {
    id: 'desert-sand',
    nameEn: 'Desert Sand',
    nameAr: 'رمال هادئة',
    isDark: false,
    swatchBg: '#F2E8D5',
    swatchCard: '#FBF6EC',
    swatchText: '#2A2118',
    swatchAccent: '#8C5A1E',
  },
  {
    id: 'sage-mist',
    nameEn: 'Sage Mist',
    nameAr: 'أخضر ناعم',
    isDark: false,
    swatchBg: '#EEF4F0',
    swatchCard: '#FAFDFB',
    swatchText: '#15251C',
    swatchAccent: '#166534',
  },
  {
    id: 'soft-sky',
    nameEn: 'Soft Sky',
    nameAr: 'سماء هادئة',
    isDark: false,
    swatchBg: '#EFF4F9',
    swatchCard: '#FAFCFF',
    swatchText: '#142033',
    swatchAccent: '#3730A3',
  },
  {
    id: 'rose-quartz',
    nameEn: 'Rose Quartz',
    nameAr: 'وردي باهت',
    isDark: false,
    swatchBg: '#FAF1F2',
    swatchCard: '#FFFBFB',
    swatchText: '#2B1920',
    swatchAccent: '#7C2D52',
  },
  {
    id: 'midnight-slate',
    nameEn: 'Midnight Slate',
    nameAr: 'ليل هادئ',
    isDark: true,
    swatchBg: '#111827',
    swatchCard: '#1B2436',
    swatchText: '#F3EFE6',
    swatchAccent: '#60A5FA',
  },
  {
    id: 'deep-emerald-night',
    nameEn: 'Deep Emerald Night',
    nameAr: 'ليل زمردي',
    isDark: true,
    swatchBg: '#0C1A16',
    swatchCard: '#132620',
    swatchText: '#F5F0E4',
    swatchAccent: '#D4A843',
  },
];

export interface AccentDefinition {
  id: AccentPreset;
  nameEn: string;
  nameAr: string;
  swatch: string;
}

export const ACCENT_PRESETS: AccentDefinition[] = [
  { id: 'default', nameEn: 'Theme Default', nameAr: 'افتراضي السمة', swatch: 'linear-gradient(135deg,#14532d 50%,#d4a843 50%)' },
  { id: 'emerald', nameEn: 'Emerald', nameAr: 'زمردي', swatch: '#157347' },
  { id: 'gold', nameEn: 'Warm Gold', nameAr: 'ذهبي دافئ', swatch: '#9A6B21' },
  { id: 'sapphire', nameEn: 'Sapphire', nameAr: 'ياقوتي', swatch: '#1D4ED8' },
  { id: 'terracotta', nameEn: 'Terracotta', nameAr: 'تيراكوتا', swatch: '#B4532A' },
  { id: 'plum', nameEn: 'Plum', nameAr: 'برقوقي', swatch: '#7E22CE' },
];

export function migrateLegacyTheme(theme: string | undefined): ThemeMode {
  if (!theme) return 'warm-parchment';
  if (theme === 'paper') return 'warm-parchment';
  if (theme === 'light') return 'pure-ivory';
  if (theme === 'dark') return 'midnight-slate';
  const valid = CURATED_THEMES.some((t) => t.id === theme);
  return valid ? (theme as ThemeMode) : 'warm-parchment';
}
