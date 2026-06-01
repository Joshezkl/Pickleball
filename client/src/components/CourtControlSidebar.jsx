import { useState } from 'react';
import api from '../api/client';
import { useAdminPin } from '../context/AdminPinContext';
import QueuePanel from './QueuePanel';

export default function CourtControlSidebar({
  queues,
  onPlayerAdded,
  onPlayerRemoved,
  onOpenResult,
  waitingCourt,
}) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const { ensurePin } = useAdminPin();

  const handleAdd = async (e) => {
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
    <aside className="space-y-4 lg:sticky lg:top-4 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto scrollbar-thin">
      <div className="dashboard-panel p-4 lg:p-5">
        <h2 className="text-lg font-bold text-white mb-1">Quick actions</h2>
        <p className="text-slate-500 text-sm mb-4">New players join the Winner queue</p>
        <form onSubmit={handleAdd} className="space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Player name"
            className="w-full px-4 py-3 rounded-xl bg-[#0a0f1a] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40 text-base"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-semibold bg-sky-500 text-slate-900 hover:bg-sky-400 transition-colors disabled:opacity-50"
          >
            Add to Winner Queue
          </button>
        </form>
        <button
          type="button"
          onClick={onOpenResult}
          className="w-full mt-3 py-3 rounded-xl font-semibold bg-orange-500/90 text-slate-900 hover:bg-orange-400 transition-colors"
        >
          Enter match result
        </button>
        {waitingCourt && (
          <p className="text-xs text-amber-400 text-center mt-2">
            Court {waitingCourt.id} waiting for score
          </p>
        )}
      </div>

      <QueuePanel queues={queues} sticky={false} onPlayerRemoved={onPlayerRemoved} />
    </aside>
  );
}
