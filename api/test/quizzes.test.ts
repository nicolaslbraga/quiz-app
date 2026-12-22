import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { buildApp } from '../src/app.ts';
import { openEmbedded, type Database } from '../src/database.ts';
import { migrate } from '../src/migrate.ts';
import { seed } from '../src/seed.ts';

let db: Database;
let app: ReturnType<typeof buildApp>;
let headers: { authorization: string };

before(async () => {
  db = await openEmbedded();
  await migrate(db);
  await seed(db);
  app = buildApp(db);
  const account = { name: 'Ana', email: 'ana@example.com', password: 'senha-da-ana' };
  const response = await app.inject({ method: 'POST', url: '/api/auth/register', payload: account });
  headers = { authorization: `Bearer ${response.json().token}` };
});

after(async () => {
  await app.close();
  await db.close();
});

const getQuizzes = async () => (await app.inject({ url: '/api/quizzes', headers })).json();

test('lists the quizzes with questions and options in order', async () => {
  const quizzes = await getQuizzes();

  assert.deepEqual(
    quizzes.map(({ title }: { title: string }) => title),
    ['Literatura', 'Idiomas', 'Tecnologia', 'Esportes', 'Música']
  );
  assert.equal(quizzes[0].questions.length, 10);
  assert.equal(quizzes[0].questions[0].question, 'Quem escreveu “O Sol é para Todos”?');
  assert.deepEqual(
    quizzes[0].questions[0].options.map(({ option }: { option: string }) => option),
    ['J.K. Rowling', 'Harper Lee', 'George Orwell', 'Ernest Hemingway']
  );
});

test('does not reveal the answers in the list', async () => {
  const { body } = await app.inject({ url: '/api/quizzes', headers });
  assert.match(body, /Harper Lee/);
  assert.doesNotMatch(body, /correct/i);
});

test('requires login', async () => {
  assert.equal((await app.inject('/api/quizzes')).statusCode, 401);
});

test('running migrations and seed again changes nothing', async () => {
  await migrate(db);
  await seed(db);
  assert.equal((await getQuizzes()).length, 5);
});
