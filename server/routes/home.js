import { Router } from 'express';
import { dbGet, dbAll } from '../db.js';

const router = Router();

// GET /api/home — 聚合首页数据
router.get('/', (req, res) => {
  const today = new Date().toISOString().slice(0, 10);

  const user = dbGet("SELECT nickname, total_practice_seconds, daily_goal_minutes FROM user_profile WHERE id = 1") || {};

  // Today's training progress
  const trainingItems = dbAll(
    "SELECT * FROM training_progress WHERE date = ?",
    [today]
  );
  if (trainingItems.length === 0) {
    // Initialize today's training items
    ['chord_change', 'spider_walk', 'rhythm'].forEach(type => {
      dbAll(
        "INSERT OR IGNORE INTO training_progress (date, training_type, target_minutes) VALUES (?, ?, ?)",
        [today, type, 10]
      );
    });
  }
  const progress = dbAll("SELECT * FROM training_progress WHERE date = ?", [today]);
  const totalTarget = progress.reduce((s, p) => s + p.target_minutes, 0);
  const totalCompleted = progress.reduce((s, p) => s + p.completed_minutes, 0);
  const overallPercent = totalTarget > 0 ? Math.round((totalCompleted / totalTarget) * 100) : 0;

  // Checkin streak
  const checkins = dbAll("SELECT checkin_date FROM checkins ORDER BY checkin_date DESC");
  let streak = 0;
  const checkinDates = new Set(checkins.map(c => c.checkin_date));
  const d = new Date(today);
  while (checkinDates.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  const todayCheckin = checkins.find(c => c.checkin_date === today);
  const totalCheckins = checkins.length;

  // Daily plan
  const plan = dbGet("SELECT * FROM daily_plans WHERE date = ?", [today]);

  res.json({
    success: true,
    data: {
      user: {
        nickname: user.nickname || '吉他爱好者',
        total_practice_seconds: user.total_practice_seconds || 0,
      },
      today_progress: {
        overall_percent: overallPercent,
        items: progress.map(p => ({
          id: p.id,
          training_type: p.training_type,
          target_minutes: p.target_minutes,
          completed_minutes: p.completed_minutes,
        })),
      },
      checkin: {
        streak,
        total: totalCheckins,
        today_checked: !!todayCheckin,
      },
      daily_plan: plan || null,
    },
  });
});

export default router;
