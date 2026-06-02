import { useState, useEffect } from 'react';
import DashboardHeader from '../components/DashboardHeader';
import { SESSION } from '../config/session';
import { statPresets } from '../config/theme';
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
          { label: 'Registered', value: joined, sub: 'total players', ...statPresets.registered },
          { label: 'In queue', value: waitlistCount, sub: 'winner + loser', ...statPresets.queue },
          { label: 'Live courts', value: liveCourts, sub: `of ${SESSION.courtCount}`, ...statPresets.live },
          { label: 'Matches today', value: matchCount, sub: selectedDate, ...statPresets.matches },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6">
        <section className="xl:col-span-4">
          <div className="dashboard-panel p-5 lg:p-6 h-full">
            <div className="flex items-center justify-between mb-5">
              <h2 className="heading-panel text-lg">Calendar</h2>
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
                className="p-2 rounded-lg hover:bg-cozy-cream-dark text-cozy-ink-muted"
              >
                ‹
              </button>
              <span className="font-display font-semibold text-cozy-moss text-lg">{monthLabel}</span>
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="p-2 rounded-lg hover:bg-cozy-cream-dark text-cozy-ink-muted"
              >
                ›
              </button>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-xs text-cozy-ink-soft mb-2 font-semibold">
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
                      className={`w-10 h-10 lg:w-11 lg:h-11 flex flex-col items-center justify-center rounded-xl text-sm font-semibold relative transition-all ${
                        isSelected(day)
                          ? 'bg-cozy-gold text-cozy-forest shadow-md font-bold'
                          : isToday(day)
                            ? 'ring-2 ring-cozy-gold/50 text-cozy-ink bg-cozy-cream-dark/80'
                            : 'text-cozy-ink-muted hover:bg-cozy-cream-dark'
                      }`}
                    >
                      {day}
                      {datesWithMatches.has(new Date(year, month, day).toISOString().slice(0, 10)) && (
                        <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-cozy-sage" />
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
            className="dashboard-panel w-full p-5 lg:p-6 text-left transition-all group relative overflow-visible border-t-4 border-t-cozy-gold/60"
          >
            <span className="washi-tape" aria-hidden />
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <p className="text-[10px] uppercase tracking-[0.22em] text-cozy-gold font-semibold mb-1">
                  Today&apos;s session
                </p>
                <h2 className="heading-display text-xl sm:text-2xl group-hover:text-cozy-terracotta-dark transition-colors">
                  {SESSION.title}
                </h2>
                <p className="font-display text-cozy-moss font-semibold mt-2 text-lg">{SESSION.schedule}</p>
                <p className="text-cozy-ink-muted text-sm mt-1">
                  {SESSION.courtCount} courts · {SESSION.location}
                </p>
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="stat-card stat-card-blush !p-3 !shadow-none hover:!translate-y-0">
                    <p className="stat-card-label !text-[10px]">Registered</p>
                    <p className="stat-card-value !text-2xl text-cozy-terracotta">{joined}</p>
                  </div>
                  <div className="stat-card stat-card-sage !p-3 !shadow-none hover:!translate-y-0">
                    <p className="stat-card-label !text-[10px]">Queued</p>
                    <p className="stat-card-value !text-2xl text-cozy-moss">{waitlistCount}</p>
                  </div>
                  <div className="stat-card stat-card-parchment !p-3 !shadow-none hover:!translate-y-0 col-span-2 sm:col-span-1">
                    <p className="stat-card-label !text-[10px]">Status</p>
                    <p className={`text-xl font-display font-bold mt-1 ${liveCourts > 0 ? 'text-cozy-moss-light' : 'text-cozy-ink-soft'}`}>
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
                  <h3 className="heading-panel text-lg">
                    {new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </h3>
                  <p className="text-cozy-ink-soft text-sm mt-1">{matchCount} matches played</p>
                </div>
                <button type="button" onClick={onGoMatchmaking} className="court-btn court-btn-success px-6">
                  Go to Court Control
                </button>
              </div>

              {matchCount === 0 ? (
                <p className="text-cozy-ink-soft text-center py-12 italic">No matches on this day</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto scrollbar-thin pr-1">
                  {dayData.matches.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-cozy-cream-dark bg-cozy-cream-dark/40 p-4 hover:border-cozy-sage/50 transition-colors"
                    >
                      <div className="flex justify-between text-xs text-cozy-ink-soft mb-2">
                        <span className="font-semibold text-cozy-terracotta">Court {m.courtId}</span>
                        <span>
                          {m.scoreA}–{m.scoreB} · Team {m.winnerTeam}
                        </span>
                      </div>
                      <p className="text-cozy-ink text-sm font-medium">
                        {m.teamA.player1.name} & {m.teamA.player2.name}
                      </p>
                      <p className="text-cozy-ink-soft text-xs my-1">vs</p>
                      <p className="text-cozy-ink text-sm font-medium">
                        {m.teamB.player1.name} & {m.teamB.player2.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {dayData?.dailyLeaderboard?.length > 0 && (
              <div className="dashboard-panel p-5 lg:p-6 lg:col-span-2">
                <h3 className="heading-panel text-lg mb-4">Daily leaderboard</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
                  {dayData.dailyLeaderboard.slice(0, 5).map((p, i) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-cozy-cream-dark bg-cozy-cream-dark/40 p-4 text-center hover:border-cozy-gold/40 transition-colors"
                    >
                      <span className="text-2xl font-display font-bold text-cozy-ink-soft/60">#{i + 1}</span>
                      <div className="w-12 h-12 rounded-full bg-cozy-moss/20 border border-cozy-moss/30 flex items-center justify-center text-sm font-bold text-cozy-moss mx-auto my-2">
                        {getInitials(p.name)}
                      </div>
                      <p className="font-semibold text-cozy-ink truncate">{p.name}</p>
                      <p className="text-cozy-terracotta font-bold mt-1">{formatRating(p.rating)}</p>
                      <p className="text-xs text-cozy-ink-soft">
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
