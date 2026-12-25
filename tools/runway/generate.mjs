// Generates workshop clips with Runway on YOUR computer. The API key never goes into the game page.
//   node generate.mjs check    bfp-1a              model access and price, no credits used
//   node generate.mjs generate bfp-1a --yes        ONE paid generation, saved in out/
//   node generate.mjs resume   bfp-1a <task-id>    download a task already paid for
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import RunwayML, { TaskFailedError, TaskTimedOutError } from '@runwayml/sdk';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.RUNWAY_OUT_DIR || path.join(HERE, 'out');
const [cmd, clip, ...rest] = process.argv.slice(2);
const stop = (msg) => { console.error(msg); process.exit(1); };

if (!['check', 'generate', 'resume'].includes(cmd) || !/^[a-z0-9-]+$/.test(clip || ''))
  stop('Usage: node generate.mjs check|generate|resume <clip> [--yes | task-id]');
if (!process.env.RUNWAYML_API_SECRET) stop('RUNWAYML_API_SECRET is not set. See README.md.');

const spec = JSON.parse(await readFile(path.join(HERE, 'prompts', `${clip}.json`), 'utf8')
  .catch(() => stop(`There is no prompts/${clip}.json`)));
const req = spec.request;
if (req.promptText.length > 1000) stop(`Prompt is ${req.promptText.length} characters; the limit is 1000.`);
const client = new RunwayML();

async function check() {
  const { models } = await client.modelCatalog.list({ includePrice: 'true' });
  const e = models.flatMap((m) => m.entries)
    .find((x) => x.requestName === req.model && x.path.endsWith('/text_to_video'));
  if (!e) stop(`${req.model} is not available to this API key for text to video.`);
  if (e.state !== 'available') stop(`${req.model} is blocked: ${e.reason || e.reasonCode || 'no reason given'}`);
  const p = e.price;
  console.log(`${spec.asset}\nModel: ${req.model} · ${req.duration} s · ${req.ratio} · available`);
  console.log(p ? `Advertised price: ${p.credits} ${p.unit}` : 'Price: not listed, check the Developer Portal');
  if (p?.unit === 'credits_per_second' && (p.unitsPerCharge ?? 1) === 1)
    console.log(`Estimate for one take: ${Math.max(p.credits * req.duration, p.minimumCredits ?? 0)} credits`);
}

async function save(task) {
  await mkdir(OUT, { recursive: true });
  const res = await fetch(task.output[0]);        // signed link: it expires, so download right away
  if (!res.ok) throw new Error(`Download failed (HTTP ${res.status})`);
  const file = path.join(OUT, `${clip}-${task.id}.mp4`);
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
  console.log(`Saved: ${file}\n\nCheck before using it:`);
  for (const r of spec.review) console.log(`  [ ] ${r}`);
}

let taskId = cmd === 'resume' ? rest[0] : null;
try {
  if (cmd === 'check') await check();
  else if (cmd === 'resume') {
    if (!taskId) stop('Add the task id: node generate.mjs resume <clip> <task-id>');
    await save(await client.tasks.retrieve(taskId).waitForTaskOutput());
  } else {
    if (!rest.includes('--yes')) stop('This uses Runway credits. Run "check" first, then add --yes to generate one take.');
    // maxRetries 0: a dropped connection must never submit (and charge) a second take.
    const pending = client.textToVideo.create(req, { maxRetries: 0 });
    const created = await pending;
    taskId = created.id;
    console.log(`Task ${taskId} · up to ${created.estimatedCost?.credits ?? '?'} credits. Waiting...`);
    await save(await pending.waitForTaskOutput());
  }
} catch (err) {
  if (err instanceof TaskFailedError)
    stop(`Runway could not finish the task: ${err.taskDetails.failure ?? err.taskDetails.status} (${err.taskDetails.failureCode ?? 'no code'})`);
  const again = taskId ? `\nDo not generate again. Recover it with: node generate.mjs resume ${clip} ${taskId}` : '';
  if (err instanceof TaskTimedOutError) stop(`Still running after 30 minutes.${again}`);
  if (cmd === 'generate' && !taskId && !err.status)
    stop(`${err.message}\nThe request may have reached Runway. Check your tasks in the Developer Portal before trying again.`);
  stop(`${err.message}${again}`);
}
