import { randomBytes } from 'node:crypto';
import { MIN_PASSWORD_LENGTH, normalizeEmail } from './auth.ts';
import type { Database } from './database.ts';
import { hashPassword } from './password.ts';

const DEFAULT_EMAIL = 'admin@quizapp.local';

/**
 * Creates the first admin, only when there is none.
 * Without a chosen password, generates one and shows it once in the terminal, so there is never a known default.
 */
export async function createDefaultAdmin(
  db: Database,
  { email = DEFAULT_EMAIL, password }: { email?: string; password?: string },
  log: (message: string) => void = console.log
) {
  const [existing] = await db.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
  if (existing) {
    return;
  }
  if (password !== undefined && password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`ADMIN_PASSWORD must have at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  const adminEmail = normalizeEmail(email);
  const adminPassword = password ?? randomBytes(12).toString('base64url');
  const [created] = await db.query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ('Administrador', $1, $2, 'admin')
     ON CONFLICT (email) DO NOTHING RETURNING id`,
    [adminEmail, await hashPassword(adminPassword)]
  );

  if (!created) {
    // Anyone can register any email, so an existing account is never promoted by itself.
    log(`\nO admin não foi criado: ${adminEmail} já é de uma conta comum. Escolha outro ADMIN_EMAIL.\n`);
    return;
  }
  log(
    [
      '\n----- Admin criado -----',
      `E-mail: ${adminEmail}`,
      password === undefined
        ? `Senha: ${adminPassword}\nAnote agora: ela não aparece de novo. Depois, troque em Configurações.`
        : 'Senha: a que está em ADMIN_PASSWORD',
      '-----\n',
    ].join('\n')
  );
}
