import pool from '../config/db.js';
import * as queueService from './queueService.js';
import * as matchService from './matchService.js';
import * as teamPairingService from './teamPairingService.js';
import * as playerService from './playerService.js';

let io = null;

export function setSocketIO(socketIO) {
  io = socketIO;
}

function emit(event, data) {
  if (io) io.emit(event, data);
}

export async function getFullState() {
  const connection = await pool.getConnection();
  try {
    const courts = await getCourtsWithMatches(connection);
    const queues = await queueService.getQueues(connection);
    const [players] = await connection.query(
      'SELECT id, name, wins, losses, rating, highest_rating FROM players ORDER BY name ASC'
    );
    const [leaderboard] = await connection.query(
      `SELECT id, name, wins, losses, rating, highest_rating,
              (wins + losses) AS matches_played
       FROM players ORDER BY rating DESC, wins DESC, losses ASC`
    );
    return { courts, queues, players, leaderboard };
  } finally {
    connection.release();
  }
}

export async function getCourtsWithMatches(conn) {
  const db = conn || pool;
  const [courts] = await db.query('SELECT * FROM courts ORDER BY id ASC');

  const result = [];
  for (const court of courts) {
    let match = null;
    if (court.current_match_id) {
      match = await matchService.getMatchById(db, court.current_match_id);
    }
    result.push({
      id: court.id,
      status: court.status,
      currentMatchId: court.current_match_id,
      match,
    });
  }
  return result;
}

export async function addPlayer(name) {
  const connection = await pool.getConnection();
  let player;
  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      'SELECT id FROM players WHERE name = ?',
      [name.trim()]
    );
    if (existing.length > 0) {
      throw new Error('Player name already exists');
    }

    const [result] = await connection.query(
      'INSERT INTO players (name) VALUES (?)',
      [name.trim()]
    );
    const playerId = result.insertId;

    await queueService.addToQueue(connection, playerId, 'winner');

    await connection.commit();

    const [playerRows] = await connection.query(
      'SELECT id, name, wins, losses, rating FROM players WHERE id = ?',
      [playerId]
    );
    player = playerRows[0];
    const queues = await queueService.getQueues(connection);

    emit('player_added', { player });
    emit('queue_updated', queues);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }

  return { player };
}

export async function assignPlayersToCourt(courtId, playerIds) {
  if (!Array.isArray(playerIds) || playerIds.length !== 4) {
    throw new Error('Exactly 4 players are required');
  }

  const uniqueIds = [...new Set(playerIds.map(Number))];
  if (uniqueIds.length !== 4) {
    throw new Error('All 4 players must be different');
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [courts] = await connection.query('SELECT * FROM courts WHERE id = ?', [courtId]);
    if (!courts.length) throw new Error('Court not found');

    const court = courts[0];
    if (court.status !== 'AVAILABLE') {
      throw new Error('Court is not available for assignment');
    }

    for (const id of uniqueIds) {
      if (await queueService.isPlayerOnCourt(connection, id)) {
        throw new Error('One or more players are already on a court');
      }
    }

    await queueService.validatePlayersInQueues(connection, uniqueIds);

    const players = await queueService.getPlayersForAssignment(connection, uniqueIds);
    await queueService.removePlayersFromQueues(connection, uniqueIds);

    const lastPartners = {};
    for (const p of players) {
      lastPartners[p.id] = p.lastPartnerId ?? null;
    }
    const { teamA, teamB } = teamPairingService.pairTeams(players, lastPartners);
    const match = await matchService.createMatch(connection, courtId, teamA, teamB);
    await teamPairingService.updateLastPartners(connection, teamA, teamB);

    await connection.commit();

    const queues = await queueService.getQueues(connection);
    emit('queue_updated', queues);
    emit('player_assigned', { courtId, playerIds: uniqueIds });
    emit('match_started', { courtId, match });

    return { courtId, match };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

export async function endMatch(courtId) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [courts] = await connection.query('SELECT * FROM courts WHERE id = ?', [courtId]);
    if (!courts.length) throw new Error('Court not found');

    const court = courts[0];
    if (court.status !== 'IN_MATCH') {
      throw new Error('Court is not in an active match');
    }

    const match = await matchService.setMatchWaitingResult(
      connection,
      court.current_match_id,
      courtId
    );

    await connection.commit();

    emit('match_waiting_result', { courtId, matchId: match.id, match });

    return match;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

export async function finishMatch(courtId, scoreA, scoreB, winnerTeam) {
  const connection = await pool.getConnection();
  let match;
  let ratingChanges = [];
  try {
    await connection.beginTransaction();

    const [courts] = await connection.query('SELECT * FROM courts WHERE id = ?', [courtId]);
    if (!courts.length) throw new Error('Court not found');

    const court = courts[0];
    if (court.status !== 'WAITING_RESULT') {
      throw new Error('Court is not waiting for result confirmation');
    }

    const finishResult = await matchService.finishMatch(
      connection,
      court.current_match_id,
      courtId,
      scoreA,
      scoreB,
      winnerTeam
    );
    match = finishResult.match;
    ratingChanges = finishResult.ratingChanges;
    const { winnerIds, loserIds } = finishResult;

    await queueService.enqueuePlayers(connection, winnerIds, 'winner');
    await queueService.enqueuePlayers(connection, loserIds, 'loser');

    await connection.commit();

    emit('match_finished', { courtId, match, ratingChanges });
    emit('court_available', { courtId });

    const queues = await queueService.getQueues(connection);
    emit('queue_updated', queues);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }

  const queues = await queueService.getQueues();
  return { match, queues, ratingChanges };
}

function emitMatchAbort(aborted, reason) {
  if (!aborted) return;
  emit('match_cancelled', {
    courtId: aborted.courtId,
    matchId: aborted.matchId,
    reason,
  });
  emit('court_available', { courtId: aborted.courtId });
}

async function emitQueueAndCourts() {
  const queues = await queueService.getQueues();
  emit('queue_updated', queues);
  const courts = await getCourtsWithMatches();
  emit('courts_updated', { courts });
  return { queues, courts };
}

export async function removePlayerFromMatch(playerId) {
  const { player, aborted } = await playerService.removeFromMatch(playerId);

  emitMatchAbort(aborted, 'player_left_match');
  const { queues, courts } = await emitQueueAndCourts();

  return { player, aborted, queues, courts };
}

export async function removePlayer(playerId) {
  const { player, aborted } = await playerService.deletePlayerPermanently(playerId);

  emit('player_removed', { playerId: player.id, name: player.name });
  emitMatchAbort(aborted, 'player_deleted');

  const { queues, courts } = await emitQueueAndCourts();

  return { player, aborted, queues, courts };
}
