import { Router } from 'express';
import pool from '../config/db.js';
import * as statsService from '../services/statsService.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const rows = await statsService.getAllTimeLeaderboard(pool);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/daily', async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().slice(0, 10);
    const rows = await statsService.getDailyLeaderboard(pool, date);
    res.json({ date, players: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/monthly', async (req, res) => {
  try {
    const now = new Date();
    const year = Number(req.query.year) || now.getFullYear();
    const month = Number(req.query.month) || now.getMonth() + 1;
    const rows = await statsService.getMonthlyLeaderboard(pool, year, month);
    const availableMonths = await statsService.getAvailableMonths(pool);
    res.json({ year, month, players: rows, availableMonths });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/alltime', async (_req, res) => {
  try {
    const rows = await statsService.getAllTimeLeaderboard(pool);
    res.json({ players: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
