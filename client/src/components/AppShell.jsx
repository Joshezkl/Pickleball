import BottomNav from './BottomNav';

export default function AppShell({ children, tab, onTabChange, connected, title, wide = false }) {
  return (
    <div className="min-h-screen bg-[#060b14] pb-28">
      <div
        className={
          wide
            ? 'w-full max-w-[1760px] mx-auto px-3 sm:px-5 lg:px-6 pt-4'
            : 'max-w-lg mx-auto px-4 pt-4'
        }
      >
        {!wide && (
          <header className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-2xl font-bold text-white">{title}</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  ADMIN ONLY
                </span>
                <span
                  className={`text-[10px] flex items-center gap-1 ${connected ? 'text-emerald-400' : 'text-red-400'}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`}
                  />
                  {connected ? 'Live' : 'Offline'}
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white border-2 border-slate-700">
              AD
            </div>
          </header>
        )}
        {children}
      </div>
      <BottomNav active={tab} onChange={onTabChange} />
    </div>
  );
}
