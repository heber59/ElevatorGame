import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import { PlayerSession, FloorType, SessionState, AIDirectorResponse } from 'shared';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export interface GameState {
  sessionId: string;
  balance: number;
  betAmount: number;
  currentFloor: number;
  currentMultiplier: number;
  state: SessionState;
  loading: boolean;
  error: string | null;
  history: any[];
  averageCashoutFloor: number;
  
  // Transition results from the most recent climb
  lastClimbResult: {
    outcomeState: string;
    multiplierFactor: number;
    aiResponse: AIDirectorResponse;
  } | null;

  socket: Socket | null;

  // Actions
  initializeSocket: () => void;
  joinSession: (id: string) => void;
  placeBet: (amount: number) => void;
  ascend: (path: FloorType) => void;
  acceptGreed: () => void;
  rejectGreed: () => void;
  cashout: () => void;
  clearError: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  sessionId: '',
  balance: 0,
  betAmount: 0,
  currentFloor: 1,
  currentMultiplier: 1.00,
  state: 'IDLE',
  loading: false,
  error: null,
  history: [],
  averageCashoutFloor: 4,
  lastClimbResult: null,
  socket: null,

  initializeSocket: () => {
    if (get().socket) return; // Prevent double initialization

    // Generate or retrieve session ID
    let sId = localStorage.getItem('elevator_session_id');
    if (!sId) {
      sId = 'player_' + Math.random().toString(36).substring(2, 11);
      localStorage.setItem('elevator_session_id', sId);
    }
    set({ sessionId: sId });

    const socketConnection = io(BACKEND_URL);

    socketConnection.on('connect', () => {
      console.log('Connected to Game Backend WebSocket.');
      get().joinSession(sId!);
    });

    socketConnection.on('session_state', (session: PlayerSession) => {
      set({
        balance: session.balance,
        betAmount: session.betAmount,
        currentFloor: session.currentFloor,
        currentMultiplier: session.currentMultiplier,
        state: session.state,
        history: session.history,
        averageCashoutFloor: session.averageCashoutFloor,
        loading: false
      });
    });

    socketConnection.on('ascend_result', (data: {
      session: PlayerSession;
      mathResolution: { outcomeState: string; multiplierFactor: number };
      aiResponse: AIDirectorResponse;
    }) => {
      set({
        balance: data.session.balance,
        betAmount: data.session.betAmount,
        currentFloor: data.session.currentFloor,
        currentMultiplier: data.session.currentMultiplier,
        state: data.session.state,
        history: data.session.history,
        averageCashoutFloor: data.session.averageCashoutFloor,
        lastClimbResult: {
          outcomeState: data.mathResolution.outcomeState,
          multiplierFactor: data.mathResolution.multiplierFactor,
          aiResponse: data.aiResponse
        },
        loading: false
      });
    });

    socketConnection.on('greed_result', (data: { status: string; session: PlayerSession }) => {
      set({
        balance: data.session.balance,
        currentMultiplier: data.session.currentMultiplier,
        state: data.session.state,
        history: data.session.history,
        loading: false
      });
    });

    socketConnection.on('cashout_success', (data: { session: PlayerSession }) => {
      set({
        balance: data.session.balance,
        betAmount: 0,
        currentMultiplier: 1.00,
        state: data.session.state,
        loading: false
      });
    });

    socketConnection.on('error_event', (data: { message: string }) => {
      set({ error: data.message, loading: false });
    });

    socketConnection.on('disconnect', () => {
      console.log('Disconnected from Game Backend.');
    });

    set({ socket: socketConnection });
  },

  joinSession: (id: string) => {
    const s = get().socket;
    if (s) {
      set({ loading: true });
      s.emit('join_session', { sessionId: id });
    }
  },

  placeBet: (amount: number) => {
    const s = get().socket;
    if (s) {
      set({ loading: true, error: null, lastClimbResult: null });
      s.emit('place_bet', { betAmount: amount });
    }
  },

  ascend: (path: FloorType) => {
    const s = get().socket;
    if (s) {
      set({ loading: true, error: null });
      s.emit('ascend', { pathChosen: path });
    }
  },

  acceptGreed: () => {
    const s = get().socket;
    if (s) {
      set({ loading: true, error: null });
      s.emit('accept_greed');
    }
  },

  rejectGreed: () => {
    const s = get().socket;
    if (s) {
      set({ loading: true, error: null });
      s.emit('reject_greed');
    }
  },

  cashout: () => {
    const s = get().socket;
    if (s) {
      set({ loading: true, error: null });
      s.emit('cashout');
    }
  },

  clearError: () => set({ error: null })
}));
