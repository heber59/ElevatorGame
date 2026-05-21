import fastify from 'fastify';
import { Server as SocketIOServer } from 'socket.io';
import pg from 'pg';
import { GameService } from './game/game_service.js';
import { MemorySessionRepository } from './session/memory_repository.js';
import { PostgresSessionRepository } from './session/postgres_repository.js';
import { SessionRepository } from './session/session_repository.js';
import { setupSocketHandlers } from './websocket/socket_handler.js';

const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = process.env.HOST || '0.0.0.0';

const bootstrap = async () => {
  const app = fastify({ logger: true });

  // 1. Initialize Session Repository based on database availability
  let repository: SessionRepository;
  let pgPool: pg.Pool | null = null;

  const dbUrl = process.env.DATABASE_URL;
  if (dbUrl) {
    app.log.info('DATABASE_URL detected. Initializing PostgreSQL Session Repository...');
    try {
      pgPool = new pg.Pool({ connectionString: dbUrl });
      const pgRepo = new PostgresSessionRepository(pgPool);
      await pgRepo.initializeTable();
      repository = pgRepo;
      app.log.info('PostgreSQL Session Repository successfully initialized.');
    } catch (err) {
      app.log.error(err, 'Failed to connect to PostgreSQL. Falling back to In-Memory repository.');
      repository = new MemorySessionRepository();
    }
  } else {
    app.log.info('No DATABASE_URL found. Initializing In-Memory Session Repository...');
    repository = new MemorySessionRepository();
  }

  // 2. Initialize Game Service
  const gameService = new GameService(repository);

  // 3. Simple HTTP routes
  app.get('/health', async () => {
    return { status: 'OK', uptime: process.uptime() };
  });

  app.get('/api/session/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      const session = await gameService.getOrCreateSession(id);
      return session;
    } catch (err: any) {
      reply.status(500).send({ error: err.message || 'Failed to get session' });
    }
  });

  // 4. Start HTTP Server
  await app.listen({ port: PORT, host: HOST });
  app.log.info(`HTTP Game server listening on http://${HOST}:${PORT}`);

  // 5. Integrate Socket.io on top of Fastify's raw server
  const io = new SocketIOServer(app.server, {
    cors: {
      origin: '*', // Allow connections from frontend dev environment
      methods: ['GET', 'POST']
    }
  });

  setupSocketHandlers(io, gameService);
  app.log.info('WebSocket Socket.io handlers fully initialized.');

  // 6. Graceful shutdown
  const shutdown = async () => {
    app.log.info('Shutting down server...');
    await app.close();
    if (pgPool) {
      await pgPool.end();
      app.log.info('Postgres connection pool ended.');
    }
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

bootstrap().catch((err) => {
  console.error('Critical boot error:', err);
  process.exit(1);
});
