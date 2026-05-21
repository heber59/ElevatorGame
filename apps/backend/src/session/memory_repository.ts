import { PlayerSession } from 'shared';
import { SessionRepository } from './session_repository.js';

export class MemorySessionRepository implements SessionRepository {
  private sessions: Map<string, PlayerSession> = new Map();

  public async getSession(id: string): Promise<PlayerSession | null> {
    const session = this.sessions.get(id);
    if (!session) return null;
    // Return a deep clone to prevent accidental outside mutation
    return JSON.parse(JSON.stringify(session));
  }

  public async saveSession(session: PlayerSession): Promise<void> {
    this.sessions.set(session.id, JSON.parse(JSON.stringify(session)));
  }

  public async deleteSession(id: string): Promise<void> {
    this.sessions.delete(id);
  }
}
