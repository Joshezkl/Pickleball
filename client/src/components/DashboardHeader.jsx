export default function DashboardHeader({ title, subtitle, connected, stats = [] }) {
  return (
    <header className="mb-6 lg:mb-8">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight">{title}</h1>
            <span className="text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30">
              ADMIN
            </span>
          </div>
          {subtitle && (
            <p className="text-slate-400 mt-2 text-sm lg:text-base max-w-3xl">{subtitle}</p>
          )}
        </div>

        <div
          className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border self-start lg:self-auto shrink-0 ${
            connected
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          <span
            className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-emerald-400 animate-pulse shadow-[0_0_12px_rgba(52,211,153,0.8)]' : 'bg-red-400'}`}
          />
          <span className="font-semibold text-sm">{connected ? 'System Live' : 'Disconnected'}</span>
        </div>
      </div>

      {stats.length > 0 && (
        <div
          className={`grid gap-3 lg:gap-4 ${
            stats.length <= 2
              ? 'grid-cols-2'
              : stats.length === 3
                ? 'grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {stats.map((s) => (
            <div
              key={s.label}
              className={`rounded-2xl border bg-gradient-to-br p-4 lg:p-5 transition-transform hover:scale-[1.02] ${s.bg}`}
            >
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">{s.label}</p>
              <p className={`text-3xl lg:text-4xl font-extrabold mt-1 ${s.accent}`}>{s.value}</p>
              {s.sub && <p className="text-xs text-slate-500 mt-1">{s.sub}</p>}
            </div>
          ))}
        </div>
      )}
    </header>
  );
}
