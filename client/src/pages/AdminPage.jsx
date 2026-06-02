import { useState, useEffect } from 'react';
import api from '../api/client';
import DashboardHeader from '../components/DashboardHeader';
import { useAdminPin } from '../context/AdminPinContext';
import { SESSION } from '../config/session';
import { statPresets } from '../config/theme';

export default function AdminPage({
  connected,
  onPlayerAdded,
  onOpenResult,
  onGoCourts,
  waitingCourt,
  courts,
  players,
  queues,
}) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const { pin, setPin, ensurePin } = useAdminPin();

  const liveCourts = courts.filter((c) => c.status === 'IN_MATCH').length;
  const emptyCourts = courts.filter((c) => c.status === 'AVAILABLE').length;
  const queueTotal = (queues?.winner?.length || 0) + (queues?.loser?.length || 0);

  useEffect(() => {
    fetch('/api/history/matches?limit=20')
      .then((r) => r.json())
      .then(setHistory)
      .catch(() => setHistory([]));
  }, [players]);

  const handleAddPlayer = async (e) => {
    e.preventDefault();
    if (!name.trim() || !ensurePin()) return;
    setLoading(true);
    try {
      await api.post('/players', { name: name.trim() });
      setName('');
      onPlayerAdded?.();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add player');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page w-full">
      <DashboardHeader
        title="Admin"
        subtitle="Register players, manage session security, review match history, and control operations."
        connected={connected}
        stats={[
          { label: 'Registered', value: players.length, sub: 'total players', ...statPresets.registered },
          { label: 'In queue', value: queueTotal, sub: 'winner + loser', ...statPresets.queue },
          { label: 'Live courts', value: liveCourts, sub: `${emptyCourts} empty`, ...statPresets.live },
          {
            label: 'Need result',
            value: courts.filter((c) => c.status === 'WAITING_RESULT').length,
            sub: 'awaiting score',
            ...statPresets.matches,
          },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5 lg:gap-6">
        <div className="dashboard-panel p-5 lg:p-6 xl:col-span-1">
          <h2 className="heading-panel text-lg mb-1">Register player</h2>
          <p className="text-cozy-ink-soft text-sm mb-5">New players are added to the Winner queue</p>
          <form onSubmit={handleAddPlayer} className="space-y-4">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Player name"
              className="input-field py-3.5"
            />
            <button type="submit" disabled={loading} className="court-btn court-btn-primary w-full">
              Add to Winner Queue
            </button>
          </form>
        </div>

        <div className="dashboard-panel p-5 lg:p-6 xl:col-span-1">
          <h2 className="heading-panel text-lg mb-1">Match control</h2>
          <p className="text-cozy-ink-soft text-sm mb-5">
            Assign players on Court Control. Courts stay empty until you assign manually.
          </p>
          <div className="space-y-3">
            <button type="button" onClick={onGoCourts} className="court-btn court-btn-success w-full">
              Open Court Control
            </button>
            <button
              type="button"
              onClick={onOpenResult}
              className="w-full py-3.5 rounded-xl font-semibold bg-cozy-gold text-cozy-forest hover:bg-cozy-gold-light transition-colors"
            >
              Enter match result
            </button>
            {waitingCourt && (
              <p className="text-sm text-cozy-gold text-center font-medium">
                Court {waitingCourt.id} is waiting for a score
              </p>
            )}
          </div>
        </div>

        <div className="dashboard-panel p-5 lg:p-6 xl:col-span-1">
          <h2 className="heading-panel text-lg mb-1">Security</h2>
          <p className="text-cozy-ink-soft text-sm mb-5">PIN required for all admin API actions</p>
          <button
            type="button"
            onClick={() => {
              const entered = window.prompt('Admin PIN:', pin || '');
              if (entered != null) setPin(entered);
            }}
            className="btn-ghost w-full py-3.5 text-base"
          >
            {pin ? 'Change Admin PIN' : 'Set Admin PIN'}
          </button>
          <p className="text-xs text-cozy-ink-soft mt-4 text-center font-medium">
            {SESSION.brandName} · {SESSION.brandTagline}
          </p>
        </div>

        <div className="dashboard-panel p-5 lg:p-6 lg:col-span-2 xl:col-span-3">
          <h2 className="heading-panel text-lg mb-4">Recent match history</h2>
          {history.length === 0 ? (
            <p className="text-cozy-ink-soft italic text-center py-12">No completed matches yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-cozy-ink-soft border-b border-cozy-cream-dark text-left">
                    <th className="pb-3 pr-4 font-semibold">Court</th>
                    <th className="pb-3 pr-4 font-semibold">Score</th>
                    <th className="pb-3 pr-4 font-semibold">Winner</th>
                    <th className="pb-3 font-semibold">Teams</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((m) => (
                    <tr key={m.id} className="border-b border-cozy-cream-dark/80 hover:bg-cozy-cream-dark/40">
                      <td className="py-3 pr-4 text-cozy-terracotta font-medium">Court {m.courtId}</td>
                      <td className="py-3 pr-4 text-cozy-ink font-bold">
                        {m.scoreA} – {m.scoreB}
                      </td>
                      <td className="py-3 pr-4 text-cozy-moss-light font-medium">Team {m.winnerTeam}</td>
                      <td className="py-3 text-cozy-ink-muted text-xs">
                        {m.teamA.player1.name} & {m.teamA.player2.name} vs {m.teamB.player1.name} &{' '}
                        {m.teamB.player2.name}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
