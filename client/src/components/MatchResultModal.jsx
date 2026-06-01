import { useState, useEffect } from 'react';
import api from '../api/client';
import { useAdminPin } from '../context/AdminPinContext';

export default function MatchResultModal({ courtId, courts, onClose, onSuccess }) {
  const [scoreA, setScoreA] = useState('');
  const [scoreB, setScoreB] = useState('');
  const [winnerTeam, setWinnerTeam] = useState('A');
  const [loading, setLoading] = useState(false);
  const { ensurePin } = useAdminPin();

  const court = courts.find((c) => c.id === courtId);
  const match = court?.match;

  useEffect(() => {
    if (match?.scoreA != null) setScoreA(String(match.scoreA));
    if (match?.scoreB != null) setScoreB(String(match.scoreB));
    if (match?.winnerTeam) setWinnerTeam(match.winnerTeam);
  }, [match, courtId]);

  if (!courtId) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!ensurePin()) return;
    if (scoreA === '' || scoreB === '') {
      alert('Please enter both scores');
      return;
    }

    setLoading(true);
    try {
      await api.post('/match/finish', {
        courtId,
        scoreA: Number(scoreA),
        scoreB: Number(scoreB),
        winnerTeam,
      });
      onSuccess?.();
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to confirm result');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-4">
      <div className="app-card w-full max-w-lg p-5 rounded-2xl">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-xl font-bold text-white">Match result</h2>
            <p className="text-slate-500 text-sm">Court {courtId} · Admin confirm</p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>

        {match && (
          <div className="app-card-inner p-3 mb-4 text-sm space-y-1">
            <p>
              <span className="text-sky-400">Team A:</span> {match.teamA.player1.name} & {match.teamA.player2.name}
            </p>
            <p>
              <span className="text-purple-400">Team B:</span> {match.teamB.player1.name} & {match.teamB.player2.name}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-sky-400 mb-1 font-semibold">Team A score</label>
              <input
                type="number"
                min="0"
                value={scoreA}
                onChange={(e) => setScoreA(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#0d1424] border border-slate-700 text-white text-lg font-bold focus:ring-2 focus:ring-sky-500/50 outline-none"
                placeholder="11"
              />
            </div>
            <div>
              <label className="block text-xs text-purple-400 mb-1 font-semibold">Team B score</label>
              <input
                type="number"
                min="0"
                value={scoreB}
                onChange={(e) => setScoreB(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#0d1424] border border-slate-700 text-white text-lg font-bold focus:ring-2 focus:ring-purple-500/50 outline-none"
                placeholder="7"
              />
            </div>
          </div>

          <div>
            <p className="text-sm text-slate-400 mb-2">Winning team</p>
            <div className="flex gap-2">
              {['A', 'B'].map((team) => (
                <label
                  key={team}
                  className={`flex-1 py-3 rounded-xl border text-center font-semibold cursor-pointer transition-all ${
                    winnerTeam === team
                      ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400'
                      : 'border-slate-700 bg-[#0d1424] text-slate-400'
                  }`}
                >
                  <input
                    type="radio"
                    name="winner"
                    value={team}
                    checked={winnerTeam === team}
                    onChange={() => setWinnerTeam(team)}
                    className="sr-only"
                  />
                  Team {team}
                </label>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-success">
            Confirm Result
          </button>
        </form>
      </div>
    </div>
  );
}
