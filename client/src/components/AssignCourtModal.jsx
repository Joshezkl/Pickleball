import { useState, useEffect, useMemo } from 'react';
import api from '../api/client';
import { useAdminPin } from '../context/AdminPinContext';

function resolvePlayerId(entry) {
  const pid = entry.playerId ?? entry.player_id;
  if (pid != null) return Number(pid);
  return null;
}

export default function AssignCourtModal({ courtId, queues, onClose, onSuccess }) {
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const { ensurePin } = useAdminPin();

  useEffect(() => {
    if (courtId) setSelected([]);
  }, [courtId]);

  const pool = useMemo(() => {
    const items = [
      ...(queues.winner || []).map((p) => ({ ...p, queueLabel: 'Winner' })),
      ...(queues.loser || []).map((p) => ({ ...p, queueLabel: 'Loser' })),
    ];
    return items
      .map((p) => ({ ...p, resolvedPlayerId: resolvePlayerId(p) }))
      .filter((p) => p.resolvedPlayerId != null);
  }, [queues]);

  if (!courtId) return null;

  const toggle = (playerId) => {
    const pid = Number(playerId);
    setSelected((prev) => {
      if (prev.includes(pid)) return prev.filter((id) => id !== pid);
      if (prev.length >= 4) return prev;
      return [...prev, pid];
    });
  };

  const handleSubmit = async () => {
    if (selected.length !== 4) {
      alert('Select exactly 4 players');
      return;
    }
    if (!ensurePin()) return;

    setLoading(true);
    try {
      await api.post('/match/assign', { courtId, playerIds: selected });
      onSuccess?.();
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to assign players');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-cozy-forest-dark/85 backdrop-blur-sm p-4">
      <div className="app-card w-full max-w-lg max-h-[85vh] flex flex-col rounded-2xl">
        <div className="p-5 border-b border-cozy-cream-dark flex justify-between items-start">
          <div>
            <h2 className="heading-display text-xl">Assign Court {courtId}</h2>
            <p className="text-cozy-ink-soft text-sm mt-1">
              Select 4 players ({selected.length}/4) — teams shuffled automatically
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-cozy-ink-soft hover:text-cozy-ink">
            ✕
          </button>
        </div>

        <ul className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin min-h-[120px]">
          {pool.length === 0 ? (
            <li className="text-cozy-ink-soft text-center py-8 italic">No players in queues</li>
          ) : (
            pool.map((p) => {
              const playerId = p.resolvedPlayerId;
              const isSelected = selected.includes(playerId);
              return (
                <li key={`${p.queueLabel}-${playerId}`}>
                  <button
                    type="button"
                    onClick={() => toggle(playerId)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-cozy-terracotta bg-cozy-terracotta/10 text-cozy-ink'
                        : 'border-cozy-cream-dark bg-cozy-cream-dark/50 text-cozy-ink-muted hover:border-cozy-sage/50'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded border flex items-center justify-center text-xs shrink-0 ${
                        isSelected ? 'border-cozy-terracotta bg-cozy-terracotta text-cozy-cream' : 'border-cozy-ink-soft'
                      }`}
                    >
                      {isSelected ? '✓' : ''}
                    </span>
                    <span className="flex-1 font-medium">{p.name}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded shrink-0 font-medium ${
                        p.queueLabel === 'Winner'
                          ? 'bg-cozy-sage/25 text-cozy-moss'
                          : 'bg-cozy-terracotta/15 text-cozy-terracotta'
                      }`}
                    >
                      {p.queueLabel}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="p-4 border-t border-cozy-cream-dark flex gap-2">
          <button type="button" onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || selected.length !== 4}
            className="btn-success flex-1 disabled:opacity-50"
          >
            Start Match
          </button>
        </div>
      </div>
    </div>
  );
}
