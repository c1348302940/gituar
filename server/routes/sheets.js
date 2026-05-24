import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import fs from 'fs';
import { dbAll, dbGet, dbRun, dbInsert } from '../db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + crypto.randomUUID();
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) return cb(null, true);
    cb(new Error('File type not allowed'));
  },
});

const router = Router();

// GET /api/sheets
router.get('/', (req, res) => {
  const { artist, search, favorite, page = 1, limit = 20 } = req.query;
  let sql = "SELECT * FROM sheet_music WHERE 1=1";
  const params = [];
  if (artist) { sql += " AND artist = ?"; params.push(artist); }
  if (search) { sql += " AND (title LIKE ? OR artist LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
  if (favorite === '1') { sql += " AND is_favorite = 1"; }
  sql += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
  const offset = (parseInt(page) - 1) * parseInt(limit);
  params.push(parseInt(limit), offset);
  const sheets = dbAll(sql, params);
  res.json({ success: true, data: sheets });
});

// GET /api/sheets/artists
router.get('/artists', (req, res) => {
  const artists = dbAll("SELECT artist, COUNT(*) as count FROM sheet_music GROUP BY artist ORDER BY artist");
  res.json({ success: true, data: artists });
});

// GET /api/sheets/random
router.get('/random', (req, res) => {
  const sheet = dbGet("SELECT * FROM sheet_music ORDER BY RANDOM() LIMIT 1");
  res.json({ success: true, data: sheet });
});

// GET /api/sheets/search-videos?artist=xxx&title=xxx
router.get('/search-videos', async (req, res) => {
  try {
    var { artist, title } = req.query;
    if (!title) return res.status(400).json({ success: false, error: 'title is required' });
    var { searchBilibili } = await import('../services/videoSearchService.js');
    var keyword = (artist ? artist + ' ' : '') + title;
    var [a, b] = await Promise.all([
      searchBilibili(keyword + ' 教学'),
      searchBilibili(keyword + ' 弹唱'),
    ]);
    var seen = {}, merged = [];
    (a.concat(b)).forEach(function(v) {
      if (!seen[v.bvid]) { seen[v.bvid] = true; merged.push(v); }
    });
    res.json({ success: true, data: merged.slice(0, 10) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/sheets/:id
router.get('/:id', (req, res) => {
  const sheet = dbGet("SELECT * FROM sheet_music WHERE id = ?", [req.params.id]);
  if (!sheet) return res.status(404).json({ success: false, error: 'Sheet not found' });
  res.json({ success: true, data: sheet });
});

// POST /api/sheets/batch — merge files into one song
router.post('/batch', upload.array('files', 30), (req, res) => {
  const { title, artist, tags } = req.body;
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ success: false, error: 'Files are required' });
  }
  if (!title) return res.status(400).json({ success: false, error: 'Title is required' });
  if (!artist) return res.status(400).json({ success: false, error: 'Artist is required' });

  // Group all files into one record
  const filePaths = req.files.map(f => f.filename);
  const ext = path.extname(req.files[0].originalname).toLowerCase();
  const fileType = ext === '.pdf' ? 'pdf' : 'image';

  const id = dbInsert(
    "INSERT INTO sheet_music (title, artist, file_path, file_type, tags) VALUES (?, ?, ?, ?, ?)",
    [title, artist, JSON.stringify(filePaths), fileType, tags || '[]'],
    'sheet_music'
  );
  const sheet = dbGet("SELECT * FROM sheet_music WHERE id = ?", [id]);
  res.status(201).json({ success: true, data: sheet });
});

// POST /api/sheets — single upload
router.post('/', upload.single('file'), (req, res) => {
  const { title, artist, tags } = req.body;
  if (!req.file) return res.status(400).json({ success: false, error: 'File is required' });
  if (!title || !artist) return res.status(400).json({ success: false, error: 'title and artist are required' });

  const ext = path.extname(req.file.originalname).toLowerCase();
  const fileType = ext === '.pdf' ? 'pdf' : 'image';
  const filePath = req.file.filename;

  const id = dbInsert(
    "INSERT INTO sheet_music (title, artist, file_path, file_type, tags) VALUES (?, ?, ?, ?, ?)",
    [title, artist, filePath, fileType, tags || '[]'],
    'sheet_music'
  );
  const sheet = dbGet("SELECT * FROM sheet_music WHERE id = ?", [id]);
  res.status(201).json({ success: true, data: sheet });
});

// PUT /api/sheets/:id
router.put('/:id', (req, res) => {
  const { title, artist, tags } = req.body;
  dbRun(
    "UPDATE sheet_music SET title=?, artist=?, tags=?, updated_at=datetime('now','localtime') WHERE id=?",
    [title, artist, tags || '[]', req.params.id]
  );
  const sheet = dbGet("SELECT * FROM sheet_music WHERE id = ?", [req.params.id]);
  res.json({ success: true, data: sheet });
});

// DELETE /api/sheets/:id
router.delete('/:id', (req, res) => {
  const sheet = dbGet("SELECT * FROM sheet_music WHERE id = ?", [req.params.id]);
  if (!sheet) return res.status(404).json({ success: false, error: 'Sheet not found' });
  // Delete file
  try {
    const filePath = path.join(__dirname, '..', 'uploads', sheet.file_path);
    fs.unlinkSync(filePath);
  } catch {}
  dbRun("DELETE FROM sheet_music WHERE id = ?", [req.params.id]);
  res.json({ success: true, message: 'Deleted' });
});

// PUT /api/sheets/:id/favorite
router.put('/:id/favorite', (req, res) => {
  const sheet = dbGet("SELECT * FROM sheet_music WHERE id = ?", [req.params.id]);
  if (!sheet) return res.status(404).json({ success: false, error: 'Sheet not found' });
  dbRun("UPDATE sheet_music SET is_favorite = ?, updated_at = datetime('now','localtime') WHERE id = ?", [sheet.is_favorite ? 0 : 1, req.params.id]);
  const updated = dbGet("SELECT * FROM sheet_music WHERE id = ?", [req.params.id]);
  res.json({ success: true, data: updated });
});

// POST /api/sheets/scrape
router.post('/scrape', async (req, res) => {
  try {
    const { scrapeTabs } = await import('../services/scrapingService.js');
    const tabs = await scrapeTabs();
    res.json({ success: true, data: tabs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/sheets/:id/videos — search both B站 and 抖音
// GET /api/sheets/:id/videos — search B站 videos
router.get('/:id/videos', async (req, res) => {
  try {
    var sheet = dbGet("SELECT * FROM sheet_music WHERE id = ?", [req.params.id]);
    if (!sheet) return res.status(404).json({ success: false, error: 'Sheet not found' });
    var { searchBilibili } = await import('../services/videoSearchService.js');
    var keyword = (sheet.artist ? sheet.artist + ' ' : '') + sheet.title;
    // Search twice with different keywords for variety
    var [a, b] = await Promise.all([
      searchBilibili(keyword + ' 教学'),
      searchBilibili(keyword + ' 弹唱'),
    ]);
    // Merge and deduplicate
    var seen = {};
    var merged = [];
    (a.concat(b)).forEach(function(v) {
      if (!seen[v.bvid]) { seen[v.bvid] = true; merged.push(v); }
    });
    res.json({ success: true, data: merged.slice(0, 10) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
