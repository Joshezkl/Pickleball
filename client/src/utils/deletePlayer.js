import api from '../api/client';

export async function deletePlayer(playerId, playerName, { ensurePin } = {}) {
  if (ensurePin && !ensurePin()) {
    return { cancelled: true };
  }

  const label = playerName ? `"${playerName}"` : 'this player';
  const message =
    `Permanently delete ${label} from the database?\n\n` +
    'They will be removed from all queues and deleted entirely. If they are in a match, that match is cancelled first.';

  if (!window.confirm(message)) {
    return { cancelled: true };
  }

  const res = await api.delete(`/players/${playerId}`);
  return { cancelled: false, data: res.data };
}
