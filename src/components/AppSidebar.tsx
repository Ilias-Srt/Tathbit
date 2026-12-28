import { useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Database,
  Download,
  Edit3,
  FileText,
  FolderPlus,
  GraduationCap,
  Heart,
  HelpCircle,
  Languages,
  Layers,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCircle2,
  X,
} from 'lucide-react';
import type {
  ActiveView,
  Language,
  NotebookCategory,
  NotebookSubgroup,
  SavedVerseEntry,
} from '../types/quran';
import type { TranslationDict } from '../i18n/en';
import { formatNumber, SUPPORTED_LANGUAGES } from '../i18n';
import { getCategoryDisplayName } from '../notebook/notebookLogic';

interface AppSidebarProps {
  activeView: ActiveView;
  notebookSource: 'mine' | 'preloaded';
  showPreloadedNotebook: boolean;
  preloadedCategories: NotebookCategory[];
  preloadedEntries: SavedVerseEntry[];
  preloadedCount: number;
  categories: NotebookCategory[];
  subgroups: NotebookSubgroup[];
  entries: SavedVerseEntry[];
  plannerCount: number;
  selectedCategoryId: string | 'ALL';
  selectedSubgroupFilter: 'ALL' | 'NONE' | string;
  mobileOpen: boolean;
  displayName?: string;
  lang: Language;
  t: TranslationDict;
  onSelectSearch: () => void;
  onSelectBrowse: () => void;
  onSelectPlanner: () => void;
  onSelectQuiz: () => void;
  onSelectPreloadedNotebook: (catId?: string | 'ALL') => void;
  onSelectNotebookCategory: (catId: string | 'ALL', sgFilter?: 'ALL' | 'NONE' | string) => void;
  onOpenNewCategory: () => void;
  onOpenEditCategory: (cat: NotebookCategory) => void;
  onDeleteCategory: (cat: NotebookCategory) => void;
  onRestoreDefaultCategories: () => void;
  onOpenRiwayatManager: () => void;
  onOpenBackup: () => void;
  onOpenHelp: () => void;
  onOpenSupport: () => void;
  onOpenPersonalSpace: () => void;
  onOpenLegal: (tab: 'imprint' | 'privacy') => void;
  onChangeLanguage: (lang: Language) => void;
  onCloseMobile: () => void;
}

export function AppSidebar({
  activeView,
  notebookSource,
  showPreloadedNotebook,
  preloadedCategories,
  preloadedEntries,
  preloadedCount,
  categories,
  subgroups,
  entries,
  plannerCount,
  selectedCategoryId,
  selectedSubgroupFilter,
  mobileOpen,
  displayName,
  lang,
  t,
  onSelectSearch,
  onSelectBrowse,
  onSelectPlanner,
  onSelectQuiz,
  onSelectPreloadedNotebook,
  onSelectNotebookCategory,
  onOpenNewCategory,
  onOpenEditCategory,
  onDeleteCategory,
  onRestoreDefaultCategories,
  onOpenRiwayatManager,
  onOpenBackup,
  onOpenHelp,
  onOpenSupport,
  onOpenPersonalSpace,
  onOpenLegal,
  onChangeLanguage,
  onCloseMobile,
}: AppSidebarProps) {
  const [myCatsOpen, setMyCatsOpen] = useState(false);
  const [preloadedCatsOpen, setPreloadedCatsOpen] = useState(false);

  const preloadedCategoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of preloadedEntries) {
      map.set(e.categoryId, (map.get(e.categoryId) ?? 0) + 1);
    }
    return map;
  }, [preloadedEntries]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) map.set(e.categoryId, (map.get(e.categoryId) ?? 0) + 1);
    return map;
  }, [entries]);

  const subgroupCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) {
      if (e.subgroupId) map.set(e.subgroupId, (map.get(e.subgroupId) ?? 0) + 1);
    }
    return map;
  }, [entries]);

  const subgroupsByCat = useMemo(() => {
    const map = new Map<string, NotebookSubgroup[]>();
    for (const sg of subgroups) {
      const list = map.get(sg.categoryId) ?? [];
      list.push(sg);
      map.set(sg.categoryId, list);
    }
    return map;
  }, [subgroups]);

  return (
    <>
      {mobileOpen && <div className="sidebar-mobile-backdrop no-print" onClick={onCloseMobile} />}

      <aside
        className={`app-sidebar no-print ${mobileOpen ? 'mobile-open' : ''}`}
        aria-label={t.nav.categoriesMenu}
      >
        <div className="sidebar-mobile-header">
          <strong>{t.app.name}</strong>
          <button type="button" className="mini-btn" onClick={onCloseMobile} aria-label={t.notebook.close}>
            <X size={15} />
          </button>
        </div>

        {/* Mobile-Only Quick Account & Language Controls (declutters top mobile header!) */}
        <div className="sidebar-mobile-quick-panel">
          <button
            type="button"
            className="sidebar-nav-btn subtle"
            onClick={() => {
              onOpenPersonalSpace();
              onCloseMobile();
            }}
          >
            <UserCircle2 size={16} />
            <span>{displayName?.trim() || t.personalSpace.btnSignIn}</span>
          </button>

          <label className="sidebar-mobile-lang-row">
            <Languages size={15} />
            <select
              className="select-full"
              aria-label="UI Language"
              value={lang}
              onChange={(e) => onChangeLanguage(e.target.value as Language)}
            >
              {SUPPORTED_LANGUAGES.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Primary Navigation Links */}
        <nav className="sidebar-primary-nav" data-tour="sidebar-nav">
          <button
            type="button"
            className={`sidebar-nav-btn ${activeView === 'search' ? 'active' : ''}`}
            onClick={() => {
              onSelectSearch();
              onCloseMobile();
            }}
          >
            <Search size={17} />
            <span>{t.nav.searchCollect}</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-btn ${activeView === 'browse' ? 'active' : ''}`}
            onClick={() => {
              onSelectBrowse();
              onCloseMobile();
            }}
          >
            <BookOpen size={17} />
            <span>{t.nav.browseQuran}</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-btn ${activeView === 'notebook' && selectedCategoryId === 'ALL' ? 'active' : ''}`}
            onClick={() => {
              onSelectNotebookCategory('ALL', 'ALL');
              onCloseMobile();
            }}
          >
            <BookMarked size={17} />
            <span style={{ flex: 1, textAlign: 'start' }}>{t.nav.myNotebook}</span>
            <span className="sidebar-count">{formatNumber(entries.length, lang)}</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-btn ${activeView === 'planner' ? 'active' : ''}`}
            onClick={() => {
              onSelectPlanner();
              onCloseMobile();
            }}
          >
            <CalendarDays size={17} />
            <span style={{ flex: 1, textAlign: 'start' }}>{t.nav.planner}</span>
            {plannerCount > 0 && (
              <span className="sidebar-count">{formatNumber(plannerCount, lang)}</span>
            )}
          </button>

          <button
            type="button"
            className={`sidebar-nav-btn ${activeView === 'quiz' ? 'active' : ''}`}
            onClick={() => {
              onSelectQuiz();
              onCloseMobile();
            }}
          >
            <GraduationCap size={17} />
            <span>{t.nav.quizMode}</span>
          </button>
        </nav>

        <div className="sidebar-divider" />

        {/* Decluttered Collapsible Categories Tree: ONLY "My Categories" & "Preloaded Categories" until tapped! */}
        <div data-tour="sidebar-categories">
        <div className="sidebar-section-header">
          <span className="sidebar-section-title">{t.notebook.categoriesHeading}</span>
        </div>

        {/* 1. Collapsible "My Categories" */}
        <button
          type="button"
          className={`sidebar-cat-item ${myCatsOpen ? 'active' : ''}`}
          aria-expanded={myCatsOpen}
          onClick={() => setMyCatsOpen((v) => !v)}
        >
          <span className="sidebar-cat-label">
            {myCatsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <Layers size={14} />
            <span>{t.notebook.myCategoriesHeading}</span>
          </span>
          <span className="sidebar-count">{formatNumber(entries.length, lang)}</span>
        </button>

        {myCatsOpen && (
          <div className="sidebar-subgroups" style={{ marginTop: '0.2rem', marginBottom: '0.35rem' }}>
            <button
              type="button"
              className={`sidebar-cat-item ${activeView === 'notebook' && notebookSource === 'mine' && selectedCategoryId === 'ALL' ? 'active' : ''}`}
              onClick={() => {
                onSelectNotebookCategory('ALL', 'ALL');
                onCloseMobile();
              }}
            >
              <span className="sidebar-cat-label">
                <Layers size={13} />
                <span>{t.notebook.allVerses}</span>
              </span>
              <span className="sidebar-count">{formatNumber(entries.length, lang)}</span>
            </button>

            <div className="sidebar-cat-list">
              {categories.map((cat) => {
                const isSelected = activeView === 'notebook' && notebookSource === 'mine' && selectedCategoryId === cat.id;
                const catCount = categoryCounts.get(cat.id) ?? 0;
                const catSgs = subgroupsByCat.get(cat.id) ?? [];
                const catName = getCategoryDisplayName(cat, lang);
                return (
                  <div key={cat.id} className="sidebar-cat-group">
                    <div className={`sidebar-cat-row ${isSelected ? 'active' : ''}`}>
                      <button
                        type="button"
                        className="sidebar-cat-main-btn"
                        onClick={() => {
                          onSelectNotebookCategory(cat.id, 'ALL');
                          onCloseMobile();
                        }}
                      >
                        <span className="cat-color-badge" style={{ backgroundColor: cat.color }}>
                          {cat.icon || '•'}
                        </span>
                        <span className="sidebar-cat-name">{catName}</span>
                        <span className="sidebar-count">{formatNumber(catCount, lang)}</span>
                      </button>

                      <div className="sidebar-cat-actions">
                        <button
                          type="button"
                          className="tiny-icon-btn"
                          title={t.notebook.editCategory}
                          onClick={() => onOpenEditCategory(cat)}
                        >
                          <Edit3 size={12} />
                        </button>
                        <button
                          type="button"
                          className="tiny-icon-btn danger"
                          title={t.notebook.deleteCategory}
                          onClick={() => onDeleteCategory(cat)}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    {catSgs.length > 0 && isSelected && (
                      <div className="sidebar-subgroups">
                        {catSgs.map((sg) => (
                          <button
                            key={sg.id}
                            type="button"
                            className={`sidebar-sg-item ${selectedSubgroupFilter === sg.id ? 'active' : ''}`}
                            onClick={() => {
                              onSelectNotebookCategory(cat.id, sg.id);
                              onCloseMobile();
                            }}
                          >
                            <span>› {sg.name}</span>
                            <span className="sidebar-count">
                              {formatNumber(subgroupCounts.get(sg.id) ?? 0, lang)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="sidebar-add-cat-btn"
              onClick={() => {
                onOpenNewCategory();
                onCloseMobile();
              }}
            >
              <FolderPlus size={14} />
              <span>{t.notebook.newCategory}</span>
            </button>

            {categories.length < 5 && (
              <button
                type="button"
                className="sidebar-add-cat-btn"
                onClick={onRestoreDefaultCategories}
              >
                <RotateCcw size={13} />
                <span>{t.notebook.restoreDefaults}</span>
              </button>
            )}
          </div>
        )}

        {/* 2. Collapsible "Preloaded Categories" */}
        {showPreloadedNotebook && (
          <>
            <button
              type="button"
              className={`sidebar-cat-item ${preloadedCatsOpen ? 'active' : ''}`}
              aria-expanded={preloadedCatsOpen}
              onClick={() => setPreloadedCatsOpen((v) => !v)}
            >
              <span className="sidebar-cat-label">
                {preloadedCatsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <Sparkles size={14} />
                <span>{t.notebook.preloadedCategoriesHeading}</span>
              </span>
              <span className="sidebar-count">{formatNumber(preloadedCount, lang)}</span>
            </button>

            {preloadedCatsOpen && (
              <div className="sidebar-subgroups" style={{ marginTop: '0.2rem', marginBottom: '0.35rem' }}>
                <button
                  type="button"
                  className={`sidebar-cat-item ${activeView === 'notebook' && notebookSource === 'preloaded' && selectedCategoryId === 'ALL' ? 'active' : ''}`}
                  onClick={() => {
                    onSelectPreloadedNotebook('ALL');
                    onCloseMobile();
                  }}
                >
                  <span className="sidebar-cat-label">
                    <Sparkles size={13} />
                    <span>{t.notebook.allInCategory}</span>
                  </span>
                  <span className="sidebar-count">{formatNumber(preloadedCount, lang)}</span>
                </button>
                {preloadedCategories.map((cat) => {
                  const isSel =
                    activeView === 'notebook' &&
                    notebookSource === 'preloaded' &&
                    selectedCategoryId === cat.id;
                  const cnt = preloadedCategoryCounts.get(cat.id) ?? 0;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={`sidebar-cat-item ${isSel ? 'active' : ''}`}
                      onClick={() => {
                        onSelectPreloadedNotebook(cat.id);
                        onCloseMobile();
                      }}
                    >
                      <span className="sidebar-cat-label">
                        <span className="cat-color-badge" style={{ backgroundColor: cat.color }}>
                          {cat.icon || '•'}
                        </span>
                        <span className="sidebar-cat-name">{getCategoryDisplayName(cat, lang)}</span>
                      </span>
                      <span className="sidebar-count">{formatNumber(cnt, lang)}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
        </div>

        <div className="sidebar-divider" />

        {/* Secondary Tools: Riwayat & Backup */}
        <div className="sidebar-secondary-nav" data-tour="sidebar-tools">
          <button
            type="button"
            className="sidebar-nav-btn subtle"
            onClick={() => {
              onOpenRiwayatManager();
              onCloseMobile();
            }}
          >
            <Database size={16} />
            <span>{t.nav.riwayat}</span>
          </button>

          <button
            type="button"
            className="sidebar-nav-btn subtle"
            onClick={() => {
              onOpenBackup();
              onCloseMobile();
            }}
          >
            <Download size={16} />
            <span>{t.nav.backupSettings}</span>
          </button>

          <button
            type="button"
            className="sidebar-nav-btn subtle"
            onClick={() => {
              onOpenHelp();
              onCloseMobile();
            }}
          >
            <HelpCircle size={16} />
            <span>{t.nav.helpTutorial}</span>
          </button>

          <button
            type="button"
            className="sidebar-nav-btn subtle sidebar-support-link"
            onClick={() => {
              onOpenSupport();
              onCloseMobile();
            }}
          >
            <Heart size={15} style={{ color: 'var(--accent)' }} />
            <span style={{ flex: 1, textAlign: 'start' }}>{t.support.sidebarBtn}</span>
          </button>

          <div className="sidebar-legal-footer">
            <button
              type="button"
              className="sidebar-legal-link"
              onClick={() => {
                onOpenLegal('imprint');
                onCloseMobile();
              }}
            >
              <FileText size={12} />
              <span>{t.legal.imprintBtn}</span>
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              className="sidebar-legal-link"
              onClick={() => {
                onOpenLegal('privacy');
                onCloseMobile();
              }}
            >
              <ShieldCheck size={12} />
              <span>{t.legal.privacyBtn}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
