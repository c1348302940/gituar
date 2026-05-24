import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { dbGet, dbRun, dbAll, dbInsert } from '../db.js';

var __dirname = path.dirname(fileURLToPath(import.meta.url));
var avatarUpload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '..', 'uploads'),
    filename: function(req, file, cb) {
      cb(null, 'avatar-' + Date.now() + path.extname(file.originalname));
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: function(req, file, cb) {
    var ext = path.extname(file.originalname).toLowerCase();
    if (['.jpg','.jpeg','.png','.gif','.webp'].indexOf(ext) >= 0) cb(null, true);
    else cb(new Error('Image only'));
  },
});

const router = Router();

// GET /api/user/profile
router.get('/profile', (req, res) => {
  const user = dbGet("SELECT * FROM user_profile WHERE id = 1");
  if (!user) {
    dbRun("INSERT INTO user_profile (id) VALUES (1)");
    const newUser = dbGet("SELECT * FROM user_profile WHERE id = 1");
    return res.json({ success: true, data: newUser });
  }
  res.json({ success: true, data: user });
});

// PUT /api/user/profile
router.put('/profile', (req, res) => {
  const { nickname, avatar_url } = req.body;
  dbRun(
    "UPDATE user_profile SET nickname=?, avatar_url=?, updated_at=datetime('now','localtime') WHERE id=1",
    [nickname || '吉他爱好者', avatar_url || '']
  );
  const user = dbGet("SELECT * FROM user_profile WHERE id = 1");
  res.json({ success: true, data: user });
});

// GET /api/user/settings
router.get('/settings', (req, res) => {
  const user = dbGet(
    "SELECT daily_goal_minutes, practice_reminder, reminder_time, metronome_bpm, metronome_time_sig, metronome_accent, theme FROM user_profile WHERE id = 1"
  );
  res.json({ success: true, data: user });
});

// PUT /api/user/settings
router.put('/settings', (req, res) => {
  const { daily_goal_minutes, practice_reminder, reminder_time, metronome_bpm, metronome_time_sig, metronome_accent, theme } = req.body;
  dbRun(
    `UPDATE user_profile SET
      daily_goal_minutes=?, practice_reminder=?, reminder_time=?,
      metronome_bpm=?, metronome_time_sig=?, metronome_accent=?, theme=?,
      updated_at=datetime('now','localtime') WHERE id=1`,
    [
      daily_goal_minutes ?? 30, practice_reminder ?? 0, reminder_time ?? '09:00',
      metronome_bpm ?? 120, metronome_time_sig ?? '4/4', metronome_accent ?? 1, theme ?? 'light'
    ]
  );
  const user = dbGet(
    "SELECT daily_goal_minutes, practice_reminder, reminder_time, metronome_bpm, metronome_time_sig, metronome_accent, theme FROM user_profile WHERE id = 1"
  );
  res.json({ success: true, data: user });
});

// GET /api/user/stats
router.get('/stats', (req, res) => {
  const user = dbGet("SELECT total_practice_seconds, daily_goal_minutes FROM user_profile WHERE id = 1");
  const totalCheckins = dbGet("SELECT COUNT(*) as count FROM checkins");
  const completedCourses = dbGet("SELECT COUNT(*) as count FROM course_progress WHERE completed = 1");
  const totalCourses = dbGet("SELECT COUNT(*) as count FROM courses");
  const streakQuery = dbAll("SELECT checkin_date FROM checkins ORDER BY checkin_date DESC");
  let streak = 0;
  const dates = new Set(streakQuery.map(c => c.checkin_date));
  const d = new Date();
  while (dates.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }

  res.json({
    success: true,
    data: {
      total_practice_seconds: user?.total_practice_seconds || 0,
      total_checkins: totalCheckins?.count || 0,
      completed_courses: completedCourses?.count || 0,
      total_courses: totalCourses?.count || 0,
      current_streak: streak,
      daily_goal_minutes: user?.daily_goal_minutes || 30,
    }
  });
});

// POST /api/user/watch-history
router.post('/watch-history', (req, res) => {
  try {
    var { course_id, course_title, video_title, video_url } = req.body;
    dbInsert(
      "INSERT INTO watch_history (course_id, course_title, video_title, video_url) VALUES (?, ?, ?, ?)",
      [course_id || 0, course_title || '', video_title || '', video_url || ''],
      'watch_history'
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/user/watch-history
router.get('/watch-history', (req, res) => {
  try {
    var history = dbAll("SELECT * FROM watch_history ORDER BY watched_at DESC LIMIT 50");
    res.json({ success: true, data: history });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/user/avatar
router.post('/avatar', function(req, res, next) {
  avatarUpload.single('avatar')(req, res, function(err) {
    if (err) return res.status(400).json({ success: false, error: err.message });
    if (!req.file) return res.status(400).json({ success: false, error: 'No file' });
    try {
      var avatarUrl = '/api/uploads/' + req.file.filename;
      dbRun("UPDATE user_profile SET avatar_url = ?, updated_at = datetime('now','localtime') WHERE id = 1", [avatarUrl]);
      var user = dbGet("SELECT * FROM user_profile WHERE id = 1");
      res.json({ success: true, data: user });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });
});

export default router;
