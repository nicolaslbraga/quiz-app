import { randomInt } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { createSession, emailSchema, newPasswordSchema, normalizeEmail, USER_COLUMNS, type User } from './auth.ts';
import type { Database } from './database.ts';
import type { SendMail } from './mail.ts';
import { hashPassword, verifyPassword } from './password.ts';

const CODE_LENGTH = 8;
const CODE_IN_MINUTES = 15;
const MAX_ATTEMPTS_PER_CODE = 5;

const forgotSchema = {
  body: {
    type: 'object',
    properties: { email: emailSchema },
    required: ['email'],
    additionalProperties: false,
  },
};

const resetSchema = {
  body: {
    type: 'object',
    properties: {
      email: emailSchema,
      code: { type: 'string', pattern: `^\\d{${CODE_LENGTH}}$` },
      newPassword: newPasswordSchema,
    },
    required: ['email', 'code', 'newPassword'],
    additionalProperties: false,
  },
};

const createCode = () => String(randomInt(10 ** CODE_LENGTH)).padStart(CODE_LENGTH, '0');

async function sendCode(db: Database, sendMail: SendMail, email: string) {
  const [user] = await db.query<{ id: number; name: string }>('SELECT id, name FROM users WHERE email = $1', [email]);
  if (!user) {
    return;
  }

  const code = createCode();
  // At most one code per minute, so nobody can flood the inbox or get endless attempts.
  const [saved] = await db.query(
    `INSERT INTO password_resets (user_id, code_hash, expires_at)
     VALUES ($1, $2, now() + make_interval(mins => $3))
     ON CONFLICT (user_id) DO UPDATE
       SET code_hash = excluded.code_hash, attempts = 0, created_at = now(), expires_at = excluded.expires_at
       WHERE password_resets.created_at <= now() - interval '1 minute'
     RETURNING user_id`,
    [user.id, await hashPassword(code), CODE_IN_MINUTES]
  );
  if (!saved) {
    return;
  }

  await sendMail({
    to: email,
    subject: 'Código para criar uma nova senha',
    text: [
      `Olá, ${user.name}!`,
      `Seu código é ${code}. Ele vale por ${CODE_IN_MINUTES} minutos.`,
      'Se você não pediu uma nova senha, ignore esta mensagem. Sua senha continua a mesma.',
    ].join('\n\n'),
  });
}

export function registerPasswordResetRoutes(
  app: FastifyInstance,
  db: Database,
  sendMail: SendMail,
  maxAttemptsPerMinute: number
) {
  const config = { rateLimit: { max: maxAttemptsPerMinute, timeWindow: '1 minute' } };
  const unusedHash = hashPassword(createCode());

  app.post<{ Body: { email: string } }>(
    '/api/auth/forgot-password',
    { schema: forgotSchema, config },
    async (request, reply) => {
      // Answers before finishing, so neither the answer nor its time reveals who has an account.
      sendCode(db, sendMail, normalizeEmail(request.body.email)).catch((error) => request.log.error(error));
      return reply.code(204).send();
    }
  );

  app.post<{ Body: { email: string; code: string; newPassword: string } }>(
    '/api/auth/reset-password',
    { schema: resetSchema, config },
    async (request, reply) => {
      const { code, newPassword } = request.body;
      // Counts the attempt before checking it, so simultaneous requests do not get extra ones.
      const [reset] = await db.query<{ userId: number; codeHash: string }>(
        `UPDATE password_resets SET attempts = attempts + 1
         WHERE user_id = (SELECT id FROM users WHERE email = $1) AND expires_at > now() AND attempts < $2
         RETURNING user_id AS "userId", code_hash AS "codeHash"`,
        [normalizeEmail(request.body.email), MAX_ATTEMPTS_PER_CODE]
      );
      const isValid = await verifyPassword(code, reset?.codeHash ?? (await unusedHash));

      const user = reset && isValid ? await savePassword(db, reset, await hashPassword(newPassword)) : null;
      if (!user) {
        return reply.code(400).send({ message: 'Código inválido ou vencido.' });
      }
      return createSession(db, user);
    }
  );
}

/** Returns null when the code was already used by another request. */
async function savePassword(db: Database, reset: { userId: number; codeHash: string }, passwordHash: string) {
  return db.transaction(async (tx) => {
    const [used] = await tx.query(
      'DELETE FROM password_resets WHERE user_id = $1 AND code_hash = $2 RETURNING user_id',
      [reset.userId, reset.codeHash]
    );
    if (!used) {
      return null;
    }

    // Whoever was using the account has to log in again with the new password.
    await tx.query('DELETE FROM sessions WHERE user_id = $1', [reset.userId]);
    const [user] = await tx.query<User>(`UPDATE users SET password_hash = $1 WHERE id = $2 RETURNING ${USER_COLUMNS}`, [
      passwordHash,
      reset.userId,
    ]);
    return user;
  });
}
