import { getInitials } from '../utils/player';
import { deletePlayer } from '../utils/deletePlayer';
import { useAdminPin } from '../context/AdminPinContext';

function QueueColumn({ title, players, accent, totalLabel, onPlayerRemoved, ensurePin }) {
  const config = {
    winner: {
      border: 'border-cozy-sage/50',
      header: 'bg-cozy-sage/20 text-cozy-moss',
      avatar: 'bg-cozy-sage/25 text-cozy-moss border-cozy-sage/40',
      dot: 'bg-cozy-sage',
    },
    loser: {
      border: 'border-cozy-terracotta/35',
      header: 'bg-cozy-terracotta/12 text-cozy-terracotta-dark',
      avatar: 'bg-cozy-terracotta/15 text-cozy-terracotta border-cozy-terracotta/30',
      dot: 'bg-cozy-terracotta',
    },
  };
  const c = config[accent];

  return (
    <div className={`rounded-2xl border ${c.border} overflow-hidden bg-cozy-cream-dark/40`}>
      <div className={`px-4 py-3 flex items-center justify-between ${c.header}`}>
        <h4 className="font-bold text-sm uppercase tracking-wide">{title}</h4>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-cozy-cream/60 text-cozy-ink-muted">
          {players.length} {totalLabel}
        </span>
      </div>
      <ul className="max-h-[min(320px,40vh)] overflow-y-auto scrollbar-thin p-2 space-y-1">
        {players.length === 0 ? (
          <li className="text-cozy-ink-soft text-sm italic text-center py-8">No players</li>
        ) : (
          players.map((p, i) => {
            const pid = p.playerId ?? p.id;
            return (
              <li
                key={pid}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-cozy-cream/80 transition-colors group"
              >
                <span className="text-cozy-ink-soft text-xs font-mono w-5">{i + 1}</span>
                <span
                  className={`w-9 h-9 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${c.avatar}`}
                >
                  {getInitials(p.name)}
                </span>
                <span className="flex-1 text-sm font-medium text-cozy-ink truncate">{p.name}</span>
                {p.rating != null && (
                  <span className="text-xs text-cozy-ink-soft font-medium hidden sm:inline">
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
                  className="shrink-0 w-7 h-7 rounded-lg border border-transparent text-cozy-ink-soft hover:border-cozy-terracotta/50 hover:text-cozy-terracotta hover:bg-cozy-terracotta/10 text-sm opacity-0 group-hover:opacity-100 transition-all"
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
        <h2 className="heading-panel text-lg">Player Queues</h2>
        <p className="text-cozy-ink-soft text-sm mt-1 mb-4">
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
        <div className="mt-4 pt-4 border-t border-cozy-cream-dark flex justify-between text-sm">
          <span className="text-cozy-ink-soft">Total queued</span>
          <span className="font-bold text-cozy-ink">{winnerCount + loserCount}</span>
        </div>
      </div>
    </div>
  );
}
