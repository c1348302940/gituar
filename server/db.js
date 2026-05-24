import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'data', 'guitar.db');

let db = null;

export async function getDb() {
  if (db) return db;

  const SQL = await initSqlJs();
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

  var isNew = false;
  try {
    var buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } catch (e) {
    db = new SQL.Database();
    isNew = true;
  }

  runMigrations(db);
  if (isNew) seedData(db);
  saveDb();

  return db;
}

function saveDb() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function runMigrations(database) {
  database.run(`CREATE TABLE IF NOT EXISTS user_profile (
    id INTEGER PRIMARY KEY DEFAULT 1,
    nickname TEXT NOT NULL DEFAULT '吉他爱好者',
    avatar_url TEXT DEFAULT '',
    daily_goal_minutes INTEGER DEFAULT 30,
    practice_reminder INTEGER DEFAULT 0,
    reminder_time TEXT DEFAULT '09:00',
    metronome_bpm INTEGER DEFAULT 120,
    metronome_time_sig TEXT DEFAULT '4/4',
    metronome_accent INTEGER DEFAULT 1,
    theme TEXT DEFAULT 'light',
    total_practice_seconds INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    updated_at TEXT DEFAULT (datetime('now','localtime'))
  )`);

  database.run(`CREATE TABLE IF NOT EXISTS checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    checkin_date TEXT NOT NULL,
    checkin_type TEXT NOT NULL,
    practice_minutes INTEGER DEFAULT 0,
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now','localtime'))
  )`);
  database.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_checkins_date ON checkins(checkin_date)`);

  database.run(`CREATE TABLE IF NOT EXISTS training_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    training_type TEXT NOT NULL,
    target_minutes INTEGER NOT NULL DEFAULT 10,
    completed_minutes INTEGER DEFAULT 0,
    updated_at TEXT DEFAULT (datetime('now','localtime'))
  )`);
  database.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_training_date_type ON training_progress(date, training_type)`);

  database.run(`CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    category TEXT NOT NULL,
    level TEXT NOT NULL,
    bilibili_url TEXT DEFAULT '',
    bilibili_bv TEXT DEFAULT '',
    duration_minutes INTEGER DEFAULT 10,
    sort_order INTEGER DEFAULT 0,
    is_builtin INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    updated_at TEXT DEFAULT (datetime('now','localtime'))
  )`);

  database.run(`CREATE TABLE IF NOT EXISTS course_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL REFERENCES courses(id),
    progress_percent INTEGER DEFAULT 0,
    last_position_sec INTEGER DEFAULT 0,
    completed INTEGER DEFAULT 0,
    started_at TEXT,
    completed_at TEXT,
    updated_at TEXT DEFAULT (datetime('now','localtime'))
  )`);

  database.run(`CREATE TABLE IF NOT EXISTS course_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL REFERENCES courses(id),
    content TEXT DEFAULT '',
    is_ai_generated INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now','localtime'))
  )`);

  database.run(`CREATE TABLE IF NOT EXISTS watch_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL,
    course_title TEXT DEFAULT '',
    video_title TEXT DEFAULT '',
    video_url TEXT DEFAULT '',
    watched_at TEXT DEFAULT (datetime('now','localtime'))
  )`);

  database.run(`CREATE TABLE IF NOT EXISTS practice_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    practice_type TEXT NOT NULL,
    practice_mode TEXT NOT NULL,
    target_seconds INTEGER,
    actual_seconds INTEGER NOT NULL DEFAULT 0,
    phase INTEGER DEFAULT 1,
    metronome_bpm INTEGER,
    notes TEXT DEFAULT '',
    started_at TEXT NOT NULL,
    ended_at TEXT DEFAULT (datetime('now','localtime'))
  )`);

  database.run(`CREATE TABLE IF NOT EXISTS sheet_music (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    category TEXT DEFAULT '',
    file_path TEXT NOT NULL,
    file_type TEXT NOT NULL DEFAULT 'image',
    source TEXT DEFAULT 'upload',
    source_url TEXT DEFAULT '',
    is_favorite INTEGER DEFAULT 0,
    tags TEXT DEFAULT '[]',
    created_at TEXT DEFAULT (datetime('now','localtime')),
    updated_at TEXT DEFAULT (datetime('now','localtime'))
  )`);

  database.run(`CREATE TABLE IF NOT EXISTS daily_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    course_ids TEXT DEFAULT '[]',
    practice_items TEXT DEFAULT '[]',
    notes TEXT DEFAULT '',
    is_system_generated INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now','localtime'))
  )`);
  database.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_daily_plans_date ON daily_plans(date)`);
}

function seedData(database) {
  // Seed user profile
  const existing = database.exec("SELECT id FROM user_profile LIMIT 1");
  if (existing.length === 0 || existing[0].values.length === 0) {
    database.run(`INSERT INTO user_profile (id) VALUES (1)`);
  }

  // Seed builtin courses
  const courseCount = database.exec("SELECT COUNT(*) as c FROM courses WHERE is_builtin = 1");
  if (courseCount[0] && courseCount[0].values[0][0] > 0) return;

  const courses = [
    // 入门基础
    { title: '五线谱基础', description: '认识五线谱的线与间，学习音高的表示方法', category: '音与高音', level: 'beginner', sort_order: 1 },
    { title: '音符与休止符', description: '学习全音符、二分音符、四分音符及对应休止符', category: '音与高音', level: 'beginner', sort_order: 2 },
    { title: '音名与唱名', description: '掌握C D E F G A B与do re mi fa sol la si的对应关系', category: '音与高音', level: 'beginner', sort_order: 3 },
    { title: '半音与全音', description: '理解半音和全音的概念，为音程学习打下基础', category: '音程', level: 'beginner', sort_order: 4 },
    { title: '吉他指板上的音名', description: '熟悉吉他前五品各弦的音名位置', category: '音与高音', level: 'beginner', sort_order: 5 },
    // 进阶提升
    { title: '大三和弦与小三和弦', description: '学习大三度+小三度与小三度+大三度的和弦构成原理', category: '和弦', level: 'intermediate', sort_order: 6 },
    { title: '七和弦入门', description: '了解大七、小七、属七和弦的构成与指法', category: '和弦', level: 'intermediate', sort_order: 7 },
    { title: '常用节奏型', description: '掌握4/4拍常见分解和弦节奏型', category: '节奏', level: 'intermediate', sort_order: 8 },
    { title: '大调音阶', description: '学习大调音阶的全半关系与指板排列', category: '调式', level: 'intermediate', sort_order: 9 },
    { title: '小调音阶', description: '自然小调、和声小调、旋律小调的区别与运用', category: '调式', level: 'intermediate', sort_order: 10 },
    // 高级应用
    { title: '和弦转位', description: '理解和弦转位的概念及在吉他上的应用', category: '和弦', level: 'advanced', sort_order: 11 },
    { title: '五声音阶即兴', description: '学习大小调五声音阶在即兴solo中的运用', category: '调式', level: 'advanced', sort_order: 12 },
    { title: '复杂节奏与切分音', description: '掌握切分音、三连音等复杂节奏技巧', category: '节奏', level: 'advanced', sort_order: 13 },
  ];

  const stmt = database.prepare(
    "INSERT INTO courses (title, description, category, level, sort_order, is_builtin) VALUES (?, ?, ?, ?, ?, 1)"
  );
  for (const c of courses) {
    stmt.run([c.title, c.description, c.category, c.level, c.sort_order]);
  }
  stmt.free();
}

export function dbRun(sql, params = []) {
  db.run(sql, params);
  saveDb();
}

export function dbInsert(sql, params = [], table = '') {
  db.run(sql, params);
  saveDb();
  if (table) {
    const rows = dbAll(`SELECT id FROM ${table} ORDER BY id DESC LIMIT 1`);
    return rows.length > 0 ? rows[0].id : 0;
  }
  return 0;
}

export function dbGet(sql, params = []) {
  const result = db.exec(sql, params);
  if (result.length === 0 || result[0].values.length === 0) return null;
  const columns = result[0].columns;
  const row = result[0].values[0];
  const obj = {};
  columns.forEach((col, i) => obj[col] = row[i]);
  return obj;
}

export function dbAll(sql, params = []) {
  const result = db.exec(sql, params);
  if (result.length === 0 || result[0].values.length === 0) return [];
  const columns = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    columns.forEach((col, i) => obj[col] = row[i]);
    return obj;
  });
}
