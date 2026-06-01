import express from 'express';
import cors from 'cors';
import pool from './config/db.js';
import playersRouter from './routes/players.js';
import courtsRouter from './routes/courts.js';
import queuesRouter from './routes/queues.js';
import leaderboardRouter from './routes/leaderboard.js';
import matchRouter from './routes/match.js';
import historyRouter from './routes/history.js';
import calendarRouter from './routes/calendar.js';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'error', database: err.message });
  }
});

app.use('/api/players', playersRouter);
app.use('/api/courts', courtsRouter);
app.use('/api/queues', queuesRouter);
app.use('/api/leaderboard', leaderboardRouter);
app.use('/api/match', matchRouter);
app.use('/api/history', historyRouter);
app.use('/api/calendar', calendarRouter);

export default app;
