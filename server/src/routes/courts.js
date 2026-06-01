import { Router } from 'express';
import * as courtManager from '../services/courtManager.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const courts = await courtManager.getCourtsWithMatches();
    res.json(courts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
