import rateLimit from '@fastify/rate-limit';
import Fastify, { type FastifyError, type FastifyServerOptions } from 'fastify';
import { registerAuthRoutes, requireAdmin, requireUser } from './auth.ts';
import type { Database } from './database.ts';
import { createMailer, type SendMail } from './mail.ts';
import { registerPasswordResetRoutes } from './passwordReset.ts';
import { registerProgressRoutes } from './progress.ts';
import { registerQuizEditorRoutes } from './quizEditor.ts';
import { registerQuizRoutes } from './quizzes.ts';
import { registerUserRoutes } from './users.ts';

interface AppOptions extends FastifyServerOptions {
  /** Limit of login and register attempts, per route and IP address. */
  maxAttemptsPerMinute?: number;
  sendMail?: SendMail;
}

export function buildApp(
  db: Database,
  { maxAttemptsPerMinute = 20, sendMail = createMailer(), ...options }: AppOptions = {}
) {
  const app = Fastify({
    ...options,
    // Without coercion, an answer such as "3" or true is refused instead of silently converted.
    ajv: { customOptions: { coerceTypes: false, removeAdditional: false } },
  });

  app.setErrorHandler<FastifyError>((error, request, reply) => {
    const status = error.statusCode ?? 500;
    if (status === 429) {
      return reply.code(429).send({ message: 'Muitas tentativas. Espere um minuto e tente de novo.' });
    }
    if (status >= 400 && status < 500) {
      return reply.code(status).send({ message: 'Dados inválidos.' });
    }
    // The details go only to the log.
    request.log.error(error);
    return reply.code(500).send({ message: 'Erro no servidor. Tente de novo mais tarde.' });
  });

  app.decorateRequest('user', null);

  // Params always arrive as text, so numbers are converted before the validation.
  app.addHook('preValidation', async (request) => {
    const params = request.params as Record<string, unknown>;
    if (typeof params?.id === 'string' && /^\d+$/.test(params.id)) {
      params.id = Number(params.id);
    }
  });

  app.register(rateLimit, { global: false });
  app.register(async (publicRoutes) => {
    registerAuthRoutes(publicRoutes, db, maxAttemptsPerMinute);
    registerPasswordResetRoutes(publicRoutes, db, sendMail, maxAttemptsPerMinute);
  });
  app.register(async (privateRoutes) => {
    privateRoutes.addHook('onRequest', requireUser(db));
    registerQuizRoutes(privateRoutes, db);
    registerProgressRoutes(privateRoutes, db);
  });
  app.register(async (adminRoutes) => {
    adminRoutes.addHook('onRequest', requireUser(db));
    adminRoutes.addHook('onRequest', requireAdmin);
    registerUserRoutes(adminRoutes, db);
    registerQuizEditorRoutes(adminRoutes, db);
  });

  return app;
}
