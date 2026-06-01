import { useState, useEffect } from 'react';
import { getInitials, getWinRate, formatRating, formatRatingChange } from '../utils/player';
import { deletePlayer } from '../utils/deletePlayer';
import { useAdminPin } from '../context/AdminPinContext';

export default function PlayerDetailsModal({ player, onClose, onDeleted }) {
  const { ensurePin } = useAdminPin();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!player?.id) return;
    setLoading(true);
    fetch(`/api/players/${player.id}/stats`)
      .then((r) => r.json())
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, [player?.id]);

  if (!player) return null;

  const p = stats?.player || player;
  const winRate = getWinRate(p.wins, p.losses);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const result = await deletePlayer(player.id, player.name, { ensurePin });
      if (!result.cancelled) {
        onDeleted?.();
        onClose();
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to remove player');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/80 p-4">
      <div className="app-card w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl">
        <div className="flex items-center justify-between p-5 border-b border-slate-800 sticky top-0 bg-[#111827] z-10">
          <h2 className="text-lg font-bold text-white">Player details</h2>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>

        {loading ? (
          <p className="p-8 text-center text-slate-500">Loading...</p>
        ) : (
          <div className="p-5">
            <div className="flex gap-4 items-start mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-600 to-purple-700 flex items-center justify-center text-xl font-bold text-white shrink-0">
                {getInitials(p.name)}
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{p.name}</h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-slate-300">
                    Rating {formatRating(p.rating)}
                  </span>
                  <span className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-slate-300">
                    Peak {formatRating(p.highest_rating || p.rating)}
                  </span>
                  <span className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-slate-300">
                    {p.matches_played ?? p.wins + p.losses} games
                  </span>
                </div>
              </div>
            </div>

            <section className="mb-6">
              <h4 className="text-sm font-semibold text-white mb-2">Performance</h4>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-sm">Win rate</span>
                <span className="text-emerald-400 font-bold">{winRate}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden mb-4">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${winRate}%` }} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Wins', value: p.wins },
                  { label: 'Losses', value: p.losses },
                  { label: 'All-time rating', value: formatRating(p.rating) },
                  { label: 'Highest', value: formatRating(p.highest_rating || p.rating) },
                ].map((stat) => (
                  <div key={stat.label} className="app-card-inner p-3 text-center">
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="text-lg font-bold text-white mt-0.5">{stat.value}</p>
                  </div>
                ))}
              </div>
            </section>

            {stats?.today && (
              <section className="mb-4">
                <h4 className="text-sm font-semibold text-white mb-2">Today</h4>
                <p className="text-sm text-slate-400">
                  {stats.today.wins}W · {stats.today.losses}L · {formatRating(stats.today.rating_end)}
                  <span className="text-emerald-400 ml-1">
                    {formatRatingChange(stats.today.rating_change)}
                  </span>
                </p>
              </section>
            )}

            <section>
              <h4 className="text-sm font-semibold text-white mb-2">Match history</h4>
              {!stats?.matchHistory?.length ? (
                <p className="text-slate-500 text-sm italic">No matches yet</p>
              ) : (
                <ul className="space-y-2 max-h-40 overflow-y-auto scrollbar-thin">
                  {stats.matchHistory.map((m) => (
                    <li key={m.id} className="app-card-inner p-2.5 text-xs">
                      <div className="flex justify-between mb-1">
                        <span className={m.won ? 'text-emerald-400' : 'text-red-400'}>
                          {m.won ? 'Win' : 'Loss'}
                        </span>
                        <span className="text-slate-500">
                          Court {m.courtId} · {m.scoreA}-{m.scoreB}
                        </span>
                      </div>
                      {m.ratingChange && (
                        <span className="text-slate-400">
                          Rating {formatRatingChange(m.ratingChange.rating_change)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="mt-6 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="w-full py-3 rounded-xl font-semibold border border-red-500/50 text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete player permanently'}
              </button>
              <p className="text-xs text-slate-600 text-center mt-2">
                Permanently removes from the database (use × on court to leave a match only)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
