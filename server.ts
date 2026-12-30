import crypto from 'crypto';
import express, {type NextFunction, type Request, type Response} from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import {fileURLToPath} from 'url';
import {
  ARTICLES as DEFAULT_ARTICLES,
  DEFAULT_COMMENTS,
  buildPortalPayload,
  filterArticlesList,
  findArticleWithRelated,
} from './src/data/newsData.ts';
import type {ArticleComment, NewsArticle, NewsCategoryId} from './src/types/news.ts';
import {extractYouTubeId, getYouTubeThumbnailUrl} from './src/utils/youtube.ts';

function resolveAppRoot(): string {
  if (typeof __dirname !== 'undefined') {
    return __dirname;
  }
  return path.dirname(fileURLToPath(import.meta.url));
}

const APP_ROOT = resolveAppRoot();
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD =
  process.env.NODE_ENV === 'production' ||
  (typeof __filename !== 'undefined' && __filename.endsWith('.cjs')) ||
  path.basename(process.argv[1] || '').endsWith('.cjs');

const DATA_DIR = path.join(APP_ROOT, 'data');
const ARTICLES_FILE = path.join(DATA_DIR, 'articles.json');
const COMMENTS_FILE = path.join(DATA_DIR, 'comments.json');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

const MAX_COMMENTS_PER_ARTICLE = 200;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

const CATEGORY_LABELS: Record<Exclude<NewsCategoryId, 'home'>, string> = {
  bangladesh: 'বাংলাদেশ',
  international: 'আন্তর্জাতিক',
  economy: 'অর্থনীতি',
  sports: 'খেলাধুলা',
  entertainment: 'বিনোদন',
  literature: 'সাহিত্য',
  education: 'শিক্ষা',
  technology: 'প্রযুক্তি',
  opinion: 'মতামত',
  video: 'ভিডিও',
  latest: 'সর্বশেষ সংবাদ',
};

const VALID_CATEGORIES = new Set<string>(Object.keys(CATEGORY_LABELS));
const VALID_VISUAL_TYPES = new Set<NonNullable<NewsArticle['visualType']>>([
  'photo',
  'press-briefing',
  'video-studio',
  'cinema',
  'literature',
  'editorial-quote',
]);

interface AdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, {recursive: true});
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  ensureDir(path.dirname(filePath));
  const serialized = JSON.stringify(data, null, 2);
  const tmpFile = `${filePath}.tmp`;
  fs.writeFileSync(tmpFile, serialized, 'utf8');
  fs.renameSync(tmpFile, filePath);
}

function loadArticlesStore(): NewsArticle[] {
  try {
    if (fs.existsSync(ARTICLES_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ARTICLES_FILE, 'utf8'));
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as NewsArticle[];
      }
    }
  } catch (err) {
    console.warn('Could not read articles store, using defaults:', err);
  }
  const seeded = [...DEFAULT_ARTICLES];
  try {
    writeJsonAtomic(ARTICLES_FILE, seeded);
  } catch (err) {
    console.warn('Could not seed articles file:', err);
  }
  return seeded;
}

function loadCommentsStore(): Map<string, ArticleComment[]> {
  try {
    if (fs.existsSync(COMMENTS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(COMMENTS_FILE, 'utf8')) as Record<string, ArticleComment[]>;
      if (parsed && typeof parsed === 'object') {
        const map = new Map<string, ArticleComment[]>();
        for (const [key, list] of Object.entries(parsed)) {
          if (Array.isArray(list)) {
            map.set(key, list);
          }
        }
        return map;
      }
    }
  } catch (err) {
    console.warn('Could not read comments store, using defaults:', err);
  }
  return new Map<string, ArticleComment[]>(Object.entries(DEFAULT_COMMENTS));
}

function saveCommentsStore(store: Map<string, ArticleComment[]>): void {
  try {
    writeJsonAtomic(COMMENTS_FILE, Object.fromEntries(store.entries()));
  } catch (err) {
    console.error('Failed to persist comments store:', err);
  }
}

function saveArticlesStore(list: NewsArticle[]): void {
  writeJsonAtomic(ARTICLES_FILE, list);
}

function loadAdminCredential(): AdminCredential | null {
  try {
    if (fs.existsSync(ADMIN_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8')) as Partial<AdminCredential>;
      if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
        return {
          salt: parsed.salt,
          hash: parsed.hash,
          createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
        };
      }
    }
  } catch (err) {
    console.warn('Could not read admin credential file:', err);
  }
  return null;
}

function hashPasswordScrypt(password: string, saltHex?: string): {salt: string; hash: string} {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return {salt, hash: derived};
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function isAdminConfigured(): boolean {
  return getEnvAdminPassword().length > 0 || adminCredential !== null;
}

function verifyAdminPassword(candidate: string): boolean {
  const envPass = getEnvAdminPassword();
  if (envPass.length > 0) {
    return timingSafeStringEqual(candidate, envPass);
  }
  if (!adminCredential) return false;
  const computed = hashPasswordScrypt(candidate, adminCredential.salt);
  const expectedBuf = Buffer.from(adminCredential.hash, 'hex');
  const actualBuf = Buffer.from(computed.hash, 'hex');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function sanitizeImageUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > 500) return undefined;
  if (trimmed.startsWith('./') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function detectImageTypeFromMagic(buf: Buffer): {ext: string; mime: string} | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return {ext: '.jpg', mime: 'image/jpeg'};
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return {ext: '.png', mime: 'image/png'};
  }
  // WebP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return {ext: '.webp', mime: 'image/webp'};
  }
  return null;
}

function toBengaliDateNow(): string {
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
  const toBn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const now = new Date();
  return `${toBn(now.getDate())} ${bnMonths[now.getMonth()]} ${toBn(now.getFullYear())}`;
}

function slugifyId(title: string): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const rand = crypto.randomBytes(3).toString('hex');
  return ascii ? `${ascii}-${rand}` : `news-${Date.now()}-${rand}`;
}

function validateArticlePayload(input: Record<string, unknown>, existingId?: string): {article?: NewsArticle; error?: string} {
  const category = sanitizeText(input.category, 32) as Exclude<NewsCategoryId, 'home'>;
  if (!VALID_CATEGORIES.has(category)) {
    return {error: 'অনুগ্রহ করে সঠিক বিভাগ নির্বাচন করুন।'};
  }

  const title = sanitizeText(input.title, 200);
  const deck = sanitizeText(input.deck, 400);
  const author = sanitizeText(input.author, 80) || 'পূর্বাভাস ডেস্ক';
  const authorRole = sanitizeText(input.authorRole, 80) || 'প্রতিবেদক';
  const subTag = sanitizeText(input.subTag, 50) || CATEGORY_LABELS[category];
  const readTimeBn = sanitizeText(input.readTimeBn, 40) || '৩ মিনিট পাঠ';
  const publishedAgo = sanitizeText(input.publishedAgo, 40) || 'এইমাত্র';
  const publishedDateBn = sanitizeText(input.publishedDateBn, 40) || toBengaliDateNow();

  if (!title || title.length < 4) {
    return {error: 'সংবাদের শিরোনাম কমপক্ষে ৪ অক্ষরের হতে হবে।'};
  }
  if (!deck) {
    return {error: 'সংক্ষিপ্ত বিবরণ (ডেক) লিখুন।'};
  }

  const bodyArr = Array.isArray(input.body)
    ? input.body.map((p) => sanitizeText(p, 4000)).filter(Boolean).slice(0, 40)
    : typeof input.body === 'string'
      ? input.body
          .split(/\n+/)
          .map((p) => sanitizeText(p, 4000))
          .filter(Boolean)
          .slice(0, 40)
      : [];

  if (bodyArr.length === 0) {
    return {error: 'সংবাদের মূল বিবরণ লিখুন।'};
  }

  const highlightsArr = Array.isArray(input.highlights)
    ? input.highlights.map((h) => sanitizeText(h, 300)).filter(Boolean).slice(0, 10)
    : typeof input.highlights === 'string'
      ? input.highlights
          .split(/\n+/)
          .map((h) => sanitizeText(h, 300))
          .filter(Boolean)
          .slice(0, 10)
      : [];

  const rawYoutube = typeof input.youtubeUrl === 'string' ? input.youtubeUrl.trim() : '';
  let youtubeUrl: string | undefined;
  let youtubeThumb: string | undefined;
  if (rawYoutube) {
    const ytId = extractYouTubeId(rawYoutube);
    if (!ytId) {
      return {error: 'YouTube ভিডিওর লিংকটি বৈধ নয় (যেমন: https://www.youtube.com/watch?v=... বা https://youtu.be/...)।'};
    }
    youtubeUrl = `https://www.youtube.com/watch?v=${ytId}`;
    youtubeThumb = getYouTubeThumbnailUrl(ytId) || undefined;
  }

  const rawImage = typeof input.imageUrl === 'string' ? input.imageUrl.trim() : '';
  let imageUrl: string | undefined;
  const isAutoYtThumb = /^https:\/\/img\.youtube\.com\/vi\/[a-zA-Z0-9_-]{11}\//.test(rawImage);
  if (rawImage && !(youtubeThumb && isAutoYtThumb)) {
    const safeUrl = sanitizeImageUrl(rawImage);
    if (!safeUrl) {
      return {error: 'ছবির লিংকটি বৈধ নয় (শুধুমাত্র http/https অথবা আপলোড করা ছবি)।'};
    }
    imageUrl = safeUrl;
  } else if (youtubeThumb) {
    imageUrl = youtubeThumb;
  }

  const rawVisualType = typeof input.visualType === 'string' ? input.visualType : '';
  const visualType: NonNullable<NewsArticle['visualType']> = VALID_VISUAL_TYPES.has(
    rawVisualType as NonNullable<NewsArticle['visualType']>
  )
    ? (rawVisualType as NonNullable<NewsArticle['visualType']>)
    : imageUrl
      ? 'photo'
      : category === 'video'
        ? 'video-studio'
        : category === 'opinion'
          ? 'editorial-quote'
          : category === 'entertainment'
            ? 'cinema'
            : category === 'literature'
              ? 'literature'
              : 'press-briefing';

  const id = existingId || slugifyId(title);
  const article: NewsArticle = {
    id,
    slug: id,
    category,
    categoryLabel: CATEGORY_LABELS[category],
    subTag,
    title,
    deck,
    author,
    authorRole,
    publishedAgo,
    publishedDateBn,
    readTimeBn,
    visualType,
    isHero: Boolean(input.isHero),
    isSecondaryLead: Boolean(input.isSecondaryLead),
    isLatest: Boolean(input.isLatest),
    body: bodyArr,
  };

  if (imageUrl) article.imageUrl = imageUrl;
  if (highlightsArr.length > 0) article.highlights = highlightsArr;

  const quoteAuthor = sanitizeText(input.quoteAuthor, 80);
  const quoteRole = sanitizeText(input.quoteRole, 80);
  if (quoteAuthor) article.quoteAuthor = quoteAuthor;
  if (quoteRole) article.quoteRole = quoteRole;

  const videoDuration = sanitizeText(input.videoDuration, 20);
  const videoSummary = sanitizeText(input.videoSummary, 600);
  if (videoDuration) article.videoDuration = videoDuration;
  if (videoSummary) article.videoSummary = videoSummary;
  if (youtubeUrl) article.youtubeUrl = youtubeUrl;

  return {article};
}

let ARTICLES_STORE = loadArticlesStore();
const COMMENTS_STORE = loadCommentsStore();
let adminCredential = loadAdminCredential();
const SESSIONS = new Map<string, number>();
const LOGIN_ATTEMPTS = new Map<string, {count: number; resetAt: number}>();

function createSessionToken(): string {
  const now = Date.now();
  for (const [tok, exp] of SESSIONS.entries()) {
    if (exp <= now) SESSIONS.delete(tok);
  }
  const token = crypto.randomBytes(32).toString('hex');
  SESSIONS.set(token, now + SESSION_TTL_MS);
  return token;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length >= 32 ? token : null;
}

function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const exp = SESSIONS.get(token);
  if (!exp) return false;
  if (exp <= Date.now()) {
    SESSIONS.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isTokenValid(token)) {
    res.status(401).json({error: 'অনুমোদন নেই। অনুগ্রহ করে আবার লগইন করুন।'});
    return;
  }
  next();
}

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = LOGIN_ATTEMPTS.get(ip);
  if (!entry || entry.resetAt <= now) {
    return true;
  }
  return entry.count < MAX_LOGIN_ATTEMPTS;
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = LOGIN_ATTEMPTS.get(ip);
  if (!entry || entry.resetAt <= now) {
    LOGIN_ATTEMPTS.set(ip, {count: 1, resetAt: now + LOGIN_WINDOW_MS});
    return;
  }
  entry.count += 1;
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({limit: '6mb'}));

  // Serve safely uploaded images strictly from data/uploads
  app.get('/uploads/:filename', (req, res) => {
    const filename = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(filename)) {
      res.status(400).send('Invalid file name');
      return;
    }
    const baseDir = path.resolve(UPLOADS_DIR);
    const targetPath = path.resolve(baseDir, filename);
    if (!targetPath.startsWith(baseDir + path.sep) || !fs.existsSync(targetPath)) {
      res.status(404).send('Not found');
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(targetPath);
  });

  // Public API routes
  app.get('/api/health', (_req, res) => {
    let totalComments = 0;
    for (const list of COMMENTS_STORE.values()) {
      totalComments += list.length;
    }
    res.json({
      status: 'ok',
      mode: IS_PROD ? 'production' : 'development',
      uptimeSeconds: Math.round(process.uptime()),
      totalArticles: ARTICLES_STORE.length,
      totalComments,
    });
  });

  app.get('/api/portal', (_req, res) => {
    res.json(buildPortalPayload(ARTICLES_STORE));
  });

  app.get('/api/articles', (req, res) => {
    const category = String(req.query.category || 'home') as NewsCategoryId;
    const q = String(req.query.q || '');
    res.json({articles: filterArticlesList(category, q, ARTICLES_STORE)});
  });

  app.get('/api/articles/:id', (req, res) => {
    const found = findArticleWithRelated(req.params.id, ARTICLES_STORE);
    if (!found) {
      res.status(404).json({error: 'সংবাদটি পাওয়া যায়নি'});
      return;
    }

    res.json({
      article: found.article,
      related: found.related,
      comments: COMMENTS_STORE.get(found.article.id) || [],
    });
  });

  app.post('/api/articles/:id/comments', (req, res) => {
    const article = ARTICLES_STORE.find((a) => a.id === req.params.id);
    if (!article) {
      res.status(404).json({error: 'সংবাদটি পাওয়া যায়নি'});
      return;
    }

    const authorRaw = sanitizeText(req.body?.author, 60);
    const textRaw = sanitizeText(req.body?.text, 500);

    if (!authorRaw || !textRaw) {
      res.status(400).json({error: 'অনুগ্রহ করে নাম এবং মন্তব্য সঠিকভাবে লিখুন।'});
      return;
    }

    const existing = COMMENTS_STORE.get(article.id) || [];
    const nextComment: ArticleComment = {
      id: `c-${Date.now()}`,
      author: authorRaw,
      text: textRaw,
      createdAt: 'এইমাত্র',
    };
    const updated = [nextComment, ...existing].slice(0, MAX_COMMENTS_PER_ARTICLE);
    COMMENTS_STORE.set(article.id, updated);
    saveCommentsStore(COMMENTS_STORE);

    res.status(201).json({comment: nextComment, comments: updated});
  });

  // Admin auth status & one-time first-run claim
  app.get('/api/admin/status', (req, res) => {
    const envManaged = getEnvAdminPassword().length > 0;
    const token = extractBearerToken(req);
    res.json({
      configured: isAdminConfigured(),
      envManaged,
      authenticated: isTokenValid(token),
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    if (isAdminConfigured()) {
      res.status(409).json({error: 'অ্যাডমিন পাসওয়ার্ড ইতোমধ্যে সেট করা হয়েছে। অনুগ্রহ করে লগইন করুন।'});
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({error: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।'});
      return;
    }
    const {salt, hash} = hashPasswordScrypt(password);
    const cred: AdminCredential = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    try {
      writeJsonAtomic(ADMIN_FILE, cred);
    } catch (err) {
      console.error('Failed to write admin credential:', err);
      res.status(500).json({error: 'পাসওয়ার্ড সংরক্ষণ করা যায়নি।'});
      return;
    }
    adminCredential = cred;
    const token = createSessionToken();
    res.status(201).json({token, authenticated: true});
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkLoginRateLimit(ip)) {
      res.status(429).json({error: 'অনেকবার ভুল চেষ্টা হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।'});
      return;
    }
    if (!isAdminConfigured()) {
      res.status(409).json({error: 'প্রথমে অ্যাডমিন পাসওয়ার্ড তৈরি করুন।'});
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || !verifyAdminPassword(password)) {
      recordFailedLogin(ip);
      res.status(401).json({error: 'ভুল পাসওয়ার্ড। আবার চেষ্টা করুন।'});
      return;
    }
    LOGIN_ATTEMPTS.delete(ip);
    const token = createSessionToken();
    res.json({token, authenticated: true});
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) SESSIONS.delete(token);
    res.json({ok: true});
  });

  // Protected Admin CRUD APIs
  app.get('/api/admin/articles', requireAdmin, (_req, res) => {
    res.json({articles: ARTICLES_STORE});
  });

  app.post('/api/admin/articles', requireAdmin, (req, res) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const {article, error} = validateArticlePayload(body);
    if (error || !article) {
      res.status(400).json({error: error || 'সংবাদের তথ্য বৈধ নয়।'});
      return;
    }

    const updated = article.isHero
      ? [article, ...ARTICLES_STORE.map((a) => ({...a, isHero: false}))]
      : [article, ...ARTICLES_STORE];

    try {
      saveArticlesStore(updated);
      ARTICLES_STORE = updated;
    } catch (err) {
      console.error('Failed to save article:', err);
      res.status(500).json({error: 'সংবাদ সংরক্ষণ করা যায়নি।'});
      return;
    }
    res.status(201).json({article, articles: ARTICLES_STORE});
  });

  app.put('/api/admin/articles/reorder', requireAdmin, (req, res) => {
    const rawIds = req.body?.orderedIds;
    if (!Array.isArray(rawIds) || rawIds.length !== ARTICLES_STORE.length) {
      res.status(400).json({error: 'সংবাদের ক্রম তালিকাটি সঠিক নয়।'});
      return;
    }

    const byId = new Map<string, NewsArticle>(ARTICLES_STORE.map((a) => [a.id, a]));
    const seen = new Set<string>();
    const reordered: NewsArticle[] = [];

    for (const rawId of rawIds) {
      if (typeof rawId !== 'string' || seen.has(rawId) || !byId.has(rawId)) {
        res.status(400).json({error: 'সংবাদের ক্রম তালিকায় অবৈধ বা পুনরাবৃত্ত আইডি রয়েছে।'});
        return;
      }
      seen.add(rawId);
      reordered.push(byId.get(rawId)!);
    }

    try {
      saveArticlesStore(reordered);
      ARTICLES_STORE = reordered;
    } catch (err) {
      console.error('Failed to reorder articles:', err);
      res.status(500).json({error: 'সংবাদের ক্রম সংরক্ষণ করা যায়নি।'});
      return;
    }
    res.json({articles: ARTICLES_STORE});
  });

  app.put('/api/admin/articles/:id', requireAdmin, (req, res) => {
    const idx = ARTICLES_STORE.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({error: 'সংবাদটি পাওয়া যায়নি।'});
      return;
    }
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const {article, error} = validateArticlePayload(body, req.params.id);
    if (error || !article) {
      res.status(400).json({error: error || 'সংবাদের তথ্য বৈধ নয়।'});
      return;
    }

    const updated = ARTICLES_STORE.map((a, i) => {
      if (i === idx) return article;
      return article.isHero ? {...a, isHero: false} : a;
    });

    try {
      saveArticlesStore(updated);
      ARTICLES_STORE = updated;
    } catch (err) {
      console.error('Failed to update article:', err);
      res.status(500).json({error: 'সংবাদ আপডেট করা যায়নি।'});
      return;
    }
    res.json({article, articles: ARTICLES_STORE});
  });

  app.delete('/api/admin/articles/:id', requireAdmin, (req, res) => {
    if (ARTICLES_STORE.length <= 1) {
      res.status(400).json({error: 'সর্বশেষ সংবাদটি মুছে ফেলা যাবে না।'});
      return;
    }
    const exists = ARTICLES_STORE.some((a) => a.id === req.params.id);
    if (!exists) {
      res.status(404).json({error: 'সংবাদটি পাওয়া যায়নি।'});
      return;
    }

    const updated = ARTICLES_STORE.filter((a) => a.id !== req.params.id);
    if (!updated.some((a) => a.isHero)) {
      updated[0] = {...updated[0], isHero: true};
    }

    try {
      saveArticlesStore(updated);
      ARTICLES_STORE = updated;
      if (COMMENTS_STORE.has(req.params.id)) {
        COMMENTS_STORE.delete(req.params.id);
        saveCommentsStore(COMMENTS_STORE);
      }
    } catch (err) {
      console.error('Failed to delete article:', err);
      res.status(500).json({error: 'সংবাদ মুছে ফেলা যায়নি।'});
      return;
    }
    res.json({articles: ARTICLES_STORE});
  });

  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({error: 'শুধুমাত্র JPG, PNG অথবা WebP ছবি আপলোড করুন।'});
      return;
    }

    const claimedMime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({error: 'ছবির আকার ৪ মেগাবাইটের কম হতে হবে।'});
      return;
    }

    const detected = detectImageTypeFromMagic(buffer);
    if (!detected || detected.mime !== claimedMime) {
      res.status(400).json({error: 'ছবির ফরম্যাট সঠিক নয়।'});
      return;
    }

    const filename = `img_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${detected.ext}`;
    const baseDir = path.resolve(UPLOADS_DIR);
    const destPath = path.resolve(baseDir, filename);
    if (!destPath.startsWith(baseDir + path.sep)) {
      res.status(400).json({error: 'অবৈধ ফাইলের নাম।'});
      return;
    }

    try {
      ensureDir(baseDir);
      fs.writeFileSync(destPath, buffer);
    } catch (err) {
      console.error('Failed to store uploaded image:', err);
      res.status(500).json({error: 'ছবি সংরক্ষণ করা যায়নি।'});
      return;
    }

    res.status(201).json({imageUrl: `./uploads/${filename}`});
  });

  app.get('/api/admin/comments', requireAdmin, (_req, res) => {
    const items: Array<{articleId: string; articleTitle: string; comment: ArticleComment}> = [];
    for (const [articleId, list] of COMMENTS_STORE.entries()) {
      const articleTitle = ARTICLES_STORE.find((a) => a.id === articleId)?.title || articleId;
      for (const comment of list) {
        items.push({articleId, articleTitle, comment});
      }
    }
    res.json({comments: items});
  });

  app.delete('/api/admin/comments/:articleId/:commentId', requireAdmin, (req, res) => {
    const {articleId, commentId} = req.params;
    const list = COMMENTS_STORE.get(articleId);
    if (!list) {
      res.status(404).json({error: 'মন্তব্য পাওয়া যায়নি।'});
      return;
    }
    const nextList = list.filter((c) => c.id !== commentId);
    if (nextList.length === list.length) {
      res.status(404).json({error: 'মন্তব্য পাওয়া যায়নি।'});
      return;
    }
    COMMENTS_STORE.set(articleId, nextList);
    saveCommentsStore(COMMENTS_STORE);
    res.json({ok: true});
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({error: 'API endpoint not found'});
  });

  const httpServer = http.createServer(app);
  const distPath = path.resolve(APP_ROOT, 'dist');

  if (!IS_PROD) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {server: httpServer},
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const DEFAULT_OG_TITLE = 'পূর্বাভাস — দেশ ও বিশ্ব বৃত্তান্ত মুহূর্তে মুহূর্তে';
    const DEFAULT_OG_DESCRIPTION =
      'পূর্বাভাস — দেশ ও বিশ্ব বৃত্তান্ত মুহূর্তে মুহূর্তে। বাংলাদেশের আধুনিক অনলাইন সংবাদ পোর্টাল। দেশ, আন্তর্জাতিক, অর্থনীতি, খেলাধুলা, বিনোদন, সাহিত্য ও প্রযুক্তির সর্বশেষ খবর পড়ুন।';
    const DEFAULT_OG_IMAGE_PATH = '/src/assets/images/hero_parliament_1797608238208.jpg';

    const escapeHtmlAttr = (value: string): string =>
      value
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const getRequestOrigin = (req: Request): string => {
      const configured = (process.env.APP_URL || '').trim();
      if (configured) {
        try {
          const parsed = new URL(configured);
          if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return parsed.origin;
          }
        } catch {
          // Ignore malformed APP_URL and fall through to request headers
        }
      }
      const forwardedProto = (req.headers['x-forwarded-proto'] as string | undefined)
        ?.split(',')[0]
        ?.trim()
        .toLowerCase();
      const proto = forwardedProto === 'https' || forwardedProto === 'http' ? forwardedProto : req.protocol === 'https' ? 'https' : 'http';
      const rawHost = (req.get('host') || '').trim();
      if (rawHost && /^[a-zA-Z0-9.:-]+$/.test(rawHost)) {
        return `${proto}://${rawHost}`;
      }
      return 'https://purbabhas.com';
    };

    const resolveShareImage = (origin: string, rawImageUrl?: string): {url: string; isDefault: boolean} => {
      const fallback = `${origin}${DEFAULT_OG_IMAGE_PATH}`;
      if (!rawImageUrl || typeof rawImageUrl !== 'string') {
        return {url: fallback, isDefault: true};
      }
      const trimmed = rawImageUrl.trim();
      if (!trimmed || /^(?:javascript|data|vbscript):/i.test(trimmed)) {
        return {url: fallback, isDefault: true};
      }
      if (/^https?:\/\//i.test(trimmed)) {
        try {
          const parsed = new URL(trimmed);
          return {url: parsed.href, isDefault: false};
        } catch {
          return {url: fallback, isDefault: true};
        }
      }
      if (trimmed.startsWith('//')) {
        return {url: fallback, isDefault: true};
      }
      const normalizedPath = trimmed.startsWith('./')
        ? trimmed.slice(1)
        : trimmed.startsWith('/')
          ? trimmed
          : `/${trimmed}`;
      const isDefault = normalizedPath === DEFAULT_OG_IMAGE_PATH;
      return {url: `${origin}${normalizedPath}`, isDefault};
    };

    const injectMetaTags = (
      html: string,
      meta: {
        title: string;
        description: string;
        url: string;
        imageUrl: string;
        imageIsDefault: boolean;
        imageAlt: string;
        type: 'website' | 'article';
      },
      rewriteRelativeAssets: boolean
    ): string => {
      const safeTitle = escapeHtmlAttr(meta.title);
      const safeDesc = escapeHtmlAttr(meta.description);
      const safeUrl = escapeHtmlAttr(meta.url);
      const safeImg = escapeHtmlAttr(meta.imageUrl);
      const safeAlt = escapeHtmlAttr(meta.imageAlt);

      let out = html;
      out = out.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`);
      out = out.replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="description" content="${safeDesc}" />`
      );
      out = out.replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
        () => `<link rel="canonical" href="${safeUrl}" />`
      );
      out = out.replace(
        /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:type" content="${meta.type}" />`
      );
      out = out.replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:url" content="${safeUrl}" />`
      );
      out = out.replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:title" content="${safeTitle}" />`
      );
      out = out.replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:description" content="${safeDesc}" />`
      );
      out = out.replace(
        /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:image" content="${safeImg}" />`
      );
      out = out.replace(
        /<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:image:secure_url" content="${safeImg}" />`
      );
      out = out.replace(
        /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:image:alt" content="${safeAlt}" />`
      );
      out = out.replace(
        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="twitter:title" content="${safeTitle}" />`
      );
      out = out.replace(
        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="twitter:description" content="${safeDesc}" />`
      );
      out = out.replace(
        /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="twitter:image" content="${safeImg}" />`
      );
      out = out.replace(
        /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="twitter:image:alt" content="${safeAlt}" />`
      );

      if (!meta.imageIsDefault) {
        out = out.replace(/\s*<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/?>/i, '');
        out = out.replace(/\s*<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/?>/i, '');
      }

      if (rewriteRelativeAssets) {
        out = out.replace(/\b(src|href)="\.\/(assets|src\/assets|uploads)\//g, '$1="/$2/');
      }
      return out;
    };

    const readDistIndex = (): string | null => {
      const indexFile = path.join(distPath, 'index.html');
      if (!fs.existsSync(indexFile)) {
        return null;
      }
      return fs.readFileSync(indexFile, 'utf8');
    };

    const sendDefaultHtml = (req: Request, res: Response): void => {
      const template = readDistIndex();
      if (!template) {
        res.status(404).send('Build not found. Run "npm run build" first.');
        return;
      }
      const origin = getRequestOrigin(req);
      const hero = buildPortalPayload(ARTICLES_STORE).heroArticle;
      const img = resolveShareImage(origin, hero?.imageUrl);
      const html = injectMetaTags(
        template,
        {
          title: DEFAULT_OG_TITLE,
          description: DEFAULT_OG_DESCRIPTION,
          url: `${origin}/`,
          imageUrl: img.url,
          imageIsDefault: img.isDefault,
          imageAlt: hero?.title || DEFAULT_OG_TITLE,
          type: 'website',
        },
        false
      );
      res.setHeader('Cache-Control', 'no-cache');
      res.type('html').send(html);
    };

    app.use(
      express.static(distPath, {
        maxAge: '1h',
        index: false,
      })
    );

    app.get('/news/:id', (req, res) => {
      const template = readDistIndex();
      if (!template) {
        res.status(404).send('Build not found. Run "npm run build" first.');
        return;
      }
      const origin = getRequestOrigin(req);
      const found = findArticleWithRelated(req.params.id, ARTICLES_STORE);
      if (!found) {
        const hero = buildPortalPayload(ARTICLES_STORE).heroArticle;
        const img = resolveShareImage(origin, hero?.imageUrl);
        const html = injectMetaTags(
          template,
          {
            title: DEFAULT_OG_TITLE,
            description: DEFAULT_OG_DESCRIPTION,
            url: `${origin}/`,
            imageUrl: img.url,
            imageIsDefault: img.isDefault,
            imageAlt: hero?.title || DEFAULT_OG_TITLE,
            type: 'website',
          },
          true
        );
        res.setHeader('Cache-Control', 'no-cache');
        res.type('html').send(html);
        return;
      }

      const {article} = found;
      const img = resolveShareImage(origin, article.imageUrl);
      const description = (article.deck || article.body?.[0] || DEFAULT_OG_DESCRIPTION)
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 220);
      const html = injectMetaTags(
        template,
        {
          title: `${article.title} | পূর্বাভাস`,
          description,
          url: `${origin}/news/${encodeURIComponent(article.id)}`,
          imageUrl: img.url,
          imageIsDefault: img.isDefault,
          imageAlt: article.title,
          type: 'article',
        },
        true
      );
      res.setHeader('Cache-Control', 'no-cache');
      res.type('html').send(html);
    });

    app.get('*', (req, res) => {
      sendDefaultHtml(req, res);
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Purbabhas server listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
