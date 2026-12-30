import {useState} from 'react';
import {Play} from 'lucide-react';
import type {NewsArticle} from '../types/news';
import {getYouTubeThumbnailUrl} from '../utils/youtube';

interface EditorialVisualProps {
  article: NewsArticle;
  className?: string;
  aspectClass?: string;
  showPlayButton?: boolean;
}

export function EditorialVisual({
  article,
  className = '',
  aspectClass = 'aspect-[16/10]',
  showPlayButton = false,
}: EditorialVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const youtubeThumb = getYouTubeThumbnailUrl(article.youtubeUrl);
  const imageSrc = article.imageUrl || youtubeThumb;

  if (imageSrc && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-slate-900 ${aspectClass} ${className}`}>
        <img
          src={imageSrc}
          alt={article.title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {showPlayButton && (
          <>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3.5 pb-2.5 pt-8">
              <p className="font-editorial text-base font-bold text-white">{article.title}</p>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-red-600/90 text-white shadow-lg transition-transform duration-200 group-hover:scale-110">
                <Play className="ml-0.5 h-5 w-5 fill-white" />
              </span>
            </div>
          </>
        )}
      </div>
    );
  }

  if (article.visualType === 'press-briefing') {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#ECEFF4] via-[#E2E8F0] to-[#CBD5E1] ${aspectClass} ${className}`}
      >
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-label={article.title}>
          <defs>
            <linearGradient id="briefingBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <linearGradient id="vestGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#briefingBg)" />
          <rect x="0" y="168" width="320" height="52" fill="#0B3B68" opacity="0.12" />
          {/* Flag backdrop hint */}
          <rect x="26" y="22" width="58" height="150" rx="2" fill="#14532D" opacity="0.88" />
          <circle cx="55" cy="78" r="17" fill="#DC2626" opacity="0.9" />
          {/* Statesman silhouette */}
          <path d="M118 220 C118 158 140 132 180 132 C220 132 242 158 242 220 Z" fill="#FFFFFF" />
          <path d="M126 220 C126 164 146 142 180 142 C214 142 234 164 234 220 Z" fill="url(#vestGrad)" />
          <path d="M167 142 L180 198 L193 142 Z" fill="#F8FAFC" />
          {/* Head & hair */}
          <ellipse cx="180" cy="86" rx="26" ry="31" fill="#D9A98B" />
          <path d="M153 82 C152 56 166 47 180 47 C194 47 208 56 207 82 C202 66 192 62 180 62 C168 62 158 66 153 82 Z" fill="#E2E8F0" />
          {/* Glasses */}
          <rect x="163" y="80" width="14" height="10" rx="2" fill="none" stroke="#1E293B" strokeWidth="2" />
          <rect x="183" y="80" width="14" height="10" rx="2" fill="none" stroke="#1E293B" strokeWidth="2" />
          <line x1="177" y1="85" x2="183" y2="85" stroke="#1E293B" strokeWidth="2" />
          {/* Podium & Microphone */}
          <rect x="112" y="182" width="136" height="38" rx="3" fill="#0B3B68" />
          <rect x="132" y="191" width="96" height="4" rx="2" fill="#FFFFFF" opacity="0.4" />
          <path d="M214 182 L202 135" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="199" cy="130" rx="7" ry="10" transform="rotate(-25 199 130)" fill="#0F172A" />
        </svg>
      </div>
    );
  }

  if (article.visualType === 'video-studio') {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#172554] via-[#1E3A8A] to-[#312E81] ${aspectClass} ${className}`}
      >
        <svg viewBox="0 0 360 225" className="h-full w-full" aria-label={article.title}>
          <defs>
            <radialGradient id="studioGlow" cx="50%" cy="38%" r="55%">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.92" />
            </radialGradient>
            <linearGradient id="blazer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7E22CE" />
              <stop offset="100%" stopColor="#4C1D95" />
            </linearGradient>
          </defs>
          <rect width="360" height="225" fill="url(#studioGlow)" />
          {/* Studio background screens */}
          <rect x="18" y="24" width="95" height="125" rx="4" fill="#1D4ED8" opacity="0.28" stroke="#93C5FD" strokeOpacity="0.25" />
          <rect x="247" y="24" width="95" height="125" rx="4" fill="#1D4ED8" opacity="0.28" stroke="#93C5FD" strokeOpacity="0.25" />
          <line x1="28" y1="54" x2="98" y2="54" stroke="#BFDBFE" strokeOpacity="0.35" strokeWidth="2" />
          <line x1="28" y1="74" x2="84" y2="74" stroke="#BFDBFE" strokeOpacity="0.2" strokeWidth="2" />
          <line x1="257" y1="54" x2="328" y2="54" stroke="#BFDBFE" strokeOpacity="0.35" strokeWidth="2" />
          {/* News Anchor */}
          <path d="M122 200 C125 144 146 126 180 126 C214 126 235 144 238 200 Z" fill="url(#blazer)" />
          <path d="M167 128 L180 166 L193 128 Z" fill="#F8FAFC" />
          <path d="M148 70 C148 44 212 44 212 70 L216 124 C205 126 196 124 196 124 L164 124 C164 124 155 126 144 124 Z" fill="#1E1B4B" />
          <ellipse cx="180" cy="84" rx="23" ry="27" fill="#E6B89C" />
          <path d="M158 75 C163 58 197 58 202 75 C192 64 168 64 158 75 Z" fill="#1E1B4B" />
          {/* Anchor Desk */}
          <rect x="64" y="178" width="232" height="47" rx="4" fill="#0F172A" />
          <rect x="64" y="178" width="232" height="4" fill="#A855F7" opacity="0.85" />
        </svg>

        {/* Bottom Scrim + Headline */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3.5 pb-2.5 pt-8">
          <p className="font-editorial text-base font-bold text-white">{article.title}</p>
        </div>

        {showPlayButton && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-black/55 text-white shadow-lg transition-transform duration-200 group-hover:scale-110">
              <Play className="ml-0.5 h-5 w-5 fill-white" />
            </span>
          </div>
        )}
      </div>
    );
  }

  if (article.visualType === 'cinema') {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#1A2E22] via-[#1E3A2F] to-[#0F241A] ${aspectClass} ${className}`}
      >
        <svg viewBox="0 0 360 225" className="h-full w-full" aria-label={article.title}>
          <defs>
            <radialGradient id="cinemaSpot" cx="50%" cy="38%" r="55%">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.35" />
              <stop offset="65%" stopColor="#14532D" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#052E16" stopOpacity="0.95" />
            </radialGradient>
          </defs>
          <rect width="360" height="225" fill="url(#cinemaSpot)" />
          {/* Film strip decorative borders */}
          <rect x="0" y="0" width="360" height="18" fill="#090D0B" opacity="0.7" />
          <rect x="0" y="207" width="360" height="18" fill="#090D0B" opacity="0.7" />
          {[20, 56, 92, 128, 164, 200, 236, 272, 308, 340].map((x) => (
            <g key={x}>
              <rect x={x} y="5" width="12" height="8" rx="1.5" fill="#FDE68A" opacity="0.45" />
              <rect x={x} y="212" width="12" height="8" rx="1.5" fill="#FDE68A" opacity="0.45" />
            </g>
          ))}
          {/* Cinema portrait silhouette & spotlight */}
          <circle cx="180" cy="112" r="66" fill="#F59E0B" opacity="0.12" />
          <path d="M126 207 C130 156 150 138 180 138 C210 138 230 156 234 207 Z" fill="#D97706" opacity="0.85" />
          <path d="M148 76 C146 44 214 44 212 76 L218 136 C204 140 156 140 142 136 Z" fill="#1C1917" />
          <ellipse cx="180" cy="88" rx="22" ry="26" fill="#E8B99B" />
          <circle cx="155" cy="100" r="3" fill="#FDE68A" />
          <circle cx="205" cy="100" r="3" fill="#FDE68A" />
          {/* Film reel icon accent */}
          <circle cx="305" cy="64" r="22" fill="none" stroke="#FDE68A" strokeOpacity="0.28" strokeWidth="2.5" />
          <circle cx="305" cy="64" r="5" fill="#FDE68A" fillOpacity="0.3" />
        </svg>
      </div>
    );
  }

  if (article.visualType === 'literature') {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#FBF7EE] via-[#F3E9D2] to-[#E5D5B5] ${aspectClass} ${className}`}
      >
        <svg viewBox="0 0 360 225" className="h-full w-full" aria-label={article.title}>
          <rect width="360" height="225" fill="#F5ECD8" />
          <ellipse cx="180" cy="195" rx="135" ry="14" fill="#C7B28E" opacity="0.45" />
          {/* Bottom book */}
          <rect x="64" y="158" width="232" height="28" rx="4" fill="#0B3B68" />
          <rect x="74" y="164" width="214" height="16" rx="2" fill="#F8FAFC" />
          {/* Middle book */}
          <rect x="74" y="128" width="212" height="28" rx="4" fill="#8B261D" />
          <rect x="84" y="134" width="194" height="16" rx="2" fill="#FDF8EC" />
          {/* Top book */}
          <rect x="88" y="98" width="184" height="28" rx="4" fill="#1F6B3B" />
          <rect x="98" y="104" width="166" height="16" rx="2" fill="#F8FAFC" />
          {/* Open pages / top accent */}
          <rect x="102" y="82" width="156" height="16" rx="3" fill="#B45309" />
          {/* Reading Glasses */}
          <circle cx="145" cy="64" r="20" fill="#FFFFFF" fillOpacity="0.4" stroke="#292524" strokeWidth="4" />
          <circle cx="215" cy="64" r="20" fill="#FFFFFF" fillOpacity="0.4" stroke="#292524" strokeWidth="4" />
          <path d="M165 64 Q180 57 195 64" fill="none" stroke="#292524" strokeWidth="4" />
          <path d="M126 60 L106 38" stroke="#292524" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M234 60 L254 38" stroke="#292524" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4 text-center ${aspectClass} ${className}`}
    >
      <span className="font-editorial text-sm font-semibold text-slate-700">{article.categoryLabel}</span>
      <span className="mt-1 line-clamp-2 text-xs text-slate-500">{article.title}</span>
    </div>
  );
}
