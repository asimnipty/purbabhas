import {useEffect, useState, type FormEvent} from 'react';
import {ArrowLeft, Bookmark, Check, Clock, MessageSquare, Share2} from 'lucide-react';
import {DEFAULT_COMMENTS, findArticleWithRelated} from '../data/newsData';
import type {ArticleComment, NewsArticle} from '../types/news';
import {getYouTubeEmbedUrl} from '../utils/youtube';
import {EditorialVisual} from './EditorialVisual';

const COMMENTS_STORAGE_PREFIX = 'purbabhas_comments_v1_';

interface ArticleDetailViewProps {
  articleId: string;
  onBack: () => void;
  onSelectArticle: (id: string) => void;
  isBookmarked: (id: string) => boolean;
  onToggleBookmark: (article: NewsArticle) => void;
}

export function ArticleDetailView({
  articleId,
  onBack,
  onSelectArticle,
  isBookmarked,
  onToggleBookmark,
}: ArticleDetailViewProps) {
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [related, setRelated] = useState<NewsArticle[]>([]);
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [copied, setCopied] = useState(false);

  const [authorInput, setAuthorInput] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetch(`./api/articles/${encodeURIComponent(articleId)}`)
      .then((res) => {
        if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) {
          throw new Error('static-fallback');
        }
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setArticle(data.article);
        setRelated(data.related || []);
        setComments(data.comments || []);
      })
      .catch(() => {
        if (!active) return;
        const found = findArticleWithRelated(articleId);
        if (!found) {
          setError('সংবাদটি পাওয়া যায়নি।');
          return;
        }
        setArticle(found.article);
        setRelated(found.related);
        try {
          const savedRaw = localStorage.getItem(`${COMMENTS_STORAGE_PREFIX}${found.article.id}`);
          setComments(
            savedRaw ? (JSON.parse(savedRaw) as ArticleComment[]) : DEFAULT_COMMENTS[found.article.id] || []
          );
        } catch {
          setComments(DEFAULT_COMMENTS[found.article.id] || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [articleId]);

  const handleShare = () => {
    const shareUrl =
      article && !window.location.hostname.endsWith('github.io')
        ? `${window.location.origin}/news/${encodeURIComponent(article.id)}`
        : window.location.href;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCommentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!article) return;

    setCommentError(null);
    const author = authorInput.trim();
    const text = commentInput.trim();
    if (!author || !text) {
      setCommentError('আপনার নাম এবং মন্তব্য উভয়ই লিখুন।');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`./api/articles/${encodeURIComponent(article.id)}/comments`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({author, text}),
      });
      if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) {
        throw new Error('static-fallback');
      }
      const data = await res.json();
      setComments(data.comments || []);
      setAuthorInput('');
      setCommentInput('');
    } catch {
      const nextComment: ArticleComment = {
        id: `c-${Date.now()}`,
        author,
        text,
        createdAt: 'এইমাত্র',
      };
      const updated = [nextComment, ...comments];
      setComments(updated);
      try {
        localStorage.setItem(`${COMMENTS_STORAGE_PREFIX}${article.id}`, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      setAuthorInput('');
      setCommentInput('');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1160px] bg-white px-5 py-12 shadow-sm">
        <div className="animate-pulse space-y-5">
          <div className="h-4 w-44 rounded bg-slate-200" />
          <div className="h-10 w-3/4 rounded bg-slate-200" />
          <div className="h-72 w-full rounded bg-slate-200" />
          <div className="space-y-3">
            <div className="h-4 w-full rounded bg-slate-200" />
            <div className="h-4 w-5/6 rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-[1160px] bg-white px-5 py-12 text-center shadow-sm">
        <p className="text-base text-red-700">{error || 'সংবাদটি পাওয়া যায়নি।'}</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 inline-flex items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          প্রচ্ছদে ফিরে যান
        </button>
      </div>
    );
  }

  const proseSizeClass =
    fontSize === 'sm' ? 'text-[15px] leading-[1.75]' : fontSize === 'lg' ? 'text-[19px] leading-[1.85]' : 'text-[17px] leading-[1.8]';
  const saved = isBookmarked(article.id);

  return (
    <article className="mx-auto max-w-[1160px] bg-white px-4 py-6 shadow-sm sm:px-6 lg:px-8">
      {/* Breadcrumb & Reader Toolbar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3B68] transition-colors hover:text-[#B91C1C]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>প্রচ্ছদ</span>
          <span aria-hidden="true" className="text-slate-400">
            /
          </span>
          <span className="text-slate-600">{article.categoryLabel}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setFontSize('sm')}
              className={`rounded px-2 py-1 transition-colors ${fontSize === 'sm' ? 'bg-white font-semibold text-[#0B3B68] shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
              aria-label="ছোট অক্ষর"
            >
              অ-
            </button>
            <button
              type="button"
              onClick={() => setFontSize('md')}
              className={`rounded px-2 py-1 transition-colors ${fontSize === 'md' ? 'bg-white font-semibold text-[#0B3B68] shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
              aria-label="স্বাভাবিক অক্ষর"
            >
              অ
            </button>
            <button
              type="button"
              onClick={() => setFontSize('lg')}
              className={`rounded px-2 py-1 transition-colors ${fontSize === 'lg' ? 'bg-white font-semibold text-[#0B3B68] shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
              aria-label="বড় অক্ষর"
            >
              অ+
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleBookmark(article)}
            className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
              saved
                ? 'border-[#0B3B68] bg-[#0B3B68] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-white' : ''}`} />
            <span>{saved ? 'সংরক্ষিত' : 'সংরক্ষণ'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Share2 className="h-3.5 w-3.5" />}
            <span>{copied ? 'লিংক কপি হয়েছে' : 'শেয়ার'}</span>
          </button>
        </div>
      </div>

      {/* Asymmetric 70 / 30 Broadsheet Reading Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
            <span className="font-semibold text-[#B91C1C]">{article.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{article.subTag}</span>
            <span aria-hidden="true">·</span>
            <span>{article.publishedDateBn}</span>
          </div>

          <h1 className="font-editorial text-2xl font-bold leading-snug text-slate-900 sm:text-3xl lg:text-[34px]">
            {article.title}
          </h1>

          <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">{article.deck}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-slate-200 py-2.5 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{article.author}</span>
            <span aria-hidden="true">·</span>
            <span>{article.authorRole}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {article.publishedAgo}
            </span>
            <span aria-hidden="true">·</span>
            <span>{article.readTimeBn}</span>
          </div>

          {article.visualType !== 'editorial-quote' && (() => {
            const embedUrl = getYouTubeEmbedUrl(article.youtubeUrl);
            if (embedUrl) {
              return (
                <figure className="mt-5">
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-sm bg-black">
                    <iframe
                      src={embedUrl}
                      title={article.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                  <figcaption className="mt-2 text-xs italic text-slate-500">
                    ভিডিও: পূর্বাভাস ইউটিউব — {article.title}
                  </figcaption>
                </figure>
              );
            }
            return (
              <figure className="mt-5">
                <EditorialVisual article={article} aspectClass="aspect-[16/9]" className="rounded-sm" />
                <figcaption className="mt-2 text-xs italic text-slate-500">
                  ছবি ও প্রচ্ছদ: পূর্বাভাস আর্কাইভ — {article.title}
                </figcaption>
              </figure>
            );
          })()}

          {article.highlights && article.highlights.length > 0 && (
            <div className="mt-6 rounded border border-slate-200 bg-[#F8FAFC] p-4">
              <h2 className="text-sm font-bold text-[#0B3B68]">এক নজরে মূল দিকসমূহ</h2>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
                {article.highlights.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#B91C1C]" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={`mt-6 max-w-2xl space-y-4 text-slate-800 ${proseSizeClass}`}>
            {article.body.map((para, idx) => (
              <p key={idx} className={idx === 0 ? 'article-drop-cap' : ''}>
                {para}
              </p>
            ))}
          </div>

          {/* Reader Comments */}
          <section className="mt-10 border-t border-slate-200 pt-6">
            <div className="mb-4 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#0B3B68]" />
              <h2 className="font-editorial text-lg font-bold text-slate-900">
                পাঠকের মতামত ({comments.length})
              </h2>
            </div>

            <form onSubmit={handleCommentSubmit} className="mb-6 rounded border border-slate-200 bg-slate-50 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <label htmlFor="comment-author" className="mb-1 block text-xs font-medium text-slate-700">
                    আপনার নাম
                  </label>
                  <input
                    id="comment-author"
                    type="text"
                    value={authorInput}
                    onChange={(e) => setAuthorInput(e.target.value)}
                    placeholder="যেমন: রাফি আহমেদ"
                    maxLength={60}
                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0B3B68] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="comment-text" className="mb-1 block text-xs font-medium text-slate-700">
                    আপনার মন্তব্য
                  </label>
                  <input
                    id="comment-text"
                    type="text"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="সংবাদটি সম্পর্কে আপনার মতামত লিখুন..."
                    maxLength={500}
                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0B3B68] focus:outline-none"
                  />
                </div>
              </div>
              {commentError && <p className="mt-2 text-xs text-red-700">{commentError}</p>}
              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded bg-[#0B3B68] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#092F54] disabled:opacity-60"
                >
                  {submitting ? 'জমা হচ্ছে...' : 'মতামত প্রকাশ করুন'}
                </button>
              </div>
            </form>

            {comments.length === 0 ? (
              <p className="text-sm text-slate-500">এখনো কোনো মন্তব্য নেই। প্রথম মন্তব্যটি আপনিই করুন।</p>
            ) : (
              <div className="divide-y divide-slate-200">
                {comments.map((c) => (
                  <div key={c.id} className="py-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-900">{c.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{c.createdAt}</span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">{c.text}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Margin Rail: Related Stories */}
        <aside className="lg:col-span-4">
          <div className="border-t-2 border-[#0B3B68] pt-3">
            <h2 className="font-editorial text-lg font-bold text-[#0B3B68]">আরও পড়ুন</h2>
            <div className="mt-3 divide-y divide-slate-200">
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectArticle(item.id)}
                  className="group flex w-full items-start gap-3 py-3 text-left transition-colors hover:bg-slate-50"
                >
                  <div className="w-24 shrink-0 overflow-hidden rounded-xs">
                    <EditorialVisual article={item} aspectClass="aspect-[4/3]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-editorial text-sm font-semibold leading-snug text-slate-900 group-hover:text-[#0B3B68]">
                      {item.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}
