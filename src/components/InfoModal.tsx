import {Bookmark, Trash2, X} from 'lucide-react';
import type {NewsArticle} from '../types/news';

export type InfoModalType = 'about' | 'contact' | 'advertise' | 'privacy' | 'bookmarks' | null;

interface InfoModalProps {
  modalType: InfoModalType;
  onClose: () => void;
  bookmarks: NewsArticle[];
  onSelectArticle: (id: string) => void;
  onRemoveBookmark: (id: string) => void;
}

const INFO_CONTENT: Record<Exclude<InfoModalType, 'bookmarks' | null>, {title: string; body: string[]}> = {
  about: {
    title: 'আমাদের সম্পর্কে — পূর্বাভাস',
    body: [
      '‘পূর্বাভাস’ বাংলাদেশের একটি আধুনিক, নিরপেক্ষ ও তথ্যনির্ভর অনলাইন সংবাদ পোর্টাল। "দেশ ও বিশ্ব বৃত্তান্ত মুহূর্তে মুহূর্তে" স্লোগানকে ধারণ করে আমরা জাতীয় রাজনীতি, অর্থনীতি, আন্তর্জাতিক, খেলাধুলা, বিনোদন ও সাহিত্যের বস্তুনিষ্ঠ সংবাদ প্রকাশ করি।',
      'ঢাকাসহ দেশের প্রতিটি জেলা এবং বিশ্বের গুরুত্বপূর্ণ শহরগুলোতে আমাদের সংবাদকর্মীরা সার্বক্ষণিক দায়িত্ব পালন করছেন।',
    ],
  },
  contact: {
    title: 'যোগাযোগ ও বার্তাকক্ষ',
    body: [
      'সম্পাদকীয় কার্যালয়: ৮৪ কারওয়ান বাজার, তেজগাঁও, ঢাকা-১২১৫, বাংলাদেশ।',
      'বার্তাকক্ষ ইমেইল: newsroom@purbabhas.com | ওয়েবসাইট: www.purbabhas.com',
      'যেকোনো সংবাদ তথ্য বা মতামতের জন্য আমাদের বার্তাকক্ষের সঙ্গে যোগাযোগ করতে পারেন।',
    ],
  },
  advertise: {
    title: 'বিজ্ঞাপন ও বাণিজ্যিক প্রচার',
    body: [
      'পূর্বাভাসের ডিজিটাল প্ল্যাটফর্মে আপনার ব্র্যান্ড, প্রতিষ্ঠান বা পণ্যের বিজ্ঞাপন প্রচারের জন্য আমাদের বাণিজ্যিক বিভাগের সঙ্গে যোগাযোগ করুন।',
      'হোমপেজ ব্যানার, স্পন্সরড কন্টেন্ট এবং বিশেষ ভিডিও বুলেটিন পার্টনারশিপের জন্য ইমেইল করুন: ads@purbabhas.com।',
    ],
  },
  privacy: {
    title: 'গোপনীয়তা নীতি',
    body: [
      'পাঠকদের ব্যক্তিগত তথ্যের নিরাপত্তা ও গোপনীয়তা রক্ষায় পূর্বাভাস অঙ্গীকারবদ্ধ। আমাদের সাইটে সংরক্ষিত সংবাদ তালিকা কেবল আপনার নিজস্ব ব্রাউজারেই সুরক্ষিত থাকে।',
      'মতামত বিভাগে প্রদত্ত নাম ও মন্তব্য কেবল নির্দিষ্ট সংবাদের আলোচনায় প্রদর্শিত হয়।',
    ],
  },
};

export function InfoModal({
  modalType,
  onClose,
  bookmarks,
  onSelectArticle,
  onRemoveBookmark,
}: InfoModalProps) {
  if (!modalType) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-md bg-white shadow-xl">
        <div className="flex items-center justify-between bg-[#0B3B68] px-5 py-3.5 text-white">
          <h3 className="font-editorial text-lg font-bold">
            {modalType === 'bookmarks'
              ? `সংরক্ষিত সংবাদ (${bookmarks.length})`
              : INFO_CONTENT[modalType].title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-white/90 hover:bg-white/15"
            aria-label="বন্ধ করুন"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-5">
          {modalType === 'bookmarks' ? (
            bookmarks.length === 0 ? (
              <div className="py-8 text-center">
                <Bookmark className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm text-slate-600">
                  আপনি এখনো কোনো সংবাদ সংরক্ষণ করেননি। যেকোনো সংবাদ পড়ার সময় ‘সংরক্ষণ’ বাটনে ক্লিক করুন।
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {bookmarks.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-3 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectArticle(item.id);
                      }}
                      className="text-left hover:text-[#0B3B68]"
                    >
                      <p className="font-editorial text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.categoryLabel} · {item.publishedAgo}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(item.id)}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700"
                      aria-label="তালিকা থেকে সরান"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-3 text-sm leading-relaxed text-slate-700">
              {INFO_CONTENT[modalType].body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          )}

          <div className="mt-5 flex justify-end border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded bg-[#0B3B68] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#092F54]"
            >
              ঠিক আছে
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
