import { useEffect, useState, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || undefined;

export function useSocket() {
  const [connected, setConnected] = useState(false);
  const [courts, setCourts] = useState([]);
  const [queues, setQueues] = useState({ winner: [], loser: [] });
  const [players, setPlayers] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [modalCourt, setModalCourt] = useState(null);
  const socketRef = useRef(null);

  const refreshCourts = useCallback(async () => {
    const res = await fetch('/api/courts');
    setCourts(await res.json());
  }, []);

  const applyState = useCallback((state) => {
    if (state.courts) setCourts(state.courts);
    if (state.queues) setQueues(state.queues);
    if (state.players) setPlayers(state.players);
    if (state.leaderboard) setLeaderboard(state.leaderboard);
  }, []);

  const refreshAll = useCallback(async () => {
    const [courtsRes, queuesRes, playersRes, lbRes] = await Promise.all([
      fetch('/api/courts'),
      fetch('/api/queues'),
      fetch('/api/players'),
      fetch('/api/leaderboard'),
    ]);
    setCourts(await courtsRes.json());
    setQueues(await queuesRes.json());
    setPlayers(await playersRes.json());
    setLeaderboard(await lbRes.json());
  }, []);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('state_sync', applyState);
    socket.on('queue_updated', (q) => setQueues(q));

    socket.on('player_added', ({ player }) => {
      setPlayers((prev) => {
        if (prev.some((p) => p.id === player.id)) return prev;
        return [...prev, player].sort((a, b) => a.name.localeCompare(b.name));
      });
      refreshCourts();
    });

    socket.on('match_started', refreshCourts);
    socket.on('player_assigned', async () => {
      await refreshCourts();
      const q = await fetch('/api/queues');
      setQueues(await q.json());
    });

    socket.on('match_waiting_result', ({ courtId, match }) => {
      setCourts((prev) =>
        prev.map((c) =>
          c.id === courtId ? { ...c, status: 'WAITING_RESULT', match: match || c.match } : c
        )
      );
      setModalCourt(courtId);
    });

    socket.on('match_finished', refreshAll);
    socket.on('court_available', refreshCourts);
    socket.on('match_cancelled', ({ courtId }) => {
      refreshAll();
      setModalCourt((current) => (current === courtId ? null : current));
    });
    socket.on('courts_updated', ({ courts: c }) => setCourts(c));
    socket.on('player_removed', refreshAll);

    return () => socket.disconnect();
  }, [applyState, refreshCourts, refreshAll]);

  return {
    connected,
    courts,
    queues,
    players,
    leaderboard,
    modalCourt,
    setModalCourt,
    refreshAll,
  };
}
