import * as courtManager from '../services/courtManager.js';

export function setupSocket(io) {
  courtManager.setSocketIO(io);

  io.on('connection', async (socket) => {
    try {
      const state = await courtManager.getFullState();
      socket.emit('state_sync', state);
    } catch (err) {
      console.error('state_sync error:', err.message);
      socket.emit('error', { message: 'Failed to sync state' });
    }
  });
}
