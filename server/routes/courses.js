import { Router } from 'express';
import { dbAll, dbGet, dbRun, dbInsert } from '../db.js';

const router = Router();

// GET /api/courses
router.get('/', (req, res) => {
  const { level, category, search } = req.query;
  let sql = "SELECT c.*, cp.progress_percent, cp.completed FROM courses c LEFT JOIN course_progress cp ON c.id = cp.course_id WHERE 1=1";
  const params = [];
  if (level) { sql += " AND c.level = ?"; params.push(level); }
  if (category) { sql += " AND c.category = ?"; params.push(category); }
  if (search) { sql += " AND c.title LIKE ?"; params.push(`%${search}%`); }
  sql += " ORDER BY c.sort_order ASC";
  const courses = dbAll(sql, params);
  res.json({ success: true, data: courses });
});

// GET /api/courses/theory-modules
router.get('/theory-modules', (req, res) => {
  const modules = [
    { key: 'pitch', name: '音与高音', icon: '🎵', course_count: 0 },
    { key: 'interval', name: '音程', icon: '🎶', course_count: 0 },
    { key: 'chord', name: '和弦', icon: '🎸', course_count: 0 },
    { key: 'rhythm', name: '节奏', icon: '🥁', course_count: 0 },
    { key: 'mode', name: '调式', icon: '🎼', course_count: 0 },
  ];
  modules.forEach(m => {
    const result = dbGet("SELECT COUNT(*) as c FROM courses WHERE category = ?", [m.name]);
    m.course_count = result ? result.c : 0;
  });
  res.json({ success: true, data: modules });
});

// GET /api/courses/knowledge-levels
router.get('/knowledge-levels', (req, res) => {
  const levels = [
    { key: 'beginner', name: '入门基础', course_count: 0 },
    { key: 'intermediate', name: '进阶提升', course_count: 0 },
    { key: 'advanced', name: '高级应用', course_count: 0 },
  ];
  levels.forEach(l => {
    const result = dbGet("SELECT COUNT(*) as c FROM courses WHERE level = ?", [l.key]);
    l.course_count = result ? result.c : 0;
  });
  res.json({ success: true, data: levels });
});

// GET /api/courses/:id
router.get('/:id', (req, res) => {
  const course = dbGet(
    "SELECT c.*, cp.progress_percent, cp.completed, cp.last_position_sec FROM courses c LEFT JOIN course_progress cp ON c.id = cp.course_id WHERE c.id = ?",
    [req.params.id]
  );
  if (!course) return res.status(404).json({ success: false, error: 'Course not found' });
  course.notes = dbAll("SELECT * FROM course_notes WHERE course_id = ? ORDER BY created_at DESC", [req.params.id]);
  res.json({ success: true, data: course });
});

// POST /api/courses
router.post('/', (req, res) => {
  const { title, description, category, level, bilibili_url, bilibili_bv, duration_minutes } = req.body;
  if (!title || !category || !level) {
    return res.status(400).json({ success: false, error: 'title, category, level are required' });
  }
  const id = dbInsert(
    "INSERT INTO courses (title, description, category, level, bilibili_url, bilibili_bv, duration_minutes) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [title, description || '', category, level, bilibili_url || '', bilibili_bv || '', duration_minutes || 10],
    'courses'
  );
  const course = dbGet("SELECT * FROM courses WHERE id = ?", [id]);
  res.status(201).json({ success: true, data: course });
});

// PUT /api/courses/:id
router.put('/:id', (req, res) => {
  const { title, description, category, level, bilibili_url, bilibili_bv, duration_minutes } = req.body;
  dbRun(
    "UPDATE courses SET title=?, description=?, category=?, level=?, bilibili_url=?, bilibili_bv=?, duration_minutes=?, updated_at=datetime('now','localtime') WHERE id=?",
    [title, description, category, level, bilibili_url, bilibili_bv, duration_minutes, req.params.id]
  );
  const course = dbGet("SELECT * FROM courses WHERE id = ?", [req.params.id]);
  res.json({ success: true, data: course });
});

// DELETE /api/courses/:id
router.delete('/:id', (req, res) => {
  dbRun("DELETE FROM courses WHERE id = ?", [req.params.id]);
  dbRun("DELETE FROM course_progress WHERE course_id = ?", [req.params.id]);
  dbRun("DELETE FROM course_notes WHERE course_id = ?", [req.params.id]);
  res.json({ success: true, message: 'Deleted' });
});

// PUT /api/courses/:id/progress
router.put('/:id/progress', (req, res) => {
  const { progress_percent, last_position_sec, completed } = req.body;
  const existing = dbGet("SELECT * FROM course_progress WHERE course_id = ?", [req.params.id]);
  if (existing) {
    dbRun(
      "UPDATE course_progress SET progress_percent=?, last_position_sec=?, completed=?, updated_at=datetime('now','localtime') WHERE course_id=?",
      [progress_percent || 0, last_position_sec || 0, completed ? 1 : 0, req.params.id]
    );
  } else {
    dbRun(
      "INSERT INTO course_progress (course_id, progress_percent, last_position_sec, completed, started_at) VALUES (?, ?, ?, ?, datetime('now','localtime'))",
      [req.params.id, progress_percent || 0, last_position_sec || 0, completed ? 1 : 0]
    );
  }
  const progress = dbGet("SELECT * FROM course_progress WHERE course_id = ?", [req.params.id]);
  res.json({ success: true, data: progress });
});

// GET /api/courses/:id/notes
router.get('/:id/notes', (req, res) => {
  const notes = dbAll("SELECT * FROM course_notes WHERE course_id = ? ORDER BY created_at DESC", [req.params.id]);
  res.json({ success: true, data: notes });
});

// POST /api/courses/:id/notes
router.post('/:id/notes', (req, res) => {
  const { content, is_ai_generated } = req.body;
  dbRun(
    "INSERT INTO course_notes (course_id, content, is_ai_generated) VALUES (?, ?, ?)",
    [req.params.id, content || '', is_ai_generated ? 1 : 0]
  );
  const notes = dbAll("SELECT * FROM course_notes WHERE course_id = ? ORDER BY created_at DESC", [req.params.id]);
  res.status(201).json({ success: true, data: notes });
});

export default router;
