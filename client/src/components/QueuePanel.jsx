import { getInitials } from '../utils/player';
import { deletePlayer } from '../utils/deletePlayer';
import { useAdminPin } from '../context/AdminPinContext';

function QueueColumn({ title, players, accent, totalLabel, onPlayerRemoved, ensurePin }) {
  const config = {
    winner: {
      border: 'border-emerald-500/35',
      header: 'bg-emerald-500/10 text-emerald-400',
      avatar: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      dot: 'bg-emerald-400',
    },
    loser: {
      border: 'border-red-500/35',
      header: 'bg-red-500/10 text-red-400',
      avatar: 'bg-red-500/20 text-red-300 border-red-500/30',
      dot: 'bg-red-400',
    },
  };
  const c = config[accent];

  return (
    <div className={`rounded-2xl border ${c.border} overflow-hidden bg-[#0c1220]/80`}>
      <div className={`px-4 py-3 flex items-center justify-between ${c.header}`}>
        <h4 className="font-bold text-sm uppercase tracking-wide">{title}</h4>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-black/20">
          {players.length} {totalLabel}
        </span>
      </div>
      <ul className="max-h-[min(320px,40vh)] overflow-y-auto scrollbar-thin p-2 space-y-1">
        {players.length === 0 ? (
          <li className="text-slate-500 text-sm italic text-center py-8">No players</li>
        ) : (
          players.map((p, i) => {
            const pid = p.playerId ?? p.id;
            return (
              <li
                key={pid}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors group"
              >
                <span className="text-slate-600 text-xs font-mono w-5">{i + 1}</span>
                <span
                  className={`w-9 h-9 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${c.avatar}`}
                >
                  {getInitials(p.name)}
                </span>
                <span className="flex-1 text-sm font-medium text-white truncate">{p.name}</span>
                {p.rating != null && (
                  <span className="text-xs text-slate-500 font-medium hidden sm:inline">
                    {Number(p.rating).toFixed(0)}%
                  </span>
                )}
                <button
                  type="button"
                  title="Remove player"
                  onClick={async () => {
                    try {
                      const result = await deletePlayer(pid, p.name, { ensurePin });
                      if (!result.cancelled) onPlayerRemoved?.();
                    } catch (err) {
                      alert(err.response?.data?.error || 'Failed to remove player');
                    }
                  }}
                  className="shrink-0 w-7 h-7 rounded-lg border border-transparent text-slate-600 hover:border-red-500/50 hover:text-red-400 hover:bg-red-500/10 text-sm opacity-0 group-hover:opacity-100 transition-all"
                >
                  ×
                </button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}

export default function QueuePanel({ queues, sticky = true, onPlayerRemoved }) {
  const { ensurePin } = useAdminPin();
  const winnerCount = queues.winner?.length || 0;
  const loserCount = queues.loser?.length || 0;

  return (
    <div className={sticky ? 'lg:sticky lg:top-4 space-y-4' : 'space-y-4'}>
      <div className="dashboard-panel p-4 lg:p-5">
        <h2 className="text-lg font-bold text-white">Player Queues</h2>
        <p className="text-slate-500 text-sm mt-1 mb-4">
          Select players from either queue when assigning a court.
        </p>
        <div className="space-y-4">
          <QueueColumn
            title="Winner Queue"
            players={queues.winner || []}
            accent="winner"
            totalLabel="players"
            onPlayerRemoved={onPlayerRemoved}
            ensurePin={ensurePin}
          />
          <QueueColumn
            title="Loser Queue"
            players={queues.loser || []}
            accent="loser"
            totalLabel="players"
            onPlayerRemoved={onPlayerRemoved}
            ensurePin={ensurePin}
          />
        </div>
        <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between text-sm">
          <span className="text-slate-500">Total queued</span>
          <span className="font-bold text-white">{winnerCount + loserCount}</span>
        </div>
      </div>
    </div>
  );
}
