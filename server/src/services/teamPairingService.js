const SPLITS = [
  { teamA: [0, 1], teamB: [2, 3] },
  { teamA: [0, 2], teamB: [1, 3] },
  { teamA: [0, 3], teamB: [1, 2] },
];

export async function loadLastPartners(conn, playerIds) {
  const [rows] = await conn.query(
    'SELECT id, last_partner_id FROM players WHERE id IN (?)',
    [playerIds]
  );
  const map = {};
  for (const row of rows) map[row.id] = row.last_partner_id;
  return map;
}

function partnerPenalty(id1, id2, lastPartners) {
  if (lastPartners[id1] === id2 || lastPartners[id2] === id1) return 100;
  return 0;
}

export function pairTeams(players, lastPartners) {
  if (players.length !== 4) {
    return { teamA: players.slice(0, 2), teamB: players.slice(2, 4) };
  }

  let best = null;
  let bestScore = Infinity;

  for (const split of SPLITS) {
    const teamA = [players[split.teamA[0]], players[split.teamA[1]]];
    const teamB = [players[split.teamB[0]], players[split.teamB[1]]];

    let score = 0;
    score += partnerPenalty(teamA[0].id, teamA[1].id, lastPartners);
    score += partnerPenalty(teamB[0].id, teamB[1].id, lastPartners);

    const ids = players.map((p) => p.id);
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const werePartners =
          lastPartners[ids[i]] === ids[j] || lastPartners[ids[j]] === ids[i];
        const sameTeam =
          (split.teamA.includes(i) && split.teamA.includes(j)) ||
          (split.teamB.includes(i) && split.teamB.includes(j));
        if (werePartners && sameTeam) score += 50;
      }
    }

    if (score < bestScore) {
      bestScore = score;
      best = { teamA, teamB };
    }
  }

  return best || { teamA: [players[0], players[1]], teamB: [players[2], players[3]] };
}

export async function updateLastPartners(conn, teamA, teamB) {
  await conn.query('UPDATE players SET last_partner_id = ? WHERE id = ?', [
    teamA[1].id,
    teamA[0].id,
  ]);
  await conn.query('UPDATE players SET last_partner_id = ? WHERE id = ?', [
    teamA[0].id,
    teamA[1].id,
  ]);
  await conn.query('UPDATE players SET last_partner_id = ? WHERE id = ?', [
    teamB[1].id,
    teamB[0].id,
  ]);
  await conn.query('UPDATE players SET last_partner_id = ? WHERE id = ?', [
    teamB[0].id,
    teamB[1].id,
  ]);
}
