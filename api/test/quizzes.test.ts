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

const submit = (id: number | string, payload: object) =>
  app.inject({ method: 'POST', url: `/api/quizzes/${id}/submissions`, headers, payload });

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
  const submission = { method: 'POST', url: '/api/quizzes/1/submissions', payload: { answers: [] } } as const;
  assert.equal((await app.inject(submission)).statusCode, 401);
});

test('grades right, wrong and blank answers', async () => {
  const [quiz] = await getQuizzes();
  const blank = quiz.questions.map(() => null);
  const { correctOptionIds } = (await submit(quiz.id, { answers: blank })).json();

  const harperLee = quiz.questions[0].options[1].id;
  assert.equal(correctOptionIds[0], harperLee);

  const wrongSecond = quiz.questions[1].options.find(({ id }: { id: number }) => id !== correctOptionIds[1]).id;
  const answers = [harperLee, wrongSecond, ...blank.slice(2)];
  assert.deepEqual((await submit(quiz.id, { answers })).json(), { correctCount: 1, total: 10, correctOptionIds });

  assert.equal((await submit(quiz.id, { answers: correctOptionIds })).json().correctCount, 10);
});

test('refuses invalid submissions', async () => {
  const blank = Array(10).fill(null);

  assert.equal((await submit(999, { answers: blank })).statusCode, 404);
  assert.equal((await submit('abc', { answers: blank })).statusCode, 400);
  assert.equal((await submit('99999999999', { answers: blank })).statusCode, 400);
  assert.equal((await submit(1, { answers: [1] })).statusCode, 400);
  assert.equal((await submit(1, { answers: ['2', ...blank.slice(1)] })).statusCode, 400);
  assert.equal((await submit(1, {})).statusCode, 400);
});

test('running migrations and seed again changes nothing', async () => {
  await migrate(db);
  await seed(db);
  assert.equal((await getQuizzes()).length, 5);
});
