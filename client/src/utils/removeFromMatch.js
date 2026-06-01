import api from '../api/client';

export async function removeFromMatch(playerId, playerName, { ensurePin } = {}) {
  if (ensurePin && !ensurePin()) {
    return { cancelled: true };
  }

  const label = playerName ? `"${playerName}"` : 'this player';
  const message =
    `Remove ${label} from this match only?\n\n` +
    'The match will be cancelled and all four players (including them) will return to the Winner queue. The player stays registered in the system.';

  if (!window.confirm(message)) {
    return { cancelled: true };
  }

  const res = await api.post('/match/remove-player', { playerId });
  return { cancelled: false, data: res.data };
}
