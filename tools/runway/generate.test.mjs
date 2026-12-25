// Runs the real script and SDK against a fake Runway server. No key, no credits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtemp, readdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./generate.mjs', import.meta.url));

async function run(args, { status = 'SUCCEEDED', key = 'test', drop = false } = {}) {
  const posts = [], dir = await mkdtemp(path.join(tmpdir(), 'rw-'));
  const srv = http.createServer(async (q, r) => {
    let b = ''; for await (const c of q) b += c;
    const json = (o) => { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(o)); };
    if (q.url.endsWith('/clip.mp4')) return r.end('MP4DATA');
    if (q.method === 'POST' && q.url === '/v1/text_to_video') {
      posts.push(JSON.parse(b));
      return drop ? q.socket.destroy() : json({ id: 'task-1', estimatedCost: { credits: 60 } });
    }
    if (q.url.startsWith('/v1/tasks/')) return json({ id: 'task-1', status, createdAt: '2026-12-25T00:00:00Z',
      ...(status === 'FAILED' ? { failure: 'Bad input', failureCode: 'X.1' } : { output: [`http://127.0.0.1:${srv.address().port}/clip.mp4`] }) });
    if (q.method === 'GET' && /catalog|models/.test(q.url)) return json({ schemaVersion: 1, ungroupedEntries: [], models: [{ id: 'm', name: 'm', medium: 'video',
      entries: [{ path: '/v1/text_to_video', requestName: 'gen4.5', state: 'available', ...(q.url.includes('includePrice=true') && { price: { credits: 7, unit: 'credits_per_second' } }) }] }] });
    r.statusCode = 404; r.end();
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const env = { ...process.env, RUNWAYML_API_SECRET: key, RUNWAY_OUT_DIR: dir, RUNWAYML_BASE_URL: `http://127.0.0.1:${srv.address().port}`, NO_PROXY: '127.0.0.1' };
  const p = spawn(process.execPath, [script, ...args], { env });
  let out = ''; p.stdout.on('data', (d) => out += d); p.stderr.on('data', (d) => out += d);
  const code = await new Promise((ok) => p.on('close', ok));
  srv.closeAllConnections(); srv.close();
  return { code, out, posts, dir, files: await readdir(dir) };
}

test('check shows access and price without creating a task', async () => {
  const r = await run(['check', 'bfp-1a']);
  assert.equal(r.code, 0, r.out); assert.match(r.out, /35 credits/); assert.equal(r.posts.length, 0);
});
test('generate refuses without --yes', async () => {
  const r = await run(['generate', 'bfp-1a']);
  assert.equal(r.code, 1); assert.equal(r.posts.length, 0);
});
test('generate submits once and saves the clip', async () => {
  const r = await run(['generate', 'bfp-1a', '--yes']);
  assert.equal(r.code, 0, r.out); assert.equal(r.posts.length, 1); assert.equal(r.posts[0].model, 'gen4.5');
  assert.equal(await readFile(path.join(r.dir, r.files[0]), 'utf8'), 'MP4DATA');
});
test('a failed task reports the reason and is not resubmitted', async () => {
  const r = await run(['generate', 'bfp-1a', '--yes'], { status: 'FAILED' });
  assert.equal(r.code, 1); assert.match(r.out, /Bad input \(X\.1\)/); assert.equal(r.posts.length, 1);
});
test('a dropped connection is not resubmitted', async () => {
  const r = await run(['generate', 'bfp-1a', '--yes'], { drop: true });
  assert.equal(r.code, 1); assert.equal(r.posts.length, 1); assert.match(r.out, /Developer Portal/);
});
test('resume downloads without paying again', async () => {
  const r = await run(['resume', 'bfp-1a', 'task-1']);
  assert.equal(r.code, 0, r.out); assert.equal(r.posts.length, 0); assert.equal(r.files.length, 1);
});
test('no key: stops with a clear message', async () => {
  const r = await run(['check', 'bfp-1a'], { key: '' });
  assert.equal(r.code, 1); assert.match(r.out, /RUNWAYML_API_SECRET is not set/);
});
