import * as matchService from './matchService.js';

export async function getMatchesByDate(db, date) {
  const [rows] = await db.query(
    `SELECT m.*,
      pa1.name AS team_a_p1_name, pa2.name AS team_a_p2_name,
      pb1.name AS team_b_p1_name, pb2.name AS team_b_p2_name
     FROM matches m
     JOIN players pa1 ON pa1.id = m.team_a_player1
     JOIN players pa2 ON pa2.id = m.team_a_player2
     JOIN players pb1 ON pb1.id = m.team_b_player1
     JOIN players pb2 ON pb2.id = m.team_b_player2
     WHERE m.status = 'FINISHED' AND DATE(m.finished_at) = ?
     ORDER BY m.finished_at DESC`,
    [date]
  );

  const matches = [];
  for (const row of rows) {
    const match = matchService.formatMatch(row);
    const [ratingChanges] = await db.query(
      `SELECT mrc.*, p.name AS player_name
       FROM match_rating_changes mrc
       JOIN players p ON p.id = mrc.player_id
       WHERE mrc.match_id = ?`,
      [match.id]
    );
    matches.push({ ...match, ratingChanges });
  }
  return matches;
}

export async function getPlayerStats(db, playerId) {
  const [players] = await db.query(
    `SELECT id, name, wins, losses, rating, highest_rating,
            (wins + losses) AS matches_played,
            CASE WHEN (wins + losses) > 0 THEN ROUND(wins / (wins + losses) * 100, 1) ELSE 0 END AS win_rate
     FROM players WHERE id = ?`,
    [playerId]
  );
  if (!players.length) return null;

  const player = players[0];

  const [recentMatches] = await db.query(
    `SELECT m.*,
      pa1.name AS team_a_p1_name, pa2.name AS team_a_p2_name,
      pb1.name AS team_b_p1_name, pb2.name AS team_b_p2_name
     FROM matches m
     JOIN players pa1 ON pa1.id = m.team_a_player1
     JOIN players pa2 ON pa2.id = m.team_a_player2
     JOIN players pb1 ON pb1.id = m.team_b_player1
     JOIN players pb2 ON pb2.id = m.team_b_player2
     WHERE m.status = 'FINISHED'
     AND (m.team_a_player1 = ? OR m.team_a_player2 = ? OR m.team_b_player1 = ? OR m.team_b_player2 = ?)
     ORDER BY m.finished_at DESC
     LIMIT 20`,
    [playerId, playerId, playerId, playerId]
  );

  const matchHistory = [];
  for (const row of recentMatches) {
    const match = matchService.formatMatch(row);
    const [rc] = await db.query(
      'SELECT rating_before, rating_after, rating_change FROM match_rating_changes WHERE match_id = ? AND player_id = ?',
      [match.id, playerId]
    );
    const won =
      (match.winnerTeam === 'A' &&
        (match.teamA.player1.id === playerId || match.teamA.player2.id === playerId)) ||
      (match.winnerTeam === 'B' &&
        (match.teamB.player1.id === playerId || match.teamB.player2.id === playerId));
    matchHistory.push({ ...match, ratingChange: rc[0] || null, won });
  }

  const [todayStats] = await db.query(
    'SELECT * FROM daily_player_stats WHERE player_id = ? AND stat_date = CURDATE()',
    [playerId]
  );

  const [monthStats] = await db.query(
    'SELECT * FROM monthly_player_stats WHERE player_id = ? AND year = YEAR(CURDATE()) AND month = MONTH(CURDATE())',
    [playerId]
  );

  return {
    player,
    matchHistory,
    today: todayStats[0] || null,
    thisMonth: monthStats[0] || null,
  };
}

export async function getMatchHistory(db, limit = 50) {
  const [rows] = await db.query(
    `SELECT m.*,
      pa1.name AS team_a_p1_name, pa2.name AS team_a_p2_name,
      pb1.name AS team_b_p1_name, pb2.name AS team_b_p2_name
     FROM matches m
     JOIN players pa1 ON pa1.id = m.team_a_player1
     JOIN players pa2 ON pa2.id = m.team_a_player2
     JOIN players pb1 ON pb1.id = m.team_b_player1
     JOIN players pb2 ON pb2.id = m.team_b_player2
     WHERE m.status = 'FINISHED'
     ORDER BY m.finished_at DESC
     LIMIT ?`,
    [limit]
  );

  const matches = [];
  for (const row of rows) {
    const match = matchService.formatMatch(row);
    const [ratingChanges] = await db.query(
      `SELECT mrc.*, p.name AS player_name FROM match_rating_changes mrc
       JOIN players p ON p.id = mrc.player_id WHERE mrc.match_id = ?`,
      [match.id]
    );
    matches.push({ ...match, ratingChanges });
  }
  return matches;
}
