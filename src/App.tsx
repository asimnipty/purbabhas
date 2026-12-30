import {useEffect, useState, type FormEvent} from 'react';
import {ArrowRight, Bookmark, Home, Search, X} from 'lucide-react';
import {buildPortalPayload, filterArticlesList} from './data/newsData';
import type {NewsArticle, NewsCategoryId, PortalResponse} from './types/news';
import {EditorialVisual} from './components/EditorialVisual';
import {ArticleDetailView} from './components/ArticleDetailView';
import {VideoBulletinModal} from './components/VideoBulletinModal';
import {InfoModal, type InfoModalType} from './components/InfoModal';
import {AdminPanel} from './components/AdminPanel';

const NAV_ITEMS: {id: NewsCategoryId; label: string}[] = [
  {id: 'home', label: 'প্রচ্ছদ'},
  {id: 'bangladesh', label: 'বাংলাদেশ'},
  {id: 'international', label: 'আন্তর্জাতিক'},
  {id: 'economy', label: 'অর্থনীতি'},
  {id: 'sports', label: 'খেলাধুলা'},
  {id: 'entertainment', label: 'বিনোদন'},
  {id: 'literature', label: 'সাহিত্য'},
  {id: 'education', label: 'শিক্ষা'},
  {id: 'technology', label: 'প্রযুক্তি'},
  {id: 'opinion', label: 'মতামত'},
];

const BOOKMARKS_KEY = 'purbabhas_saved_articles_v1';

interface SectionHeaderTabProps {
  title: string;
  colorClass: string;
  onMore?: () => void;
}

function SectionHeaderTab({title, colorClass, onMore}: SectionHeaderTabProps) {
  return (
    <div className="mb-3 flex items-end justify-between border-b border-slate-300">
      <div
        className={`relative inline-flex items-center px-3.5 py-1.5 text-sm font-bold text-white ${colorClass}`}
        style={{clipPath: 'polygon(0 0, 92% 0, 100% 100%, 0% 100%)'}}
      >
        <span className="pr-2">{title}</span>
      </div>
      {onMore && (
        <button
          type="button"
          onClick={onMore}
          className="inline-flex items-center gap-1 pb-1 text-xs font-semibold text-[#0B3B68] transition-colors hover:text-[#B91C1C]"
        >
          <span>আরও</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

function getSecondaryCategoryArticle(
  allArticles: NewsArticle[],
  category: NewsArticle['category'],
  leadId: string,
  heroId: string
): NewsArticle | null {
  return (
    allArticles.find((a) => a.category === category && a.id !== leadId && a.id !== heroId) ||
    allArticles.find((a) => a.category === category && a.id !== leadId) ||
    null
  );
}

interface CategoryLeadCardProps {
  lead: NewsArticle;
  secondary: NewsArticle | null;
  hoverTextClass: string;
  bulletColorClass: string;
  onOpenArticle: (id: string) => void;
}

function CategoryLeadCard({
  lead,
  secondary,
  hoverTextClass,
  bulletColorClass,
  onOpenArticle,
}: CategoryLeadCardProps) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden border border-slate-200 bg-white transition-shadow hover:shadow-sm">
      <button
        type="button"
        onClick={() => onOpenArticle(lead.id)}
        className="group flex flex-col text-left"
      >
        <EditorialVisual article={lead} aspectClass="aspect-[16/10]" />
        <div className="p-3">
          <h3 className={`font-editorial text-[17px] font-bold leading-snug text-slate-900 ${hoverTextClass}`}>
            {lead.title}
          </h3>
        </div>
      </button>
      {secondary && (
        <button
          type="button"
          onClick={() => onOpenArticle(secondary.id)}
          className="group flex flex-1 items-start gap-2 border-t border-slate-200 px-3 py-2.5 text-left transition-colors hover:bg-slate-50"
        >
          <span className={`mt-2 h-1.5 w-1.5 shrink-0 ${bulletColorClass}`} aria-hidden="true" />
          <p className={`font-editorial text-[15px] font-semibold leading-snug text-slate-800 ${hoverTextClass}`}>
            {secondary.title}
          </p>
        </button>
      )}
    </div>
  );
}

function SocialLinks({size = 'md'}: {size?: 'sm' | 'md'}) {
  const dim = size === 'sm' ? 'h-7 w-7 text-[11px]' : 'h-7 w-7 text-xs';
  return (
    <div className="flex items-center gap-1.5">
      <a
        href="https://www.facebook.com/share/1FwZegZD1L/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Facebook"
        className={`flex ${dim} items-center justify-center rounded-full bg-[#1877F2] font-bold text-white transition-opacity hover:opacity-90`}
      >
        f
      </a>
      <a
        href="https://youtube.com/@purbabhasnews?si=fVdg3zyYCbgcOeQf"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="YouTube"
        className={`flex ${dim} items-center justify-center rounded-full bg-[#FF0000] font-bold text-white transition-opacity hover:opacity-90`}
      >
        ▶
      </a>
      <a
        href="https://x.com"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="X"
        className={`flex ${dim} items-center justify-center rounded-full bg-[#0F1419] font-bold text-white transition-opacity hover:opacity-90`}
      >
        𝕏
      </a>
      <a
        href="https://www.linkedin.com"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="LinkedIn"
        className={`flex ${dim} items-center justify-center rounded-full bg-[#0A66C2] font-bold text-white transition-opacity hover:opacity-90`}
      >
        in
      </a>
    </div>
  );
}

const VALID_CATEGORY_IDS = new Set<NewsCategoryId>([
  'home',
  'bangladesh',
  'international',
  'economy',
  'sports',
  'entertainment',
  'literature',
  'education',
  'technology',
  'opinion',
  'video',
  'latest',
]);

interface ParsedRoute {
  showAdmin: boolean;
  articleId: string | null;
  category: NewsCategoryId;
  query: string;
}

function parseRouteHash(): ParsedRoute {
  if (typeof window === 'undefined') {
    return {showAdmin: false, articleId: null, category: 'home', query: ''};
  }
  const pathMatch = /^\/news\/([^/]+)\/?$/.exec(window.location.pathname);
  if (pathMatch) {
    try {
      const pathId = decodeURIComponent(pathMatch[1]).trim();
      if (pathId) {
        window.history.replaceState(null, '', `/#/news/${encodeURIComponent(pathId)}`);
        return {showAdmin: false, articleId: pathId, category: 'home', query: ''};
      }
    } catch {
      // Ignore malformed URI component
    }
  }
  const raw = window.location.hash || '';
  if (raw === '#admin' || raw === '#/admin') {
    return {showAdmin: true, articleId: null, category: 'home', query: ''};
  }
  if (raw.startsWith('#/news/')) {
    const id = decodeURIComponent(raw.slice('#/news/'.length)).trim();
    if (id) return {showAdmin: false, articleId: id, category: 'home', query: ''};
  }
  if (raw.startsWith('#/category/')) {
    const cat = decodeURIComponent(raw.slice('#/category/'.length)).trim() as NewsCategoryId;
    if (VALID_CATEGORY_IDS.has(cat)) {
      return {showAdmin: false, articleId: null, category: cat, query: ''};
    }
  }
  if (raw.startsWith('#/search/')) {
    const q = decodeURIComponent(raw.slice('#/search/'.length)).trim();
    if (q) return {showAdmin: false, articleId: null, category: 'home', query: q};
  }
  return {showAdmin: false, articleId: null, category: 'home', query: ''};
}

export default function App() {
  const initialRoute = parseRouteHash();
  const [portal, setPortal] = useState<PortalResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] = useState<NewsCategoryId>(initialRoute.category);
  const [searchQuery, setSearchQuery] = useState(initialRoute.query);
  const [submittedQuery, setSubmittedQuery] = useState(initialRoute.query);
  const [filteredArticles, setFilteredArticles] = useState<NewsArticle[]>([]);
  const [filtering, setFiltering] = useState(false);

  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(initialRoute.articleId);
  const [showAdmin, setShowAdmin] = useState<boolean>(initialRoute.showAdmin);
  const [videoArticle, setVideoArticle] = useState<NewsArticle | null>(null);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [showAllMoreNews, setShowAllMoreNews] = useState(false);

  const [bookmarks, setBookmarks] = useState<NewsArticle[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as NewsArticle[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookmarks]);

  const fetchPortalData = () => {
    fetch('./api/portal')
      .then((res) => {
        if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) {
          throw new Error('static-fallback');
        }
        return res.json();
      })
      .then((data: PortalResponse) => {
        setPortal(data);
        setError(null);
      })
      .catch(() => {
        setPortal(buildPortalPayload());
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPortalData();
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseRouteHash();
      setShowAdmin(next.showAdmin);
      setSelectedArticleId(next.articleId);
      setActiveCategory(next.category);
      setSubmittedQuery(next.query);
      setSearchQuery(next.query);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const baseTitle = 'পূর্বাভাস — দেশ ও বিশ্ব বৃত্তান্ত মুহূর্তে মুহূর্তে';
    if (showAdmin) {
      document.title = 'বার্তাকক্ষ | পূর্বাভাস';
      return;
    }
    if (selectedArticleId && portal) {
      const found = portal.allArticles.find(
        (a) => a.id === selectedArticleId || a.slug === selectedArticleId
      );
      if (found) {
        document.title = `${found.title} | পূর্বাভাস`;
        return;
      }
    }
    if (submittedQuery) {
      document.title = `অনুসন্ধান: ${submittedQuery} | পূর্বাভাস`;
      return;
    }
    if (activeCategory !== 'home') {
      const label =
        NAV_ITEMS.find((n) => n.id === activeCategory)?.label ||
        (activeCategory === 'video' ? 'ভিডিও' : activeCategory === 'latest' ? 'সর্বশেষ সংবাদ' : '');
      if (label) {
        document.title = `${label} | পূর্বাভাস`;
        return;
      }
    }
    document.title = baseTitle;
  }, [showAdmin, selectedArticleId, activeCategory, submittedQuery, portal]);

  useEffect(() => {
    if (activeCategory === 'home' && !submittedQuery) {
      setFilteredArticles([]);
      return;
    }

    let active = true;
    setFiltering(true);
    const params = new URLSearchParams();
    if (activeCategory !== 'home') params.set('category', activeCategory);
    if (submittedQuery) params.set('q', submittedQuery);

    fetch(`./api/articles?${params.toString()}`)
      .then((res) => {
        if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) {
          throw new Error('static-fallback');
        }
        return res.json();
      })
      .then((data) => {
        if (active) setFilteredArticles(data.articles || []);
      })
      .catch(() => {
        if (active) setFilteredArticles(filterArticlesList(activeCategory, submittedQuery));
      })
      .finally(() => {
        if (active) setFiltering(false);
      });

    return () => {
      active = false;
    };
  }, [activeCategory, submittedQuery]);

  const handleSelectCategory = (cat: NewsCategoryId) => {
    setShowAdmin(false);
    setSelectedArticleId(null);
    setSubmittedQuery('');
    setSearchQuery('');
    setActiveCategory(cat);
    if (cat === 'home') {
      if (window.location.hash) {
        window.history.pushState(null, '', window.location.pathname + window.location.search);
      }
    } else {
      window.location.hash = `#/category/${encodeURIComponent(cat)}`;
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleOpenAdmin = () => {
    setSelectedArticleId(null);
    setShowAdmin(true);
    window.location.hash = '#admin';
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      handleSelectCategory('home');
      return;
    }
    setShowAdmin(false);
    setSelectedArticleId(null);
    setActiveCategory('home');
    setSubmittedQuery(trimmed);
    window.location.hash = `#/search/${encodeURIComponent(trimmed)}`;
  };

  const handleOpenArticle = (id: string) => {
    setShowAdmin(false);
    setSelectedArticleId(id);
    window.location.hash = `#/news/${encodeURIComponent(id)}`;
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleCloseArticle = () => {
    if (submittedQuery) {
      setSelectedArticleId(null);
      window.location.hash = `#/search/${encodeURIComponent(submittedQuery)}`;
      return;
    }
    if (activeCategory !== 'home') {
      setSelectedArticleId(null);
      window.location.hash = `#/category/${encodeURIComponent(activeCategory)}`;
      return;
    }
    handleSelectCategory('home');
  };

  const isBookmarked = (id: string) => bookmarks.some((b) => b.id === id);

  const toggleBookmark = (article: NewsArticle) => {
    setBookmarks((prev) =>
      prev.some((item) => item.id === article.id)
        ? prev.filter((item) => item.id !== article.id)
        : [article, ...prev]
    );
  };

  const removeBookmark = (id: string) => {
    setBookmarks((prev) => prev.filter((item) => item.id !== id));
  };

  const activeNavLabel =
    NAV_ITEMS.find((n) => n.id === activeCategory)?.label ||
    (activeCategory === 'video' ? 'ভিডিও' : activeCategory === 'latest' ? 'সর্বশেষ সংবাদ' : 'সংবাদ');

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F5F8] text-slate-900">
      {/* Top Masthead Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          {/* Official Brand Logo from User Attachment */}
          <button
            type="button"
            onClick={() => handleSelectCategory('home')}
            className="flex items-center focus:outline-none"
            aria-label="পূর্বাভাস প্রচ্ছদ"
          >
            <div className="relative aspect-[2.12/1] h-16 overflow-hidden sm:h-[74px]">
              <img
                src="./assets/aistudio/image_f59e31b4.png"
                alt="পূর্বাভাস — দেশ ও বিশ্ব বৃত্তান্ত মুহূর্তে মুহূর্তে"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute -left-[19.4%] -top-[101.5%] h-auto w-[139%] max-w-none select-none"
              />
            </div>
          </button>

          {/* Date Display */}
          <div className="order-3 w-full border-t border-slate-100 pt-2 text-center text-xs font-medium text-slate-700 md:order-2 md:w-auto md:border-t-0 md:pt-0 md:text-sm">
            {portal?.dateTextBn || 'শুক্রবার, ১৮ ডিসেম্বর ২০২৬ | ৩ পৌষ ১৪৩৩'}
          </div>

          {/* Search, Bookmarks & Socials */}
          <div className="order-2 flex items-center gap-3 md:order-3">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="খুঁজুন..."
                aria-label="সংবাদ খুঁজুন"
                className="h-9 w-36 rounded-full border border-slate-300 bg-slate-50 pl-3.5 pr-9 text-xs text-slate-800 transition-colors focus:border-[#0B3B68] focus:bg-white focus:outline-none sm:w-48 sm:text-sm"
              />
              <button
                type="submit"
                aria-label="অনুসন্ধান"
                className="absolute right-2.5 text-[#0B3B68] transition-colors hover:text-[#B91C1C]"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>

            <button
              type="button"
              onClick={() => setInfoModal('bookmarks')}
              aria-label="সংরক্ষিত সংবাদ"
              title="সংরক্ষিত সংবাদ"
              className="relative flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B3B68] transition-colors hover:bg-slate-50"
            >
              <Bookmark className="h-4 w-4" />
              {bookmarks.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#B91C1C] px-1 text-[10px] font-bold text-white tabular-nums">
                  {bookmarks.length}
                </span>
              )}
            </button>

            <div className="hidden sm:block">
              <SocialLinks />
            </div>
          </div>
        </div>

        {/* Primary Deep Navy Navigation Bar */}
        <nav className="bg-[#0B3B68] text-white shadow-xs" aria-label="প্রধান মেনু">
          <div className="mx-auto flex max-w-[1160px] items-center overflow-x-auto px-4 sm:px-6">
            <button
              type="button"
              onClick={() => handleSelectCategory('home')}
              aria-label="হোম"
              className="mr-1 shrink-0 py-2.5 pr-3 text-white/95 transition-colors hover:text-amber-300"
            >
              <Home className="h-4 w-4" />
            </button>

            {NAV_ITEMS.map((item) => {
              const isActive = activeCategory === item.id && !selectedArticleId && !submittedQuery;
              return (
                <div key={item.id} className="flex shrink-0 items-center">
                  <span className="text-white/30" aria-hidden="true">
                    |
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectCategory(item.id)}
                    className={`whitespace-nowrap px-3.5 py-2.5 text-sm font-medium transition-colors sm:px-4 ${
                      isActive
                        ? 'bg-white/15 font-semibold text-white underline decoration-2 underline-offset-4'
                        : 'text-slate-100 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                </div>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content Body */}
      <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-4 sm:px-6">
        {loading ? (
          <div className="grid grid-cols-1 gap-4 bg-white p-4 shadow-xs lg:grid-cols-12">
            <div className="h-80 animate-pulse rounded bg-slate-200 lg:col-span-7" />
            <div className="space-y-3 lg:col-span-5">
              <div className="h-24 animate-pulse rounded bg-slate-200" />
              <div className="h-24 animate-pulse rounded bg-slate-200" />
              <div className="h-24 animate-pulse rounded bg-slate-200" />
            </div>
          </div>
        ) : error || !portal ? (
          <div className="rounded bg-white p-10 text-center shadow-xs">
            <p className="text-base text-red-700">{error || 'তথ্য লোড করা যায়নি।'}</p>
          </div>
        ) : showAdmin ? (
          <AdminPanel
            onBack={() => handleSelectCategory('home')}
            onDataChanged={fetchPortalData}
          />
        ) : selectedArticleId ? (
          <ArticleDetailView
            articleId={selectedArticleId}
            onBack={handleCloseArticle}
            onSelectArticle={handleOpenArticle}
            isBookmarked={isBookmarked}
            onToggleBookmark={toggleBookmark}
          />
        ) : activeCategory !== 'home' || submittedQuery ? (
          /* Filtered Category Archive or Search Results View */
          <section className="bg-white p-5 shadow-xs">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h1 className="font-editorial text-2xl font-bold text-[#0B3B68]">
                  {submittedQuery ? `অনুসন্ধানের ফলাফল: “${submittedQuery}”` : activeNavLabel}
                </h1>
                <p className="mt-0.5 text-xs text-slate-500">
                  মোট {filteredArticles.length}টি সংবাদ পাওয়া গেছে
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSelectCategory('home')}
                className="inline-flex items-center gap-1.5 rounded border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
                প্রচ্ছদে ফিরে যান
              </button>
            </div>

            {filtering ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-64 animate-pulse rounded bg-slate-100" />
                ))}
              </div>
            ) : filteredArticles.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-base text-slate-600">এই বিভাগে বা অনুসন্ধানে কোনো সংবাদ পাওয়া যায়নি।</p>
                <button
                  type="button"
                  onClick={() => handleSelectCategory('home')}
                  className="mt-4 rounded bg-[#0B3B68] px-4 py-2 text-xs font-semibold text-white hover:bg-[#092F54]"
                >
                  মূল পাতায় ফিরে যান
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredArticles.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      item.category === 'video' ? setVideoArticle(item) : handleOpenArticle(item.id)
                    }
                    className="group flex flex-col overflow-hidden border border-slate-200 bg-white text-left transition-shadow hover:shadow-md"
                  >
                    <EditorialVisual
                      article={item}
                      aspectClass="aspect-[16/10]"
                      showPlayButton={item.category === 'video'}
                    />
                    <div className="flex flex-1 flex-col p-3.5">
                      <h2 className="font-editorial text-lg font-bold leading-snug text-slate-900 group-hover:text-[#0B3B68]">
                        {item.title}
                      </h2>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">{item.deck}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        ) : (
          /* Main Front Page Portal Layout Matching Attachment 1 */
          <div className="space-y-4 bg-white p-3.5 shadow-xs sm:p-4">
            {/* Row 1: Hero Lead (Left) + 3 Stacked Secondary Leads (Right) */}
            <section className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
              {/* Dominant Lead Story */}
              <button
                type="button"
                onClick={() => handleOpenArticle(portal.heroArticle.id)}
                className="group relative block min-h-[280px] overflow-hidden bg-slate-900 text-left lg:col-span-7 lg:min-h-[360px]"
              >
                <img
                  src={portal.heroArticle.imageUrl}
                  alt={portal.heroArticle.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pb-4 pt-16 sm:px-5 sm:pb-5">
                  <h1 className="font-editorial text-2xl font-bold leading-snug text-white drop-shadow-xs sm:text-3xl">
                    {portal.heroArticle.title}
                  </h1>
                </div>
              </button>

              {/* 3 Stacked Right Lead Cards */}
              <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                {portal.secondaryLeads.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleOpenArticle(item.id)}
                    className="group flex flex-1 items-stretch border border-slate-200 bg-white text-left transition-colors hover:border-slate-300 hover:bg-slate-50/70"
                  >
                    <div className="w-36 shrink-0 overflow-hidden sm:w-44">
                      <EditorialVisual article={item} aspectClass="h-full min-h-[96px]" />
                    </div>
                    <div className="flex flex-1 flex-col justify-center px-3.5 py-2.5">
                      <h2 className="font-editorial text-base font-bold leading-snug text-slate-900 group-hover:text-[#0B3B68] sm:text-[17px]">
                        {item.title}
                      </h2>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Row 2: 4-Column Category Grid (বাংলাদেশ | আন্তর্জাতিক | ভিডিও | সর্বশেষ সংবাদ) */}
            <section className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2 lg:grid-cols-4">
              {/* Col 1: Bangladesh */}
              <div className="flex flex-col">
                <SectionHeaderTab
                  title="বাংলাদেশ"
                  colorClass="bg-[#0D4C84]"
                  onMore={() => handleSelectCategory('bangladesh')}
                />
                <CategoryLeadCard
                  lead={portal.bangladeshLead}
                  secondary={getSecondaryCategoryArticle(
                    portal.allArticles,
                    'bangladesh',
                    portal.bangladeshLead.id,
                    portal.heroArticle.id
                  )}
                  hoverTextClass="group-hover:text-[#0D4C84]"
                  bulletColorClass="bg-[#0D4C84]"
                  onOpenArticle={handleOpenArticle}
                />
              </div>

              {/* Col 2: International */}
              <div className="flex flex-col">
                <SectionHeaderTab
                  title="আন্তর্জাতিক"
                  colorClass="bg-[#1F6B3B]"
                  onMore={() => handleSelectCategory('international')}
                />
                <CategoryLeadCard
                  lead={portal.internationalLead}
                  secondary={getSecondaryCategoryArticle(
                    portal.allArticles,
                    'international',
                    portal.internationalLead.id,
                    portal.heroArticle.id
                  )}
                  hoverTextClass="group-hover:text-[#1F6B3B]"
                  bulletColorClass="bg-[#1F6B3B]"
                  onOpenArticle={handleOpenArticle}
                />
              </div>

              {/* Col 3: Video */}
              <div className="flex flex-col">
                <SectionHeaderTab
                  title="ভিডিও"
                  colorClass="bg-[#4B267A]"
                  onMore={() => handleSelectCategory('video')}
                />
                <button
                  type="button"
                  onClick={() => setVideoArticle(portal.videoBulletin)}
                  className="group flex flex-1 flex-col overflow-hidden border border-slate-200 bg-slate-900 text-left transition-shadow hover:shadow-sm"
                >
                  <EditorialVisual
                    article={portal.videoBulletin}
                    aspectClass="h-full min-h-[210px]"
                    showPlayButton
                  />
                </button>
              </div>

              {/* Col 4: Latest News */}
              <div className="flex flex-col">
                <SectionHeaderTab
                  title="সর্বশেষ সংবাদ"
                  colorClass="bg-[#B91C1C]"
                  onMore={() => handleSelectCategory('latest')}
                />
                <div className="flex flex-1 flex-col divide-y divide-slate-200 border border-slate-200 bg-white px-3 py-1">
                  {portal.latestNews.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenArticle(item.id)}
                      className="group flex w-full items-start gap-2.5 py-2.5 text-left transition-colors hover:bg-slate-50"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#B91C1C]" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-semibold leading-snug text-slate-900 group-hover:text-[#B91C1C]">
                          {item.title}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Row 3: 4-Column Lower Grid (খেলাধুলা | বিনোদন | সাহিত্য | মতামত) */}
            <section className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2 lg:grid-cols-4">
              {/* Col 1: Sports */}
              <div className="flex flex-col">
                <SectionHeaderTab
                  title="খেলাধুলা"
                  colorClass="bg-[#0D4C84]"
                  onMore={() => handleSelectCategory('sports')}
                />
                <CategoryLeadCard
                  lead={portal.sportsLead}
                  secondary={getSecondaryCategoryArticle(
                    portal.allArticles,
                    'sports',
                    portal.sportsLead.id,
                    portal.heroArticle.id
                  )}
                  hoverTextClass="group-hover:text-[#0D4C84]"
                  bulletColorClass="bg-[#0D4C84]"
                  onOpenArticle={handleOpenArticle}
                />
              </div>

              {/* Col 2: Entertainment */}
              <div className="flex flex-col">
                <SectionHeaderTab
                  title="বিনোদন"
                  colorClass="bg-[#1F6B3B]"
                  onMore={() => handleSelectCategory('entertainment')}
                />
                <CategoryLeadCard
                  lead={portal.entertainmentLead}
                  secondary={getSecondaryCategoryArticle(
                    portal.allArticles,
                    'entertainment',
                    portal.entertainmentLead.id,
                    portal.heroArticle.id
                  )}
                  hoverTextClass="group-hover:text-[#1F6B3B]"
                  bulletColorClass="bg-[#1F6B3B]"
                  onOpenArticle={handleOpenArticle}
                />
              </div>

              {/* Col 3: Literature */}
              <div className="flex flex-col">
                <SectionHeaderTab
                  title="সাহিত্য"
                  colorClass="bg-[#A86416]"
                  onMore={() => handleSelectCategory('literature')}
                />
                <CategoryLeadCard
                  lead={portal.literatureLead}
                  secondary={getSecondaryCategoryArticle(
                    portal.allArticles,
                    'literature',
                    portal.literatureLead.id,
                    portal.heroArticle.id
                  )}
                  hoverTextClass="group-hover:text-[#A86416]"
                  bulletColorClass="bg-[#A86416]"
                  onOpenArticle={handleOpenArticle}
                />
              </div>

              {/* Col 4: Opinion */}
              <div className="flex flex-col">
                <SectionHeaderTab
                  title="মতামত"
                  colorClass="bg-[#0E7490]"
                  onMore={() => handleSelectCategory('opinion')}
                />
                <button
                  type="button"
                  onClick={() => handleOpenArticle(portal.opinionLead.id)}
                  className="group flex flex-1 flex-col justify-between border border-[#B8D7E0] bg-[#EAF3F6] p-4 text-left transition-colors hover:bg-[#E0EEF3]"
                >
                  <div>
                    <div
                      className="font-editorial text-4xl font-bold leading-none text-[#0E7490]"
                      aria-hidden="true"
                    >
                      “
                    </div>
                    <h3 className="font-editorial mt-1 text-lg font-bold leading-snug text-slate-900 group-hover:text-[#0B3B68]">
                      {portal.opinionLead.title}
                    </h3>
                  </div>
                  <div className="mt-4 border-t border-[#C5DFE7] pt-2.5 text-xs">
                    <p className="font-semibold text-slate-800">
                      — {portal.opinionLead.quoteAuthor || portal.opinionLead.author}
                    </p>
                    <p className="mt-0.5 text-slate-600">{portal.opinionLead.quoteRole || 'সম্পাদকীয়'}</p>
                  </div>
                </button>
              </div>
            </section>

            {/* Row 4: 3-Column Category Grid (অর্থনীতি | শিক্ষা | প্রযুক্তি) */}
            {(() => {
              const pickCatPair = (cat: NewsArticle['category']) => {
                const items = portal.allArticles.filter((a) => a.category === cat);
                const lead = items.find((a) => a.id !== portal.heroArticle.id) || items[0] || null;
                const secondary = lead
                  ? getSecondaryCategoryArticle(portal.allArticles, cat, lead.id, portal.heroArticle.id)
                  : null;
                return {lead, secondary};
              };
              const econ = pickCatPair('economy');
              const edu = pickCatPair('education');
              const tech = pickCatPair('technology');

              if (!econ.lead && !edu.lead && !tech.lead) return null;

              return (
                <section className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2 lg:grid-cols-3">
                  {econ.lead && (
                    <div className="flex flex-col">
                      <SectionHeaderTab
                        title="অর্থনীতি"
                        colorClass="bg-[#0F766E]"
                        onMore={() => handleSelectCategory('economy')}
                      />
                      <CategoryLeadCard
                        lead={econ.lead}
                        secondary={econ.secondary}
                        hoverTextClass="group-hover:text-[#0F766E]"
                        bulletColorClass="bg-[#0F766E]"
                        onOpenArticle={handleOpenArticle}
                      />
                    </div>
                  )}

                  {edu.lead && (
                    <div className="flex flex-col">
                      <SectionHeaderTab
                        title="শিক্ষা"
                        colorClass="bg-[#1D4ED8]"
                        onMore={() => handleSelectCategory('education')}
                      />
                      <CategoryLeadCard
                        lead={edu.lead}
                        secondary={edu.secondary}
                        hoverTextClass="group-hover:text-[#1D4ED8]"
                        bulletColorClass="bg-[#1D4ED8]"
                        onOpenArticle={handleOpenArticle}
                      />
                    </div>
                  )}

                  {tech.lead && (
                    <div className="flex flex-col sm:col-span-2 lg:col-span-1">
                      <SectionHeaderTab
                        title="প্রযুক্তি"
                        colorClass="bg-[#4338CA]"
                        onMore={() => handleSelectCategory('technology')}
                      />
                      <CategoryLeadCard
                        lead={tech.lead}
                        secondary={tech.secondary}
                        hoverTextClass="group-hover:text-[#4338CA]"
                        bulletColorClass="bg-[#4338CA]"
                        onOpenArticle={handleOpenArticle}
                      />
                    </div>
                  )}
                </section>
              );
            })()}

            {/* Row 5: Full-Width Expandable "আরও সংবাদ" 4-Column Grid */}
            {(() => {
              const topIds = new Set<string>([
                portal.heroArticle.id,
                ...portal.secondaryLeads.map((a) => a.id),
              ]);
              const morePool = portal.allArticles.filter((a) => !topIds.has(a.id));
              if (morePool.length === 0) return null;
              const visibleMore = showAllMoreNews ? morePool : morePool.slice(0, 8);

              return (
                <section className="pt-2">
                  <SectionHeaderTab title="আরও সংবাদ" colorClass="bg-[#0B3B68]" />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {visibleMore.map((item) => (
                      <button
                        key={`more-${item.id}`}
                        type="button"
                        onClick={() =>
                          item.category === 'video' ? setVideoArticle(item) : handleOpenArticle(item.id)
                        }
                        className="group flex flex-col overflow-hidden border border-slate-200 bg-white text-left transition-shadow hover:shadow-sm"
                      >
                        <EditorialVisual
                          article={item}
                          aspectClass="aspect-[16/10]"
                          showPlayButton={item.category === 'video'}
                        />
                        <div className="p-3">
                          <h3 className="font-editorial text-[16px] font-bold leading-snug text-slate-900 group-hover:text-[#0B3B68]">
                            {item.title}
                          </h3>
                        </div>
                      </button>
                    ))}
                  </div>
                  {morePool.length > 8 && (
                    <div className="mt-4 text-center">
                      <button
                        type="button"
                        onClick={() => setShowAllMoreNews((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 rounded border border-[#0B3B68] bg-white px-5 py-2 text-xs font-semibold text-[#0B3B68] transition-colors hover:bg-[#0B3B68] hover:text-white"
                      >
                        <span>
                          {showAllMoreNews ? 'কম দেখুন' : 'সব সংবাদ দেখুন'}
                        </span>
                        <ArrowRight className={`h-3.5 w-3.5 transition-transform ${showAllMoreNews ? '-rotate-90' : ''}`} />
                      </button>
                    </div>
                  )}
                </section>
              );
            })()}
          </div>
        )}
      </main>

      {/* Deep Navy Portal Footer */}
      <footer className="mt-4 bg-[#0B3B68] text-white">
        <div className="mx-auto flex max-w-[1160px] flex-col items-center justify-between gap-4 px-4 py-5 sm:flex-row sm:px-6">
          {/* Brand Logo in Crisp Frame */}
          <button
            type="button"
            onClick={() => handleSelectCategory('home')}
            className="flex items-center gap-3 focus:outline-none"
            aria-label="পূর্বাভাস"
          >
            <div className="rounded bg-white px-2.5 py-1.5">
              <div className="relative aspect-[2.12/1] h-12 overflow-hidden">
                <img
                  src="./assets/aistudio/image_f59e31b4.png"
                  alt="পূর্বাভাস লোগো"
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute -left-[19.4%] -top-[101.5%] h-auto w-[139%] max-w-none select-none"
                />
              </div>
            </div>
          </button>

          {/* Footer Institutional Links */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-200 sm:gap-3 sm:text-sm">
            <button
              type="button"
              onClick={() => setInfoModal('about')}
              className="hover:text-white hover:underline"
            >
              আমাদের সম্পর্কে
            </button>
            <span className="text-white/35" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => setInfoModal('contact')}
              className="hover:text-white hover:underline"
            >
              যোগাযোগ
            </button>
            <span className="text-white/35" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => setInfoModal('advertise')}
              className="hover:text-white hover:underline"
            >
              বিজ্ঞাপন
            </button>
            <span className="text-white/35" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => setInfoModal('privacy')}
              className="hover:text-white hover:underline"
            >
              গোপনীয়তা নীতি
            </button>
            <span className="text-white/35" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={handleOpenAdmin}
              className="hover:text-white hover:underline"
            >
              বার্তাকক্ষ
            </button>
          </div>

          {/* Footer Socials */}
          <div className="flex flex-col items-center gap-1.5 sm:items-end">
            <SocialLinks size="sm" />
          </div>
        </div>
        <div className="border-t border-white/15 bg-[#082E52]">
          <div className="mx-auto flex max-w-[1160px] flex-col items-center justify-between gap-1.5 px-4 py-2.5 text-center sm:flex-row sm:px-6 sm:text-left">
            <p className="text-xs font-medium text-slate-100">উপদেষ্টা সম্পাদক: আহমেদ কায়সার</p>
            <p className="text-[11px] text-slate-200">© ২০২৬ পূর্বাভাস। সর্বস্বত্ব সংরক্ষিত</p>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <VideoBulletinModal
        article={videoArticle}
        onClose={() => setVideoArticle(null)}
        onReadFull={handleOpenArticle}
      />

      <InfoModal
        modalType={infoModal}
        onClose={() => setInfoModal(null)}
        bookmarks={bookmarks}
        onSelectArticle={handleOpenArticle}
        onRemoveBookmark={removeBookmark}
      />
    </div>
  );
}
