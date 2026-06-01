const QUEUE_PRIORITY = ['winner', 'loser'];

export async function getQueues(conn) {
  const db = conn || (await import('../config/db.js')).default;
  const [rows] = await db.query(
    `SELECT q.id, q.player_id, q.queue_type, q.position, p.name, p.wins, p.losses, p.rating
     FROM queues q
     JOIN players p ON p.id = q.player_id
     WHERE q.queue_type IN ('winner', 'loser')
     ORDER BY q.queue_type, q.position ASC`
  );

  const result = { winner: [], loser: [] };
  for (const row of rows) {
    const type = row.queue_type === 'loser' ? 'loser' : 'winner';
    result[type].push({
      id: row.id,
      playerId: row.player_id,
      name: row.name,
      wins: row.wins,
      losses: row.losses,
      rating: Number(row.rating),
      position: row.position,
    });
  }
  return result;
}

export async function addToQueue(conn, playerId, queueType) {
  if (queueType === 'waiting') queueType = 'winner';
  const [maxRow] = await conn.query(
    'SELECT COALESCE(MAX(position), 0) AS maxPos FROM queues WHERE queue_type = ?',
    [queueType]
  );
  const position = maxRow[0].maxPos + 1;
  await conn.query(
    'INSERT INTO queues (player_id, queue_type, position) VALUES (?, ?, ?)',
    [playerId, queueType, position]
  );
}

export async function isPlayerInQueue(conn, playerId) {
  const [rows] = await conn.query('SELECT id FROM queues WHERE player_id = ?', [playerId]);
  return rows.length > 0;
}

export async function isPlayerOnCourt(conn, playerId) {
  const [rows] = await conn.query(
    `SELECT id FROM matches
     WHERE status IN ('IN_MATCH', 'WAITING_RESULT')
     AND (team_a_player1 = ? OR team_a_player2 = ? OR team_b_player1 = ? OR team_b_player2 = ?)`,
    [playerId, playerId, playerId, playerId]
  );
  return rows.length > 0;
}

export async function removePlayersFromQueues(conn, playerIds) {
  if (!playerIds.length) return;
  await conn.query('DELETE FROM queues WHERE player_id IN (?)', [playerIds]);
}

export async function getPlayersForAssignment(conn, playerIds) {
  const [rows] = await conn.query(
    `SELECT p.id, p.name, p.wins, p.losses, p.rating, p.last_partner_id
     FROM players p WHERE p.id IN (?)`,
    [playerIds]
  );
  if (rows.length !== playerIds.length) {
    throw new Error('One or more players not found');
  }
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    wins: r.wins,
    losses: r.losses,
    rating: Number(r.rating),
    lastPartnerId: r.last_partner_id,
  }));
}

export async function validatePlayersInQueues(conn, playerIds) {
  const [rows] = await conn.query(
    `SELECT player_id FROM queues WHERE player_id IN (?) AND queue_type IN ('winner', 'loser')`,
    [playerIds]
  );
  if (rows.length !== playerIds.length) {
    throw new Error('All players must be in the Winner or Loser queue');
  }
}

export async function enqueuePlayers(conn, playerIds, queueType) {
  if (queueType === 'waiting') queueType = 'winner';
  for (const playerId of playerIds) {
    const inQueue = await isPlayerInQueue(conn, playerId);
    const onCourt = await isPlayerOnCourt(conn, playerId);
    if (!inQueue && !onCourt) {
      await addToQueue(conn, playerId, queueType);
    }
  }
}
