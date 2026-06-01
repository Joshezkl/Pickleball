import { Router } from 'express';
import pool from '../config/db.js';
import { requireAdminPin } from '../middleware/adminPin.js';
import * as courtManager from '../services/courtManager.js';
import * as historyService from '../services/historyService.js';

const router = Router();

router.get('/:id/stats', async (req, res) => {
  try {
    const stats = await historyService.getPlayerStats(pool, Number(req.params.id));
    if (!stats) return res.status(404).json({ error: 'Player not found' });
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (_req, res) => {
  try {
    const [players] = await pool.query(
      `SELECT id, name, wins, losses, rating, highest_rating,
              (wins + losses) AS matches_played
       FROM players ORDER BY name ASC`
    );
    res.json(players);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAdminPin, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Player name is required' });
    }
    const result = await courtManager.addPlayer(name);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', requireAdminPin, async (req, res) => {
  try {
    const result = await courtManager.removePlayer(Number(req.params.id));
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
