import { useState, useEffect } from 'react';
import DashboardHeader from '../components/DashboardHeader';
import { SESSION } from '../config/session';
import { formatRating, getInitials } from '../utils/player';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function SchedulesPage({
  connected,
  players,
  waitlistCount,
  liveCourts,
  onOpenSession,
  onGoMatchmaking,
}) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(today.toISOString().slice(0, 10));
  const [dayData, setDayData] = useState(null);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const datesWithMatches = new Set(
    (dayData?.datesWithMatches || []).map((r) => new Date(r.d).toISOString().slice(0, 10))
  );

  useEffect(() => {
    fetch(`/api/calendar?date=${selectedDate}`)
      .then((r) => r.json())
      .then(setDayData)
      .catch(() => setDayData(null));
  }, [selectedDate]);

  const pickDay = (d) => {
    setSelectedDate(new Date(year, month, d).toISOString().slice(0, 10));
  };

  const isToday = (d) =>
    d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const isSelected = (d) =>
    new Date(year, month, d).toISOString().slice(0, 10) === selectedDate;

  const matchCount = (dayData?.matches || []).length;
  const joined = players.length;

  return (
    <div className="dashboard-page w-full">
      <DashboardHeader
        title="Open Play"
        subtitle="View session schedule, match history by day, and daily performance rankings."
        connected={connected}
        stats={[
          {
            label: 'Registered',
            value: joined,
            sub: 'total players',
            accent: 'text-sky-400',
            bg: 'from-sky-500/15 to-sky-600/5 border-sky-500/25',
          },
          {
            label: 'In queue',
            value: waitlistCount,
            sub: 'winner + loser',
            accent: 'text-purple-400',
            bg: 'from-purple-500/15 to-purple-600/5 border-purple-500/25',
          },
          {
            label: 'Live courts',
            value: liveCourts,
            sub: `of ${SESSION.courtCount}`,
            accent: 'text-emerald-400',
            bg: 'from-emerald-500/15 to-emerald-600/5 border-emerald-500/25',
          },
          {
            label: 'Matches today',
            value: matchCount,
            sub: selectedDate,
            accent: 'text-amber-400',
            bg: 'from-amber-500/15 to-amber-600/5 border-amber-500/25',
          },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6">
        <section className="xl:col-span-4">
          <div className="dashboard-panel p-5 lg:p-6 h-full">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-white">Calendar</h2>
              <button
                type="button"
                onClick={() => {
                  setViewDate(new Date());
                  setSelectedDate(today.toISOString().slice(0, 10));
                }}
                className="btn-ghost text-xs"
              >
                Today
              </button>
            </div>

            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="p-2 rounded-lg hover:bg-slate-800 text-slate-400"
              >
                ‹
              </button>
              <span className="font-semibold text-white text-lg">{monthLabel}</span>
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="p-2 rounded-lg hover:bg-slate-800 text-slate-400"
              >
                ›
              </button>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-xs text-slate-500 mb-2 font-medium">
              {WEEKDAYS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {cells.map((day, i) => (
                <div key={i} className="aspect-square flex items-center justify-center">
                  {day && (
                    <button
                      type="button"
                      onClick={() => pickDay(day)}
                      className={`w-10 h-10 lg:w-11 lg:h-11 flex flex-col items-center justify-center rounded-xl text-sm font-medium relative transition-all ${
                        isSelected(day)
                          ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/30'
                          : isToday(day)
                            ? 'ring-2 ring-sky-500/50 text-white bg-slate-800/50'
                            : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {day}
                      {datesWithMatches.has(new Date(year, month, day).toISOString().slice(0, 10)) && (
                        <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="xl:col-span-8 space-y-5 lg:space-y-6">
          <button
            type="button"
            onClick={onOpenSession}
            className="dashboard-panel w-full p-5 lg:p-6 text-left hover:border-sky-500/40 transition-all group"
          >
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white group-hover:text-sky-300 transition-colors">
                  {SESSION.title}
                </h2>
                <p className="text-slate-400 mt-2">{SESSION.schedule}</p>
                <p className="text-slate-500 text-sm mt-1">
                  {SESSION.courtCount} courts · {SESSION.location}
                </p>
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-black/20 border border-white/5 px-4 py-3">
                    <p className="text-xs text-slate-500">Registered</p>
                    <p className="text-2xl font-bold text-white mt-0.5">{joined}</p>
                  </div>
                  <div className="rounded-xl bg-black/20 border border-white/5 px-4 py-3">
                    <p className="text-xs text-slate-500">Queued</p>
                    <p className="text-2xl font-bold text-white mt-0.5">{waitlistCount}</p>
                  </div>
                  <div className="rounded-xl bg-black/20 border border-white/5 px-4 py-3 col-span-2 sm:col-span-1">
                    <p className="text-xs text-slate-500">Status</p>
                    <p className={`text-lg font-bold mt-0.5 ${liveCourts > 0 ? 'text-emerald-400' : 'text-slate-400'}`}>
                      {liveCourts > 0 ? 'LIVE' : 'Idle'}
                    </p>
                  </div>
                </div>
              </div>
              {liveCourts > 0 && (
                <span className="badge-live px-4 py-2 text-sm font-bold shrink-0">LIVE</span>
              )}
            </div>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
            <div className="dashboard-panel p-5 lg:p-6 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </h3>
                  <p className="text-slate-500 text-sm mt-1">{matchCount} matches played</p>
                </div>
                <button type="button" onClick={onGoMatchmaking} className="court-btn court-btn-success px-6">
                  Go to Court Control
                </button>
              </div>

              {matchCount === 0 ? (
                <p className="text-slate-500 text-center py-12 italic">No matches on this day</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto scrollbar-thin pr-1">
                  {dayData.matches.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-slate-800 bg-[#0a0f1a]/80 p-4 hover:border-slate-600 transition-colors"
                    >
                      <div className="flex justify-between text-xs text-slate-500 mb-2">
                        <span className="font-semibold text-sky-400">Court {m.courtId}</span>
                        <span>
                          {m.scoreA}–{m.scoreB} · Team {m.winnerTeam}
                        </span>
                      </div>
                      <p className="text-white text-sm font-medium">
                        {m.teamA.player1.name} & {m.teamA.player2.name}
                      </p>
                      <p className="text-slate-500 text-xs my-1">vs</p>
                      <p className="text-white text-sm font-medium">
                        {m.teamB.player1.name} & {m.teamB.player2.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {dayData?.dailyLeaderboard?.length > 0 && (
              <div className="dashboard-panel p-5 lg:p-6 lg:col-span-2">
                <h3 className="text-lg font-bold text-white mb-4">Daily leaderboard</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
                  {dayData.dailyLeaderboard.slice(0, 5).map((p, i) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-slate-800 bg-[#0a0f1a]/60 p-4 text-center hover:border-slate-600 transition-colors"
                    >
                      <span className="text-2xl font-extrabold text-slate-600">#{i + 1}</span>
                      <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold mx-auto my-2">
                        {getInitials(p.name)}
                      </div>
                      <p className="font-semibold text-white truncate">{p.name}</p>
                      <p className="text-sky-400 font-bold mt-1">{formatRating(p.rating)}</p>
                      <p className="text-xs text-slate-500">
                        {p.wins}W · {p.losses}L
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
