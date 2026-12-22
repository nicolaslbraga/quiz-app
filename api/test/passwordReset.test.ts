import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { buildApp } from '../src/app.ts';
import { openEmbedded, type Database } from '../src/database.ts';
import type { Mail } from '../src/mail.ts';
import { migrate } from '../src/migrate.ts';

const email = 'ana@example.com';
const oldPassword = 'senha-antiga';

let db: Database;
let app: ReturnType<typeof buildApp>;
let mails: Mail[];

before(async () => {
  db = await openEmbedded();
  await migrate(db);
  app = buildApp(db, {
    maxAttemptsPerMinute: 1000,
    sendMail: async (mail) => {
      mails.push(mail);
    },
  });
});

beforeEach(async () => {
  mails = [];
  await db.query('DELETE FROM users');
  await post('register', { name: 'Ana', email, password: oldPassword });
});

after(async () => {
  await app.close();
  await db.close();
});

const post = (path: string, payload: object) => app.inject({ method: 'POST', url: `/api/auth/${path}`, payload });
const reset = (code: string, newPassword = 'senha-nova-1') => post('reset-password', { email, code, newPassword });
const canLogin = async (password: string) => (await post('login', { email, password })).statusCode === 200;

/** The message is sent after the answer. */
async function requestCode() {
  const count = mails.length;
  await post('forgot-password', { email: ' ANA@example.com ' });
  for (let tries = 0; mails.length === count && tries < 100; tries++) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return mails.at(-1)!.text.match(/\d{8}/)![0];
}

const wrongCode = (code: string) => (code === '00000000' ? '11111111' : '00000000');

test('creates a new password with the code, only once', async () => {
  const oldToken = (await post('login', { email, password: oldPassword })).json().token;
  const code = await requestCode();
  assert.equal(mails[0].to, email);
  assert.ok(await canLogin(oldPassword), 'asking for a code must not change the password');

  const response = await reset(code);
  assert.equal(response.statusCode, 200);
  assert.equal(response.json().user.email, email);
  assert.ok(await canLogin('senha-nova-1'));
  assert.ok(!(await canLogin(oldPassword)));

  const me = await app.inject({ url: '/api/auth/me', headers: { authorization: `Bearer ${oldToken}` } });
  assert.equal(me.statusCode, 401);
  assert.equal((await reset(code, 'senha-nova-2')).statusCode, 400);
});

test('blocks the code after 5 wrong attempts', async () => {
  const code = await requestCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    assert.equal((await reset(wrongCode(code))).statusCode, 400);
  }
  assert.equal((await reset(code)).statusCode, 400);
  assert.ok(await canLogin(oldPassword));
});

test('refuses an expired code', async () => {
  const code = await requestCode();
  await db.query("UPDATE password_resets SET expires_at = now() - interval '1 second'");
  assert.equal((await reset(code)).statusCode, 400);
});

test('does not reveal who has an account', async () => {
  const known = await post('forgot-password', { email });
  const unknown = await post('forgot-password', { email: 'ninguem@example.com' });
  assert.deepEqual([known.statusCode, known.body], [unknown.statusCode, unknown.body]);

  const payload = { email: 'ninguem@example.com', code: '12345678', newPassword: 'senha-nova-1' };
  const unknownReset = await post('reset-password', payload);
  assert.deepEqual([unknownReset.statusCode, unknownReset.json().message], [400, 'Código inválido ou vencido.']);
});

test('sends at most one code per minute, and the new one replaces the old', async () => {
  const first = await requestCode();
  await post('forgot-password', { email });
  await new Promise((resolve) => setTimeout(resolve, 1500));
  assert.equal(mails.length, 1);

  await db.query("UPDATE password_resets SET created_at = now() - interval '2 minutes'");
  const second = await requestCode();
  assert.equal((await reset(first)).statusCode, 400);
  assert.equal((await reset(second)).statusCode, 200);
});

test('changing the email cancels the code sent to the old one', async () => {
  const code = await requestCode();
  const { token } = (await post('login', { email, password: oldPassword })).json();
  const change = { email: 'nova@example.com', currentPassword: oldPassword };
  await app.inject({
    method: 'POST',
    url: '/api/auth/email',
    headers: { authorization: `Bearer ${token}` },
    payload: change,
  });

  const payload = { email: 'nova@example.com', code, newPassword: 'senha-nova-1' };
  assert.equal((await post('reset-password', payload)).statusCode, 400);
});
