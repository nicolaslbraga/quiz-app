import { createHash, randomBytes } from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Database } from './database.ts';
import { hashPassword, verifyPassword } from './password.ts';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

declare module 'fastify' {
  interface FastifyRequest {
    /** Set by requireUser. null on public routes. */
    user: User | null;
  }
}

/** A code sent before the change must not work after it. */
const CANCEL_RESET = 'DELETE FROM password_resets WHERE user_id = $1';
const SESSION_IN_DAYS = 30;
/** PostgreSQL error code. */
const UNIQUE_VIOLATION = '23505';
export const USER_COLUMNS = 'id, name, email, role';

export const emailSchema = { type: 'string', maxLength: 254, pattern: '^\\s*[^\\s@]+@[^\\s@]+\\.[^\\s@]+\\s*$' };

export const MIN_PASSWORD_LENGTH = 8;
export const newPasswordSchema = { type: 'string', minLength: MIN_PASSWORD_LENGTH, maxLength: 128 };

const registerSchema = {
  body: {
    type: 'object',
    properties: {
      name: { type: 'string', maxLength: 60, pattern: '\\S' },
      email: emailSchema,
      password: newPasswordSchema,
    },
    required: ['name', 'email', 'password'],
    additionalProperties: false,
  },
};

const loginSchema = {
  body: {
    type: 'object',
    properties: { email: emailSchema, password: { type: 'string', maxLength: 128 } },
    required: ['email', 'password'],
    additionalProperties: false,
  },
};

const changeEmailSchema = {
  body: {
    type: 'object',
    properties: { email: emailSchema, currentPassword: { type: 'string', maxLength: 128 } },
    required: ['email', 'currentPassword'],
    additionalProperties: false,
  },
};

const changePasswordSchema = {
  body: {
    type: 'object',
    properties: {
      currentPassword: { type: 'string', maxLength: 128 },
      newPassword: newPasswordSchema,
    },
    required: ['currentPassword', 'newPassword'],
    additionalProperties: false,
  },
};

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
export const normalizeEmail = (value: string) => value.trim().toLowerCase();
const readToken = (request: FastifyRequest) => request.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];

/** Refuses the request when it does not come from a logged in user. */
export const requireUser = (db: Database) => async (request: FastifyRequest, reply: FastifyReply) => {
  const token = readToken(request);
  const [user] = token
    ? await db.query<User>(
        `SELECT ${USER_COLUMNS} FROM users
         WHERE id = (SELECT user_id FROM sessions WHERE token_hash = $1 AND expires_at > now())`,
        [hashToken(token)]
      )
    : [];

  if (!user) {
    return reply.code(401).send({ message: 'Entre na sua conta para continuar.' });
  }
  request.user = user;
};

/** Must run after requireUser. */
export async function requireAdmin(request: FastifyRequest, reply: FastifyReply) {
  if (request.user?.role !== 'admin') {
    return reply.code(403).send({ message: 'Só administradores podem fazer isso.' });
  }
}

/** Someone who finds the device unlocked must not be able to take over the account. */
async function isCurrentPassword(db: Database, userId: number, password: string) {
  const [{ passwordHash }] = await db.query<{ passwordHash: string }>(
    'SELECT password_hash AS "passwordHash" FROM users WHERE id = $1',
    [userId]
  );
  return verifyPassword(password, passwordHash);
}

export async function createSession(db: Database, user: User) {
  const token = randomBytes(32).toString('base64url');
  await db.query('DELETE FROM sessions WHERE user_id = $1 AND expires_at <= now()', [user.id]);
  await db.query(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))',
    [hashToken(token), user.id, SESSION_IN_DAYS]
  );
  return { token, user };
}

export function registerAuthRoutes(app: FastifyInstance, db: Database, maxAttemptsPerMinute: number) {
  // Slows down anyone trying to guess passwords.
  const config = { rateLimit: { max: maxAttemptsPerMinute, timeWindow: '1 minute' } };
  // Checked when the email does not exist, so both cases take the same time to answer.
  const unusedHash = hashPassword(randomBytes(16).toString('hex'));

  app.post<{ Body: { name: string; email: string; password: string } }>(
    '/api/auth/register',
    { schema: registerSchema, config },
    async (request, reply) => {
      const { name, password } = request.body;
      const [user] = await db.query<User>(
        `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
         ON CONFLICT (email) DO NOTHING RETURNING ${USER_COLUMNS}`,
        [name.trim(), normalizeEmail(request.body.email), await hashPassword(password)]
      );

      if (!user) {
        return reply.code(409).send({ message: 'Já existe uma conta com este e-mail.' });
      }
      return reply.code(201).send(await createSession(db, user));
    }
  );

  app.post<{ Body: { email: string; password: string } }>(
    '/api/auth/login',
    { schema: loginSchema, config },
    async (request, reply) => {
      const [found] = await db.query<User & { passwordHash: string }>(
        `SELECT ${USER_COLUMNS}, password_hash AS "passwordHash" FROM users WHERE email = $1`,
        [normalizeEmail(request.body.email)]
      );
      const isValid = await verifyPassword(request.body.password, found?.passwordHash ?? (await unusedHash));

      if (!found || !isValid) {
        return reply.code(401).send({ message: 'E-mail ou senha incorretos.' });
      }
      const { passwordHash: _hidden, ...user } = found;
      return createSession(db, user);
    }
  );

  app.get('/api/auth/me', { onRequest: requireUser(db) }, async (request) => request.user);

  // 403 and not 401, which tells the app that the session ended.
  const wrongPassword = { message: 'Senha atual incorreta.' };

  app.post<{ Body: { email: string; currentPassword: string } }>(
    '/api/auth/email',
    { schema: changeEmailSchema, config, onRequest: requireUser(db) },
    async (request, reply) => {
      const userId = request.user!.id;
      if (!(await isCurrentPassword(db, userId, request.body.currentPassword))) {
        return reply.code(403).send(wrongPassword);
      }

      try {
        const [user] = await db.query<User>(`UPDATE users SET email = $1 WHERE id = $2 RETURNING ${USER_COLUMNS}`, [
          normalizeEmail(request.body.email),
          userId,
        ]);
        await db.query(CANCEL_RESET, [userId]);
        return user;
      } catch (error) {
        if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
          return reply.code(409).send({ message: 'Já existe uma conta com este e-mail.' });
        }
        throw error;
      }
    }
  );

  app.post<{ Body: { currentPassword: string; newPassword: string } }>(
    '/api/auth/password',
    { schema: changePasswordSchema, config, onRequest: requireUser(db) },
    async (request, reply) => {
      const userId = request.user!.id;
      const { currentPassword, newPassword } = request.body;
      if (!(await isCurrentPassword(db, userId, currentPassword))) {
        return reply.code(403).send(wrongPassword);
      }

      const passwordHash = await hashPassword(newPassword);
      await db.transaction(async (tx) => {
        await tx.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, userId]);
        await tx.query(CANCEL_RESET, [userId]);
        // Whoever knew the old password loses access on the other devices.
        await tx.query('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2', [
          userId,
          hashToken(readToken(request)!),
        ]);
      });
      return reply.code(204).send();
    }
  );

  app.post('/api/auth/logout', async (request, reply) => {
    const token = readToken(request);
    if (token) {
      await db.query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(token)]);
    }
    return reply.code(204).send();
  });
}
