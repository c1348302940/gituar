import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

import express from 'express';
import cors from 'cors';
import { getDb } from './db.js';
import { errorHandler } from './middleware/errorHandler.js';
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));

// Image proxy to bypass B站 hotlink protection
app.get('/api/proxy-image', async (req, res) => {
  try {
    var imgUrl = req.query.url;
    if (!imgUrl) return res.status(400).end();
    var u = new URL(imgUrl);
    var proto = u.protocol === 'https:' ? await import('https') : await import('http');
    proto.get(imgUrl, { headers: { Referer: 'https://www.bilibili.com/' } }, function(proxyRes) {
      res.set('Content-Type', proxyRes.headers['content-type'] || 'image/jpeg');
      res.set('Cache-Control', 'public, max-age=86400');
      proxyRes.pipe(res);
    }).on('error', function() { res.status(500).end(); });
  } catch (e) { res.status(500).end(); }
});

// Initialize DB before routes
const db = await getDb();
app.locals.db = db;

// Routes
import homeRouter from './routes/home.js';
import coursesRouter from './routes/courses.js';
import bilibiliRouter from './routes/bilibili.js';
import practiceRouter from './routes/practice.js';
import checkinRouter from './routes/checkin.js';
import userRouter from './routes/user.js';
import aiRouter from './routes/ai.js';
import dailyPlanRouter from './routes/dailyPlan.js';
import sheetsRouter from './routes/sheets.js';

app.use('/api/home', homeRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/bilibili', bilibiliRouter);
app.use('/api/practice', practiceRouter);
app.use('/api/checkin', checkinRouter);
app.use('/api/user', userRouter);
app.use('/api/ai', aiRouter);
app.use('/api/daily-plan', dailyPlanRouter);
app.use('/api/sheets', sheetsRouter);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Guitar Learning API is running' });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
