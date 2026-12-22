import type { FastifyInstance } from 'fastify';
import type { User } from './auth.ts';
import type { Database } from './database.ts';

const MAX_USERS = 200;

/** Only for admins, so the routes must be registered after requireAdmin. */
export function registerUserRoutes(app: FastifyInstance, db: Database) {
  app.get('/api/users', async () => {
    const [[{ total }], users] = await Promise.all([
      db.query<{ total: number }>('SELECT count(*)::int AS total FROM users'),
      db.query<User & { createdAt: number }>(
        `SELECT id, name, email, role, round(extract(epoch FROM created_at) * 1000)::float8 AS "createdAt"
         FROM users ORDER BY id DESC LIMIT $1`,
        [MAX_USERS]
      ),
    ]);
    return { total, users };
  });
}
