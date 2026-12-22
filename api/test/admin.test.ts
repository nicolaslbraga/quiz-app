import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { buildApp } from '../src/app.ts';
import { openEmbedded, type Database } from '../src/database.ts';
import { createDefaultAdmin } from '../src/defaultAdmin.ts';
import { migrate } from '../src/migrate.ts';

let db: Database;
let app: ReturnType<typeof buildApp>;

before(async () => {
  db = await openEmbedded();
  await migrate(db);
  app = buildApp(db);
});

after(async () => {
  await app.close();
  await db.close();
});

const post = (path: string, payload: object) => app.inject({ method: 'POST', url: `/api/auth/${path}`, payload });
const listUsers = (token: string) => app.inject({ url: '/api/users', headers: { authorization: `Bearer ${token}` } });

test('creates the first admin safely', async () => {
  const ana = { name: 'Ana', email: 'ana@example.com', password: 'senha-da-ana' };
  const { token } = (await post('register', ana)).json();
  const messages: string[] = [];
  const log = (message: string) => messages.push(message);

  await assert.rejects(createDefaultAdmin(db, { password: 'admin' }, log), /ADMIN_PASSWORD/);

  // Does not give the role to whoever registered the email first.
  await createDefaultAdmin(db, { email: ana.email }, log);
  assert.match(messages[0], /não foi criado/);
  assert.equal((await listUsers(token)).statusCode, 403);

  await createDefaultAdmin(db, {}, log);
  const password = messages[1].match(/Senha: (\S+)/)![1];
  assert.equal(password.length, 16);
  const login = await post('login', { email: 'admin@quizapp.local', password });
  assert.equal(login.json().user.role, 'admin');

  await createDefaultAdmin(db, { email: 'outro@example.com' }, log);
  assert.equal(messages.length, 2);

  const response = await listUsers(login.json().token);
  const { total, users } = response.json();
  assert.equal(total, 2);
  assert.deepEqual(
    users.map(({ email, role }: { email: string; role: string }) => [email, role]),
    [['admin@quizapp.local', 'admin'], ['ana@example.com', 'user']]
  );
  assert.doesNotMatch(response.body, /hash|scrypt/i);
});

test('does not show a chosen password', async () => {
  await db.query("DELETE FROM users WHERE role = 'admin'");
  const messages: string[] = [];
  await createDefaultAdmin(db, { email: 'Chefe@Example.com', password: 'senha-escolhida' }, (message) => messages.push(message));
  assert.doesNotMatch(messages[0], /senha-escolhida/);
  assert.equal((await post('login', { email: 'chefe@example.com', password: 'senha-escolhida' })).statusCode, 200);
});

test('requires login to list the users', async () => {
  assert.equal((await app.inject('/api/users')).statusCode, 401);
});
