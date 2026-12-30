import type {ArticleComment, NewsArticle, NewsCategoryId, PortalResponse} from '../types/news.ts';

export const ARTICLES: NewsArticle[] = [
  {
    id: 'national-politics-equation',
    slug: 'national-politics-new-equation',
    category: 'bangladesh',
    categoryLabel: 'বাংলাদেশ',
    subTag: 'বাংলাদেশ',
    title: 'জাতীয় রাজনীতিতে নতুন সমীকরণ, গুরুত্বপূর্ণ সিদ্ধান্তের অপেক্ষা',
    deck: 'সংস্কার প্রস্তাবনা, নির্বাচনী রোডম্যাপ এবং সর্বদলীয় সংলাপকে ঘিরে রাজধানী ঢাকার রাজনৈতিক অঙ্গনে নতুন মেরুকরণ স্পষ্ট হচ্ছে।',
    author: 'তানভীর আহমেদ',
    authorRole: 'প্রধান রাজনৈতিক প্রতিবেদক',
    publishedAgo: '২ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৪ মিনিট পাঠ',
    imageUrl: './src/assets/images/hero_parliament_1797608238208.jpg',
    visualType: 'photo',
    isHero: true,
    highlights: [
      'সংবিধান ও নির্বাচন কমিশন সংস্কার নিয়ে চলতি সপ্তাহেই চূড়ান্ত খসড়া প্রকাশের সম্ভাবনা।',
      'প্রধান রাজনৈতিক দলগুলোর সঙ্গে দ্বিতীয় দফা মতবিনিময় সভা আগামী সোমবার।',
      'অর্থনৈতিক স্থিতিশীলতা ও প্রশাসনিক জবাবদিহি নিশ্চিত করতে নতুন টাস্কফোর্স গঠন।',
    ],
    body: [
      'দেশের রাজনৈতিক অঙ্গনে আগামী কয়েক সপ্তাহ অত্যন্ত তাৎপর্যপূর্ণ হতে যাচ্ছে। রাষ্ট্র সংস্কারের মৌলিক কাঠামো, প্রশাসনিক বিকেন্দ্রীকরণ এবং আগামী জাতীয় নির্বাচনের সম্ভাব্য সময়সূচি নিয়ে নীতিনির্ধারক মহল ও প্রধান রাজনৈতিক দলগুলোর মধ্যে নিবিড় আলোচনা চলছে।',
      'জাতীয় সংসদ ভবন কেন্দ্রিক নীতিনির্ধারণী বৈঠকগুলোতে ইতোমধ্যে ছয়টি সংস্কার কমিশনের প্রাথমিক সুপারিশ পর্যালোচনা করা হয়েছে। সংশ্লিষ্ট সূত্রগুলো জানিয়েছে, জনগণের ভোটাধিকার সুসংহত করা এবং প্রাতিষ্ঠানিক ভারসাম্য ফিরিয়ে আনাই এই আলোচনার মূল লক্ষ্য।',
      'বিশ্লেষকদের মতে, রাজনৈতিক দলগুলোর মধ্যে ন্যূনতম ঐকমত্য প্রতিষ্ঠিত হলে দীর্ঘদিনের অচলাবস্থা কেটে যাবে এবং গণতান্ত্রিক উত্তরণের পথ আরও মসৃণ হবে। নাগরিক সমাজ ও অর্থনীতিবিদরাও দ্রুত একটি সুস্পষ্ট ও গ্রহণযোগ্য রূপরেখা ঘোষণার ওপর গুরুত্বারোপ করছেন।',
      'আগামী সপ্তাহের শুরুতেই প্রধান উপদেষ্টার কার্যালয় থেকে সংলাপের পরবর্তী ধাপ এবং সংস্কার বাস্তবায়নের সময়সীমা সম্পর্কে আনুষ্ঠানিক ঘোষণা আসতে পারে বলে আশা করা হচ্ছে।',
    ],
  },
  {
    id: 'interim-govt-timeline',
    slug: 'interim-govt-six-months-timeline',
    category: 'bangladesh',
    categoryLabel: 'রাজনীতি',
    subTag: 'রাজনীতি',
    title: 'অন্তর্বর্তী সরকারের আরও ছয় মাস সময় চায় প্রধান উপদেষ্টা',
    deck: 'প্রাতিষ্ঠানিক সংস্কার ও ভোটার তালিকা হালনাগাদ সম্পন্ন করতে যৌক্তিক সময়সীমা নিয়ে রাজনৈতিক দলগুলোর সঙ্গে আলোচনা।',
    author: 'সাব্বির মাহমুদ',
    authorRole: 'জ্যেষ্ঠ প্রতিবেদক',
    publishedAgo: '৩ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৩ মিনিট পাঠ',
    visualType: 'press-briefing',
    isSecondaryLead: true,
    highlights: [
      'বিচার বিভাগ ও পুলিশ প্রশাসনের কাঠামোগত সংস্কার কাজ চলমান।',
      'স্বচ্ছ ভোটার তালিকা ও প্রবাসী ভোটার নিবন্ধন আধুনিকায়ন।',
    ],
    body: [
      'রাষ্ট্রীয় গুরুত্বপূর্ণ প্রতিষ্ঠানগুলোর মৌলিক সংস্কার কাজ টেকসই করতে অন্তর্বর্তী সরকারের মেয়াদ ও পরবর্তী নির্বাচনী প্রক্রিয়া নিয়ে নতুন প্রস্তাবনা তুলে ধরা হয়েছে। প্রধান উপদেষ্টার কার্যালয়ে অনুষ্ঠিত এক জরুরি সংবাদ ব্রিফিংয়ে এই অবস্থানের কথা জানানো হয়।',
      'ব্রিফিংয়ে উল্লেখ করা হয়, অর্থনৈতিক খাতের শৃঙ্খলা ফিরিয়ে আনা, ব্যাংকিং খাতে সুশাসন প্রতিষ্ঠা এবং একটি অবাধ ও নিরপেক্ষ নির্বাচনের পরিবেশ তৈরির জন্য চলমান প্রকল্পগুলো শেষ করা জরুরি। এ লক্ষ্যে অতিরিক্ত ছয় মাস সময় প্রয়োজনের বিষয়টি সংশ্লিষ্ট মহলের সামনে উপস্থাপন করা হয়েছে।',
      'রাজনৈতিক পর্যবেক্ষকরা মনে করছেন, সুস্পষ্ট কর্মপরিকল্পনা ও সময়বদ্ধ রোডম্যাপ প্রকাশ করা হলে সব পক্ষের আস্থা আরও দৃঢ় হবে।',
    ],
  },
  {
    id: 'trade-export-growth',
    slug: 'trade-new-export-prospects',
    category: 'economy',
    categoryLabel: 'অর্থনীতি',
    subTag: 'অর্থনীতি',
    title: 'বাণিজ্যে নতুন সম্ভাবনা, রপ্তানি বাড়বে বিশ্ববাজারে',
    deck: 'চট্টগ্রাম ও মোংলা বন্দরের আধুনিকায়ন এবং ইউরোপ-এশিয়ার নতুন বাজারে তৈরি পোশাকের পাশাপাশি তথ্যপ্রযুক্তি ও চামড়াজাত পণ্যের চাহিদা বাড়ছে।',
    author: 'ফারজানা ইয়াসমিন',
    authorRole: 'অর্থনীতি সম্পাদক',
    publishedAgo: '৪ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৪ মিনিট পাঠ',
    imageUrl: './src/assets/images/port_cargo_ship_1797608240040.jpg',
    visualType: 'photo',
    isSecondaryLead: true,
    highlights: [
      'চলতি অর্থবছরের প্রথম পাঁচ মাসে রপ্তানি আয় ১২ শতাংশ বৃদ্ধি পেয়েছে।',
      'নন-ট্রেডিশনাল বাজারে ওষুধ, সিরামিক ও প্রক্রিয়াজাত খাদ্যের নতুন ক্রয়াদেশ।',
    ],
    body: [
      'বৈশ্বিক সরবরাহ শৃঙ্খলে পরিবর্তনের ফলে বাংলাদেশের রপ্তানি বাণিজ্যে নতুন আশার সঞ্চার হয়েছে। বিশেষ করে চট্টগ্রাম বন্দর থেকে সরাসরি ইউরোপীয় বন্দরগুলোতে কনটেইনার জাহাজ চলাচলের সময় কমে আসায় বিদেশি ক্রেতাদের আগ্রহ উল্লেখযোগ্য হারে বেড়েছে।',
      'রপ্তানি উন্নয়ন ব্যুরোর সর্বশেষ পরিসংখ্যান অনুযায়ী, তৈরি পোশাকের পাশাপাশি লাইট ইঞ্জিনিয়ারিং, চামড়াজাত পণ্য এবং সফটওয়্যার খাত থেকেও বৈদেশিক মুদ্রা আয় বাড়ছে। ব্যবসায়ীরা বলছেন, জ্বালানি সরবরাহ স্থিতিশীল রাখা গেলে আগামী প্রান্তিকে রপ্তানি প্রবৃদ্ধি আরও ত্বরান্বিত হবে।',
      'অর্থনীতিবিদরা বন্দর সক্ষমতা বৃদ্ধি, শুল্ক প্রক্রিয়ার ডিজিটালাইজেশন এবং আঞ্চলিক বাণিজ্য চুক্তি দ্রুত সম্পাদনের ওপর জোর দিয়েছেন।',
    ],
  },
  {
    id: 'bangladesh-asia-cup-focus',
    slug: 'bangladesh-eyes-asia-cup',
    category: 'sports',
    categoryLabel: 'খেলাধুলা',
    subTag: 'খেলাধুলা',
    title: 'বাংলাদেশের চোখ এখন এশিয়া কাপ',
    deck: 'তরুণ পেস আক্রমণ ও অভিজ্ঞ মিডল অর্ডারের সমন্বয়ে এবারের আসরে শিরোপার লড়াইয়ে নামতে প্রস্তুত টাইগাররা।',
    author: 'রাশেদুল ইসলাম',
    authorRole: 'ক্রীড়া প্রতিবেদক',
    publishedAgo: '৫ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৩ মিনিট পাঠ',
    imageUrl: './src/assets/images/cricket_team_huddle_1797608239923.jpg',
    visualType: 'photo',
    isSecondaryLead: true,
    highlights: [
      'মিরপুর শের-ই-বাংলা স্টেডিয়ামে দুই সপ্তাহের নিবিড় কন্ডিশনিং ক্যাম্প সম্পন্ন।',
      'টপ অর্ডারে আক্রমণাত্মক ব্যাটিং ও ডেথ ওভারে ইয়র্কার অনুশীলনে বিশেষ জোর।',
    ],
    body: [
      'আসন্ন এশিয়া কাপকে সামনে রেখে বাংলাদেশ জাতীয় ক্রিকেট দলের প্রস্তুতি এখন চূড়ান্ত পর্যায়ে। প্রধান কোচ ও টিম ম্যানেজমেন্টের তত্ত্বাবধানে খেলোয়াড়রা ব্যাটিং, বোলিং ও ফিল্ডিংয়ের সূক্ষ্ম দিকগুলো নিয়ে কাজ করছেন।',
      'দলের অধিনায়ক সংবাদ সম্মেলনে জানিয়েছেন, সাম্প্রতিক সিরিজগুলোর ধারাবাহিকতা ধরে রেখেই তারা এশিয়া কাপে মাঠে নামতে চান। বিশেষ করে পাওয়ার প্লেতে দ্রুত রান তোলা এবং স্পিন বোলিংয়ে বৈচিত্র্য আনার ওপর গুরুত্ব দেওয়া হয়েছে।',
      'সমর্থকদের প্রত্যাশা, এবারের আসরে দলীয় সমন্বয় ও মানসিক দৃঢ়তা বাংলাদেশকে নতুন উচ্চতায় নিয়ে যাবে।',
    ],
  },
  {
    id: 'dhaka-traffic-masterplan',
    slug: 'dhaka-traffic-reduction-plan',
    category: 'bangladesh',
    categoryLabel: 'বাংলাদেশ',
    subTag: 'ঢাকা',
    title: 'রাজধানীতে যানজট নিরসনে নতুন পরিকল্পনা',
    deck: 'মেট্রোরেল, এলিভেটেড এক্সপ্রেসওয়ে এবং স্মার্ট ট্রাফিক সিগন্যাল সমন্বয়ের মাধ্যমে ঢাকার সড়ক ব্যবস্থাপনায় বড় পরিবর্তন আসছে।',
    author: 'মেহেদী হাসান',
    authorRole: 'নগর প্রতিবেদক',
    publishedAgo: '৩ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৪ মিনিট পাঠ',
    imageUrl: './src/assets/images/dhaka_monument_skyline_1797608241005.jpg',
    visualType: 'photo',
    highlights: [
      'রাজধানীর ৪২টি ব্যস্ত মোড়ে স্বয়ংক্রিয় সিগন্যাল ও এআই ক্যামেরা স্থাপন।',
      'গণপরিবহনে অভিন্ন রুট ও ই-টিকিটিং ব্যবস্থা চালু হচ্ছে জানুয়ারিতে।',
    ],
    body: [
      'মেগাসিটি ঢাকার দীর্ঘদিনের যানজট সমস্যা লাঘবে সমন্বিত পরিবহন মহাপরিকল্পনা বাস্তবায়নের উদ্যোগ নিয়েছে ঢাকা পরিবহন সমন্বয় কর্তৃপক্ষ। এর অংশ হিসেবে বাস রুট রেশনালাইজেশন এবং মেট্রোরেল স্টেশনগুলোর সঙ্গে ফিডার বাস সার্ভিস যুক্ত করা হচ্ছে।',
      'নগর পরিকল্পনাবিদদের মতে, শুধু ফ্লাইওভার নির্মাণ করে যানজট কমানো সম্ভব নয়; বরং নিরাপদ ফুটপাত, পৃথক সাইকেল লেন এবং আধুনিক গণপরিবহন নেটওয়ার্ক গড়ে তোলাই সবচেয়ে কার্যকর সমাধান।',
      'নতুন পরিকল্পনায় শহরের গুরুত্বপূর্ণ মোড়গুলোতে রিকশা ও যান্ত্রিক যানবাহনের পৃথক লেন নিশ্চিত করার কথাও বলা হয়েছে।',
    ],
  },
  {
    id: 'world-politics-tensions',
    slug: 'world-politics-new-tension',
    category: 'international',
    categoryLabel: 'আন্তর্জাতিক',
    subTag: 'আন্তর্জাতিক',
    title: 'বিশ্ব রাজনীতিতে নতুন উত্তেজনা',
    deck: 'জাতিসংঘের নিরাপত্তা পরিষদে কূটনৈতিক টানাপোড়েন ও বৈশ্বিক বাণিজ্য করিডোর ঘিরে পরাশক্তিগুলোর অবস্থান নতুন আলোচনার জন্ম দিয়েছে।',
    author: 'নুসরাত জাহান',
    authorRole: 'আন্তর্জাতিক ডেস্ক',
    publishedAgo: '৪ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৪ মিনিট পাঠ',
    imageUrl: './src/assets/images/un_headquarters_flags_1797608239460.jpg',
    visualType: 'photo',
    highlights: [
      'আন্তর্জাতিক জলপথ ও জ্বালানি নিরাপত্তা নিয়ে বহুপাক্ষিক সম্মেলনের আহ্বান।',
      'বৈশ্বিক দক্ষিণের দেশগুলো টেকসই শান্তি ও অর্থনৈতিক সহযোগিতার দাবি তুলেছে।',
    ],
    body: [
      'ভূ-রাজনৈতিক মেরুকরণ এবং একাধিক আঞ্চলিক সংকটকে কেন্দ্র করে জাতিসংঘ সদর দপ্তরে কূটনৈতিক তৎপরতা বেড়েছে। নিরাপত্তা পরিষদের সাম্প্রতিক অধিবেশনে বিশ্ব বাণিজ্যের নিরাপত্তা এবং মানবিক সহায়তা করিডোর সচল রাখার বিষয়ে তীব্র বিতর্ক হয়।',
      'আন্তর্জাতিক সম্পর্ক বিশ্লেষকরা মনে করেন, বহুপাক্ষিক কূটনীতিকে কার্যকর করতে না পারলে বৈশ্বিক মূল্যস্ফীতি ও খাদ্য নিরাপত্তা নতুন ঝুঁকির মুখে পড়তে পারে। উন্নয়নশীল দেশগুলো সংলাপ ও শান্তিপূর্ণ সমাধানের পক্ষে জোরালো অবস্থান নিয়েছে।',
    ],
  },
  {
    id: 'video-todays-top-news',
    slug: 'video-todays-main-bulletin',
    category: 'video',
    categoryLabel: 'ভিডিও',
    subTag: 'সংবাদ বুলেটিন',
    title: 'আজকের প্রধান সংবাদ',
    deck: 'দুপুর ও সন্ধ্যার শীর্ষ খবর: জাতীয় রাজনীতির নতুন সমীকরণ, মেট্রোরেল সম্প্রসারণ এবং এশিয়া কাপের প্রস্তুতি নিয়ে বিশেষ ভিডিও প্রতিবেদন।',
    author: 'পূর্বাভাস স্টুডিও',
    authorRole: 'মাল্টিমিডিয়া ডেস্ক',
    publishedAgo: '১ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৬ মিনিট ভিডিও',
    visualType: 'video-studio',
    videoDuration: '০৬:২৪',
    videoSummary:
      'আজকের সংবাদ বুলেটিনে থাকছে সংসদ ভবন কেন্দ্রিক রাজনৈতিক সংলাপের সর্বশেষ আপডেট, রপ্তানি বাণিজ্যে বন্দর সক্ষমতার চিত্র এবং ঢাকার যানজট নিরসনে নতুন ট্রাফিক পরিকল্পনার বিশ্লেষণ।',
    highlights: [
      '০০:০০ — শীর্ষ সংবাদ শিরোনাম ও দিনের মূল আলোচনা',
      '০২:১০ — রপ্তানি বাজারে নতুন সম্ভাবনা ও ব্যবসায়ীদের প্রতিক্রিয়া',
      '০৪:১৫ — এশিয়া কাপের আগে টাইগারদের অনুশীলন ক্যাম্প',
    ],
    body: [
      'পূর্বাভাস মাল্টিমিডিয়া স্টুডিও থেকে প্রচারিত আজকের প্রধান সংবাদ বুলেটিনে দেশ ও বিদেশের গুরুত্বপূর্ণ ঘটনাপ্রবাহের সারসংক্ষেপ তুলে ধরা হয়েছে।',
      'প্রতিবেদনে মাঠ পর্যায়ের সংবাদদাতাদের সরাসরি তথ্য ও বিশেষজ্ঞদের বিশ্লেষণ যুক্ত করা হয়েছে।',
    ],
  },
  {
    id: 'sports-asia-cup-victory',
    slug: 'asia-cup-bangladesh-great-win',
    category: 'sports',
    categoryLabel: 'খেলাধুলা',
    subTag: 'ক্রিকেট',
    title: 'এশিয়া কাপ বাংলাদেশের দারুণ জয়',
    deck: 'শুরুতে উইকেট হারালেও দুর্দান্ত জুটি ও নিয়ন্ত্রিত বোলিংয়ে প্রতিপক্ষকে হারিয়ে আত্মবিশ্বাসী সূচনা পেল বাংলাদেশ দল।',
    author: 'রাশেদুল ইসলাম',
    authorRole: 'ক্রীড়া প্রতিবেদক',
    publishedAgo: '৫ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৩ মিনিট পাঠ',
    imageUrl: './src/assets/images/cricket_team_huddle_1797608239923.jpg',
    visualType: 'photo',
    body: [
      'টানটান উত্তেজনার ম্যাচে অলরাউন্ড নৈপুণ্যে বড় জয় তুলে নিয়েছে বাংলাদেশ। মিডল অর্ডারে দায়িত্বশীল ব্যাটিং এবং শেষ দশ ওভারে পেসারদের নিখুঁত লাইন-লেন্থ ম্যাচের মোড় ঘুরিয়ে দেয়।',
      'ম্যাচ শেষে অধিনায়ক দলের বোলিং ইউনিটের প্রশংসা করে বলেন, পরিকল্পনা অনুযায়ী বোলিং করতে পারাই জয়ের মূল চাবিকাঠি ছিল।',
    ],
  },
  {
    id: 'entertainment-priyanka-cinema',
    slug: 'priyanka-new-cinema-jannat',
    category: 'entertainment',
    categoryLabel: 'বিনোদন',
    subTag: 'চলচ্চিত্র',
    title: 'নতুন সিনেমায় জান্নাতের পর্দায় প্রিয়াঙ্কা',
    deck: 'গল্পনির্ভর ও নান্দনিক নির্মাণের নতুন পূর্ণদৈর্ঘ্য চলচ্চিত্রে ভিন্নধারার চরিত্রে দর্শকদের সামনে আসছেন অভিনেত্রী প্রিয়াঙ্কা।',
    author: 'আরিফা সুলতানা',
    authorRole: 'বিনোদন প্রতিবেদক',
    publishedAgo: '৬ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৩ মিনিট পাঠ',
    visualType: 'cinema',
    highlights: [
      'আগামী ঈদুল ফিতরে দেশের ৩৫টি প্রেক্ষাগৃহে মুক্তি পাবে চলচ্চিত্রটি।',
      'সিনেমার আবহসংগীত ও চিত্রগ্রহণে কাজ করেছেন আন্তর্জাতিক মানের কলাকুশলীরা।',
    ],
    body: [
      'দীর্ঘ বিরতির পর সম্পূর্ণ ভিন্নধর্মী একটি গল্প নিয়ে বড় পর্দায় ফিরছেন জনপ্রিয় অভিনেত্রী প্রিয়াঙ্কা। ‘জান্নাতের পর্দা’ শিরোনামের এই চলচ্চিত্রটি গ্রামীণ ও নাগরিক জীবনের সূক্ষ্ম টানাপোড়েনকে কেন্দ্র করে নির্মিত হয়েছে।',
      'নির্মাতা জানিয়েছেন, দর্শকদের জন্য সুস্থ ও রুচিশীল বিনোদন উপহার দেওয়াই তাদের লক্ষ্য। ইতোমধ্যে প্রকাশিত ছবির প্রথম টিজার সামাজিক যোগাযোগমাধ্যমে ব্যাপক প্রশংসা কুড়িয়েছে।',
    ],
  },
  {
    id: 'literature-books-change-life',
    slug: 'books-transform-life-literature',
    category: 'literature',
    categoryLabel: 'সাহিত্য',
    subTag: 'বই ও পাঠাভ্যাস',
    title: 'বইপত্রে বদলে যাক জীবন',
    deck: 'ডিজিটাল আসক্তির যুগে তরুণ প্রজন্মের মাঝে পাঠাগার আন্দোলন এবং গভীর পাঠাভ্যাস কীভাবে চিন্তার জগৎ প্রসারিত করছে।',
    author: 'অধ্যাপক শামসুল আলম',
    authorRole: 'সাহিত্য সম্পাদক',
    publishedAgo: '৭ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৫ মিনিট পাঠ',
    visualType: 'literature',
    highlights: [
      'দেশজুড়ে পাড়া-মহল্লায় নতুন ২০০টি কমিউনিটি পাঠাগার গড়ে উঠেছে।',
      'আসন্ন বইমেলায় তরুণ লেখকদের মৌলিক গবেষণাধর্মী বইয়ের সংখ্যা বাড়ছে।',
    ],
    body: [
      'একটি ভালো বই মানুষের চিন্তার পরিধি যেমন প্রসারিত করে, তেমনি সমাজকে মানবিক ও সহনশীল করে তোলে। বর্তমান সময়ের দ্রুতগতির ডিজিটাল স্ক্রলিংয়ের ভিড়েও ছাপা বইয়ের আবেদন ও গভীরতা একটুও কমেনি।',
      'ঢাকা ও বিভাগীয় শহরগুলোর পাশাপাশি মফস্বল পর্যায়েও তরুণদের উদ্যোগে পাঠচক্র ও ভ্রাম্যমাণ গ্রন্থাগার জনপ্রিয় হয়ে উঠছে। প্রতি সপ্তাহে নিয়মিত পাঠ-আসরে ইতিহাস, দর্শন ও কথাসাহিত্য নিয়ে আলোচনা হচ্ছে।',
      'সাহিত্যিকদের মতে, শৈশব থেকেই শিশুদের হাতে আনন্দদায়ক গল্প ও বিজ্ঞানভিত্তিক বই তুলে দিলে একটি জ্ঞানভিত্তিক সমাজ বিনির্মাণ সহজ হবে।',
    ],
  },
  {
    id: 'opinion-democratic-transition',
    slug: 'opinion-participation-in-democracy',
    category: 'opinion',
    categoryLabel: 'মতামত',
    subTag: 'সম্পাদকীয়',
    title: 'গণতন্ত্রের উত্তরণে সবার অংশগ্রহণ অপরিহার্য',
    deck: 'টেকসই গণতান্ত্রিক রাষ্ট্র গঠনে কেবল নির্বাচনই যথেষ্ট নয়; নাগরিক অংশগ্রহণ, মতপ্রকাশের স্বাধীনতা ও প্রাতিষ্ঠানিক জবাবদিহি অপরিহার্য।',
    author: 'ড. মাহমুদিল আহসান',
    authorRole: 'সম্পাদকীয় কলামিস্ট',
    publishedAgo: '৬ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৫ মিনিট পাঠ',
    visualType: 'editorial-quote',
    quoteAuthor: 'ড. মাহমুদিল আহসান',
    quoteRole: 'সম্পাদকীয়',
    body: [
      'একটি রাষ্ট্রের প্রকৃত শক্তি নিহিত থাকে তার নাগরিকদের সচেতন অংশগ্রহণে। গণতান্ত্রিক উত্তরণের প্রতিটি পর্বে যদি সমাজের সব শ্রেণি-পেশার মানুষের কণ্ঠস্বর প্রতিফলিত না হয়, তবে সেই কাঠামো দীর্ঘমেয়াদে স্থায়িত্ব পায় না।',
      'অতীতের অভিজ্ঞতা থেকে শিক্ষা নিয়ে আমাদের এমন এক রাজনৈতিক সংস্কৃতি গড়ে তুলতে হবে যেখানে ভিন্নমতের প্রতি শ্রদ্ধা, আইনের শাসন এবং স্বচ্ছ নির্বাচন ব্যবস্থা চিরস্থায়ী রূপ লাভ করবে।',
      'তরুণ সমাজের আকাঙ্ক্ষা ও প্রবীণদের প্রজ্ঞার সমন্বয়েই একটি সমৃদ্ধ ও ন্যায়ভিত্তিক বাংলাদেশ গড়ে তোলা সম্ভব।',
    ],
  },
  {
    id: 'latest-metro-rail-station',
    slug: 'dhaka-new-metrorail-station',
    category: 'latest',
    categoryLabel: 'সর্বশেষ সংবাদ',
    subTag: 'নাগরিক সেবা',
    title: 'ঢাকায় নতুন মেট্রোরেল স্টেশনের উদ্বোধন',
    deck: 'যাত্রীদের যাতায়াত আরও সহজ করতে এমআরটি লাইনের নতুন একটি স্টেশন আজ সকাল থেকে আনুষ্ঠানিকভাবে চালু হয়েছে।',
    author: 'নগর ডেস্ক',
    authorRole: 'পূর্বাভাস প্রতিনিধি',
    publishedAgo: '১ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '২ মিনিট পাঠ',
    isLatest: true,
    body: [
      'রাজধানীবাসীর দীর্ঘ প্রতীক্ষার অবসান ঘটিয়ে আজ সকাল ৮টা থেকে নতুন মেট্রোরেল স্টেশনে যাত্রী ওঠানামা শুরু হয়েছে। আধুনিক লিফট, এসকেলেটর এবং ডিজিটাল র‍্যাপিড পাস রিচার্জ বুথ থাকায় যাত্রীরা স্বাচ্ছন্দ্যে ভ্রমণ করতে পারছেন।',
      'কর্তৃপক্ষ জানিয়েছে, নতুন স্টেশনটি চালু হওয়ায় আশপাশের সড়কে যানবাহনের চাপ প্রায় ২০ শতাংশ কমে আসবে।',
    ],
  },
  {
    id: 'latest-northern-flood-improvement',
    slug: 'northern-flood-situation-improves',
    category: 'latest',
    categoryLabel: 'সর্বশেষ সংবাদ',
    subTag: 'সারাদেশ',
    title: 'উত্তরাঞ্চলে বন্যা পরিস্থিতির উন্নতি',
    deck: 'উজানের ঢল কমে আসায় তিস্তা ও ধরলা অববাহিকার নিম্নাঞ্চল থেকে পানি নামতে শুরু করেছে, স্বাভাবিক হচ্ছে জনজীবন।',
    author: 'আঞ্চলিক ডেস্ক',
    authorRole: 'পূর্বাভাস প্রতিনিধি',
    publishedAgo: '২ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '২ মিনিট পাঠ',
    isLatest: true,
    body: [
      'উত্তরাঞ্চলের প্রধান নদীগুলোর পানি বিপৎসীমার নিচে নেমে আসায় বন্যা পরিস্থিতির উল্লেখযোগ্য উন্নতি হয়েছে। আশ্রয়কেন্দ্র থেকে মানুষ নিজ নিজ বাড়িতে ফিরতে শুরু করেছেন।',
      'কৃষি সম্প্রসারণ অধিদপ্তর ক্ষতিগ্রস্ত কৃষকদের মাঝে শীতকালীন সবজির বীজ ও সার বিতরণের প্রস্তুতি নিয়েছে।',
    ],
  },
  {
    id: 'latest-education-budget-allocation',
    slug: 'major-allocation-in-education-sector',
    category: 'education',
    categoryLabel: 'শিক্ষা',
    subTag: 'শিক্ষা',
    title: 'শিক্ষা খাতে বড় বরাদ্দ',
    deck: 'গবেষণাগার আধুনিকায়ন, কারিগরি শিক্ষা সম্প্রসারণ এবং শিক্ষকদের প্রশিক্ষণের জন্য বিশেষ উন্নয়ন তহবিল অনুমোদন।',
    author: 'শিক্ষা ডেস্ক',
    authorRole: 'পূর্বাভাস প্রতিনিধি',
    publishedAgo: '৩ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৩ মিনিট পাঠ',
    isLatest: true,
    body: [
      'মাধ্যমিক ও উচ্চশিক্ষা খাতে গুণগত মানোন্নয়নের লক্ষ্যে নতুন অর্থনৈতিক প্যাকেজ অনুমোদন দেওয়া হয়েছে। এর আওতায় দেশের প্রতিটি জেলায় আধুনিক বিজ্ঞান গবেষণাগার ও ডিজিটাল লাইব্রেরি স্থাপন করা হবে।',
      'সংশ্লিষ্টরা মনে করছেন, কারিগরি ও বৃত্তিমূলক শিক্ষায় এই বিনিয়োগ তরুণদের কর্মসংস্থানে বড় ভূমিকা রাখবে।',
    ],
  },
  {
    id: 'latest-stock-market-upward',
    slug: 'stock-market-index-rises',
    category: 'latest',
    categoryLabel: 'সর্বশেষ সংবাদ',
    subTag: 'পুঁজিবাজার',
    title: 'শেয়ারবাজারে সূচক ঊর্ধ্বমুখী',
    deck: 'ব্যাংক, জ্বালানি ও ওষুধ খাতের শেয়ারের চাহিদা বাড়ায় ঢাকা স্টক এক্সচেঞ্জের প্রধান সূচকে ইতিবাচক ধারা ফিরেছে।',
    author: 'বাণিজ্য ডেস্ক',
    authorRole: 'পূর্বাভাস প্রতিনিধি',
    publishedAgo: '৪ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '২ মিনিট পাঠ',
    isLatest: true,
    body: [
      'সপ্তাহের শেষ কার্যদিবসে ঢাকা ও চট্টগ্রাম স্টক এক্সচেঞ্জে লেনদেন বৃদ্ধির পাশাপাশি প্রধান মূল্যসূচক ঊর্ধ্বমুখী অবস্থানে বন্ধ হয়েছে।',
      'বাজার সংশ্লিষ্টরা বলছেন, প্রাতিষ্ঠানিক বিনিয়োগকারীদের সক্রিয় অংশগ্রহণ এবং তালিকাভুক্ত কোম্পানিগুলোর ভালো লভ্যাংশ ঘোষণায় সাধারণ বিনিয়োগকারীদের আস্থা বাড়ছে।',
    ],
  },
  {
    id: 'tech-digital-services-ai',
    slug: 'digital-services-and-ai-initiative',
    category: 'technology',
    categoryLabel: 'প্রযুক্তি',
    subTag: 'তথ্যপ্রযুক্তি',
    title: 'ডিজিটাল সেবা ও কৃত্রিম বুদ্ধিমত্তায় নতুন উদ্যোগ',
    deck: 'নাগরিক সেবা সহজ করতে বাংলা ভাষাভিত্তিক এআই টুল, সাইবার নিরাপত্তা জোরদার এবং তরুণদের জন্য প্রযুক্তি প্রশিক্ষণ কর্মসূচি চালু হচ্ছে।',
    author: 'প্রযুক্তি ডেস্ক',
    authorRole: 'পূর্বাভাস প্রতিনিধি',
    publishedAgo: '৩ ঘণ্টা আগে',
    publishedDateBn: '২৬ ডিসেম্বর ২০২৬',
    readTimeBn: '৩ মিনিট পাঠ',
    visualType: 'press-briefing',
    highlights: [
      'সরকারি-বেসরকারি দপ্তরে বাংলা ভয়েস ও ডকুমেন্ট অটোমেশন চালুর প্রস্তুতি।',
      'তরুণ সফটওয়্যার প্রকৌশলীদের জন্য ক্লাউড ও সাইবার নিরাপত্তা বৃত্তি ঘোষণা।',
    ],
    body: [
      'দেশের তথ্যপ্রযুক্তি খাতে নতুন গতি আনতে বাংলা ভাষাভিত্তিক কৃত্রিম বুদ্ধিমত্তা ও আধুনিক ডিজিটাল অবকাঠামো উন্নয়নের উদ্যোগ নেওয়া হয়েছে। এর ফলে শিক্ষা, স্বাস্থ্য ও নাগরিক সেবাগুলো আরও দ্রুত ও সহজলভ্য হবে বলে আশা করা হচ্ছে।',
      'প্রযুক্তি বিশেষজ্ঞদের মতে, দক্ষ জনশক্তি তৈরি এবং নিরাপদ ডেটা ব্যবস্থাপনা নিশ্চিত করা গেলে আগামী কয়েক বছরে আন্তর্জাতিক বাজারে বাংলাদেশের সফটওয়্যার ও আইটি রপ্তানি উল্লেখযোগ্য হারে বৃদ্ধি পাবে।',
    ],
  },
  {
    id: 'intl-climate-summit-deal',
    slug: 'intl-climate-summit-financing-deal',
    category: 'international',
    categoryLabel: 'আন্তর্জাতিক',
    subTag: 'জলবায়ু',
    title: 'বৈশ্বিক জলবায়ু সম্মেলনে নতুন অর্থায়ন চুক্তি',
    deck: 'উন্নয়নশীল দেশগুলোর জলবায়ু অভিযোজন ও নবায়নযোগ্য জ্বালানি প্রকল্পে তহবিল বাড়াতে ঐকমত্যে পৌঁছেছেন বিশ্বনেতারা।',
    author: 'আন্তর্জাতিক ডেস্ক',
    authorRole: 'বৈদেশিক প্রতিবেদক',
    publishedAgo: '৪ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৩ মিনিট পাঠ',
    visualType: 'photo',
    imageUrl: './src/assets/images/un_headquarters_flags_1797608239460.jpg',
    body: [
      'জাতিসংঘের তত্ত্বাবধানে অনুষ্ঠিত বৈশ্বিক জলবায়ু সম্মেলনে জলবায়ু ঝুঁকিপূর্ণ দেশগুলোর জন্য নতুন অর্থায়ন কাঠামো অনুমোদন করা হয়েছে। চুক্তি অনুযায়ী আগামী পাঁচ বছরে নবায়নযোগ্য জ্বালানি ও উপকূলীয় সুরক্ষায় অনুদান উল্লেখযোগ্য হারে বাড়ানো হবে।',
      'বাংলাদেশসহ দক্ষিণ এশিয়ার দেশগুলো এই তহবিল থেকে দ্রুত ও সহজ শর্তে অর্থ ছাড়ের ওপর গুরুত্বারোপ করেছে।',
    ],
  },
  {
    id: 'entertainment-theatre-festival-dhaka',
    slug: 'entertainment-dhaka-theatre-festival',
    category: 'entertainment',
    categoryLabel: 'বিনোদন',
    subTag: 'মঞ্চনাটক',
    title: 'শিল্পকলায় শুরু হচ্ছে সপ্তাহব্যাপী নাট্যোৎসব',
    deck: 'দেশের বিভিন্ন নাট্যদলের পাশাপাশি বিদেশি শিল্পীদের পরিবেশনাও থাকছে এবারের উৎসবে।',
    author: 'বিনোদন ডেস্ক',
    authorRole: 'সংস্কৃতি প্রতিবেদক',
    publishedAgo: '৫ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '২ মিনিট পাঠ',
    visualType: 'cinema',
    body: [
      'বাংলাদেশ শিল্পকলা একাডেমির জাতীয় নাট্যশালায় আগামী শুক্রবার থেকে শুরু হচ্ছে সপ্তাহব্যাপী আন্তর্জাতিক নাট্যোৎসব। এতে ঢাকা ও চট্টগ্রামের ১২টি নাট্যদলের নতুন প্রযোজনা মঞ্চস্থ হবে।',
      'উৎসবের পাশাপাশি তরুণ নাট্যকর্মীদের জন্য অভিনয় ও মঞ্চসজ্জা বিষয়ক বিশেষ কর্মশালার আয়োজন করা হয়েছে।',
    ],
  },
  {
    id: 'literature-ekushey-bookfair-prep',
    slug: 'literature-book-fair-preparation',
    category: 'literature',
    categoryLabel: 'সাহিত্য',
    subTag: 'বইমেলা',
    title: 'বইমেলার প্রস্তুতি ও তরুণ লেখকদের নতুন প্রকাশনা',
    deck: 'এবারের মেলায় উপন্যাস, প্রবন্ধ ও অনুবাদ সাহিত্যের নতুন বই নিয়ে বাড়তি আগ্রহ দেখা যাচ্ছে পাঠকদের মধ্যে।',
    author: 'সাহিত্য ডেস্ক',
    authorRole: 'সাহিত্য সম্পাদক',
    publishedAgo: '৬ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৩ মিনিট পাঠ',
    visualType: 'literature',
    body: [
      'আসন্ন বইমেলাকে সামনে রেখে রাজধানীর প্রকাশনা প্রতিষ্ঠানগুলোতে চলছে শেষ মুহূর্তের প্রস্তুতি। নতুন প্রজন্মের লেখকদের মৌলিক গল্প ও গবেষণাধর্মী প্রবন্ধ এবারও পাঠকদের মনোযোগ কাড়বে বলে আশা করছেন প্রকাশকেরা।',
      'পাঠকদের সুবিধার্থে এবার ডিজিটাল ক্যাটালগ ও অনলাইন বুক ফাইন্ডার ব্যবস্থা আরও সহজ করা হচ্ছে।',
    ],
  },
  {
    id: 'economy-remittance-record',
    slug: 'economy-remittance-inflow-growth',
    category: 'economy',
    categoryLabel: 'অর্থনীতি',
    subTag: 'অর্থনীতি',
    title: 'রেমিট্যান্স প্রবাহে নতুন গতি, রিজার্ভে স্বস্তি',
    deck: 'বৈধ চ্যানেলে প্রবাসী আয় বাড়ায় বৈদেশিক মুদ্রার রিজার্ভ ও ডলারের বাজারে স্থিতিশীলতা ফিরে আসছে।',
    author: 'অর্থনীতি ডেস্ক',
    authorRole: 'অর্থনীতি প্রতিবেদক',
    publishedAgo: '৪ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৩ মিনিট পাঠ',
    visualType: 'photo',
    imageUrl: './src/assets/images/port_cargo_ship_1797608240040.jpg',
    body: [
      'সাম্প্রতিক মাসগুলোতে ব্যাংকিং চ্যানেলের মাধ্যমে প্রবাসী আয় উল্লেখযোগ্য হারে বৃদ্ধি পেয়েছে। এতে দেশের বৈদেশিক মুদ্রার রিজার্ভ শক্তিশালী হচ্ছে এবং আমদানি ব্যয় মেটানো সহজ হচ্ছে।',
      'অর্থনীতিবিদরা প্রবাসীদের জন্য ডিজিটাল রেমিট্যান্স সেবা আরও দ্রুত ও সাশ্রয়ী করার ওপর জোর দিয়েছেন।',
    ],
  },
  {
    id: 'education-university-research-grant',
    slug: 'education-university-research-funding',
    category: 'education',
    categoryLabel: 'শিক্ষা',
    subTag: 'উচ্চশিক্ষা',
    title: 'বিশ্ববিদ্যালয়ে গবেষণা অনুদান বাড়ানোর নতুন নীতিমালা',
    deck: 'বিজ্ঞান, প্রযুক্তি ও সামাজিক বিজ্ঞানে তরুণ গবেষকদের প্রকল্পে সরাসরি অর্থায়ন নিশ্চিত করার উদ্যোগ নিয়েছে ইউজিসি।',
    author: 'শিক্ষা ডেস্ক',
    authorRole: 'শিক্ষা প্রতিবেদক',
    publishedAgo: '৫ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৩ মিনিট পাঠ',
    visualType: 'literature',
    body: [
      'দেশের সরকারি ও বেসরকারি বিশ্ববিদ্যালয়ে মৌলিক গবেষণার মান বাড়াতে নতুন অনুদান নীতিমালা চূড়ান্ত করা হচ্ছে। এর ফলে আন্তর্জাতিক জার্নালে প্রকাশনা ও ল্যাব সুবিধা সম্প্রসারণের সুযোগ বাড়বে।',
      'শিক্ষাবিদরা বলছেন, মানসম্মত গবেষণা ছাড়া উচ্চশিক্ষার বৈশ্বিক র‍্যাংকিংয়ে এগিয়ে যাওয়া সম্ভব নয়।',
    ],
  },
  {
    id: 'tech-5g-rural-broadband',
    slug: 'tech-rural-broadband-expansion',
    category: 'technology',
    categoryLabel: 'প্রযুক্তি',
    subTag: 'টেলিকম',
    title: 'গ্রামীণ পর্যায়ে উচ্চগতির ব্রডব্যান্ড ইন্টারনেট সম্প্রসারণ',
    deck: 'উপজেলা ও ইউনিয়ন পর্যায়ে ফাইবার অপটিক সংযোগ জোরদার করে ফ্রিল্যান্সিং ও ডিজিটাল শিক্ষার সুযোগ বাড়ানো হচ্ছে।',
    author: 'প্রযুক্তি ডেস্ক',
    authorRole: 'প্রযুক্তি প্রতিবেদক',
    publishedAgo: '৪ ঘণ্টা আগে',
    publishedDateBn: '১৮ ডিসেম্বর ২০২৬',
    readTimeBn: '৩ মিনিট পাঠ',
    visualType: 'photo',
    imageUrl: './src/assets/images/dhaka_monument_skyline_1797608241005.jpg',
    body: [
      'দেশের প্রত্যন্ত অঞ্চলেও নির্বিঘ্ন উচ্চগতির ইন্টারনেট সেবা পৌঁছে দিতে নতুন ব্রডব্যান্ড সম্প্রসারণ প্রকল্পের কাজ দ্রুত এগিয়ে চলছে। এতে গ্রামীণ তরুণদের অনলাইন কর্মসংস্থান ও ই-কমার্স উদ্যোগ আরও গতিশীল হবে।',
      'সংশ্লিষ্ট কর্তৃপক্ষ জানিয়েছে, আগামী বছরের মধ্যে সব ইউনিয়ন পরিষদ ফাইবার নেটওয়ার্কের আওতায় আসবে।',
    ],
  },
];

export const DEFAULT_COMMENTS: Record<string, ArticleComment[]> = {
  'national-politics-equation': [
    {
      id: 'c-1',
      author: 'কামরুল হাসান',
      text: 'সংস্কার ও নির্বাচনের একটি স্পষ্ট রোডম্যাপ এখন সময়ের দাবি। সব দলের গঠনমূলক অংশগ্রহণ জরুরি।',
      createdAt: '১ ঘণ্টা আগে',
    },
  ],
  'opinion-democratic-transition': [
    {
      id: 'c-2',
      author: 'ফারহানা করিম',
      text: 'অত্যন্ত সময়োপযোগী সম্পাদকীয়। প্রাতিষ্ঠানিক জবাবদিহি ছাড়া গণতন্ত্র টেকসই হয় না।',
      createdAt: '৩ ঘণ্টা আগে',
    },
  ],
};

export function getBengaliDateBanner(): string {
  const bnDays = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  const bnMonths = [
    'জানুয়ারি',
    'ফেব্রুয়ারি',
    'মার্চ',
    'এপ্রিল',
    'মে',
    'জুন',
    'জুলাই',
    'আগস্ট',
    'সেপ্টেম্বর',
    'অক্টোবর',
    'নভেম্বর',
    'ডিসেম্বর',
  ];
  const bangabdaMonths = [
    'বৈশাখ',
    'জ্যৈষ্ঠ',
    'আষাঢ়',
    'শ্রাবণ',
    'ভাদ্র',
    'আশ্বিন',
    'কার্তিক',
    'অগ্রহায়ণ',
    'পৌষ',
    'মাঘ',
    'ফাল্গুন',
    'চৈত্র',
  ];
  const toBnDigits = (val: number | string) =>
    String(val).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

  const now = new Date();
  const gYear = now.getFullYear();
  const gMonth = now.getMonth();
  const gDate = now.getDate();

  const isBeforePohelaBoishakh = gMonth < 3 || (gMonth === 3 && gDate < 14);
  const startYear = isBeforePohelaBoishakh ? gYear - 1 : gYear;
  const bnYear = startYear - 593;

  // UTC midnight diff avoids DST off-by-one shifts
  const todayUtc = Date.UTC(gYear, gMonth, gDate);
  const boishakhStartUtc = Date.UTC(startYear, 3, 14);
  let daysElapsed = Math.floor((todayUtc - boishakhStartUtc) / 86_400_000);

  const falgunYear = startYear + 1;
  const isLeap = (falgunYear % 4 === 0 && falgunYear % 100 !== 0) || falgunYear % 400 === 0;
  const monthLengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, isLeap ? 30 : 29, 30];

  let bnMonthIndex = 0;
  while (bnMonthIndex < 11 && daysElapsed >= monthLengths[bnMonthIndex]) {
    daysElapsed -= monthLengths[bnMonthIndex];
    bnMonthIndex += 1;
  }
  const bnDay = daysElapsed + 1;

  const dayName = bnDays[now.getDay()];
  const dateNum = toBnDigits(gDate);
  const monthName = bnMonths[gMonth];
  const yearNum = toBnDigits(gYear);

  return `${dayName}, ${dateNum} ${monthName} ${yearNum} | ${toBnDigits(bnDay)} ${bangabdaMonths[bnMonthIndex]} ${toBnDigits(bnYear)}`;
}

export function buildPortalPayload(source: NewsArticle[] = ARTICLES): PortalResponse {
  const list = source.length > 0 ? source : ARTICLES;
  const find = (id: string) => list.find((a) => a.id === id) || list[0];
  const heroArticle = list.find((a) => a.isHero) || find('national-politics-equation');

  const secondaryCandidates = list.filter((a) => a.isSecondaryLead && a.id !== heroArticle.id);
  const secondaryLeads = (
    secondaryCandidates.length >= 3
      ? secondaryCandidates
      : [...secondaryCandidates, ...list.filter((a) => a.id !== heroArticle.id && !secondaryCandidates.some((s) => s.id === a.id))]
  ).slice(0, 3);

  const latestNews = list.filter((a) => a.isLatest);
  const pickByCategory = (cat: NewsArticle['category'], preferredId: string) =>
    list.find((a) => a.category === cat && a.id !== heroArticle.id) ||
    list.find((a) => a.category === cat) ||
    find(preferredId);

  return {
    dateTextBn: getBengaliDateBanner(),
    heroArticle,
    secondaryLeads,
    bangladeshLead: pickByCategory('bangladesh', 'dhaka-traffic-masterplan'),
    internationalLead: pickByCategory('international', 'world-politics-tensions'),
    videoBulletin: pickByCategory('video', 'video-todays-top-news'),
    latestNews: latestNews.length > 0 ? latestNews.slice(0, 6) : list.slice(0, 6),
    sportsLead: pickByCategory('sports', 'sports-asia-cup-victory'),
    entertainmentLead: pickByCategory('entertainment', 'entertainment-priyanka-cinema'),
    literatureLead: pickByCategory('literature', 'literature-books-change-life'),
    opinionLead: pickByCategory('opinion', 'opinion-democratic-transition'),
    allArticles: list,
  };
}

export function filterArticlesList(
  category: NewsCategoryId,
  queryText: string,
  source: NewsArticle[] = ARTICLES
): NewsArticle[] {
  const q = queryText.trim().toLowerCase();
  let filtered = source;
  if (category && category !== 'home') {
    filtered = filtered.filter((a) => a.category === category);
  }
  if (q) {
    filtered = filtered.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.deck.toLowerCase().includes(q) ||
        a.categoryLabel.toLowerCase().includes(q) ||
        a.subTag.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q)
    );
  }
  return filtered;
}

export function findArticleWithRelated(idOrSlug: string, source: NewsArticle[] = ARTICLES) {
  const article = source.find((a) => a.id === idOrSlug || a.slug === idOrSlug);
  if (!article) return null;

  const related = source.filter((a) => a.id !== article.id && a.category === article.category).slice(0, 3);
  const fallbackRelated =
    related.length < 3
      ? [...related, ...source.filter((a) => a.id !== article.id && !related.some((r) => r.id === a.id))].slice(0, 3)
      : related;

  return {article, related: fallbackRelated};
}
