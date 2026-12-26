import { createHash, timingSafeEqual } from 'node:crypto';
import { findProject } from './projects.js';

const fail = (status, error) => Response.json({ error }, { status });
const hash = text => createHash('sha256').update(text).digest();
const isText = value => typeof value === 'string' && value.trim() !== '';
// iOS shows about four lines, and the rest after a long press. Anything longer is cut here, between two words.
const MAX_BODY = 300;
const shorten = text => text.length <= MAX_BODY ? text : `${text.slice(0, MAX_BODY).replace(/\s+\S*$/, '')}…`;
// A web page, or an iPhone app on this list.
const isLink = value => typeof value === 'string' && (value === 'whatsapp://' || (/^https?:\/\//i.test(value) && URL.canParse(value)));

const isId = value => typeof value === 'string' && /^[\w-]{1,64}$/.test(value);

const look = (env, { name, logo }) => ({ title: name, icon: `${env.PUBLIC_URL}/logos/${logo}`, group: name });

async function push(env, message) {
  try {
    const answer = await fetch(`${env.BARK_URL}/push`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ device_key: env.BARK_KEY, ...message }),
      signal: AbortSignal.timeout(10_000),
    });
    const { code } = await answer.json();
    if (answer.ok && code === 200) return Response.json({ ok: true });
    // Bark's own message can contain the device key, so only the numbers are logged.
    console.error('Bark refused', answer.status, code);
  } catch (error) {
    console.error('Bark did not answer', error.name);
  }
  return fail(502, 'Bark refused or did not answer');
}

export default {
  async fetch(request, env) {
    if (request.method !== 'POST' || new URL(request.url).pathname !== '/send') return fail(404, 'Use POST /send');

    // Hashing first gives both sides the same length, which timingSafeEqual needs.
    const authorization = request.headers.get('authorization') || '';
    if (!env.SEND_TOKEN || !timingSafeEqual(hash(authorization), hash(`Bearer ${env.SEND_TOKEN}`))) return fail(401, 'Bad token');

    const input = await request.json().catch(() => null);
    if (input?.id != null && !isId(input.id)) return fail(400, 'id must be 1 to 64 letters, digits, - or _');
    if (input?.delete === true) {
      if (input.id == null) return fail(400, 'delete needs an id');
      if (!env.BARK_KEY) return fail(503, 'No Bark key set yet');
      // Recent iOS only runs Bark's silent removal once Bark is opened, so the notification is first replaced by a quiet closing text.
      if (input.project != null || input.body != null) {
        const project = isText(input.project) && isText(input.body) && findProject(input.project);
        if (!project) return fail(400, 'a closing text needs project and body');
        const replaced = await push(env, { ...look(env, project), body: shorten(input.body.trim()), id: input.id, level: 'passive' });
        if (!replaced.ok) return replaced;
      }
      return push(env, { id: input.id, delete: '1' });
    }
    if (!isText(input?.project) || !isText(input.body)) return fail(400, 'project and body are required texts');
    if (input.title != null && !isText(input.title)) return fail(400, 'title must be a text');
    if (input.url != null && !isLink(input.url)) return fail(400, 'url must be an http or https link, or whatsapp://');
    const project = findProject(input.project);
    if (!project) return fail(400, 'project must contain a letter or a digit');
    if (!env.BARK_KEY) return fail(503, 'No Bark key set yet');

    const shown = look(env, project);
    return push(env, {
      ...shown,
      title: input.title ?? shown.title,
      body: shorten(input.body.trim()),
      url: input.url ?? undefined,
      id: input.id ?? undefined,
      level: 'active',
    });
  },
};
