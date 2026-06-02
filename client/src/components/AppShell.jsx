import BottomNav from './BottomNav';
import BrandHeader from './BrandHeader';

export default function AppShell({ children, tab, onTabChange, connected, title, wide = false }) {
  return (
    <div className="min-h-screen cozy-court-bg pb-28">
      <div
        className={
          wide
            ? 'w-full max-w-[1760px] mx-auto px-3 sm:px-5 lg:px-6 pt-4'
            : 'max-w-lg mx-auto px-4 pt-4'
        }
      >
        {wide ? (
          <BrandHeader />
        ) : (
          <header className="flex items-center justify-between mb-5">
            <div>
              <BrandHeader compact />
              <p className="text-cozy-sage/90 text-sm mt-2 font-medium">{title}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded bg-cozy-gold/20 text-cozy-gold border border-cozy-gold/35">
                  ADMIN
                </span>
                <span
                  className={`text-[10px] flex items-center gap-1 font-medium ${
                    connected ? 'text-cozy-sage-light' : 'text-cozy-terracotta'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      connected ? 'bg-cozy-sage-light animate-pulse' : 'bg-cozy-terracotta'
                    }`}
                  />
                  {connected ? 'Live' : 'Offline'}
                </span>
              </div>
            </div>
          </header>
        )}
        {children}
      </div>
      <BottomNav active={tab} onChange={onTabChange} />
    </div>
  );
}
