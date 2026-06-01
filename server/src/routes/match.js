import { Router } from 'express';
import { requireAdminPin } from '../middleware/adminPin.js';
import * as courtManager from '../services/courtManager.js';

const router = Router();

router.post('/assign', requireAdminPin, async (req, res) => {
  try {
    const { courtId, playerIds } = req.body;
    if (!courtId || !playerIds) {
      return res.status(400).json({ error: 'courtId and playerIds (array of 4) are required' });
    }
    const result = await courtManager.assignPlayersToCourt(Number(courtId), playerIds);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/end', requireAdminPin, async (req, res) => {
  try {
    const { courtId } = req.body;
    if (!courtId) {
      return res.status(400).json({ error: 'courtId is required' });
    }
    const match = await courtManager.endMatch(Number(courtId));
    res.json({ match });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/remove-player', requireAdminPin, async (req, res) => {
  try {
    const { playerId } = req.body;
    if (!playerId) {
      return res.status(400).json({ error: 'playerId is required' });
    }
    const result = await courtManager.removePlayerFromMatch(Number(playerId));
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/finish', requireAdminPin, async (req, res) => {
  try {
    const { courtId, scoreA, scoreB, winnerTeam } = req.body;
    if (!courtId || scoreA == null || scoreB == null || !winnerTeam) {
      return res.status(400).json({ error: 'courtId, scoreA, scoreB, and winnerTeam are required' });
    }
    if (!['A', 'B'].includes(winnerTeam)) {
      return res.status(400).json({ error: 'winnerTeam must be A or B' });
    }
    const result = await courtManager.finishMatch(
      Number(courtId),
      Number(scoreA),
      Number(scoreB),
      winnerTeam
    );
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
