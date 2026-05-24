import { Router } from 'express';
import { parseBilibiliUrl } from '../services/bilibiliService.js';

const router = Router();

// POST /api/bilibili/parse
router.post('/parse', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ success: false, error: 'URL is required' });
    const info = await parseBilibiliUrl(url);
    res.json({ success: true, data: info });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

export default router;
