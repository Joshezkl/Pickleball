import * as ratingService from './ratingService.js';
import * as statsService from './statsService.js';

export async function createMatch(conn, courtId, teamA, teamB) {
  const [result] = await conn.query(
    `INSERT INTO matches
     (court_id, team_a_player1, team_a_player2, team_b_player1, team_b_player2, status)
     VALUES (?, ?, ?, ?, ?, 'IN_MATCH')`,
    [courtId, teamA[0].id, teamA[1].id, teamB[0].id, teamB[1].id]
  );

  const matchId = result.insertId;
  await conn.query(
    "UPDATE courts SET status = 'IN_MATCH', current_match_id = ? WHERE id = ?",
    [matchId, courtId]
  );

  return getMatchById(conn, matchId);
}

export async function getMatchById(conn, matchId) {
  const [rows] = await conn.query(
    `SELECT m.*,
      pa1.name AS team_a_p1_name, pa2.name AS team_a_p2_name,
      pb1.name AS team_b_p1_name, pb2.name AS team_b_p2_name
     FROM matches m
     JOIN players pa1 ON pa1.id = m.team_a_player1
     JOIN players pa2 ON pa2.id = m.team_a_player2
     JOIN players pb1 ON pb1.id = m.team_b_player1
     JOIN players pb2 ON pb2.id = m.team_b_player2
     WHERE m.id = ?`,
    [matchId]
  );
  return rows[0] ? formatMatch(rows[0]) : null;
}

export function formatMatch(row) {
  return {
    id: row.id,
    courtId: row.court_id,
    status: row.status,
    scoreA: row.score_a,
    scoreB: row.score_b,
    winnerTeam: row.winner_team,
    createdAt: row.created_at,
    finishedAt: row.finished_at,
    teamA: {
      player1: { id: row.team_a_player1, name: row.team_a_p1_name },
      player2: { id: row.team_a_player2, name: row.team_a_p2_name },
    },
    teamB: {
      player1: { id: row.team_b_player1, name: row.team_b_p1_name },
      player2: { id: row.team_b_player2, name: row.team_b_p2_name },
    },
  };
}

export async function setMatchWaitingResult(conn, matchId, courtId) {
  await conn.query("UPDATE matches SET status = 'WAITING_RESULT' WHERE id = ?", [matchId]);
  await conn.query("UPDATE courts SET status = 'WAITING_RESULT' WHERE id = ?", [courtId]);
  return getMatchById(conn, matchId);
}

export async function finishMatch(conn, matchId, courtId, scoreA, scoreB, winnerTeam) {
  const match = await getMatchById(conn, matchId);
  if (!match) throw new Error('Match not found');

  const allIds = [
    match.teamA.player1.id,
    match.teamA.player2.id,
    match.teamB.player1.id,
    match.teamB.player2.id,
  ];
  const ratings = await ratingService.getPlayerRatings(conn, allIds);
  const ratingChanges = ratingService.calculateRatingChanges(match, ratings, winnerTeam);

  await conn.query(
    `UPDATE matches SET score_a = ?, score_b = ?, winner_team = ?, status = 'FINISHED', finished_at = NOW()
     WHERE id = ?`,
    [scoreA, scoreB, winnerTeam, matchId]
  );

  const winnerIds =
    winnerTeam === 'A'
      ? [match.teamA.player1.id, match.teamA.player2.id]
      : [match.teamB.player1.id, match.teamB.player2.id];
  const loserIds =
    winnerTeam === 'A'
      ? [match.teamB.player1.id, match.teamB.player2.id]
      : [match.teamA.player1.id, match.teamA.player2.id];

  for (const id of winnerIds) {
    await conn.query('UPDATE players SET wins = wins + 1 WHERE id = ?', [id]);
  }
  for (const id of loserIds) {
    await conn.query('UPDATE players SET losses = losses + 1 WHERE id = ?', [id]);
  }

  await ratingService.applyRatingChanges(conn, matchId, ratingChanges);

  const [finishedRow] = await conn.query('SELECT finished_at FROM matches WHERE id = ?', [matchId]);
  const finishedAt = finishedRow[0].finished_at;
  await statsService.recordPeriodStats(conn, ratingChanges, winnerIds, loserIds, finishedAt);

  await conn.query(
    "UPDATE courts SET status = 'AVAILABLE', current_match_id = NULL WHERE id = ?",
    [courtId]
  );

  const finishedMatch = await getMatchById(conn, matchId);
  const [rcRows] = await conn.query(
    `SELECT mrc.*, p.name AS player_name FROM match_rating_changes mrc
     JOIN players p ON p.id = mrc.player_id WHERE mrc.match_id = ?`,
    [matchId]
  );

  return {
    match: finishedMatch,
    winnerIds,
    loserIds,
    ratingChanges: rcRows,
  };
}
