import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import fastifyCors from '@fastify/cors';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import { createGameState } from './gameState.js';
import { registerSocketHandlers } from './socketHandlers.js';
import { STATE_KEYS, STATE_NAMES, BLURBS } from './gameData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function buildApp(opts = {}) {
  const app = Fastify({ logger: opts.logger !== false });

  await app.register(fastifyCors, { origin: '*' });

  if (opts.serveStatic !== false) {
    const clientDist = path.resolve(__dirname, '../../client/dist');
    await app.register(fastifyStatic, {
      root: clientDist,
      prefix: '/',
      wildcard: false,
    });
  }

  const state = opts.state || createGameState();

  // API: get game data for states
  app.get('/api/states', async () => {
    return STATE_KEYS.map((key, i) => ({
      key,
      name: STATE_NAMES[i],
      blurb: BLURBS[i],
      index: i,
    }));
  });

  app.get('/api/state/:key', async (req, reply) => {
    const idx = STATE_KEYS.indexOf(req.params.key);
    if (idx === -1) {
      reply.code(404);
      return { error: 'State not found' };
    }
    const totals = state.data[0].map((_, colIdx) =>
      state.data.reduce((sum, row) => sum + row[colIdx], 0)
    );
    return {
      key: STATE_KEYS[idx],
      name: STATE_NAMES[idx],
      blurb: BLURBS[idx],
      index: idx,
      data: state.data,
      totals,
      states: STATE_KEYS,
    };
  });

  // SPA fallback for client-side routing
  if (opts.serveStatic !== false) {
    app.setNotFoundHandler(async (req, reply) => {
      return reply.sendFile('index.html');
    });
  }

  // Store state on the app for external access
  app.decorate('gameState', state);

  return app;
}

// Start server if run directly
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const app = await buildApp();
  const port = parseInt(process.env.PORT || '3001', 10);
  await app.listen({ port, host: '0.0.0.0' });

  const io = new SocketIOServer(app.server, { cors: { origin: '*' } });
  registerSocketHandlers(io, app.gameState);

  console.log(`Server listening on http://localhost:${port}`);
}
