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
          <h3 className="text-xl font-bold text-white">Court {court.id}</h3>
          <span className="px-3 py-1 rounded-full text-xs font-bold border border-dashed border-slate-500 text-slate-400 bg-slate-800/50">
            EMPTY
          </span>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-6 rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40">
          <div className="w-16 h-16 rounded-2xl bg-slate-800/80 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <p className="text-slate-400 text-sm mb-1">No match in progress</p>
          <p className="text-slate-500 text-xs mb-6">
            {queueAvailable >= 4
              ? `${queueAvailable} players available in queues`
              : `Need ${4 - queueAvailable} more players in queues (${queueAvailable} ready)`}
          </p>
          <button
            type="button"
            onClick={() => onAssign(court.id)}
            disabled={queueAvailable < 4}
            className="w-full max-w-xs py-4 px-6 rounded-xl font-bold text-base bg-emerald-500 text-slate-900 hover:bg-emerald-400 hover:shadow-lg hover:shadow-emerald-500/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none"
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
        <h3 className="text-xl font-bold text-white">Court {court.id}</h3>
        {isLive && (
          <span className="badge-live px-3 py-1.5 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            LIVE
          </span>
        )}
        {isWaiting && (
          <span className="px-3 py-1.5 rounded-full text-xs font-bold border border-amber-500/50 text-amber-400 bg-amber-500/15">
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
        <div className="my-4 py-3 rounded-xl bg-black/30 border border-white/5 text-center">
          <span className="text-3xl font-extrabold text-white tracking-widest">
            {match.scoreA ?? '–'} <span className="text-slate-600">:</span> {match.scoreB ?? '–'}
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
      ? 'border-sky-500/30 bg-sky-500/5'
      : 'border-purple-500/30 bg-purple-500/5';
  const labelColor = variant === 'a' ? 'text-sky-400' : 'text-purple-400';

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
            <span className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-sm font-bold text-white shrink-0">
              {getInitials(p.name)}
            </span>
            <span className="text-base font-medium text-white truncate flex-1 min-w-0">{p.name}</span>
            {canRemove && (
              <button
                type="button"
                onClick={() => handleRemove(p)}
                title="Remove from match only (player stays registered)"
                className="shrink-0 w-8 h-8 rounded-lg border border-red-500/40 text-red-400 hover:bg-red-500/20 text-sm font-bold transition-colors"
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
