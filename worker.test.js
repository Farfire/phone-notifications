import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { after, before, beforeEach, test } from 'node:test';
import { projects } from './projects.js';
import worker from './worker.js';

let bark, env, received, reply;
before(async () => {
  bark = createServer(async (request, response) => {
    let text = '';
    for await (const chunk of request) text += chunk;
    received.push({ path: request.url, ...JSON.parse(text) });
    response.writeHead(reply.status).end(reply.text);
  });
  await new Promise(done => bark.listen(0, '127.0.0.1', done));
});
after(() => bark.close());
beforeEach(() => {
  received = [];
  reply = { status: 200, text: '{"code":200,"message":"success"}' };
  env = { SEND_TOKEN: 'token', BARK_KEY: 'key', BARK_URL: `http://127.0.0.1:${bark.address().port}`, PUBLIC_URL: 'https://logos.example' };
});

const message = { project: 'birthday-reminder', title: 'Zoé 🎂', body: 'Say "hi"\nto Zoé', url: 'https://example.com/done?id=1' };
const send = (body, token = 'token') => worker.fetch(new Request('https://worker.example/send', {
  method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {}, body: typeof body === 'string' ? body : JSON.stringify(body),
}), env);

test('sends the title, text, logo and link to Bark', async () => {
  const response = await send(message);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.deepEqual(received, [{
    path: '/push', device_key: 'key', title: message.title, body: message.body, url: message.url,
    icon: 'https://logos.example/logos/birthday-reminder.png', group: 'Birthdays', level: 'active',
  }]);
});

test('a tap can open WhatsApp', async () => {
  assert.equal((await send({ ...message, url: 'whatsapp://' })).status, 200);
  assert.equal(received[0].url, 'whatsapp://');
});

test('the link is optional', async () => {
  assert.equal((await send({ ...message, url: undefined })).status, 200);
  assert.equal('url' in received[0], false);
});

test('a notification sent with an id can be deleted', async () => {
  assert.equal((await send({ ...message, id: 'question-1' })).status, 200);
  assert.equal(received[0].id, 'question-1');
  assert.equal((await send({ id: 'question-1', delete: true })).status, 200);
  assert.deepEqual(received[1], { path: '/push', device_key: 'key', id: 'question-1', delete: '1' });
  assert.equal((await send({ id: 'question-1', delete: true }, 'wrong')).status, 401);
  for (const bad of [{ delete: true }, { id: 'a b', delete: true }, { ...message, id: 5 }]) assert.equal((await send(bad)).status, 400);
  assert.equal(received.length, 2);
});

test('refuses a missing or wrong token, and everything when no token is set', async () => {
  assert.equal((await send(message, null)).status, 401);
  assert.equal((await send(message, 'wrong')).status, 401);
  delete env.SEND_TOKEN;
  assert.equal((await send(message, 'undefined')).status, 401);
  assert.equal(received.length, 0);
});

test('without a title, the title is the project name', async () => {
  const cases = { 'beacon-arousal': ['Beacon Arousal Detection', 'beacon-arousal-detection-3'], 'Kitchen Remodel 3D': ['Kitchen Remodel 3D', 'kitchen-remodel-3d'],
    'new-ai-thing': ['New AI Thing', 'general'], constructor: ['Constructor', 'general'] };
  for (const [project, [title, logo]] of Object.entries(cases)) {
    received = [];
    assert.equal((await send({ project, body: '50% done' })).status, 200);
    assert.equal(received[0].title, title);
    assert.equal(received[0].icon, `https://logos.example/logos/${logo}.png`);
  }
});

test('cuts a long text between two words', async () => {
  await send({ ...message, body: 'word '.repeat(100) });
  assert.ok(received[0].body.length <= 301 && received[0].body.endsWith('word…'));
});

test('refuses bad input', async () => {
  const bad = ['not json', 'null', { ...message, title: ' ' }, { ...message, body: 5 }, { ...message, project: '--' },
    { ...message, url: 'javascript:alert(1)' }, { ...message, url: 'https://' }];
  for (const body of bad) assert.equal((await send(body)).status, 400, JSON.stringify(body));
  assert.equal(received.length, 0);
});

test('answers 503 without a Bark key', async () => {
  delete env.BARK_KEY;
  assert.equal((await send(message)).status, 503);
});

test('answers 502 when Bark refuses, talks nonsense or is down', async () => {
  for (reply of [{ status: 400, text: '{"code":400}' }, { status: 200, text: '{"code":500}' }, { status: 200, text: 'oops' }]) {
    assert.equal((await send(message)).status, 502);
  }
  env.BARK_URL = 'http://127.0.0.1:1';
  assert.equal((await send(message)).status, 502);
});

test('every project has its logo file', () => {
  for (const { logo } of [...Object.values(projects), { logo: 'general.png' }]) assert.ok(existsSync(new URL(`public/logos/${logo}`, import.meta.url)), logo);
});
