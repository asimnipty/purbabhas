import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import {fileURLToPath} from 'url';
import {
  ARTICLES,
  DEFAULT_COMMENTS,
  buildPortalPayload,
  filterArticlesList,
  findArticleWithRelated,
} from './src/data/newsData.ts';
import type {ArticleComment, NewsCategoryId} from './src/types/news.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const COMMENTS_STORE = new Map<string, ArticleComment[]>(Object.entries(DEFAULT_COMMENTS));

async function createServer() {
  const app = express();
  app.use(express.json({limit: '100kb'}));

  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok'});
  });

  app.get('/api/portal', (_req, res) => {
    res.json(buildPortalPayload());
  });

  app.get('/api/articles', (req, res) => {
    const category = String(req.query.category || 'home') as NewsCategoryId;
    const q = String(req.query.q || '');
    res.json({articles: filterArticlesList(category, q)});
  });

  app.get('/api/articles/:id', (req, res) => {
    const found = findArticleWithRelated(req.params.id);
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
    const article = ARTICLES.find((a) => a.id === req.params.id);
    if (!article) {
      res.status(404).json({error: 'সংবাদটি পাওয়া যায়নি'});
      return;
    }

    const authorRaw = typeof req.body?.author === 'string' ? req.body.author.trim() : '';
    const textRaw = typeof req.body?.text === 'string' ? req.body.text.trim() : '';

    if (!authorRaw || !textRaw || authorRaw.length > 60 || textRaw.length > 500) {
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
    const updated = [nextComment, ...existing];
    COMMENTS_STORE.set(article.id, updated);

    res.status(201).json({comment: nextComment, comments: updated});
  });

  const httpServer = http.createServer(app);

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
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Purbabhas server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
