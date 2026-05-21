import { Server as SocketIOServer, Socket } from 'socket.io';
import { GameService } from '../game/game_service.js';
import { FloorType } from 'shared';

export const setupSocketHandlers = (
  io: SocketIOServer,
  gameService: GameService
): void => {
  io.on('connection', (socket: Socket) => {
    let currentSessionId: string | null = null;

    /**
     * Client joins a specific session room.
     */
    socket.on('join_session', async (data: { sessionId: string }) => {
      const { sessionId } = data;
      if (!sessionId) {
        socket.emit('error_event', { message: 'Session ID is required' });
        return;
      }

      currentSessionId = sessionId;
      socket.join(`session:${sessionId}`);
      
      try {
        const session = await gameService.getOrCreateSession(sessionId);
        socket.emit('session_state', session);
      } catch (error: any) {
        socket.emit('error_event', { message: error.message || 'Failed to retrieve session' });
      }
    });

    /**
     * Client places a bet.
     */
    socket.on('place_bet', async (data: { betAmount: number }) => {
      if (!currentSessionId) {
        socket.emit('error_event', { message: 'Must join a session first' });
        return;
      }

      try {
        const session = await gameService.placeBet(currentSessionId, data.betAmount);
        io.to(`session:${currentSessionId}`).emit('session_state', session);
      } catch (error: any) {
        socket.emit('error_event', { message: error.message || 'Failed to place bet' });
      }
    });

    /**
     * Client triggers an ascension climb.
     */
    socket.on('ascend', async (data: { pathChosen: FloorType }) => {
      if (!currentSessionId) {
        socket.emit('error_event', { message: 'Must join a session first' });
        return;
      }

      try {
        const resolution = await gameService.ascendFloor(currentSessionId, data.pathChosen);
        // Broadcast resolution metadata to play cinematic transitions
        io.to(`session:${currentSessionId}`).emit('ascend_result', {
          session: resolution.session,
          mathResolution: resolution.mathResolution,
          aiResponse: resolution.aiResponse
        });
      } catch (error: any) {
        socket.emit('error_event', { message: error.message || 'Failed to process ascension' });
      }
    });

    /**
     * Client accepts greed protocol.
     */
    socket.on('accept_greed', async () => {
      if (!currentSessionId) {
        socket.emit('error_event', { message: 'Must join a session first' });
        return;
      }

      try {
        const session = await gameService.acceptGreedProtocol(currentSessionId);
        io.to(`session:${currentSessionId}`).emit('session_state', session);
        io.to(`session:${currentSessionId}`).emit('greed_result', { status: 'accepted', session });
      } catch (error: any) {
        socket.emit('error_event', { message: error.message || 'Failed to accept greed protocol' });
      }
    });

    /**
     * Client rejects greed protocol.
     */
    socket.on('reject_greed', async () => {
      if (!currentSessionId) {
        socket.emit('error_event', { message: 'Must join a session first' });
        return;
      }

      try {
        const session = await gameService.rejectGreedProtocol(currentSessionId);
        io.to(`session:${currentSessionId}`).emit('session_state', session);
        io.to(`session:${currentSessionId}`).emit('greed_result', { status: 'rejected', session });
      } catch (error: any) {
        socket.emit('error_event', { message: error.message || 'Failed to reject greed protocol' });
      }
    });

    /**
     * Client cashes out current gains.
     */
    socket.on('cashout', async () => {
      if (!currentSessionId) {
        socket.emit('error_event', { message: 'Must join a session first' });
        return;
      }

      try {
        const session = await gameService.cashout(currentSessionId);
        io.to(`session:${currentSessionId}`).emit('session_state', session);
        io.to(`session:${currentSessionId}`).emit('cashout_success', { session });
      } catch (error: any) {
        socket.emit('error_event', { message: error.message || 'Failed to cash out' });
      }
    });

    socket.on('disconnect', () => {
      if (currentSessionId) {
        socket.leave(`session:${currentSessionId}`);
      }
    });
  });
};
