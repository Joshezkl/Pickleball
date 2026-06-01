import { SESSION } from '../config/session';
import { getInitials } from '../utils/player';

export default function SessionEventModal({
  open,
  onClose,
  players,
  waitlistCount,
  liveCourts,
  onGoMatchmaking,
  onSelectPlayer,
}) {
  if (!open) return null;

  const joined = players.length;
  const isLive = liveCourts > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80">
      <div className="app-card w-full max-w-lg max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl mx-auto">
        <div className="flex items-start justify-between p-5 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white pr-8">{SESSION.title}</h2>
            <div className="flex flex-wrap gap-2 mt-3">
              {isLive && (
                <span className="badge-live">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  LIVE
                </span>
              )}
              <span className="text-xs px-2.5 py-1 rounded-full border border-slate-600 text-slate-300">
                {joined}/{SESSION.maxPlayers} registered
              </span>
              <span className="text-xs px-2.5 py-1 rounded-full border border-slate-600 text-slate-300">
                {waitlistCount} in queue
              </span>
              <span className="text-xs px-2.5 py-1 rounded-full border border-slate-600 text-slate-300">
                Win-Lose rotation
              </span>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 border-b border-slate-800">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Schedule</p>
          <p className="text-white font-semibold">
            {new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
          </p>
          <p className="text-slate-300 text-sm mt-0.5">{SESSION.schedule}</p>
          <p className="text-xs text-slate-500 uppercase tracking-wider mt-3 mb-1">Location</p>
          <p className="text-slate-400 text-sm">{SESSION.location}</p>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col p-5 min-h-0">
          <h3 className="font-bold text-white mb-3">Registered ({joined})</h3>
          <ul className="flex-1 overflow-y-auto scrollbar-thin space-y-2 pr-1">
            {players.length === 0 ? (
              <li className="text-slate-500 text-sm italic py-4 text-center">No players registered yet</li>
            ) : (
              players.map((p, i) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onSelectPlayer(p)}
                    className="w-full flex items-center gap-3 app-card-inner px-4 py-3 text-left hover:border-sky-500/40 transition-colors"
                  >
                    <span className="text-slate-500 text-sm w-6">{i + 1}.</span>
                    <span className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-200">
                      {getInitials(p.name)}
                    </span>
                    <span className="text-white font-medium flex-1 truncate">{p.name}</span>
                    <span className="text-xs text-slate-500">
                      {p.wins}W · {p.losses}L
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="p-5 space-y-2 border-t border-slate-800">
          <button type="button" onClick={onGoMatchmaking} className="btn-success">
            Go to Court Control
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
