import pool from '../config/db.js';
import * as queueService from './queueService.js';

export async function findActiveMatchForPlayer(conn, playerId) {
  const [rows] = await conn.query(
    `SELECT m.*, c.id AS court_id, c.status AS court_status
     FROM matches m
     JOIN courts c ON c.current_match_id = m.id
     WHERE m.status IN ('IN_MATCH', 'WAITING_RESULT')
     AND (m.team_a_player1 = ? OR m.team_a_player2 = ? OR m.team_b_player1 = ? OR m.team_b_player2 = ?)`,
    [playerId, playerId, playerId, playerId]
  );
  return rows[0] || null;
}

function getMatchPlayerIds(row) {
  return [row.team_a_player1, row.team_a_player2, row.team_b_player1, row.team_b_player2];
}

async function returnPlayerToWinnerQueue(conn, playerId, excludePartnerId = null) {
  if (excludePartnerId != null) {
    await conn.query(
      'UPDATE players SET last_partner_id = NULL WHERE id = ? AND last_partner_id = ?',
      [playerId, excludePartnerId]
    );
  }
  const inQueue = await queueService.isPlayerInQueue(conn, playerId);
  if (!inQueue) {
    await queueService.addToQueue(conn, playerId, 'winner');
  }
}

async function abortActiveMatch(conn, matchRow, leavingPlayerId) {
  const courtId = matchRow.court_id;
  const matchId = matchRow.id;
  const allIds = getMatchPlayerIds(matchRow);
  const remainingIds = allIds.filter((id) => id !== leavingPlayerId);

  await conn.query("UPDATE matches SET status = 'CANCELLED' WHERE id = ?", [matchId]);
  await conn.query(
    "UPDATE courts SET status = 'AVAILABLE', current_match_id = NULL WHERE id = ?",
    [courtId]
  );

  await returnPlayerToWinnerQueue(conn, leavingPlayerId);
  for (const id of remainingIds) {
    await returnPlayerToWinnerQueue(conn, id, leavingPlayerId);
  }

  return { courtId, matchId, remainingIds };
}

/** Leave current match only — player stays registered in the database. */
export async function removeFromMatch(playerId) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [players] = await connection.query('SELECT id, name FROM players WHERE id = ?', [playerId]);
    if (!players.length) {
      throw new Error('Player not found');
    }
    const player = players[0];

    const activeMatch = await findActiveMatchForPlayer(connection, playerId);
    if (!activeMatch) {
      throw new Error('Player is not in an active match');
    }

    const aborted = await abortActiveMatch(connection, activeMatch, playerId);
    await connection.commit();

    return { player, aborted };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

/** Permanently delete player row and their match history. */
export async function deletePlayerPermanently(playerId) {
  const connection = await pool.getConnection();
  let aborted = null;
  try {
    await connection.beginTransaction();

    const [players] = await connection.query('SELECT id, name FROM players WHERE id = ?', [playerId]);
    if (!players.length) {
      throw new Error('Player not found');
    }
    const player = players[0];

    await connection.query('DELETE FROM queues WHERE player_id = ?', [playerId]);

    const activeMatch = await findActiveMatchForPlayer(connection, playerId);
    if (activeMatch) {
      aborted = await abortActiveMatch(connection, activeMatch, playerId);
      await connection.query('DELETE FROM queues WHERE player_id = ?', [playerId]);
    }

    await connection.query(
      'UPDATE players SET last_partner_id = NULL WHERE last_partner_id = ?',
      [playerId]
    );

    await connection.query(
      `DELETE FROM matches
       WHERE team_a_player1 = ? OR team_a_player2 = ? OR team_b_player1 = ? OR team_b_player2 = ?`,
      [playerId, playerId, playerId, playerId]
    );

    await connection.query('DELETE FROM players WHERE id = ?', [playerId]);

    await connection.commit();

    return { player, aborted };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

export async function getPlayerById(conn, playerId) {
  const db = conn || pool;
  const [rows] = await db.query(
    'SELECT id, name, wins, losses, rating, highest_rating FROM players WHERE id = ?',
    [playerId]
  );
  return rows[0] || null;
}
