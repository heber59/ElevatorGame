export type FloorType = 'safe' | 'standard' | 'aggressive';

export type SessionState =
  | 'IDLE'
  | 'BETTING'
  | 'ASCENDING'
  | 'EVENT_TRIGGERED'
  | 'GREED_PROTOCOL'
  | 'RESULT'
  | 'CASHOUT'
  | 'GAME_OVER';

export type OutcomeState =
  | 'mini_win'
  | 'neutral'
  | 'trap'
  | 'medium_win'
  | 'critical';

export interface GameHistoryEntry {
  floor: number;
  pathChosen: FloorType;
  outcomeState: OutcomeState;
  multiplierChange: number;
  eventTriggered: string | null;
}

export interface PlayerSession {
  id: string;
  balance: number;
  betAmount: number;
  currentFloor: number;
  currentMultiplier: number;
  accumulatedPayout: number;
  state: SessionState;
  consecutiveLosses: number;
  sessionLength: number;
  totalBets: number;
  totalWins: number;
  totalLosses: number;
  history: GameHistoryEntry[];
  averageCashoutFloor: number;
}

export interface AIDirectorRequest {
  sessionLength: number;
  consecutiveLosses: number;
  averageCashoutFloor: number;
  recentOutcomes: OutcomeState[];
  eligibleEvents: string[];
}

export interface AIDirectorResponse {
  selectedEvent: string;
  musicIntensity: number; // 0.0 to 1.0
  lightingColor: string; // e.g. '#ff0000' or 'red'
  voiceMode: string; // e.g. 'normal', 'corrupted', 'whisper'
  nearMissChance: number; // 0.0 to 1.0
  narrativeText: string;
}

export interface ClimbRequest {
  pathChosen: FloorType;
}

export interface BetRequest {
  betAmount: number;
}
