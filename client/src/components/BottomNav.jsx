const TABS = [
  { id: 'schedules', label: 'Schedules', icon: CalendarIcon },
  { id: 'matchmaking', label: 'Courts', icon: GridIcon },
  { id: 'leaderboard', label: 'Leaderboard', icon: ChartIcon },
  { id: 'admin', label: 'Admin', icon: ShieldIcon },
];

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-4 pt-2 bg-gradient-to-t from-cozy-forest-dark via-cozy-forest-dark/95 to-transparent">
      <div className="max-w-lg mx-auto app-card px-2 py-2 flex justify-around items-center shadow-cozy-card-lg">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all min-w-[64px] ${
                isActive ? 'nav-pill-active' : 'text-cozy-ink-soft hover:text-cozy-ink-muted'
              }`}
            >
              <Icon active={isActive} />
              <span className="text-[10px] font-semibold">{label}</span>
              {isActive && <span className="w-8 h-0.5 bg-cozy-gold rounded-full -mt-0.5 shadow-[0_0_8px_rgba(197,160,89,0.6)]" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function CalendarIcon({ active }) {
  return (
    <svg
      className={`w-6 h-6 ${active ? 'text-cozy-gold' : 'text-cozy-ink-soft'}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  );
}

function GridIcon({ active }) {
  return (
    <svg
      className={`w-6 h-6 ${active ? 'text-cozy-gold' : 'text-cozy-ink-soft'}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
      />
    </svg>
  );
}

function ChartIcon({ active }) {
  return (
    <svg
      className={`w-6 h-6 ${active ? 'text-cozy-gold' : 'text-cozy-ink-soft'}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
      />
    </svg>
  );
}

function ShieldIcon({ active }) {
  return (
    <svg
      className={`w-6 h-6 ${active ? 'text-cozy-gold' : 'text-cozy-ink-soft'}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
      />
    </svg>
  );
}
