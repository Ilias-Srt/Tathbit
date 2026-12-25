export type Language =
  | 'en'
  | 'ar'
  | 'de'
  | 'fr'
  | 'es'
  | 'it'
  | 'nl'
  | 'tr'
  | 'ru'
  | 'uk'
  | 'bs'
  | 'id'
  | 'ms'
  | 'zh'
  | 'ur'
  | 'bn'
  | 'fa';

export type ThemeMode =
  | 'warm-parchment'
  | 'pure-ivory'
  | 'desert-sand'
  | 'sage-mist'
  | 'soft-sky'
  | 'rose-quartz'
  | 'midnight-slate'
  | 'deep-emerald-night';

export type AccentPreset = 'default' | 'emerald' | 'gold' | 'sapphire' | 'terracotta' | 'plum';
export type CardDensity = 'comfortable' | 'compact';
export type QuranFontChoice =
  | 'auto-kfgqpc'
  | 'moroccan-muhammadi'
  | 'amiri-quran'
  | 'scheherazade-new';
export type ActiveView = 'search' | 'browse' | 'notebook' | 'quiz';
export type NavigationUnit = 'surah' | 'page' | 'juz' | 'hizb';
export type QuranViewMode = 'cards' | 'continuous' | 'mushaf_page';
export type MushafStylePreset = 'madani' | 'maghribi';
export type MushafToolMode = 'read' | 'mark' | 'hifz';
export type MushafMarkerColor = 'gold' | 'emerald' | 'coral' | 'sky' | 'plum';
export type MushafPageEditionId =
  | 'hafs-v1'
  | 'hafs-v4-tajweed'
  | 'hafs-svg'
  | 'warsh-svg'
  | 'qalun-svg'
  | 'shubah-svg'
  | 'duri-svg'
  | 'custom-images';

export interface MushafHighlightRecord {
  id: string; // canonical "surah:ayah"
  surah: number;
  ayah: number;
  riwayaId: string;
  wholeVerseColor?: MushafMarkerColor;
  wordColors: Record<number, MushafMarkerColor>;
  updatedAt: number;
}

export type SearchMode = 'tolerant' | 'rasm' | 'exact_tashkeel';
export type MatchPosition =
  | 'contains'
  | 'whole_word'
  | 'word_start'
  | 'word_end'
  | 'verse_start'
  | 'verse_end';

export interface SurahMeta {
  number: number;
  nameAr: string;
  nameEn: string;
  englishMeaning: string;
  revelationType: string;
  ayahCount: number;
  hafsAyahCount: number;
}

export interface QuranVerse {
  id: string; // "surah:ayah"
  surah: number;
  ayah: number;
  text: string; // Untouched fully-voweled Uthmani text of active Riwaya
  page: number; // 1..604 Madani Mushaf page
  pageEnd?: number;
  juz: number; // 1..30
  hizb: number; // 1..60
  hizbQuarter: number; // 1..4
  hafsRef?: string;
}

export interface RiwayaMeta {
  id: string;
  nameEn: string;
  nameAr: string;
  shortEn: string;
  shortAr: string;
  numberingSystem: string;
  numberingSystemAr: string;
  expectedVerses: number;
  verseCount: number;
  surahCount: number;
  fontFamily: string;
  source: string;
  metadataSource: string;
  fetchedAt?: string;
  isBuiltIn: boolean;
  isDefault?: boolean;
  file?: string;
  tashkeelCoverage?: number;
}

export interface RiwayaDataset {
  schemaVersion: number;
  meta: RiwayaMeta;
  surahs: SurahMeta[];
  verses: QuranVerse[];
}

export interface RiwayatManifest {
  schemaVersion: number;
  generatedAt: string;
  riwayat: RiwayaMeta[];
}

export interface SearchFilterScope {
  surahs: number[];
  juzFrom: number | null;
  juzTo: number | null;
  hizbFrom: number | null;
  hizbTo: number | null;
  pageFrom: number | null;
  pageTo: number | null;
}

export interface SearchOptions {
  mode: SearchMode;
  matchPosition: MatchPosition;
  normalizeTaMarbuta: boolean;
  normalizeAlifMaqsura: boolean;
  scope: SearchFilterScope;
}

export interface SearchHit {
  verse: QuranVerse;
  surah: SurahMeta;
  matchedTokenIndices: number[];
  occurrenceCount: number;
}

export interface SearchResult {
  query: string;
  totalVerses: number;
  totalOccurrences: number;
  elapsedMs: number;
  hits: SearchHit[];
}

export interface UserSettings {
  language: Language;
  theme: ThemeMode;
  accentPreset: AccentPreset;
  cardDensity: CardDensity;
  activeRiwayaId: string;
  quranFontSize: number; // 20..58 px
  quranLineHeight: number; // 1.75..3.10
  quranFontChoice: QuranFontChoice;
  uiScale: number; // 0.85..1.30
  notebookDisplayActiveRiwaya: boolean;
  preferredFilterUnits: NavigationUnit[];
  displayName?: string;
}

// === Phase 2 & 3: Categories, Subgroups & Saved Verses Notebook ===

export interface NotebookCategory {
  id: string;
  isDefault?: boolean;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  note?: string; // Collapsible category-level order/mnemonic note
  color: string;
  icon: string;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface NotebookSubgroup {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  note?: string; // Collapsible subgroup-level mnemonic note
  createdAt: number;
  updatedAt: number;
}

export interface SavedVerseEntry {
  id: string;
  surah: number;
  ayah: number;
  riwayaId: string;
  verseTextSnapshot: string;
  page: number;
  pageEnd?: number;
  juz: number;
  hizb: number;
  hizbQuarter: number;
  hafsRef?: string;
  categoryId: string;
  subgroupId: string | null;
  note: string;
  matchedTerm?: string;
  highlightedWordIndices?: number[]; // Optional manual word highlights chosen by the user
  createdAt: number;
  updatedAt: number;
}

export interface NotebookFilterState {
  surahs: number[];
  pageFrom: number | null;
  pageTo: number | null;
  hizbFrom: number | null;
  hizbTo: number | null;
  noteQuery: string;
}

export interface NotebookBackupPayload {
  schemaVersion: 2;
  app: 'Tathbit' | 'Mutashabihat Workbench';
  exportedAt: string;
  categories: NotebookCategory[];
  subgroups: NotebookSubgroup[];
  entries: SavedVerseEntry[];
}

export interface SyncTombstones {
  categories: Record<string, number>;
  subgroups: Record<string, number>;
  entries: Record<string, number>;
  quizSessions: Record<string, number>;
  mushafHighlights?: Record<string, number>;
}

export interface SyncedPreferences {
  language: Language;
  theme: ThemeMode;
  accentPreset: AccentPreset;
  activeRiwayaId: string;
  quranFontChoice: QuranFontChoice;
  preferredFilterUnits: NavigationUnit[];
  displayName: string;
  updatedAt: number;
}

export interface TathbitSyncPayload {
  schemaVersion: 3;
  app: 'Tathbit';
  updatedAt: number;
  restoreEpoch: number;
  categories: NotebookCategory[];
  subgroups: NotebookSubgroup[];
  entries: SavedVerseEntry[];
  quizSessions: QuizSessionRecord[];
  tombstones: SyncTombstones;
  preferences?: SyncedPreferences;
  mushafHighlights?: MushafHighlightRecord[];
}

export interface GistSyncConfig {
  token: string;
  gistId: string | null;
  githubLogin?: string;
  lastSyncedAt?: number;
}

export interface GistRevisionSummary {
  sha: string;
  committedAt: string;
  url: string;
  changeStats?: { additions: number; deletions: number; total: number };
}

export type BackupImportMode = 'merge' | 'replace';

export interface StudyModeConfig {
  enabled: boolean;
  hideEntireVerse: boolean;
  hideSurahRef: boolean;
  hidePageHizb: boolean;
  showOnlyFirstWord: boolean;
}

export interface QuizSessionItem {
  surah: number;
  ayah: number;
  verseText: string;
  categoryId?: string;
  categoryLabel?: string;
  quizType: string;
  outcome: 'known' | 'missed';
  timestamp: number;
}

export interface QuizSessionRecord {
  id: string;
  timestamp: number; // ms epoch
  dateKey: string; // YYYY-MM-DD (local date for daily streak)
  source: 'notebook' | 'quran';
  categoryLabel?: string;
  quizType: string;
  knownCount: number;
  practiceCount: number;
  totalAnswered: number;
  accuracyPct: number;
  items?: QuizSessionItem[];
}
