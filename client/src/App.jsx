import { useEffect, useState, useMemo } from 'react';
import AppShell from './components/AppShell';
import MatchResultModal from './components/MatchResultModal';
import AssignCourtModal from './components/AssignCourtModal';
import SessionEventModal from './components/SessionEventModal';
import PlayerDetailsModal from './components/PlayerDetailsModal';
import SchedulesPage from './pages/SchedulesPage';
import MatchmakingPage from './pages/MatchmakingPage';
import LeaderboardPage from './pages/LeaderboardPage';
import AdminPage from './pages/AdminPage';
import { useSocket } from './hooks/useSocket';
import { useAdminPin } from './context/AdminPinContext';
import { setPinGetter } from './api/client';
import { SESSION } from './config/session';

const TAB_TITLES = {
  schedules: 'Open Play',
  matchmaking: 'Court Control',
  leaderboard: 'Leaderboard',
  admin: 'Admin',
};

export default function App() {
  const { pin, ensurePin } = useAdminPin();
  const [tab, setTab] = useState('schedules');
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [assignCourtId, setAssignCourtId] = useState(null);

  const {
    connected,
    courts,
    queues,
    players,
    leaderboard,
    modalCourt,
    setModalCourt,
    refreshAll,
  } = useSocket();

  useEffect(() => {
    setPinGetter(() => pin || sessionStorage.getItem('adminPin') || '');
  }, [pin]);

  useEffect(() => {
    if (selectedPlayer && !players.some((p) => p.id === selectedPlayer.id)) {
      setSelectedPlayer(null);
    }
  }, [players, selectedPlayer]);

  const waitingCourt = courts.find((c) => c.status === 'WAITING_RESULT');
  const liveCourts = courts.filter((c) => c.status === 'IN_MATCH').length;
  const waitlistCount = (queues.winner?.length || 0) + (queues.loser?.length || 0);

  const sortedPlayers = useMemo(
    () => [...players].sort((a, b) => a.name.localeCompare(b.name)),
    [players]
  );

  return (
    <>
      <AppShell
        tab={tab}
        onTabChange={setTab}
        connected={connected}
        title={TAB_TITLES[tab] || SESSION.title}
        wide
      >
        {tab === 'schedules' && (
          <SchedulesPage
            connected={connected}
            players={sortedPlayers}
            waitlistCount={waitlistCount}
            liveCourts={liveCourts}
            onOpenSession={() => setSessionModalOpen(true)}
            onGoMatchmaking={() => setTab('matchmaking')}
          />
        )}

        {tab === 'matchmaking' && (
          <MatchmakingPage
            connected={connected}
            courts={courts}
            queues={queues}
            waitingCourt={waitingCourt}
            onPlayerAdded={refreshAll}
            onEndMatch={(id) => setModalCourt(id)}
            onOpenResult={() => {
              if (waitingCourt) setModalCourt(waitingCourt.id);
              else alert('No court is waiting for a result. End a match first.');
            }}
            onAssign={(id) => setAssignCourtId(id)}
            onPlayerRemoved={refreshAll}
          />
        )}

        {tab === 'leaderboard' && (
          <LeaderboardPage connected={connected} onSelectPlayer={setSelectedPlayer} />
        )}

        {tab === 'admin' && (
          <AdminPage
            connected={connected}
            courts={courts}
            players={sortedPlayers}
            queues={queues}
            waitingCourt={waitingCourt}
            onPlayerAdded={refreshAll}
            onGoCourts={() => setTab('matchmaking')}
            onOpenResult={() => {
              if (waitingCourt) setModalCourt(waitingCourt.id);
              else alert('No court is waiting for a result. End a match first.');
            }}
          />
        )}
      </AppShell>

      <SessionEventModal
        open={sessionModalOpen}
        onClose={() => setSessionModalOpen(false)}
        players={sortedPlayers}
        waitlistCount={waitlistCount}
        liveCourts={liveCourts}
        onGoMatchmaking={() => {
          setSessionModalOpen(false);
          setTab('matchmaking');
        }}
        onSelectPlayer={(p) => {
          setSelectedPlayer(p);
          setSessionModalOpen(false);
        }}
      />

      <PlayerDetailsModal
        player={selectedPlayer}
        onClose={() => setSelectedPlayer(null)}
        onDeleted={refreshAll}
      />

      <MatchResultModal
        courtId={modalCourt}
        courts={courts}
        onClose={() => setModalCourt(null)}
        onSuccess={refreshAll}
      />

      {assignCourtId && (
        <AssignCourtModal
          key={assignCourtId}
          courtId={assignCourtId}
          queues={queues}
          onClose={() => setAssignCourtId(null)}
          onSuccess={refreshAll}
        />
      )}
    </>
  );
}
