import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { authPlugin } from './plugins/auth.js';
import { authRoutes } from './routes/auth.js';

export async function buildServer() {
  const fastify = Fastify({
    logger: true,
  });

  // Register plugins
  await fastify.register(cookie, {
    secret: process.env.SESSION_SECRET || 'default-secret-change-me',
  });

  await fastify.register(cors, {
    origin: process.env.WEB_APP_URL || 'http://localhost:3000',
    credentials: true,
  });

  await fastify.register(helmet, {
    contentSecurityPolicy: false, // Disable for development
  });

  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  // Register auth plugin
  await fastify.register(authPlugin);

  // Register routes
  await fastify.register(authRoutes, { prefix: '/api/auth' });

  // Health check
  fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  return fastify;
}
