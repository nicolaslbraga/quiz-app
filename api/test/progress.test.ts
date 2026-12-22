import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { buildApp } from '../src/app.ts';
import { openEmbedded, type Database } from '../src/database.ts';
import { migrate } from '../src/migrate.ts';
import { seed } from '../src/seed.ts';

type Headers = { authorization: string };

let db: Database;
let app: ReturnType<typeof buildApp>;
let ana: Headers;
let bia: Headers;

const blank: (number | null)[] = Array(10).fill(null);

const call = (headers: Headers, method: 'GET' | 'PUT' | 'POST' | 'DELETE', path: string, payload?: object) =>
  app.inject({ method, url: `/api${path}`, headers, payload });
const submit = (headers: Headers, id: number | string, payload: object) =>
  call(headers, 'POST', `/quizzes/${id}/submissions`, { elapsedSeconds: 30, ...payload });
const getProgress = async (headers: Headers) => (await call(headers, 'GET', '/progress')).json();
const getQuiz = async () => (await call(ana, 'GET', '/quizzes')).json()[0];

async function register(name: string): Promise<Headers> {
  const payload = { name, email: `${name}@example.com`, password: 'senha-de-teste' };
  const response = await app.inject({ method: 'POST', url: '/api/auth/register', payload });
  return { authorization: `Bearer ${response.json().token}` };
}

before(async () => {
  db = await openEmbedded();
  await migrate(db);
  await seed(db);
  app = buildApp(db);
  ana = await register('ana');
  bia = await register('bia');
});

beforeEach(async () => {
  await call(ana, 'DELETE', '/progress');
  await call(bia, 'DELETE', '/progress');
});

after(async () => {
  await app.close();
  await db.close();
});

test('grades right, wrong and blank answers, and keeps the history', async () => {
  const quiz = await getQuiz();
  const { correctOptionIds } = (await submit(ana, quiz.id, { answers: blank })).json();
  const harperLee = quiz.questions[0].options[1].id;
  assert.equal(correctOptionIds[0], harperLee);

  const wrongSecond = quiz.questions[1].options.find(({ id }: { id: number }) => id !== correctOptionIds[1]).id;
  const answers = [harperLee, wrongSecond, ...blank.slice(2)];
  const { finishedAt, ...result } = (await submit(ana, quiz.id, { answers })).json();
  assert.deepEqual(result, { quizId: quiz.id, answers, correctOptionIds, correctCount: 1, total: 10, elapsedSeconds: 30 });
  assert.ok(Math.abs(Date.now() - finishedAt) < 60_000);

  await submit(ana, quiz.id, { answers: correctOptionIds });
  const { results } = await getProgress(ana);
  assert.deepEqual(results.map(({ correctCount }: { correctCount: number }) => correctCount), [10, 1, 0]);
});

test('saves the attempt, replaces it and ends it when submitted', async () => {
  const first = { answers: [2, ...blank.slice(1)], currentIndex: 0, elapsedSeconds: 5 };
  const second = { answers: [2, 6, ...blank.slice(2)], currentIndex: 1, elapsedSeconds: 9 };
  assert.equal((await call(ana, 'PUT', '/quizzes/1/attempt', first)).statusCode, 204);
  assert.equal((await call(ana, 'PUT', '/quizzes/1/attempt', second)).statusCode, 204);

  const { updatedAt, ...saved } = (await getProgress(ana)).attempts[1];
  assert.deepEqual(saved, second);
  assert.equal(typeof updatedAt, 'number');

  await submit(ana, 1, { answers: second.answers });
  assert.deepEqual((await getProgress(ana)).attempts, {});

  await call(ana, 'PUT', '/quizzes/1/attempt', first);
  assert.equal((await call(ana, 'DELETE', '/quizzes/1/attempt')).statusCode, 204);
  assert.deepEqual((await getProgress(ana)).attempts, {});
});

test('shows the average rating of all users', async () => {
  assert.equal((await getQuiz()).averageRating, null);
  await call(ana, 'PUT', '/quizzes/1/rating', { rating: 1 });
  await call(ana, 'PUT', '/quizzes/1/rating', { rating: 5 });
  await call(bia, 'PUT', '/quizzes/1/rating', { rating: 4 });

  assert.equal((await getQuiz()).averageRating, 4.5);
  assert.deepEqual((await getProgress(ana)).ratings, { 1: 5 });
});

test('keeps the progress of each user apart', async () => {
  for (const user of [ana, bia]) {
    await submit(user, 1, { answers: blank });
    await call(user, 'PUT', '/quizzes/2/attempt', { answers: blank, currentIndex: 0, elapsedSeconds: 1 });
    await call(user, 'PUT', '/quizzes/1/rating', { rating: 3 });
  }

  assert.equal((await call(ana, 'DELETE', '/progress')).statusCode, 204);
  assert.deepEqual(await getProgress(ana), { attempts: {}, results: [], ratings: {} });

  const other = await getProgress(bia);
  assert.equal(other.results.length, 1);
  assert.deepEqual(Object.keys(other.attempts), ['2']);
  assert.deepEqual(other.ratings, { 1: 3 });
});

test('refuses invalid data', async () => {
  assert.equal((await submit(ana, 999, { answers: blank })).statusCode, 404);
  assert.equal((await submit(ana, 'abc', { answers: blank })).statusCode, 400);
  assert.equal((await submit(ana, '99999999999', { answers: blank })).statusCode, 400);
  assert.equal((await submit(ana, 1, { answers: [1] })).statusCode, 400);
  assert.equal((await submit(ana, 1, { answers: ['2', ...blank.slice(1)] })).statusCode, 400);
  assert.equal((await submit(ana, 1, { answers: blank, elapsedSeconds: 601 })).statusCode, 400);

  const attempt = { answers: blank, currentIndex: 0, elapsedSeconds: 1 };
  assert.equal((await call(ana, 'PUT', '/quizzes/999/attempt', attempt)).statusCode, 404);
  assert.equal((await call(ana, 'PUT', '/quizzes/1/attempt', { ...attempt, currentIndex: 10 })).statusCode, 400);
  assert.equal((await call(ana, 'PUT', '/quizzes/999/rating', { rating: 3 })).statusCode, 404);
  for (const rating of [0, 6, 2.5, '3']) {
    assert.equal((await call(ana, 'PUT', '/quizzes/1/rating', { rating })).statusCode, 400);
  }
  assert.deepEqual(await getProgress(ana), { attempts: {}, results: [], ratings: {} });
});

test('requires login', async () => {
  const nobody = { authorization: 'Bearer invalido' };
  assert.equal((await call(nobody, 'GET', '/progress')).statusCode, 401);
  assert.equal((await call(nobody, 'DELETE', '/progress')).statusCode, 401);
  assert.equal((await submit(nobody, 1, { answers: blank })).statusCode, 401);
  assert.equal((await call(nobody, 'PUT', '/quizzes/1/rating', { rating: 3 })).statusCode, 401);
});
