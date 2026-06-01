import { Router } from 'express';
import pool from '../config/db.js';
import * as historyService from '../services/historyService.js';
import * as statsService from '../services/statsService.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().slice(0, 10);

    const [datesWithMatches] = await pool.query(
      `SELECT DISTINCT DATE(finished_at) AS d, COUNT(*) AS match_count
       FROM matches WHERE status = 'FINISHED' AND finished_at IS NOT NULL
       GROUP BY DATE(finished_at) ORDER BY d DESC LIMIT 90`
    );

    const matches = await historyService.getMatchesByDate(pool, date);
    const dailyLeaderboard = await statsService.getDailyLeaderboard(pool, date);

    res.json({
      date,
      datesWithMatches,
      matches,
      dailyLeaderboard,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
