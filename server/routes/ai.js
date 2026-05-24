import { Router } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateSummary, generateSheetMusic, generateDailyPlan } from '../services/deepseekService.js';
import { recognizeTab } from '../services/tabService.js';
import { dbGet } from '../db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const router = Router();

// POST /api/ai/generate-summary
router.post('/generate-summary', async (req, res) => {
  try {
    const { course_id, course_title, course_description, category, level } = req.body;
    const summary = await generateSummary({ course_title, course_description, category, level });
    res.json({ success: true, data: { content: summary, course_id } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/ai/generate-sheet-music
router.post('/generate-sheet-music', async (req, res) => {
  try {
    const { practice_type, level, topic } = req.body;
    const sheetMusic = await generateSheetMusic({ practice_type, level, topic });
    res.json({ success: true, data: { content: sheetMusic } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/ai/generate-daily-plan
router.post('/generate-daily-plan', async (req, res) => {
  try {
    const plan = await generateDailyPlan();
    res.json({ success: true, data: { content: plan } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/ai/recognize-tab
router.post('/recognize-tab', async (req, res) => {
  try {
    const { sheet_id } = req.body;
    const sheet = dbGet("SELECT * FROM sheet_music WHERE id = ?", [sheet_id]);
    if (!sheet) return res.status(404).json({ success: false, error: 'Sheet not found' });

    // Parse file_path — may be JSON array or plain string
    let filePaths = [];
    const fp = sheet.file_path;
    if (fp.startsWith('[')) {
      try { filePaths = JSON.parse(fp); } catch { filePaths = [fp]; }
    } else {
      filePaths = [fp];
    }

    if (filePaths.length === 0) {
      return res.status(400).json({ success: false, error: 'No files found' });
    }

    // Use the first page for recognition
    const imagePath = path.join(__dirname, '..', 'uploads', filePaths[0]);
    const result = await recognizeTab(imagePath);

    // If multiple pages, note that in the result
    if (filePaths.length > 1) {
      result.page_note = `已识别第1页（共${filePaths.length}页），其他页请分别查看`;
    }

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
