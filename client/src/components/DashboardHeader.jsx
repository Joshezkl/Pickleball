export default function DashboardHeader({ title, subtitle, connected, stats = [] }) {
  return (
    <header className="mb-8">
      <div className="rounded-[2rem] border border-cozy-gold/15 bg-black/20 p-6 shadow-[0_24px_80px_rgba(7,31,19,0.32)] backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display font-bold text-3xl lg:text-4xl tracking-tight text-cozy-cream">{title}</h1>
              <span className="text-[10px] font-bold tracking-[0.2em] px-3 py-1 rounded-full bg-cozy-gold/15 text-cozy-gold border border-cozy-gold/30 uppercase shadow-sm">
                Admin
              </span>
            </div>
            {subtitle && (
              <p className="text-cozy-cream/80 max-w-3xl leading-relaxed text-sm lg:text-base">
                {subtitle}
              </p>
            )}
          </div>

          <div
            className={`inline-flex items-center gap-3 px-4 py-3 rounded-full border font-semibold text-sm shadow-sm transition-all duration-200 ${
              connected
                ? 'bg-cozy-sage/20 border-cozy-sage/50 text-cozy-sage-light shadow-[0_0_24px_rgba(154,211,172,0.2)]'
                : 'bg-cozy-terracotta/15 border-cozy-terracotta/40 text-cozy-terracotta'
            }`}
          >
            <span
              className={`w-3 h-3 rounded-full ${
                connected ? 'bg-cozy-sage-light animate-pulse' : 'bg-cozy-terracotta'
              }`}
            />
            {connected ? 'System Live' : 'Disconnected'}
          </div>
        </div>

        {stats.length > 0 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className={`stat-card ${s.variant || ''}`}>
                <p className="stat-card-label">{s.label}</p>
                <p className={`stat-card-value ${s.accent}`}>{s.value}</p>
                {s.sub && <p className="stat-card-sub">{s.sub}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
