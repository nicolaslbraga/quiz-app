import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { buildApp } from '../src/app.ts';
import { openEmbedded, type Database } from '../src/database.ts';
import { migrate } from '../src/migrate.ts';

let db: Database;
let app: ReturnType<typeof buildApp>;

before(async () => {
  db = await openEmbedded();
  await migrate(db);
  app = buildApp(db, { maxAttemptsPerMinute: 1000 });
});

after(async () => {
  await app.close();
  await db.close();
});

const post = (path: string, payload: object) => app.inject({ method: 'POST', url: `/api/auth/${path}`, payload });
const withToken = (token: string) => ({ authorization: `Bearer ${token}` });
const getMe = (token: string) => app.inject({ url: '/api/auth/me', headers: withToken(token) });

const ana = { name: ' Ana Souza ', email: ' Ana@Example.com', password: 'senha-da-ana' };

test('registers, logs in and logs out', async () => {
  const registered = await post('register', ana);
  assert.equal(registered.statusCode, 201);
  assert.deepEqual(registered.json().user, { id: 1, name: 'Ana Souza', email: 'ana@example.com', role: 'user' });

  const login = await post('login', { email: 'ANA@example.com', password: ana.password });
  assert.equal(login.statusCode, 200);
  assert.doesNotMatch(login.body, /hash|scrypt/i);

  const { token, user } = login.json();
  assert.deepEqual((await getMe(token)).json(), user);

  await app.inject({ method: 'POST', url: '/api/auth/logout', headers: withToken(token) });
  assert.equal((await getMe(token)).statusCode, 401);
  // Logging out of one device keeps the others.
  assert.equal((await getMe(registered.json().token)).statusCode, 200);
});

test('does not save passwords or tokens as plain text', async () => {
  const { token } = (await post('login', { email: ana.email, password: ana.password })).json();
  const saved = JSON.stringify([await db.query('SELECT * FROM users'), await db.query('SELECT * FROM sessions')]);
  assert.ok(!saved.includes(ana.password));
  assert.ok(!saved.includes(token));
});

test('gives the same answer for a wrong password and an unknown email', async () => {
  const wrongPassword = await post('login', { email: ana.email, password: 'outra-senha' });
  const unknownEmail = await post('login', { email: 'ninguem@example.com', password: 'outra-senha' });
  assert.equal(wrongPassword.statusCode, 401);
  assert.equal(unknownEmail.statusCode, 401);
  assert.equal(wrongPassword.body, unknownEmail.body);
});

test('refuses repeated email, invalid data and choosing the own role', async () => {
  assert.equal((await post('register', { ...ana, email: 'ana@EXAMPLE.com' })).statusCode, 409);

  const bia = { name: 'Bia', email: 'bia@example.com', password: 'senha-da-bia' };
  for (const change of [{ name: '  ' }, { email: 'bia' }, { password: 'curta' }, { role: 'admin' }]) {
    assert.equal((await post('register', { ...bia, ...change })).statusCode, 400, JSON.stringify(change));
  }
});

test('refuses expired sessions and invalid tokens', async () => {
  const { token } = (await post('login', { email: ana.email, password: ana.password })).json();
  await db.query("UPDATE sessions SET expires_at = now() - interval '1 second'");
  assert.equal((await getMe(token)).statusCode, 401);
  assert.equal((await getMe('invalido')).statusCode, 401);
  assert.equal((await app.inject('/api/auth/me')).statusCode, 401);
});

test('changes the email with the current password', async () => {
  await post('register', { name: 'Caio', email: 'caio@example.com', password: 'senha-do-caio' });
  const { token } = (await post('login', { email: ana.email, password: ana.password })).json();
  const change = (payload: object) =>
    app.inject({ method: 'POST', url: '/api/auth/email', headers: withToken(token), payload });

  assert.equal((await change({ email: 'nova@example.com', currentPassword: 'errada' })).statusCode, 403);
  assert.equal((await change({ email: 'CAIO@example.com', currentPassword: ana.password })).statusCode, 409);
  assert.equal((await change({ email: 'nova', currentPassword: ana.password })).statusCode, 400);
  assert.equal((await post('email', { email: 'nova@example.com', currentPassword: ana.password })).statusCode, 401);

  const changed = await change({ email: ' Nova@Example.com', currentPassword: ana.password });
  assert.equal(changed.json().email, 'nova@example.com');
  assert.equal((await post('login', { email: ana.email, password: ana.password })).statusCode, 401);
  assert.equal((await post('login', { email: 'nova@example.com', password: ana.password })).statusCode, 200);
});

test('changes the password and ends the other sessions of that user only', async () => {
  const caio = { email: 'caio@example.com', password: 'senha-do-caio' };
  const other = (await post('login', caio)).json().token;
  const current = (await post('login', caio)).json().token;
  const someoneElse = (await post('login', { email: 'nova@example.com', password: ana.password })).json().token;
  const change = (payload: object) =>
    app.inject({ method: 'POST', url: '/api/auth/password', headers: withToken(current), payload });

  assert.equal((await change({ currentPassword: 'errada', newPassword: 'senha-nova-1' })).statusCode, 403);
  assert.equal((await change({ currentPassword: caio.password, newPassword: 'curta' })).statusCode, 400);
  assert.equal((await getMe(other)).statusCode, 200);

  assert.equal((await change({ currentPassword: caio.password, newPassword: 'senha-nova-1' })).statusCode, 204);
  assert.equal((await getMe(current)).statusCode, 200);
  assert.equal((await getMe(other)).statusCode, 401);
  assert.equal((await getMe(someoneElse)).statusCode, 200);
  assert.equal((await post('login', caio)).statusCode, 401);
  assert.equal((await post('login', { ...caio, password: 'senha-nova-1' })).statusCode, 200);
});

test('limits the login attempts', async () => {
  const limited = buildApp(db, { maxAttemptsPerMinute: 2 });
  const attempt = () => limited.inject({ method: 'POST', url: '/api/auth/login', payload: { email: 'x', password: 'x' } });
  assert.deepEqual(
    [await attempt(), await attempt(), await attempt()].map(({ statusCode }) => statusCode),
    [400, 400, 429]
  );
  await limited.close();
});
