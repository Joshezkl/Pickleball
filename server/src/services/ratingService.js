const K_FACTOR = 6;
const SCALE = 25;

function expectedScore(playerRating, opponentAvg) {
  return 1 / (1 + Math.pow(10, (opponentAvg - playerRating) / SCALE));
}

function clampRating(r) {
  return Math.max(0, Math.min(100, Math.round(r * 100) / 100));
}

export async function getPlayerRatings(conn, playerIds) {
  const [rows] = await conn.query(
    'SELECT id, rating FROM players WHERE id IN (?)',
    [playerIds]
  );
  const map = {};
  for (const row of rows) map[row.id] = Number(row.rating);
  return map;
}

export function calculateRatingChanges(match, ratings, winnerTeam) {
  const teamAIds = [match.teamA.player1.id, match.teamA.player2.id];
  const teamBIds = [match.teamB.player1.id, match.teamB.player2.id];
  const teamAAvg = (ratings[teamAIds[0]] + ratings[teamAIds[1]]) / 2;
  const teamBAvg = (ratings[teamBIds[0]] + ratings[teamBIds[1]]) / 2;

  const changes = [];

  for (const id of teamAIds) {
    const before = ratings[id];
    const oppAvg = teamBAvg;
    const actual = winnerTeam === 'A' ? 1 : 0;
    const expected = expectedScore(before, oppAvg);
    const delta = K_FACTOR * (actual - expected);
    const after = clampRating(before + delta);
    changes.push({ playerId: id, ratingBefore: before, ratingAfter: after, ratingChange: Math.round((after - before) * 100) / 100 });
  }

  for (const id of teamBIds) {
    const before = ratings[id];
    const oppAvg = teamAAvg;
    const actual = winnerTeam === 'B' ? 1 : 0;
    const expected = expectedScore(before, oppAvg);
    const delta = K_FACTOR * (actual - expected);
    const after = clampRating(before + delta);
    changes.push({ playerId: id, ratingBefore: before, ratingAfter: after, ratingChange: Math.round((after - before) * 100) / 100 });
  }

  return changes;
}

export async function applyRatingChanges(conn, matchId, changes) {
  for (const c of changes) {
    await conn.query(
      `INSERT INTO match_rating_changes (match_id, player_id, rating_before, rating_after, rating_change)
       VALUES (?, ?, ?, ?, ?)`,
      [matchId, c.playerId, c.ratingBefore, c.ratingAfter, c.ratingChange]
    );
    await conn.query(
      `UPDATE players SET rating = ?, highest_rating = GREATEST(highest_rating, ?) WHERE id = ?`,
      [c.ratingAfter, c.ratingAfter, c.playerId]
    );
  }
}
