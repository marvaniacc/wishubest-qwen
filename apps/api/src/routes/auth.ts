import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { eq } from 'drizzle-orm';
import { users, patientProfiles, providerProfiles, affiliateProfiles } from '../db/schema/index.js';
import { db } from '../db/index.js';
import { registerSchema, loginSchema } from '../schemas/auth.js';

export async function authRoutes(fastify: FastifyInstance, options: any) {
  // Ensure auth plugin is registered
  if (!fastify.authenticate) {
    throw new Error('Auth plugin not registered');
  }

  // Register
  fastify.post('/register', {
    schema: {
      body: registerSchema,
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string' },
          },
        },
        400: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
    handler: async (request: FastifyRequest<{ Body: { email: string; password: string; role: string; profile?: any } }>, reply: FastifyReply) => {
      const { email, password, role, profile } = request.body;

      // Check if user exists
      const existingUser = await db.query.users.findFirst({
        where: eq(users.email, email),
      });

      if (existingUser) {
        return reply.status(400).send({ error: 'Email already registered' });
      }

      // Hash password
      const passwordHash = await fastify.hashPassword(password);

      // Create user
      const [newUser] = await db.insert(users).values({
        email,
        passwordHash,
        role: role as 'patient' | 'provider' | 'affiliate',
      }).returning();

      // Create profile based on role
      if (role === 'patient' && profile) {
        await db.insert(patientProfiles).values({
          userId: newUser.id,
          firstName: profile.firstName,
          lastName: profile.lastName,
        });
      } else if (role === 'provider' && profile) {
        await db.insert(providerProfiles).values({
          userId: newUser.id,
          providerType: profile.providerType,
          displayName: profile.displayName,
          slug: profile.displayName.toLowerCase().replace(/\s+/g, '-'),
        });
      } else if (role === 'affiliate') {
        const referralCode = `AFF-${newUser.id.slice(0, 8).toUpperCase()}`;
        await db.insert(affiliateProfiles).values({
          userId: newUser.id,
          defaultReferralCode: referralCode,
        });
      }

      // Create session
      const { token, expiresAt } = await fastify.createSession(newUser.id, newUser.role);

      // Set cookie
      reply.setCookie('session', token, {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        expires: expiresAt,
      });

      return reply.status(201).send({
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
      });
    },
  });

  // Login
  fastify.post('/login', {
    schema: {
      body: loginSchema,
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string' },
          },
        },
        401: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
    handler: async (request: FastifyRequest<{ Body: { email: string; password: string } }>, reply: FastifyReply) => {
      const { email, password } = request.body;

      // Find user
      const user = await db.query.users.findFirst({
        where: eq(users.email, email),
      });

      if (!user || !user.isActive) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      // Verify password
      const isValid = await fastify.verifyPassword(password, user.passwordHash);

      if (!isValid) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      // Create session
      const { token, expiresAt } = await fastify.createSession(user.id, user.role);

      // Set cookie
      reply.setCookie('session', token, {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        expires: expiresAt,
      });

      return reply.send({
        id: user.id,
        email: user.email,
        role: user.role,
      });
    },
  });

  // Logout
  fastify.post('/logout', {
    preHandler: [fastify.authenticate],
    handler: async (request: FastifyRequest, reply: FastifyReply) => {
      const token = request.cookies.session;
      
      if (token) {
        await fastify.logout(token);
      }

      reply.clearCookie('session', { path: '/' });

      return reply.send({ success: true });
    },
  });

  // Get current user
  fastify.get('/me', {
    preHandler: [fastify.authenticate],
    handler: async (request: FastifyRequest, reply: FastifyReply) => {
      if (!request.user) {
        return reply.status(401).send({ error: 'Unauthorized' });
      }

      return reply.send(request.user);
    },
  });
}
