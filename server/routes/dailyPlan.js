import { Router } from 'express';
import { dbAll, dbGet, dbRun } from '../db.js';

const router = Router();

// GET /api/daily-plan?date=YYYY-MM-DD
router.get('/', (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const plan = dbGet("SELECT * FROM daily_plans WHERE date = ?", [date]);
  res.json({ success: true, data: plan });
});

// POST /api/daily-plan
router.post('/', (req, res) => {
  const { date, course_ids, practice_items, notes, is_system_generated } = req.body;
  if (!date) return res.status(400).json({ success: false, error: 'date is required' });

  const existing = dbGet("SELECT * FROM daily_plans WHERE date = ?", [date]);
  if (existing) {
    dbRun(
      "UPDATE daily_plans SET course_ids=?, practice_items=?, notes=?, is_system_generated=? WHERE date=?",
      [JSON.stringify(course_ids || []), JSON.stringify(practice_items || []), notes || '', is_system_generated ? 1 : 0, date]
    );
  } else {
    dbRun(
      "INSERT INTO daily_plans (date, course_ids, practice_items, notes, is_system_generated) VALUES (?, ?, ?, ?, ?)",
      [date, JSON.stringify(course_ids || []), JSON.stringify(practice_items || []), notes || '', is_system_generated ? 1 : 0]
    );
  }
  const plan = dbGet("SELECT * FROM daily_plans WHERE date = ?", [date]);
  res.status(201).json({ success: true, data: plan });
});

export default router;
