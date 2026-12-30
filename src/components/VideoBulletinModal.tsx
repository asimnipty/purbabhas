import {useEffect, useState} from 'react';
import {Pause, Play, Volume2, VolumeX, X} from 'lucide-react';
import type {NewsArticle} from '../types/news';
import {getYouTubeEmbedUrl} from '../utils/youtube';
import {EditorialVisual} from './EditorialVisual';

interface VideoBulletinModalProps {
  article: NewsArticle | null;
  onClose: () => void;
  onReadFull: (id: string) => void;
}

export function VideoBulletinModal({article, onClose, onReadFull}: VideoBulletinModalProps) {
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(18);
  const embedUrl = getYouTubeEmbedUrl(article?.youtubeUrl, true);

  useEffect(() => {
    if (!article || !playing || embedUrl) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 1));
    }, 650);
    return () => window.clearInterval(timer);
  }, [article, playing, embedUrl]);

  if (!article) return null;

  const chapterOffsets = [0, 36, 70];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
    >
      <div className="w-full max-w-3xl overflow-hidden rounded-md bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#4B267A] px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold">পূর্বাভাস ভিডিও</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-white/90 transition-colors hover:bg-white/15"
            aria-label="বন্ধ করুন"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative bg-slate-950">
          {embedUrl ? (
            <div className="aspect-[16/9] w-full bg-black">
              <iframe
                src={embedUrl}
                title={article.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          ) : (
            <>
              <EditorialVisual article={article} aspectClass="aspect-[16/9]" />

              {/* Interactive Broadcast Lower-Third & Controls */}
              <div className="bg-slate-900 px-4 py-3 text-white">
                <div className="mb-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-900 transition-transform hover:scale-105"
                    aria-label={playing ? 'বিরতি' : 'চালান'}
                  >
                    {playing ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="h-1.5 flex-1 cursor-pointer accent-[#A855F7]"
                    aria-label="ভিডিও সময়রেখা"
                  />

                  <span className="text-xs tabular-nums text-slate-300">{article.videoDuration || '০৬:২৪'}</span>

                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                    aria-label={muted ? 'শব্দ চালু করুন' : 'নিঃশব্দ করুন'}
                  >
                    {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="p-5">
          <h3 className="font-editorial text-xl font-bold text-slate-900">{article.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{article.videoSummary || article.deck}</p>

          {!embedUrl && article.highlights && article.highlights.length > 0 && (
            <div className="mt-4 border-t border-slate-200 pt-3">
              <p className="text-xs font-semibold text-slate-500">বুলেটিন অধ্যায়সমূহ (ক্লিক করে দেখুন)</p>
              <div className="mt-2 space-y-1.5">
                {article.highlights.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setProgress(chapterOffsets[idx] ?? 0);
                      setPlaying(true);
                    }}
                    className="block w-full rounded px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-purple-50 hover:text-[#4B267A]"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-slate-300 px-4 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              বন্ধ করুন
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onReadFull(article.id);
              }}
              className="rounded bg-[#0B3B68] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#092F54]"
            >
              সম্পূর্ণ প্রতিবেদন পড়ুন
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
