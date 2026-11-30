// Client for tools/critic/session.mjs: posts steps and saves the screenshots locally,
// so the session can run on another machine (for example rainbow, through an SSH tunnel).
//
//   node tools/critic/run.mjs <port> '<steps json>' [--save DIR]
//
// Prints the session's reply with each screenshot path rewritten to the local copy.
import fs from 'node:fs';
import path from 'node:path';

const [port, steps] = process.argv.slice(2);
const i = process.argv.indexOf('--save');
const save = path.resolve(i > 0 ? process.argv[i + 1] : path.join('tools', 'critic', 'runs', `remote-${port}`));
fs.mkdirSync(save, { recursive: true });
const base = `http://127.0.0.1:${port}`;
const input = steps?.startsWith('@') ? fs.readFileSync(steps.slice(1), 'utf8') : steps ?? '[{"read":"now"}]';
const reply = await (await fetch(`${base}/run`, { method: 'POST', body: input })).json();
for (const r of reply) {
  if (!r.shot) continue;
  const name = path.basename(r.shot.replace(/\\/g, '/'));
  const res = await fetch(`${base}/file/${encodeURIComponent(name)}`);
  if (!res.ok) continue;
  const local = path.join(save, name);
  fs.writeFileSync(local, Buffer.from(await res.arrayBuffer()));
  r.shot = local;
}
fs.appendFileSync(path.join(save, 'transcript.jsonl'), JSON.stringify({ at: new Date().toISOString(), steps: JSON.parse(input), reply }) + '\n');
console.log(JSON.stringify(reply, null, 1));
