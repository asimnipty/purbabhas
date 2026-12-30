import {useEffect, useState, type ChangeEvent, type FormEvent} from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ImagePlus,
  KeyRound,
  LogOut,
  MessageSquare,
  Newspaper,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {ArticleComment, NewsArticle, NewsCategoryId} from '../types/news';
import {getYouTubeThumbnailUrl} from '../utils/youtube';

interface AdminPanelProps {
  onBack: () => void;
  onDataChanged: () => void;
}

interface AdminCommentRow {
  articleId: string;
  articleTitle: string;
  comment: ArticleComment;
}

type AdminTab = 'articles' | 'comments';

const CATEGORY_OPTIONS: {value: Exclude<NewsCategoryId, 'home'>; label: string}[] = [
  {value: 'bangladesh', label: 'বাংলাদেশ'},
  {value: 'international', label: 'আন্তর্জাতিক'},
  {value: 'economy', label: 'অর্থনীতি'},
  {value: 'sports', label: 'খেলাধুলা'},
  {value: 'entertainment', label: 'বিনোদন'},
  {value: 'literature', label: 'সাহিত্য'},
  {value: 'education', label: 'শিক্ষা'},
  {value: 'technology', label: 'প্রযুক্তি'},
  {value: 'opinion', label: 'মতামত'},
  {value: 'video', label: 'ভিডিও'},
  {value: 'latest', label: 'সর্বশেষ সংবাদ'},
];

const VISUAL_OPTIONS: {value: NonNullable<NewsArticle['visualType']>; label: string}[] = [
  {value: 'photo', label: 'ছবি (আপলোড / লিংক)'},
  {value: 'press-briefing', label: 'সংবাদ সম্মেলন ইলাস্ট্রেশন'},
  {value: 'video-studio', label: 'টিভি স্টুডিও ইলাস্ট্রেশন'},
  {value: 'cinema', label: 'চলচ্চিত্র ইলাস্ট্রেশন'},
  {value: 'literature', label: 'সাহিত্য ইলাস্ট্রেশন'},
  {value: 'editorial-quote', label: 'সম্পাদকীয় উদ্ধৃতি কার্ড'},
];

interface EditorState {
  id?: string;
  title: string;
  deck: string;
  category: Exclude<NewsCategoryId, 'home'>;
  subTag: string;
  author: string;
  authorRole: string;
  readTimeBn: string;
  publishedAgo: string;
  imageUrl: string;
  visualType: NonNullable<NewsArticle['visualType']>;
  highlightsText: string;
  bodyText: string;
  quoteAuthor: string;
  quoteRole: string;
  videoDuration: string;
  videoSummary: string;
  youtubeUrl: string;
  isHero: boolean;
  isSecondaryLead: boolean;
  isLatest: boolean;
}

function emptyEditor(): EditorState {
  return {
    title: '',
    deck: '',
    category: 'bangladesh',
    subTag: 'বাংলাদেশ',
    author: 'পূর্বাভাস ডেস্ক',
    authorRole: 'প্রতিবেদক',
    readTimeBn: '৩ মিনিট পাঠ',
    publishedAgo: 'এইমাত্র',
    imageUrl: '',
    visualType: 'photo',
    highlightsText: '',
    bodyText: '',
    quoteAuthor: '',
    quoteRole: '',
    videoDuration: '',
    videoSummary: '',
    youtubeUrl: '',
    isHero: false,
    isSecondaryLead: false,
    isLatest: true,
  };
}

function articleToEditor(article: NewsArticle): EditorState {
  return {
    id: article.id,
    title: article.title,
    deck: article.deck,
    category: article.category,
    subTag: article.subTag,
    author: article.author,
    authorRole: article.authorRole,
    readTimeBn: article.readTimeBn,
    publishedAgo: article.publishedAgo,
    imageUrl: article.imageUrl || '',
    visualType: article.visualType || (article.imageUrl ? 'photo' : 'press-briefing'),
    highlightsText: (article.highlights || []).join('\n'),
    bodyText: (article.body || []).join('\n\n'),
    quoteAuthor: article.quoteAuthor || '',
    quoteRole: article.quoteRole || '',
    videoDuration: article.videoDuration || '',
    videoSummary: article.videoSummary || '',
    youtubeUrl: article.youtubeUrl || '',
    isHero: Boolean(article.isHero),
    isSecondaryLead: Boolean(article.isSecondaryLead),
    isLatest: Boolean(article.isLatest),
  };
}

export function AdminPanel({onBack, onDataChanged}: AdminPanelProps) {
  const [backendAvailable, setBackendAvailable] = useState(true);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [envManaged, setEnvManaged] = useState(false);

  // Kept strictly in React state (memory), never in localStorage/sessionStorage
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [tab, setTab] = useState<AdminTab>('articles');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [comments, setComments] = useState<AdminCommentRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<NewsCategoryId>('home');

  const [editor, setEditor] = useState<EditorState | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [feedback, setFeedback] = useState<{type: 'ok' | 'err'; text: string} | null>(null);

  useEffect(() => {
    let active = true;
    fetch('./api/admin/status')
      .then((res) => {
        if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) {
          throw new Error('no-backend');
        }
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setBackendAvailable(true);
        setConfigured(Boolean(data.configured));
        setEnvManaged(Boolean(data.envManaged));
      })
      .catch(() => {
        if (!active) return;
        setBackendAvailable(false);
      })
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const authHeaders = (token: string | null): HeadersInit => ({
    'Content-Type': 'application/json',
    ...(token ? {Authorization: `Bearer ${token}`} : {}),
  });

  const loadAdminData = async (token: string) => {
    setLoadingData(true);
    try {
      const [artRes, comRes] = await Promise.all([
        fetch('./api/admin/articles', {headers: {Authorization: `Bearer ${token}`}}),
        fetch('./api/admin/comments', {headers: {Authorization: `Bearer ${token}`}}),
      ]);
      if (artRes.status === 401 || comRes.status === 401) {
        setAuthToken(null);
        setAuthError('সেশনের মেয়াদ শেষ হয়েছে। আবার লগইন করুন।');
        return;
      }
      const artData = await artRes.json();
      const comData = await comRes.json();
      setArticles(artData.articles || []);
      setComments(comData.comments || []);
    } catch {
      setFeedback({type: 'err', text: 'সার্ভার থেকে তথ্য লোড করা যায়নি।'});
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (authToken) {
      loadAdminData(authToken);
    }
  }, [authToken]);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setFeedback({type, text});
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!configured) {
      if (passwordInput.length < 8) {
        setAuthError('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('দুটি পাসওয়ার্ড মেলেনি।');
        return;
      }
    } else if (!passwordInput) {
      setAuthError('পাসওয়ার্ড লিখুন।');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = configured ? './api/admin/login' : './api/admin/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({password: passwordInput}),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'লগইন ব্যর্থ হয়েছে।');
        return;
      }
      setConfigured(true);
      setAuthToken(data.token);
      setPasswordInput('');
      setConfirmPasswordInput('');
    } catch {
      setAuthError('সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      fetch('./api/admin/logout', {
        method: 'POST',
        headers: {Authorization: `Bearer ${authToken}`},
      }).catch(() => {});
    }
    setAuthToken(null);
    setArticles([]);
    setComments([]);
    setEditor(null);
    setFeedback(null);
  };

  const handleImageFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editor || !authToken) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('err', 'শুধুমাত্র JPG, PNG অথবা WebP ছবি আপলোড করুন।');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      showToast('err', 'ছবির আকার ৪ মেগাবাইটের কম হতে হবে।');
      return;
    }

    setUploading(true);
    setFeedback(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('read-failed'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('./api/admin/upload', {
        method: 'POST',
        headers: authHeaders(authToken),
        body: JSON.stringify({dataUrl}),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data.error || 'ছবি আপলোড করা যায়নি।');
        return;
      }
      setEditor({...editor, imageUrl: data.imageUrl, visualType: 'photo'});
      showToast('ok', 'ছবি সফলভাবে আপলোড হয়েছে।');
    } catch {
      showToast('err', 'ছবি আপলোডের সময় সমস্যা হয়েছে।');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveArticle = async (e: FormEvent) => {
    e.preventDefault();
    if (!editor || !authToken) return;

    setSaving(true);
    setFeedback(null);

    const payload = {
      title: editor.title,
      deck: editor.deck,
      category: editor.category,
      subTag: editor.subTag,
      author: editor.author,
      authorRole: editor.authorRole,
      readTimeBn: editor.readTimeBn,
      publishedAgo: editor.publishedAgo,
      imageUrl: editor.imageUrl,
      visualType: editor.visualType,
      highlights: editor.highlightsText,
      body: editor.bodyText,
      quoteAuthor: editor.quoteAuthor,
      quoteRole: editor.quoteRole,
      videoDuration: editor.videoDuration,
      videoSummary: editor.videoSummary,
      youtubeUrl: editor.youtubeUrl,
      isHero: editor.isHero,
      isSecondaryLead: editor.isSecondaryLead,
      isLatest: editor.isLatest,
    };

    try {
      const isEdit = Boolean(editor.id);
      const url = isEdit ? `./api/admin/articles/${encodeURIComponent(editor.id!)}` : './api/admin/articles';
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: authHeaders(authToken),
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        setAuthToken(null);
        setAuthError('সেশনের মেয়াদ শেষ হয়েছে। আবার লগইন করুন।');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data.error || 'সংবাদ সংরক্ষণ করা যায়নি।');
        return;
      }
      setArticles(data.articles || []);
      setEditor(null);
      showToast('ok', isEdit ? 'সংবাদ আপডেট হয়েছে এবং মূল পাতায় প্রকাশ হয়েছে।' : 'নতুন সংবাদ প্রকাশিত হয়েছে।');
      onDataChanged();
    } catch {
      showToast('err', 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!authToken) return;
    setFeedback(null);
    try {
      const res = await fetch(`./api/admin/articles/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${authToken}`},
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data.error || 'সংবাদ মুছে ফেলা যায়নি।');
        return;
      }
      setArticles(data.articles || []);
      setConfirmDeleteId(null);
      showToast('ok', 'সংবাদটি মুছে ফেলা হয়েছে।');
      onDataChanged();
      loadAdminData(authToken);
    } catch {
      showToast('err', 'সংবাদ মোছার সময় সমস্যা হয়েছে।');
    }
  };

  const handleMoveArticle = async (id: string, direction: 'up' | 'down') => {
    if (!authToken || reordering) return;

    const visibleIdx = filteredArticles.findIndex((a) => a.id === id);
    if (visibleIdx === -1) return;
    const neighborVisibleIdx = direction === 'up' ? visibleIdx - 1 : visibleIdx + 1;
    if (neighborVisibleIdx < 0 || neighborVisibleIdx >= filteredArticles.length) return;

    const neighborId = filteredArticles[neighborVisibleIdx].id;
    const idxA = articles.findIndex((a) => a.id === id);
    const idxB = articles.findIndex((a) => a.id === neighborId);
    if (idxA === -1 || idxB === -1) return;

    const previous = articles;
    const next = [...articles];
    [next[idxA], next[idxB]] = [next[idxB], next[idxA]];

    setReordering(true);
    setArticles(next);
    setFeedback(null);

    try {
      const res = await fetch('./api/admin/articles/reorder', {
        method: 'PUT',
        headers: authHeaders(authToken),
        body: JSON.stringify({orderedIds: next.map((a) => a.id)}),
      });
      if (res.status === 401) {
        setArticles(previous);
        setAuthToken(null);
        setAuthError('সেশনের মেয়াদ শেষ হয়েছে। আবার লগইন করুন।');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setArticles(previous);
        showToast('err', data.error || 'সংবাদের ক্রম পরিবর্তন করা যায়নি।');
        return;
      }
      setArticles(data.articles || next);
      showToast('ok', 'সংবাদের ক্রম সংরক্ষণ হয়েছে।');
      onDataChanged();
    } catch {
      setArticles(previous);
      showToast('err', 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।');
    } finally {
      setReordering(false);
    }
  };

  const handleDeleteComment = async (articleId: string, commentId: string) => {
    if (!authToken) return;
    setFeedback(null);
    try {
      const res = await fetch(
        `./api/admin/comments/${encodeURIComponent(articleId)}/${encodeURIComponent(commentId)}`,
        {
          method: 'DELETE',
          headers: {Authorization: `Bearer ${authToken}`},
        }
      );
      if (!res.ok) {
        const data = await res.json();
        showToast('err', data.error || 'মন্তব্য মুছে ফেলা যায়নি।');
        return;
      }
      setComments((prev) => prev.filter((row) => !(row.articleId === articleId && row.comment.id === commentId)));
      showToast('ok', 'মন্তব্যটি মুছে ফেলা হয়েছে।');
    } catch {
      showToast('err', 'মন্তব্য মোছার সময় সমস্যা হয়েছে।');
    }
  };

  const filteredArticles = articles.filter((a) => {
    if (categoryFilter !== 'home' && a.category !== categoryFilter) return false;
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      a.title.toLowerCase().includes(q) ||
      a.categoryLabel.toLowerCase().includes(q) ||
      a.author.toLowerCase().includes(q)
    );
  });

  if (checkingStatus) {
    return (
      <div className="mx-auto max-w-[1160px] bg-white p-10 text-center shadow-xs">
        <p className="text-sm text-slate-600">বার্তাকক্ষ সংযোগ পরীক্ষা করা হচ্ছে...</p>
      </div>
    );
  }

  if (!backendAvailable) {
    return (
      <div className="mx-auto max-w-[680px] border border-slate-200 bg-white p-8 text-center shadow-xs">
        <KeyRound className="mx-auto h-10 w-10 text-[#0B3B68]" />
        <h1 className="font-editorial mt-3 text-2xl font-bold text-slate-900">
          বার্তাকক্ষ (অ্যাডমিন প্যানেল)
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          লাইভ অ্যাডমিন প্যানেলটি কেবল Node.js সার্ভারের (যেমন cPanel Setup Node.js App) মাধ্যমে চলে।
          স্ট্যাটিক GitHub Pages-এ এখান থেকে সরাসরি সংবাদ সম্পাদনা করা যায় না।
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-5 inline-flex items-center gap-1.5 rounded bg-[#0B3B68] px-4 py-2 text-xs font-semibold text-white hover:bg-[#092F54]"
        >
          <ArrowLeft className="h-4 w-4" />
          প্রচ্ছদে ফিরে যান
        </button>
      </div>
    );
  }

  if (!authToken) {
    return (
      <div className="mx-auto max-w-[440px] border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-5 border-b border-slate-200 pb-4">
          <button
            type="button"
            onClick={onBack}
            className="mb-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0B3B68] hover:text-[#B91C1C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            প্রচ্ছদে ফিরুন
          </button>
          <h1 className="font-editorial text-2xl font-bold text-slate-900">
            {configured ? 'বার্তাকক্ষ লগইন' : 'প্রথমবার অ্যাডমিন পাসওয়ার্ড সেটআপ'}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {configured
              ? envManaged
                ? 'সার্ভারের নির্ধারিত ADMIN_PASSWORD দিয়ে প্রবেশ করুন।'
                : 'সংবাদ প্রকাশ ও মন্তব্য পরিচালনার জন্য আপনার অ্যাডমিন পাসওয়ার্ড দিন।'
              : 'আপনার বার্তাকক্ষ সুরক্ষিত রাখতে একটি শক্তিশালী পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর) তৈরি করুন।'}
          </p>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-password" className="mb-1 block text-xs font-semibold text-slate-700">
              পাসওয়ার্ড
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete={configured ? 'current-password' : 'new-password'}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="পাসওয়ার্ড লিখুন"
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0B3B68] focus:outline-none"
            />
          </div>

          {!configured && (
            <div>
              <label htmlFor="admin-password-confirm" className="mb-1 block text-xs font-semibold text-slate-700">
                পাসওয়ার্ড নিশ্চিত করুন
              </label>
              <input
                id="admin-password-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPasswordInput}
                onChange={(e) => setConfirmPasswordInput(e.target.value)}
                placeholder="পাসওয়ার্ডটি পুনরায় লিখুন"
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0B3B68] focus:outline-none"
              />
            </div>
          )}

          {authError && (
            <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={authSubmitting}
            className="w-full rounded bg-[#0B3B68] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#092F54] disabled:opacity-60"
          >
            {authSubmitting ? 'যাচাই হচ্ছে...' : configured ? 'প্রবেশ করুন' : 'পাসওয়ার্ড সংরক্ষণ ও প্রবেশ'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-[1160px] border border-slate-200 bg-white shadow-xs">
      {/* Admin Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#0B3B68] px-5 py-3.5 text-white">
        <div>
          <h1 className="font-editorial text-xl font-bold">পূর্বাভাস বার্তাকক্ষ</h1>
          <p className="text-xs text-slate-200">
            মোট সংবাদ: {articles.length} · মোট মন্তব্য: {comments.length}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded border border-white/30 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            মূল পাতা দেখুন
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25"
          >
            <LogOut className="h-3.5 w-3.5" />
            লগআউট
          </button>
        </div>
      </div>

      {/* Tabs + Primary Action */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('articles');
              setEditor(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'articles'
                ? 'bg-[#0B3B68] text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Newspaper className="h-3.5 w-3.5" />
            সংবাদ ব্যবস্থাপনা
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('comments');
              setEditor(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'comments'
                ? 'bg-[#0B3B68] text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            মন্তব্য মডারেশন ({comments.length})
          </button>
        </div>

        {tab === 'articles' && !editor && (
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setEditor(emptyEditor());
            }}
            className="inline-flex items-center gap-1.5 rounded bg-[#1F6B3B] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#17522D]"
          >
            <Plus className="h-3.5 w-3.5" />
            নতুন সংবাদ লিখুন
          </button>
        )}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`mx-5 mt-4 flex items-center justify-between rounded border px-3.5 py-2 text-xs font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            {feedback.type === 'ok' && <Check className="h-3.5 w-3.5" />}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="opacity-70 hover:opacity-100"
            aria-label="বার্তা বন্ধ করুন"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="p-5">
        {loadingData ? (
          <div className="py-12 text-center text-sm text-slate-500">তথ্য লোড হচ্ছে...</div>
        ) : editor ? (
          /* Article Create / Edit Form */
          <form onSubmit={handleSaveArticle} className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="font-editorial text-lg font-bold text-[#0B3B68]">
                {editor.id ? 'সংবাদ সম্পাদনা করুন' : 'নতুন সংবাদ প্রকাশ করুন'}
              </h2>
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="inline-flex items-center gap-1 rounded border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
                বাতিল
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label htmlFor="ed-title" className="mb-1 block text-xs font-semibold text-slate-700">
                  শিরোনাম *
                </label>
                <input
                  id="ed-title"
                  type="text"
                  required
                  value={editor.title}
                  onChange={(e) => setEditor({...editor, title: e.target.value})}
                  placeholder="সংবাদের শিরোনাম লিখুন"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="ed-deck" className="mb-1 block text-xs font-semibold text-slate-700">
                  সংক্ষিপ্ত বিবরণ (ডেক) *
                </label>
                <textarea
                  id="ed-deck"
                  required
                  rows={2}
                  value={editor.deck}
                  onChange={(e) => setEditor({...editor, deck: e.target.value})}
                  placeholder="সংবাদটির ১-২ লাইনের সারসংক্ষেপ লিখুন"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ed-cat" className="mb-1 block text-xs font-semibold text-slate-700">
                  বিভাগ *
                </label>
                <select
                  id="ed-cat"
                  value={editor.category}
                  onChange={(e) => {
                    const nextCat = e.target.value as Exclude<NewsCategoryId, 'home'>;
                    const opt = CATEGORY_OPTIONS.find((c) => c.value === nextCat);
                    setEditor({
                      ...editor,
                      category: nextCat,
                      subTag: opt ? opt.label : editor.subTag,
                    });
                  }}
                  className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ed-subtag" className="mb-1 block text-xs font-semibold text-slate-700">
                  উপ-বিভাগ (ট্যাগ)
                </label>
                <input
                  id="ed-subtag"
                  type="text"
                  value={editor.subTag}
                  onChange={(e) => setEditor({...editor, subTag: e.target.value})}
                  placeholder="যেমন: রাজনীতি, ঢাকা, ক্রিকেট"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ed-author" className="mb-1 block text-xs font-semibold text-slate-700">
                  প্রতিবেদকের নাম
                </label>
                <input
                  id="ed-author"
                  type="text"
                  value={editor.author}
                  onChange={(e) => setEditor({...editor, author: e.target.value})}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ed-role" className="mb-1 block text-xs font-semibold text-slate-700">
                  পদবি
                </label>
                <input
                  id="ed-role"
                  type="text"
                  value={editor.authorRole}
                  onChange={(e) => setEditor({...editor, authorRole: e.target.value})}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ed-ago" className="mb-1 block text-xs font-semibold text-slate-700">
                  প্রকাশের সময় (প্রদর্শন)
                </label>
                <input
                  id="ed-ago"
                  type="text"
                  value={editor.publishedAgo}
                  onChange={(e) => setEditor({...editor, publishedAgo: e.target.value})}
                  placeholder="যেমন: এইমাত্র / ২ ঘণ্টা আগে"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ed-readtime" className="mb-1 block text-xs font-semibold text-slate-700">
                  পড়ার সময়
                </label>
                <input
                  id="ed-readtime"
                  type="text"
                  value={editor.readTimeBn}
                  onChange={(e) => setEditor({...editor, readTimeBn: e.target.value})}
                  placeholder="যেমন: ৩ মিনিট পাঠ"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                />
              </div>

              {/* Image Upload & Visual Type */}
              <div className="md:col-span-2 rounded border border-slate-200 bg-slate-50 p-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="ed-visual" className="mb-1 block text-xs font-semibold text-slate-700">
                      ভিজ্যুয়াল ধরন
                    </label>
                    <select
                      id="ed-visual"
                      value={editor.visualType}
                      onChange={(e) =>
                        setEditor({
                          ...editor,
                          visualType: e.target.value as NonNullable<NewsArticle['visualType']>,
                        })
                      }
                      className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                    >
                      {VISUAL_OPTIONS.map((v) => (
                        <option key={v.value} value={v.value}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      ছবি আপলোড করুন (JPG/PNG/WebP, সর্বোচ্চ ৪ MB)
                    </label>
                    <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded border border-dashed border-[#0B3B68] bg-white px-3 py-2 text-xs font-semibold text-[#0B3B68] transition-colors hover:bg-blue-50">
                      <ImagePlus className="h-4 w-4" />
                      <span>{uploading ? 'আপলোড হচ্ছে...' : 'কম্পিউটার থেকে ছবি বেছে নিন'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageFile}
                        disabled={uploading}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="ed-imgurl" className="mb-1 block text-xs font-semibold text-slate-700">
                      অথবা ছবির লিংক দিন
                    </label>
                    <input
                      id="ed-imgurl"
                      type="text"
                      value={editor.imageUrl}
                      onChange={(e) => setEditor({...editor, imageUrl: e.target.value})}
                      placeholder="https://example.com/photo.jpg"
                      className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                    />
                    {editor.imageUrl && (
                      <div className="mt-2 flex items-center gap-3">
                        <img
                          src={editor.imageUrl}
                          alt="প্রিভিউ"
                          referrerPolicy="no-referrer"
                          className="h-16 w-24 rounded border border-slate-200 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setEditor({...editor, imageUrl: ''})}
                          className="text-xs font-medium text-red-700 hover:underline"
                        >
                          ছবি সরান
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Front-Page Placement Controls */}
              <div className="md:col-span-2 flex flex-wrap items-center gap-5 rounded border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-800">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editor.isHero}
                    onChange={(e) => setEditor({...editor, isHero: e.target.checked})}
                    className="h-4 w-4 accent-[#0B3B68]"
                  />
                  প্রচ্ছদ প্রধান সংবাদ (Hero Lead)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editor.isSecondaryLead}
                    onChange={(e) => setEditor({...editor, isSecondaryLead: e.target.checked})}
                    className="h-4 w-4 accent-[#0B3B68]"
                  />
                  ডান পাশের ৩টি প্রধান সংবাদে দেখান
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editor.isLatest}
                    onChange={(e) => setEditor({...editor, isLatest: e.target.checked})}
                    className="h-4 w-4 accent-[#B91C1C]"
                  />
                  সর্বশেষ সংবাদ তালিকায় দেখান
                </label>
              </div>

              {editor.category === 'opinion' && (
                <>
                  <div>
                    <label htmlFor="ed-qauthor" className="mb-1 block text-xs font-semibold text-slate-700">
                      মতামত লেখকের নাম
                    </label>
                    <input
                      id="ed-qauthor"
                      type="text"
                      value={editor.quoteAuthor}
                      onChange={(e) => setEditor({...editor, quoteAuthor: e.target.value})}
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ed-qrole" className="mb-1 block text-xs font-semibold text-slate-700">
                      লেখকের পরিচয়
                    </label>
                    <input
                      id="ed-qrole"
                      type="text"
                      value={editor.quoteRole}
                      onChange={(e) => setEditor({...editor, quoteRole: e.target.value})}
                      placeholder="সম্পাদকীয়"
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                    />
                  </div>
                </>
              )}

              {editor.category === 'video' && (
                <>
                  <div className="md:col-span-2 rounded border border-purple-200 bg-purple-50/60 p-4">
                    <label htmlFor="ed-yturl" className="mb-1 block text-xs font-semibold text-[#4B267A]">
                      YouTube ভিডিও লিংক (থাম্বনেইল স্বয়ংক্রিয়ভাবে নেবে)
                    </label>
                    <input
                      id="ed-yturl"
                      type="url"
                      value={editor.youtubeUrl}
                      onChange={(e) => setEditor({...editor, youtubeUrl: e.target.value})}
                      placeholder="https://www.youtube.com/watch?v=... অথবা https://youtu.be/..."
                      className="w-full rounded border border-purple-200 bg-white px-3 py-2 text-sm focus:border-[#4B267A] focus:outline-none"
                    />
                    {(() => {
                      const ytThumb = getYouTubeThumbnailUrl(editor.youtubeUrl);
                      if (!editor.youtubeUrl.trim()) {
                        return (
                          <p className="mt-1.5 text-xs text-slate-600">
                            যেকোনো YouTube ভিডিওর লিংক দিলে থাম্বনেইল ও ভিডিও প্লেয়ার স্বয়ংক্রিয়ভাবে দেখানো হবে। আলাদা ছবি আপলোড করার প্রয়োজন নেই।
                          </p>
                        );
                      }
                      if (!ytThumb) {
                        return (
                          <p className="mt-1.5 text-xs text-red-700">
                            সঠিক YouTube লিংক দিন (যেমন: youtube.com/watch?v=... বা youtu.be/...)
                          </p>
                        );
                      }
                      return (
                        <div className="mt-2.5 flex items-center gap-3">
                          <img
                            src={ytThumb}
                            alt="YouTube থাম্বনেইল প্রিভিউ"
                            referrerPolicy="no-referrer"
                            className="h-16 w-28 rounded border border-purple-200 object-cover"
                          />
                          <span className="text-xs font-medium text-emerald-700">
                            YouTube ভিডিও ও থাম্বনেইল শনাক্ত হয়েছে ✓
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                  <div>
                    <label htmlFor="ed-vdur" className="mb-1 block text-xs font-semibold text-slate-700">
                      ভিডিওর দৈর্ঘ্য
                    </label>
                    <input
                      id="ed-vdur"
                      type="text"
                      value={editor.videoDuration}
                      onChange={(e) => setEditor({...editor, videoDuration: e.target.value})}
                      placeholder="০৫:৩০"
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ed-vsum" className="mb-1 block text-xs font-semibold text-slate-700">
                      ভিডিও সারসংক্ষেপ
                    </label>
                    <input
                      id="ed-vsum"
                      type="text"
                      value={editor.videoSummary}
                      onChange={(e) => setEditor({...editor, videoSummary: e.target.value})}
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div className="md:col-span-2">
                <label htmlFor="ed-highlights" className="mb-1 block text-xs font-semibold text-slate-700">
                  মূল দিকসমূহ (প্রতি লাইনে একটি পয়েন্ট, ঐচ্ছিক)
                </label>
                <textarea
                  id="ed-highlights"
                  rows={3}
                  value={editor.highlightsText}
                  onChange={(e) => setEditor({...editor, highlightsText: e.target.value})}
                  placeholder="প্রথম মূল পয়েন্ট&#10;দ্বিতীয় মূল পয়েন্ট"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#0B3B68] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="ed-body" className="mb-1 block text-xs font-semibold text-slate-700">
                  বিস্তারিত সংবাদ * (প্রতি অনুচ্ছেদ আলাদা লাইনে লিখুন)
                </label>
                <textarea
                  id="ed-body"
                  required
                  rows={7}
                  value={editor.bodyText}
                  onChange={(e) => setEditor({...editor, bodyText: e.target.value})}
                  placeholder="বিস্তারিত প্রতিবেদন এখানে লিখুন..."
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm leading-relaxed focus:border-[#0B3B68] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="rounded border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="rounded bg-[#0B3B68] px-5 py-2 text-xs font-semibold text-white hover:bg-[#092F54] disabled:opacity-60"
              >
                {saving ? 'সংরক্ষণ হচ্ছে...' : editor.id ? 'পরিবর্তন সংরক্ষণ করুন' : 'সংবাদ প্রকাশ করুন'}
              </button>
            </div>
          </form>
        ) : tab === 'articles' ? (
          /* Articles Management List */
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="শিরোনাম বা প্রতিবেদক খুঁজুন..."
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-[#0B3B68] focus:outline-none sm:w-72"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as NewsCategoryId)}
                className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-[#0B3B68] focus:outline-none"
              >
                <option value="home">সব বিভাগ ({articles.length})</option>
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <p>তীর চিহ্ন (↑ / ↓) দিয়ে সংবাদের ক্রম সাজান — ডান পাশের প্রধান তালিকা, সর্বশেষ সংবাদ ও বিভাগীয় লিড এই ক্রমেই দেখাবে।</p>
            </div>

            <div className="overflow-x-auto border border-slate-200">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="w-24 px-3 py-2.5 text-center">ক্রম</th>
                    <th className="px-3.5 py-2.5">শিরোনাম</th>
                    <th className="px-3.5 py-2.5">বিভাগ</th>
                    <th className="px-3.5 py-2.5">অবস্থান</th>
                    <th className="px-3.5 py-2.5 text-right">পদক্ষেপ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredArticles.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                        কোনো সংবাদ পাওয়া যায়নি।
                      </td>
                    </tr>
                  ) : (
                    filteredArticles.map((item, visibleIndex) => {
                      const placements = [
                        item.isHero ? 'প্রচ্ছদ লিড' : null,
                        item.isSecondaryLead ? 'প্রধান তালিকা' : null,
                        item.isLatest ? 'সর্বশেষ' : null,
                      ]
                        .filter(Boolean)
                        .join(' · ');
                      const globalPos = articles.findIndex((a) => a.id === item.id) + 1;
                      const canMoveUp = visibleIndex > 0 && !reordering;
                      const canMoveDown = visibleIndex < filteredArticles.length - 1 && !reordering;

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/70">
                          <td className="whitespace-nowrap px-2 py-2.5 text-center">
                            <div className="inline-flex items-center gap-1">
                              <span className="w-5 text-xs font-semibold text-slate-500 tabular-nums">
                                {globalPos}
                              </span>
                              <button
                                type="button"
                                disabled={!canMoveUp}
                                onClick={() => handleMoveArticle(item.id, 'up')}
                                title="উপরে নিন"
                                aria-label={`${item.title} উপরে নিন`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-300 bg-white text-slate-700 transition-colors hover:border-[#0B3B68] hover:bg-slate-100 hover:text-[#0B3B68] disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={!canMoveDown}
                                onClick={() => handleMoveArticle(item.id, 'down')}
                                title="নিচে নিন"
                                aria-label={`${item.title} নিচে নিন`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-300 bg-white text-slate-700 transition-colors hover:border-[#0B3B68] hover:bg-slate-100 hover:text-[#0B3B68] disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="px-3.5 py-2.5">
                            <p className="font-editorial font-semibold text-slate-900">{item.title}</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {item.author} · {item.publishedAgo}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5 text-xs font-medium text-slate-700">
                            {item.categoryLabel}
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5 text-xs text-[#0B3B68]">
                            {placements || 'সাধারণ'}
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5 text-right">
                            {confirmDeleteId === item.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteArticle(item.id)}
                                  className="rounded bg-red-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-800"
                                >
                                  নিশ্চিত মুছুন
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-100"
                                >
                                  না
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFeedback(null);
                                    setEditor(articleToEditor(item));
                                  }}
                                  className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  সম্পাদনা
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  মুছুন
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Comment Moderation List */
          <div>
            {comments.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">এখনো কোনো পাঠকের মন্তব্য নেই।</p>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200">
                {comments.map((row) => (
                  <div
                    key={`${row.articleId}-${row.comment.id}`}
                    className="flex flex-wrap items-start justify-between gap-3 px-4 py-3 hover:bg-slate-50/60"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#0B3B68]">{row.articleTitle}</p>
                      <p className="mt-1 text-sm text-slate-800">{row.comment.text}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {row.comment.author} · {row.comment.createdAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(row.articleId, row.comment.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      মুছুন
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
