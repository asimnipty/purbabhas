export type NewsCategoryId =
  | 'home'
  | 'bangladesh'
  | 'international'
  | 'economy'
  | 'sports'
  | 'entertainment'
  | 'literature'
  | 'education'
  | 'technology'
  | 'opinion'
  | 'video'
  | 'latest';

export interface ArticleComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface NewsArticle {
  id: string;
  slug: string;
  category: Exclude<NewsCategoryId, 'home'>;
  categoryLabel: string;
  subTag: string;
  title: string;
  deck: string;
  author: string;
  authorRole: string;
  publishedAgo: string;
  publishedDateBn: string;
  readTimeBn: string;
  imageUrl?: string;
  visualType?: 'photo' | 'press-briefing' | 'video-studio' | 'cinema' | 'literature' | 'editorial-quote';
  quoteAuthor?: string;
  quoteRole?: string;
  isHero?: boolean;
  isSecondaryLead?: boolean;
  isLatest?: boolean;
  videoDuration?: string;
  videoSummary?: string;
  youtubeUrl?: string;
  highlights?: string[];
  body: string[];
}

export interface PortalResponse {
  dateTextBn: string;
  heroArticle: NewsArticle;
  secondaryLeads: NewsArticle[];
  bangladeshLead: NewsArticle;
  internationalLead: NewsArticle;
  videoBulletin: NewsArticle;
  latestNews: NewsArticle[];
  sportsLead: NewsArticle;
  entertainmentLead: NewsArticle;
  literatureLead: NewsArticle;
  opinionLead: NewsArticle;
  allArticles: NewsArticle[];
}
