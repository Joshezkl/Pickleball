import { useState, useEffect } from 'react';
import DashboardHeader from '../components/DashboardHeader';
import { getInitials, formatRating } from '../utils/player';
import { statPresets, podiumStyles } from '../config/theme';

export default function LeaderboardPage({ connected, onSelectPlayer }) {
  const [tab, setTab] = useState('daily');
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [month, setMonth] = useState({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
  });
  const [availableMonths, setAvailableMonths] = useState([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        let url = '/api/leaderboard/alltime';
        if (tab === 'daily') url = `/api/leaderboard/daily?date=${date}`;
        if (tab === 'monthly') url = `/api/leaderboard/monthly?year=${month.year}&month=${month.month}`;

        const res = await fetch(url);
        const data = await res.json();
        setPlayers(data.players || data);
        if (data.availableMonths) setAvailableMonths(data.availableMonths);
      } catch {
        setPlayers([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [tab, date, month]);

  const topRating = players[0]?.rating;

  return (
    <div className="dashboard-page w-full">
      <DashboardHeader
        title="Leaderboard"
        subtitle="Track daily, monthly, and all-time player rankings based on rating and match performance."
        connected={connected}
        stats={[
          { label: 'Ranked', value: players.length, sub: tab.replace('alltime', 'all-time'), ...statPresets.registered },
          {
            label: 'Top rating',
            value: topRating != null ? `${Number(topRating).toFixed(1)}%` : '—',
            sub: players[0]?.name || 'no data',
            ...statPresets.matches,
          },
          {
            label: 'Period',
            value: tab === 'daily' ? 'Day' : tab === 'monthly' ? 'Month' : 'All',
            sub: tab === 'daily' ? date : tab === 'monthly' ? `${month.year}-${month.month}` : 'lifetime',
            ...statPresets.queue,
          },
          { label: 'On podium', value: Math.min(3, players.length), sub: 'top performers', ...statPresets.live },
        ]}
      />

      <div className="flex flex-col xl:flex-row gap-5 lg:gap-6">
        <aside className="xl:w-72 shrink-0">
          <div className="dashboard-panel p-4 lg:p-5 xl:sticky xl:top-4">
            <h2 className="heading-panel mb-4">Ranking period</h2>
            <div className="flex flex-col gap-2">
              {[
                { id: 'daily', label: 'Today', desc: 'Daily stats' },
                { id: 'monthly', label: 'This month', desc: 'Monthly stats' },
                { id: 'alltime', label: 'All-time', desc: 'Lifetime' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`text-left px-4 py-3 rounded-xl border transition-all ${
                    tab === t.id
                      ? 'border-cozy-terracotta bg-cozy-terracotta/10 text-cozy-ink'
                      : 'border-cozy-cream-dark bg-cozy-cream-dark/50 text-cozy-ink-muted hover:border-cozy-sage/50'
                  }`}
                >
                  <p className="font-semibold">{t.label}</p>
                  <p className="text-xs opacity-70">{t.desc}</p>
                </button>
              ))}
            </div>

            {tab === 'daily' && (
              <div className="mt-4 pt-4 border-t border-cozy-cream-dark">
                <label className="text-xs text-cozy-ink-soft block mb-2 font-medium">Select date</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
              </div>
            )}

            {tab === 'monthly' && (
              <div className="mt-4 pt-4 border-t border-cozy-cream-dark">
                <label className="text-xs text-cozy-ink-soft block mb-2 font-medium">Select month</label>
                <select
                  value={`${month.year}-${month.month}`}
                  onChange={(e) => {
                    const [y, m] = e.target.value.split('-').map(Number);
                    setMonth({ year: y, month: m });
                  }}
                  className="input-field"
                >
                  <option value={`${new Date().getFullYear()}-${new Date().getMonth() + 1}`}>
                    Current month
                  </option>
                  {availableMonths.map((am) => (
                    <option key={`${am.year}-${am.month}`} value={`${am.year}-${am.month}`}>
                      {am.year}-{String(am.month).padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </aside>

        <section className="flex-1 min-w-0">
          {players.length >= 3 && !loading && (
            <div className="grid grid-cols-3 gap-3 lg:gap-4 mb-6">
              {[1, 0, 2].map((idx) => {
                const p = players[idx];
                if (!p) return null;
                const rank = idx + 1;
                const order = idx === 0 ? 'order-2' : idx === 1 ? 'order-1' : 'order-3';
                return (
                  <div
                    key={p.id}
                    className={`${order} stat-card p-4 lg:p-5 text-center ${podiumStyles[idx]}`}
                  >
                    <span className="text-3xl font-display font-bold text-cozy-ink/20">#{rank}</span>
                    <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-full bg-cozy-moss/15 border-2 border-cozy-moss/25 flex items-center justify-center text-lg font-bold text-cozy-moss mx-auto my-3">
                      {getInitials(p.name)}
                    </div>
                    <p className="font-bold text-cozy-ink truncate">{p.name}</p>
                    <p className="text-2xl font-display font-bold text-cozy-terracotta mt-2">{formatRating(p.rating)}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="dashboard-panel p-5 lg:p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="heading-panel text-lg">Full rankings</h2>
              <span className="text-sm text-cozy-ink-soft">{players.length} players</span>
            </div>

            {loading ? (
              <p className="text-center py-16 text-cozy-ink-soft">Loading rankings...</p>
            ) : players.length === 0 ? (
              <p className="text-center py-16 text-cozy-ink-soft italic">No rankings for this period</p>
            ) : (
              <ul className="space-y-2">
                {players.map((p, i) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => onSelectPlayer(p)}
                      className="w-full flex items-center gap-4 p-4 rounded-xl border border-cozy-cream-dark bg-cozy-cream-dark/40 hover:border-cozy-terracotta/40 hover:bg-cozy-terracotta/5 transition-all text-left"
                    >
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 ${
                          i < 3 ? 'bg-cozy-moss/20 text-cozy-moss' : 'bg-cozy-cream-dark text-cozy-ink-soft'
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className="w-12 h-12 rounded-full bg-cozy-moss/15 border border-cozy-moss/25 flex items-center justify-center font-bold text-cozy-moss shrink-0">
                        {getInitials(p.name)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-cozy-ink text-lg truncate">{p.name}</p>
                        <p className="text-sm text-cozy-ink-soft">
                          {p.wins}W · {p.losses}L
                          {p.rating_change != null && (
                            <span
                              className={
                                Number(p.rating_change) >= 0 ? ' text-cozy-moss-light' : ' text-cozy-terracotta'
                              }
                            >
                              {' '}
                              ({Number(p.rating_change) >= 0 ? '+' : ''}
                              {Number(p.rating_change).toFixed(1)})
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-2xl font-display font-bold text-cozy-terracotta">{formatRating(p.rating)}</p>
                        <p className="text-xs text-cozy-ink-soft">Rating</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
