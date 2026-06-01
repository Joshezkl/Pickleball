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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-4">
      <div className="app-card w-full max-w-lg max-h-[85vh] flex flex-col rounded-2xl">
        <div className="p-5 border-b border-slate-800 flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold text-white">Assign Court {courtId}</h2>
            <p className="text-slate-500 text-sm mt-1">
              Select 4 players ({selected.length}/4) — teams shuffled automatically
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>

        <ul className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin min-h-[120px]">
          {pool.length === 0 ? (
            <li className="text-slate-500 text-center py-8 italic">No players in queues</li>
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
                        ? 'border-sky-500 bg-sky-500/20 text-white'
                        : 'border-slate-700 bg-[#0d1424] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded border flex items-center justify-center text-xs shrink-0 ${
                        isSelected ? 'border-sky-400 bg-sky-500 text-white' : 'border-slate-600'
                      }`}
                    >
                      {isSelected ? '✓' : ''}
                    </span>
                    <span className="flex-1 font-medium">{p.name}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded shrink-0 ${
                        p.queueLabel === 'Winner'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-red-500/20 text-red-400'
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

        <div className="p-4 border-t border-slate-800 flex gap-2">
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
