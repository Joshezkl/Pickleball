import CourtControlHeader from '../components/CourtControlHeader';
import CourtControlSidebar from '../components/CourtControlSidebar';
import CourtCard from '../components/CourtCard';

export default function MatchmakingPage({
  connected,
  courts,
  queues,
  onEndMatch,
  onOpenResult,
  onAssign,
  onPlayerAdded,
  onPlayerRemoved,
  waitingCourt,
}) {
  const liveCount = courts.filter((c) => c.status === 'IN_MATCH').length;
  const waitingCount = courts.filter((c) => c.status === 'WAITING_RESULT').length;
  const emptyCount = courts.filter((c) => c.status === 'AVAILABLE').length;
  const queueTotal = (queues.winner?.length || 0) + (queues.loser?.length || 0);

  return (
    <div className="court-control-page w-full">
      <CourtControlHeader
        connected={connected}
        liveCount={liveCount}
        emptyCount={emptyCount}
        waitingCount={waitingCount}
        queueTotal={queueTotal}
      />

      <div className="flex flex-col xl:flex-row gap-5 lg:gap-6 xl:gap-8">
        <section className="flex-1 min-w-0 xl:w-[70%]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="heading-panel text-lg text-cozy-cream">Courts</h2>
            <span className="text-sm text-cozy-sage/80">{courts.length} total</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 lg:gap-5">
            {courts.map((court) => (
              <CourtCard
                key={court.id}
                court={court}
                queueAvailable={queueTotal}
                onEndMatch={onEndMatch}
                onOpenResult={onOpenResult}
                onAssign={onAssign}
                onPlayerRemoved={onPlayerRemoved}
              />
            ))}
          </div>
        </section>

        <aside className="w-full xl:w-[30%] xl:max-w-[420px] shrink-0">
          <CourtControlSidebar
            queues={queues}
            onPlayerAdded={onPlayerAdded}
            onPlayerRemoved={onPlayerRemoved}
            onOpenResult={onOpenResult}
            waitingCourt={waitingCourt}
          />
        </aside>
      </div>
    </div>
  );
}
