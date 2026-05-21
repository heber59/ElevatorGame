import { PlayerSession } from 'shared';

export interface SessionRepository {
  getSession(id: string): Promise<PlayerSession | null>;
  saveSession(session: PlayerSession): Promise<void>;
  deleteSession(id: string): Promise<void>;
}
