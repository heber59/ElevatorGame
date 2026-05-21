import pg from 'pg';
import { PlayerSession } from 'shared';
import { SessionRepository } from './session_repository.js';

export class PostgresSessionRepository implements SessionRepository {
  private pool: pg.Pool;

  constructor(pool: pg.Pool) {
    this.pool = pool;
  }

  /**
   * Initializes the postgres sessions table if it does not exist yet.
   */
  public async initializeTable(): Promise<void> {
    const query = `
      CREATE TABLE IF NOT EXISTS player_sessions (
        id VARCHAR(255) PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await this.pool.query(query);
  }

  public async getSession(id: string): Promise<PlayerSession | null> {
    const query = 'SELECT data FROM player_sessions WHERE id = $1;';
    const result = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0].data as PlayerSession;
  }

  public async saveSession(session: PlayerSession): Promise<void> {
    const query = `
      INSERT INTO player_sessions (id, data, updated_at)
      VALUES ($1, $2, CURRENT_TIMESTAMP)
      ON CONFLICT (id)
      DO UPDATE SET data = $2, updated_at = CURRENT_TIMESTAMP;
    `;
    await this.pool.query(query, [session.id, JSON.stringify(session)]);
  }

  public async deleteSession(id: string): Promise<void> {
    const query = 'DELETE FROM player_sessions WHERE id = $1;';
    await this.pool.query(query, [id]);
  }
}
