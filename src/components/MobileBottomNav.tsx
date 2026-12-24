import { BookMarked, BookOpen, Database, GraduationCap, Search } from 'lucide-react';
import type { ActiveView, Language } from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber } from '../i18n';

interface MobileBottomNavProps {
  activeView: ActiveView;
  savedCount: number;
  lang: Language;
  t: TranslationDict;
  onSelectSearch: () => void;
  onSelectBrowse: () => void;
  onSelectNotebook: () => void;
  onSelectQuiz: () => void;
  onOpenRiwayat: () => void;
}

export function MobileBottomNav({
  activeView,
  savedCount,
  lang,
  t,
  onSelectSearch,
  onSelectBrowse,
  onSelectNotebook,
  onSelectQuiz,
  onOpenRiwayat,
}: MobileBottomNavProps) {
  return (
    <nav
      className="mobile-bottom-nav no-print"
      aria-label={t.app.name}
      data-tour-mobile="sidebar-nav"
    >
      <button
        type="button"
        className={`mobile-nav-item ${activeView === 'search' ? 'active' : ''}`}
        onClick={onSelectSearch}
      >
        <Search size={18} />
        <span>{t.nav.mobileSearch}</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-item ${activeView === 'browse' ? 'active' : ''}`}
        onClick={onSelectBrowse}
      >
        <BookOpen size={18} />
        <span>{t.nav.mobileBrowse}</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-item ${activeView === 'notebook' ? 'active' : ''}`}
        onClick={onSelectNotebook}
      >
        <span className="mobile-nav-icon-wrap">
          <BookMarked size={18} />
          {savedCount > 0 && (
            <span className="mobile-nav-badge">{formatNumber(savedCount, lang)}</span>
          )}
        </span>
        <span>{t.nav.mobileNotebook}</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-item ${activeView === 'quiz' ? 'active' : ''}`}
        onClick={onSelectQuiz}
      >
        <GraduationCap size={18} />
        <span>{t.nav.mobileQuiz}</span>
      </button>

      <button type="button" className="mobile-nav-item" onClick={onOpenRiwayat}>
        <Database size={18} />
        <span>{t.nav.mobileRiwayat}</span>
      </button>
    </nav>
  );
}
