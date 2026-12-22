import { existsSync } from 'node:fs';
import path from 'node:path';
import { buildApp } from './app.ts';
import { openDatabase } from './database.ts';
import { createDefaultAdmin } from './defaultAdmin.ts';
import { createMailer } from './mail.ts';
import { migrate } from './migrate.ts';
import { seed } from './seed.ts';

const envFile = path.join(import.meta.dirname, '../.env');
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const db = await openDatabase(process.env.DATABASE_URL);
await migrate(db);
await seed(db);
await createDefaultAdmin(db, { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });

const app = buildApp(db, {
  logger: true,
  sendMail: createMailer(process.env.SMTP_URL, process.env.MAIL_FROM),
});
app.addHook('onClose', () => db.close());

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => app.close());
}

await app.listen({ host: process.env.HOST ?? '127.0.0.1', port: Number(process.env.PORT ?? 3333) });
