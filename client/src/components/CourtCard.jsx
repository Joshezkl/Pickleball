import api from '../api/client';
import { useAdminPin } from '../context/AdminPinContext';
import { getInitials } from '../utils/player';
import { removeFromMatch } from '../utils/removeFromMatch';

export default function CourtCard({
  court,
  onEndMatch,
  onOpenResult,
  onAssign,
  onPlayerRemoved,
  queueAvailable = 0,
}) {
  const { ensurePin } = useAdminPin();
  const match = court.match;
  const isLive = court.status === 'IN_MATCH';
  const isWaiting = court.status === 'WAITING_RESULT';
  const isEmpty = court.status === 'AVAILABLE' && !match;

  const handleEndMatch = async () => {
    if (!ensurePin()) return;
    try {
      await api.post('/match/end', { courtId: court.id });
      onEndMatch(court.id);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to end match');
    }
  };

  if (isEmpty) {
    return (
      <article className="court-card court-card-empty group min-h-[280px] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="heading-panel text-xl">Court {court.id}</h3>
          <span className="px-3 py-1 rounded-full text-xs font-bold border border-dashed border-cozy-ink-soft/50 text-cozy-ink-muted bg-cozy-cream-dark/60">
            EMPTY
          </span>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-6 rounded-xl border border-dashed border-cozy-cream-dark bg-cozy-cream-dark/30">
          <div className="w-16 h-16 rounded-2xl bg-cozy-moss/10 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <svg className="w-8 h-8 text-cozy-moss/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <p className="text-cozy-ink-muted text-sm mb-1">No match in progress</p>
          <p className="text-cozy-ink-soft text-xs mb-6">
            {queueAvailable >= 4
              ? `${queueAvailable} players available in queues`
              : `Need ${4 - queueAvailable} more players in queues (${queueAvailable} ready)`}
          </p>
          <button
            type="button"
            onClick={() => onAssign(court.id)}
            disabled={queueAvailable < 4}
            className="w-full max-w-xs py-4 px-6 rounded-xl font-bold text-base bg-cozy-moss text-cozy-cream hover:bg-cozy-moss-light shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Assign 4 Players
          </button>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`court-card min-h-[280px] flex flex-col ${
        isLive ? 'court-card-live' : isWaiting ? 'court-card-waiting' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="heading-panel text-xl">Court {court.id}</h3>
        {isLive && (
          <span className="badge-live px-3 py-1.5 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-cozy-sage animate-pulse" />
            LIVE
          </span>
        )}
        {isWaiting && (
          <span className="px-3 py-1.5 rounded-full text-xs font-bold border border-cozy-gold/50 text-cozy-gold bg-cozy-gold/15">
            ENTER RESULT
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:gap-4 flex-1">
        <TeamBlock
          label="Team A"
          players={[match.teamA.player1, match.teamA.player2]}
          variant="a"
          canRemove={isLive || isWaiting}
          onRemove={onPlayerRemoved}
          ensurePin={ensurePin}
        />
        <TeamBlock
          label="Team B"
          players={[match.teamB.player1, match.teamB.player2]}
          variant="b"
          canRemove={isLive || isWaiting}
          onRemove={onPlayerRemoved}
          ensurePin={ensurePin}
        />
      </div>

      {(match.scoreA != null || match.scoreB != null) && (
        <div className="my-4 py-3 rounded-xl bg-cozy-cream-dark/50 border border-cozy-cream-dark text-center">
          <span className="text-3xl font-display font-bold text-cozy-ink tracking-widest">
            {match.scoreA ?? '–'} <span className="text-cozy-ink-soft">:</span> {match.scoreB ?? '–'}
          </span>
        </div>
      )}

      <div className="mt-auto pt-4">
        {isLive && (
          <button type="button" onClick={handleEndMatch} className="court-btn court-btn-primary w-full">
            End Match & Enter Score
          </button>
        )}
        {isWaiting && (
          <button type="button" onClick={() => onOpenResult(court.id)} className="court-btn court-btn-success w-full">
            Enter Match Score
          </button>
        )}
      </div>
    </article>
  );
}

function TeamBlock({ label, players, variant, canRemove, onRemove, ensurePin }) {
  const colors =
    variant === 'a'
      ? 'border-cozy-sage/40 bg-cozy-sage/10'
      : 'border-cozy-terracotta/30 bg-cozy-terracotta/8';
  const labelColor = variant === 'a' ? 'text-cozy-moss' : 'text-cozy-terracotta';

  const handleRemove = async (p) => {
    try {
      const result = await removeFromMatch(p.id, p.name, { ensurePin });
      if (!result.cancelled) onRemove?.();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to remove player');
    }
  };

  return (
    <div className={`rounded-xl border p-4 h-full ${colors}`}>
      <p className={`text-xs font-bold uppercase tracking-wider mb-3 ${labelColor}`}>{label}</p>
      <ul className="space-y-3">
        {players.map((p) => (
          <li key={p.id} className="flex items-center gap-2">
            <span className="w-10 h-10 rounded-full bg-cozy-moss/15 border border-cozy-moss/25 flex items-center justify-center text-sm font-bold text-cozy-moss shrink-0">
              {getInitials(p.name)}
            </span>
            <span className="text-base font-medium text-cozy-ink truncate flex-1 min-w-0">{p.name}</span>
            {canRemove && (
              <button
                type="button"
                onClick={() => handleRemove(p)}
                title="Remove from match only (player stays registered)"
                className="shrink-0 w-8 h-8 rounded-lg border border-cozy-terracotta/40 text-cozy-terracotta hover:bg-cozy-terracotta/10 text-sm font-bold transition-colors"
              >
                ×
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
