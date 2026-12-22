import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { buildApp } from '../src/app.ts';
import { openEmbedded, type Database } from '../src/database.ts';
import { createDefaultAdmin } from '../src/defaultAdmin.ts';
import { migrate } from '../src/migrate.ts';
import { seed } from '../src/seed.ts';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

let db: Database;
let app: ReturnType<typeof buildApp>;
let admin: string;
let user: string;

const call = (token: string, method: Method, path: string, payload?: object) =>
  app.inject({ method, url: `/api${path}`, headers: { authorization: `Bearer ${token}` }, payload });

before(async () => {
  db = await openEmbedded();
  await migrate(db);
  await seed(db);
  await createDefaultAdmin(db, { password: 'senha-do-admin' }, () => { });
  app = buildApp(db);
  const login = { email: 'admin@quizapp.local', password: 'senha-do-admin' };
  admin = (await app.inject({ method: 'POST', url: '/api/auth/login', payload: login })).json().token;
  const account = { name: 'Ana', email: 'ana@example.com', password: 'senha-da-ana' };
  user = (await app.inject({ method: 'POST', url: '/api/auth/register', payload: account })).json().token;
});

after(async () => {
  await app.close();
  await db.close();
});

const newQuiz = () => ({
  title: ' História ',
  icon: 'book',
  color: '#6FD0D7',
  svg: null as string | null,
  pointsPerQuestion: 5,
  durationInMinutes: 3,
  questions: [
    {
      question: 'Em que ano o Brasil ficou independente?',
      imageUrl: null as string | null,
      options: [
        { option: '1822', isCorrect: true },
        { option: '1889', isCorrect: false },
      ],
    },
    {
      question: 'Quem descobriu o Brasil?',
      imageUrl: 'https://example.com/foto.jpg',
      options: [
        { option: 'Colombo', isCorrect: false },
        { option: 'Cabral', isCorrect: true },
      ],
    },
  ],
});

const create = async () => (await call(admin, 'POST', '/admin/quizzes', newQuiz())).json().id;
const find = async (id: number) => (await call(admin, 'GET', `/admin/quizzes/${id}`)).json();

test('creates a quiz that the users can answer', async () => {
  const id = await create();
  const quiz = (await call(user, 'GET', '/quizzes')).json().at(-1);
  assert.equal(quiz.id, id);
  assert.equal(quiz.title, 'História');
  assert.equal(quiz.questions[0].imageUrl, null);
  assert.doesNotMatch(JSON.stringify(quiz), /correct/i);

  const answers = [quiz.questions[0].options[0].id, quiz.questions[1].options[0].id];
  const result = await call(user, 'POST', `/quizzes/${id}/submissions`, { answers, elapsedSeconds: 10 });
  assert.equal(result.json().correctCount, 1);
});

test('edits, reorders, adds and removes, keeping the ids', async () => {
  const id = await create();
  const { id: _id, ...quiz } = await find(id);
  const [first, second] = quiz.questions;
  // Swaps the questions and the correct option, and replaces the wrong option of the other.
  first.options = [{ ...first.options[1], isCorrect: true }, { ...first.options[0], isCorrect: false }];
  second.options = [second.options[1], { option: 'Magalhães', isCorrect: false }];
  const added = newQuiz().questions[0];
  const response = await call(admin, 'PUT', `/admin/quizzes/${id}`, { ...quiz, questions: [second, first, added] });
  assert.equal(response.statusCode, 204);

  const { questions } = await find(id);
  assert.deepEqual(questions[1], first);
  assert.equal(questions[0].id, second.id);
  assert.deepEqual(questions[0].options.map(({ option }: { option: string }) => option), ['Cabral', 'Magalhães']);
  assert.equal(questions.length, 3);

  await call(admin, 'PUT', `/admin/quizzes/${id}`, { ...quiz, questions: [first] });
  assert.deepEqual((await find(id)).questions, [first]);
});

test('refuses invalid quizzes without changing anything', async () => {
  const id = await create();
  const before = await find(id);
  const { id: _id, ...quiz } = structuredClone(before);
  const [question] = quiz.questions;
  const other = (await find(1)).questions[0];
  const withQuestion = (change: object) => ({ ...quiz, questions: [{ ...question, ...change }] });

  const invalid = [
    { ...quiz, title: ' ' },
    { ...quiz, icon: 'foguete' },
    { ...quiz, svg: '<svg><script/></svg>' },
    { ...quiz, durationInMinutes: 0 },
    { ...quiz, questions: [] },
    { ...quiz, questions: [question, question] },
    { ...quiz, questions: [other] },
    withQuestion({ imageUrl: 'http://example.com/a.jpg' }),
    withQuestion({ options: question.options.slice(0, 1) }),
    withQuestion({ options: question.options.map((option: object) => ({ ...option, isCorrect: true })) }),
    withQuestion({ options: question.options.map((option: object) => ({ ...option, isCorrect: false })) }),
    withQuestion({ options: other.options }),
  ];
  for (const payload of invalid) {
    assert.equal((await call(admin, 'PUT', `/admin/quizzes/${id}`, payload)).statusCode, 400, JSON.stringify(payload));
  }
  assert.deepEqual(await find(id), before);
  assert.deepEqual((await find(1)).questions[0], other);
});

test('saves the picture of the quiz without anything unsafe', async () => {
  const svg = '<svg viewBox="0 0 9 9" onload="alert(1)"><circle r="3"/></svg>';
  const cleaned = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"><circle r="3"/></svg>';
  assert.equal((await call(admin, 'POST', '/admin/svg', { svg })).json().svg, cleaned);
  assert.equal((await call(admin, 'POST', '/admin/svg', { svg: 'oi' })).statusCode, 400);

  const { id } = (await call(admin, 'POST', '/admin/quizzes', { ...newQuiz(), svg })).json();
  assert.equal((await find(id)).svg, cleaned);
  assert.equal((await call(user, 'GET', '/quizzes')).json().at(-1).svg, cleaned);

  const { id: _id, ...quiz } = await find(id);
  await call(admin, 'PUT', `/admin/quizzes/${id}`, { ...quiz, svg: null });
  assert.equal((await find(id)).svg, null);
});

test('deletes the quiz and its history', async () => {
  const id = await create();
  await call(user, 'POST', `/quizzes/${id}/submissions`, { answers: [null, null], elapsedSeconds: 1 });
  assert.equal((await call(admin, 'DELETE', `/admin/quizzes/${id}`)).statusCode, 204);
  assert.equal((await call(admin, 'DELETE', `/admin/quizzes/${id}`)).statusCode, 404);
  assert.equal((await call(admin, 'GET', `/admin/quizzes/${id}`)).statusCode, 404);
  assert.equal((await call(admin, 'PUT', `/admin/quizzes/${id}`, newQuiz())).statusCode, 404);
  const { results } = (await call(user, 'GET', '/progress')).json();
  assert.ok(results.every(({ quizId }: { quizId: number }) => quizId !== id));
});

test('only admins can use these routes', async () => {
  const requests: [Method, string, object?][] = [
    ['GET', '/admin/quizzes/1'],
    ['POST', '/admin/quizzes', newQuiz()],
    ['PUT', '/admin/quizzes/1', newQuiz()],
    ['DELETE', '/admin/quizzes/1'],
    ['POST', '/admin/svg', { svg: '' }],
  ];
  for (const [method, path, payload] of requests) {
    assert.equal((await call(user, method, path, payload)).statusCode, 403);
    assert.equal((await call('invalido', method, path, payload)).statusCode, 401);
  }
  assert.equal((await find(1)).title, 'Literatura');
});
