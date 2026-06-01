import { Router } from 'express';
import * as queueService from '../services/queueService.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const queues = await queueService.getQueues();
    res.json(queues);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
