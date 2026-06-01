export async function recordPeriodStats(conn, changes, winnerIds, loserIds, finishedAt) {
  const date = new Date(finishedAt);
  const statDate = date.toISOString().slice(0, 10);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;

  const changeMap = {};
  for (const c of changes) changeMap[c.playerId] = c;

  const allIds = [...winnerIds, ...loserIds];

  for (const playerId of allIds) {
    const isWinner = winnerIds.includes(playerId);
    const c = changeMap[playerId];

    await conn.query(
      `INSERT INTO daily_player_stats (player_id, stat_date, wins, losses, matches_played, rating_end, rating_change)
       VALUES (?, ?, ?, ?, 1, ?, ?)
       ON DUPLICATE KEY UPDATE
         wins = wins + VALUES(wins),
         losses = losses + VALUES(losses),
         matches_played = matches_played + 1,
         rating_end = VALUES(rating_end),
         rating_change = rating_change + VALUES(rating_change)`,
      [
        playerId,
        statDate,
        isWinner ? 1 : 0,
        isWinner ? 0 : 1,
        c.ratingAfter,
        c.ratingChange,
      ]
    );

    await conn.query(
      `INSERT INTO monthly_player_stats (player_id, year, month, wins, losses, matches_played, rating_end, rating_change)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)
       ON DUPLICATE KEY UPDATE
         wins = wins + VALUES(wins),
         losses = losses + VALUES(losses),
         matches_played = matches_played + 1,
         rating_end = VALUES(rating_end),
         rating_change = rating_change + VALUES(rating_change)`,
      [
        playerId,
        year,
        month,
        isWinner ? 1 : 0,
        isWinner ? 0 : 1,
        c.ratingAfter,
        c.ratingChange,
      ]
    );
  }
}

export async function getDailyLeaderboard(db, date) {
  const [rows] = await db.query(
    `SELECT p.id, p.name, d.wins, d.losses, d.matches_played, d.rating_end AS rating, d.rating_change
     FROM daily_player_stats d
     JOIN players p ON p.id = d.player_id
     WHERE d.stat_date = ?
     ORDER BY d.rating_end DESC, d.wins DESC, d.losses ASC`,
    [date]
  );
  return rows;
}

export async function getMonthlyLeaderboard(db, year, month) {
  const [rows] = await db.query(
    `SELECT p.id, p.name, m.wins, m.losses, m.matches_played, m.rating_end AS rating, m.rating_change
     FROM monthly_player_stats m
     JOIN players p ON p.id = m.player_id
     WHERE m.year = ? AND m.month = ?
     ORDER BY m.rating_end DESC, m.wins DESC, m.losses ASC`,
    [year, month]
  );
  return rows;
}

export async function getAllTimeLeaderboard(db) {
  const [rows] = await db.query(
    `SELECT id, name, wins, losses, rating, highest_rating,
            (wins + losses) AS matches_played,
            CASE WHEN (wins + losses) > 0 THEN ROUND(wins / (wins + losses) * 100, 1) ELSE 0 END AS win_rate
     FROM players
     ORDER BY rating DESC, wins DESC, losses ASC, name ASC`
  );
  return rows;
}

export async function getAvailableMonths(db) {
  const [rows] = await db.query(
    `SELECT DISTINCT year, month FROM monthly_player_stats ORDER BY year DESC, month DESC`
  );
  return rows;
}
