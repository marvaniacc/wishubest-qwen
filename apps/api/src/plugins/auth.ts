import fp from 'fastify-plugin';
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { eq } from 'drizzle-orm';
import { users, sessions } from '../db/schema/index.js';
import { db } from '../db/index.js';
import * as argon2 from 'argon2';
import { randomUUID } from 'crypto';

declare module 'fastify' {
  interface Session {
    userId: string;
    userRole: 'patient' | 'provider' | 'affiliate' | 'admin';
  }
  
  interface FastifyRequest {
    user?: {
      id: string;
      email: string;
      role: 'patient' | 'provider' | 'affiliate' | 'admin';
    };
  }
}

async function authPlugin(fastify: FastifyInstance) {
  // Hash password
  fastify.decorate('hashPassword', async (password: string) => {
    return await argon2.hash(password, { type: argon2.argon2id });
  });

  // Verify password
  fastify.decorate('verifyPassword', async (password: string, hash: string) => {
    return await argon2.verify(hash, password);
  });

  // Generate session token
  fastify.decorate('generateSessionToken', () => {
    return randomUUID();
  });

  // Create session
  fastify.decorate('createSession', async (userId: string, role: string) => {
    const token = randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await db.insert(sessions).values({
      userId,
      token,
      expiresAt,
    });

    return { token, expiresAt };
  });

  // Get user from session
  fastify.decorate('getUserFromSession', async (token: string) => {
    const session = await db.query.sessions.findFirst({
      where: eq(sessions.token, token),
      with: {
        user: true,
      },
    });

    if (!session || session.expiresAt < new Date()) {
      return null;
    }

    return {
      id: session.user.id,
      email: session.user.email,
      role: session.user.role,
    };
  });

  // Logout
  fastify.decorate('logout', async (token: string) => {
    await db.delete(sessions).where(eq(sessions.token, token));
  });

  // Auth decorator
  fastify.decorateRequest('user', null);

  // Auth hook
  fastify.decorate('authenticate', async function authenticate(request: FastifyRequest, reply: FastifyReply) {
    const token = request.cookies.session;
    
    if (!token) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const user = await (this as FastifyInstance).getUserFromSession(token);
    
    if (!user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    request.user = user;
  });

  // Role check decorator factory
  fastify.decorate('requireRole', (roles: string[]) => {
    return async function requireRole(request: FastifyRequest, reply: FastifyReply) {
      if (!request.user) {
        return reply.status(401).send({ error: 'Unauthorized' });
      }

      if (!roles.includes(request.user.role)) {
        return reply.status(403).send({ error: 'Forbidden' });
      }
    };
  });
}

export default fp(authPlugin, {
  name: 'auth-plugin',
});
