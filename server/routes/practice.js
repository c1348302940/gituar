import { Router } from 'express';
import { dbAll, dbGet, dbRun, dbInsert } from '../db.js';

const router = Router();

// 练习类型定义（含阶段式指导）
const practiceTypes = {
  chord_change: {
    name: '和弦转换练习',
    icon: '🎸',
    phases: [
      { phase: 1, name: 'F和弦定型', description: '食指横按1品全部6弦，中指按3弦2品，无名指按5弦3品，小指按4弦3品。确保每音清晰无杂音。', time_minutes: 4 },
      { phase: 2, name: 'F与Bm转换', description: 'F和弦（1品横按）→ Bm和弦（2品横按，中指无名指小指按2弦3弦4弦的3品4品）。慢速转换，保持食指横按姿态。', time_minutes: 3 },
      { phase: 3, name: '横按和弦循环', description: 'F(1品) → Bm(2品) → F#m(2品) → Gm(3品) → G(3品) → A(5品)。每个和弦弹4拍，重点练习横按位置的快速滑动。', time_minutes: 3 },
      { phase: 4, name: '放松收尾', description: '轻轻抖动手腕，伸展手指。喝口水，横按练习对手指力量消耗较大。', time_minutes: 1 },
    ],
  },
  spider_walk: {
    name: '爬格子练习',
    icon: '🕷️',
    phases: [
      { phase: 1, name: '单弦上行', description: '从6弦第5品开始，食指-中指-无名指-小指依次按5-6-7-8品。注意手指尽量靠近品柱，每音清晰。', time_minutes: 4 },
      { phase: 2, name: '跨弦练习', description: '从6弦到1弦，每弦弹完4个音后换下一根弦。保持均匀的节奏，手指不要离弦太高。', time_minutes: 3 },
      { phase: 3, name: '反向爬行', description: '从1弦第8品开始向下爬，小指-无名指-中指-食指依次松开。这是锻炼灵活性的关键练习。', time_minutes: 3 },
      { phase: 4, name: '放松收尾', description: '轻轻抖动手腕放松。深呼吸，感受手指的血液流动。', time_minutes: 1 },
    ],
  },
  rhythm: {
    name: '节奏训练',
    icon: '🥁',
    phases: [
      { phase: 1, name: '基础节奏型', description: '用Am和弦弹奏"下 下 上 上下 下 上"经典节奏型。右手匀速摆动，不要停顿。', time_minutes: 4 },
      { phase: 2, name: '附点与切分', description: '练习附点八分音符节奏：下(长) 上(短) 下(正常)。感受长短交替的律动感。', time_minutes: 3 },
      { phase: 3, name: '混合节奏', description: '将前两个节奏型交替进行，每4小节变换一次。重点是变换时不要失去速度。', time_minutes: 3 },
      { phase: 4, name: '放松收尾', description: '回到简单节奏型，闭眼感受律动。用脚轻踏地面辅助保持拍子。', time_minutes: 1 },
    ],
  },
};

// GET /api/practice/types
router.get('/types', (req, res) => {
  res.json({ success: true, data: practiceTypes });
});

// POST /api/practice/sessions
router.post('/sessions', (req, res) => {
  const { practice_type, practice_mode, target_seconds } = req.body;
  if (!practice_type || !practice_mode) {
    return res.status(400).json({ success: false, error: 'practice_type and practice_mode are required' });
  }
  const id = dbInsert(
    "INSERT INTO practice_sessions (practice_type, practice_mode, target_seconds, actual_seconds, started_at) VALUES (?, ?, ?, 0, datetime('now','localtime'))",
    [practice_type, practice_mode, target_seconds || null],
    'practice_sessions'
  );
  const session = dbGet("SELECT * FROM practice_sessions WHERE id = ?", [id]);
  res.status(201).json({ success: true, data: session });
});

// PUT /api/practice/sessions/:id
router.put('/sessions/:id', (req, res) => {
  const { actual_seconds, phase, notes, metronome_bpm } = req.body;
  dbRun(
    "UPDATE practice_sessions SET actual_seconds=?, phase=?, notes=?, metronome_bpm=?, ended_at=datetime('now','localtime') WHERE id=?",
    [actual_seconds || 0, phase || 1, notes || '', metronome_bpm || null, req.params.id]
  );
  const session = dbGet("SELECT * FROM practice_sessions WHERE id = ?", [req.params.id]);

  // Update training progress and total practice time
  if (actual_seconds > 0 && session) {
    const today = new Date().toISOString().slice(0, 10);
    const minutes = Math.round(actual_seconds / 60);
    dbRun(
      "UPDATE training_progress SET completed_minutes = completed_minutes + ?, updated_at = datetime('now','localtime') WHERE date = ? AND training_type = ?",
      [minutes, today, session.practice_type]
    );
    dbRun("UPDATE user_profile SET total_practice_seconds = total_practice_seconds + ? WHERE id = 1", [actual_seconds]);
  }

  res.json({ success: true, data: session });
});

// GET /api/practice/sessions
router.get('/sessions', (req, res) => {
  const { limit = 20, type } = req.query;
  let sql = "SELECT * FROM practice_sessions";
  const params = [];
  if (type) { sql += " WHERE practice_type = ?"; params.push(type); }
  sql += " ORDER BY started_at DESC LIMIT ?";
  params.push(parseInt(limit));
  const sessions = dbAll(sql, params);
  res.json({ success: true, data: sessions });
});

// GET /api/practice/sessions/:id
router.get('/sessions/:id', (req, res) => {
  const session = dbGet("SELECT * FROM practice_sessions WHERE id = ?", [req.params.id]);
  if (!session) return res.status(404).json({ success: false, error: 'Session not found' });
  res.json({ success: true, data: session });
});

// GET /api/practice/stats
router.get('/stats', (req, res) => {
  const total = dbGet("SELECT COUNT(*) as count, COALESCE(SUM(actual_seconds), 0) as total_seconds FROM practice_sessions");
  const byType = dbAll(
    "SELECT practice_type, COUNT(*) as count, COALESCE(SUM(actual_seconds), 0) as total_seconds FROM practice_sessions GROUP BY practice_type"
  );
  res.json({ success: true, data: { total, by_type: byType } });
});

export default router;
