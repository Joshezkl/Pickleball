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
        <h2 className="heading-panel text-lg mb-1">Quick actions</h2>
        <p className="text-cozy-ink-soft text-sm mb-4">New players join the Winner queue</p>
        <form onSubmit={handleAdd} className="space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Player name"
            className="input-field"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-semibold bg-cozy-terracotta text-cozy-cream hover:bg-cozy-terracotta-dark transition-colors disabled:opacity-50"
          >
            Add to Winner Queue
          </button>
        </form>
        <button
          type="button"
          onClick={onOpenResult}
          className="w-full mt-3 py-3 rounded-xl font-semibold bg-cozy-gold text-cozy-forest hover:bg-cozy-gold-light transition-colors"
        >
          Enter match result
        </button>
        {waitingCourt && (
          <p className="text-xs text-cozy-gold text-center mt-2 font-medium">
            Court {waitingCourt.id} waiting for score
          </p>
        )}
      </div>

      <QueuePanel queues={queues} sticky={false} onPlayerRemoved={onPlayerRemoved} />
    </aside>
  );
}
