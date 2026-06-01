import { Router } from 'express';
import pool from '../config/db.js';
import * as historyService from '../services/historyService.js';

const router = Router();

router.get('/matches', async (req, res) => {
  try {
    const { date, limit } = req.query;
    if (date) {
      const matches = await historyService.getMatchesByDate(pool, date);
      return res.json(matches);
    }
    const matches = await historyService.getMatchHistory(pool, limit ? Number(limit) : 50);
    res.json(matches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
