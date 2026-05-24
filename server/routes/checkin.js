import { Router } from 'express';
import { dbAll, dbGet, dbRun } from '../db.js';

const router = Router();

// POST /api/checkin
router.post('/', (req, res) => {
  const { date, checkin_type, practice_minutes, notes } = req.body;
  if (!date || !checkin_type) {
    return res.status(400).json({ success: false, error: 'date and checkin_type are required' });
  }
  const existing = dbGet("SELECT * FROM checkins WHERE checkin_date = ?", [date]);
  if (existing) {
    return res.status(400).json({ success: false, error: 'Already checked in today' });
  }
  dbRun(
    "INSERT INTO checkins (checkin_date, checkin_type, practice_minutes, notes) VALUES (?, ?, ?, ?)",
    [date, checkin_type, practice_minutes || 0, notes || '']
  );
  const checkin = dbGet("SELECT * FROM checkins WHERE checkin_date = ?", [date]);
  res.status(201).json({ success: true, data: checkin });
});

// GET /api/checkin?year=2024&month=5
router.get('/', (req, res) => {
  const { year, month } = req.query;
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const end = `${year}-${String(month).padStart(2, '0')}-31`;
  const checkins = dbAll("SELECT * FROM checkins WHERE checkin_date >= ? AND checkin_date <= ? ORDER BY checkin_date", [start, end]);
  res.json({ success: true, data: checkins });
});

// GET /api/checkin/stats
router.get('/stats', (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const total = dbGet("SELECT COUNT(*) as count, COALESCE(SUM(practice_minutes), 0) as total_minutes FROM checkins");

  const checkins = dbAll("SELECT checkin_date FROM checkins ORDER BY checkin_date DESC");
  let streak = 0;
  const dates = new Set(checkins.map(c => c.checkin_date));
  const d = new Date(today);
  while (dates.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }

  res.json({
    success: true,
    data: { total_count: total.count, total_minutes: total.total_minutes, current_streak: streak }
  });
});

// GET /api/checkin/recent
router.get('/recent', (req, res) => {
  const { limit = 10 } = req.query;
  const records = dbAll("SELECT * FROM checkins ORDER BY checkin_date DESC LIMIT ?", [parseInt(limit)]);
  res.json({ success: true, data: records });
});

// DELETE /api/checkin/:id
router.delete('/:id', (req, res) => {
  dbRun("DELETE FROM checkins WHERE id = ?", [req.params.id]);
  res.json({ success: true, message: 'Deleted' });
});

export default router;
