// A play session for the game critic (.claude/skills/game-critic).
// Opens the built game in headless Chromium and keeps it open, so a critic can
// play adaptively: send a few steps, look at the screenshots and HUD text, decide
// the next steps, as a first-time player would.
//
//   node tools/critic/session.mjs [--port 5320] [--preview 5311] [--no-build] [--gpu] [--out DIR]
//
// Then POST steps as JSON to http://127.0.0.1:<port>/run :
//   curl -s -X POST http://127.0.0.1:5320/run -d '[{"open":"?play=cistern"},{"click":"#start-btn"},{"wait":1500},{"read":"start"}]'
//
// Steps (one key per object):
//   {"open": "?play=cistern"}        fresh first visit: clears saved progress, loads the page (adds ?debug)
//   {"click": "#start-btn"}          CSS selector, or {"click": "text=Begin"}
//   {"press": "KeyE"}                tap a key (Playwright codes: KeyW, Space, Escape, Digit1, ShiftLeft)
//   {"hold": "KeyW", "ms": 1200, "with": ["ShiftLeft"]}   hold keys for a while
//   {"look": 200, "dy": 0}           drag the mouse to turn (pixels; + is right)
//   {"taps": "Space", "every": 600, "count": 8, "offset": 0, "skip": [3, 4]}
//                                    tap in tempo inside one call (for rhythm games)
//   {"wait": 1000}                   let the game run
//   {"read": "label"}                screenshot + visible text + game state, returned in the reply
//   {"shot": "label"}                screenshot only
//   {"assist": "js expression"}      run JS with window.__game (dev hook). Counts against
//                                    navigation: a real player cannot do this. Note why.
// The reply lists each step's result; screenshots are saved under --out and their paths returned.
// GET /file/<name> serves a screenshot, GET /renderer names the WebGL renderer,
// GET /quit closes the browser and the preview server.
// From another machine, use tools/critic/run.mjs: it posts the steps and saves the screenshots locally.
import { chromium } from 'playwright';
import { spawn, execSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback; };
const PORT = Number(arg('port', 5320));
const PREVIEW = Number(arg('preview', 5311));
const OUT = path.resolve(arg('out', path.join(ROOT, 'tools', 'critic', 'runs', new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-'))));
const BASE = `http://127.0.0.1:${PREVIEW}/`;
fs.mkdirSync(OUT, { recursive: true });

async function up(url) { try { return (await fetch(url)).ok; } catch { return false; } }
let preview = null;
if (!(await up(BASE))) {
  if (!process.argv.includes('--no-build')) execSync('npx vite build', { cwd: ROOT, stdio: 'inherit' });
  preview = spawn(process.execPath, [path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--host', '127.0.0.1', '--port', String(PREVIEW), '--strictPort'], { cwd: ROOT, stdio: 'ignore' });
  for (let i = 0; i < 60 && !(await up(BASE)); i++) await sleep(250);
}

// --gpu renders on the machine's graphics card (for example on rainbow); the default is
// SwiftShader, which works anywhere but drops frames on a CPU-only box.
const GPU = process.argv.includes('--gpu');
const browser = await chromium.launch({
  args: [...(GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--force_high_performance_gpu'] : ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']), '--autoplay-policy=no-user-gesture-required'],
});
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Pointer Lock/.test(m.text())) errors.push(m.text()); });
let shotN = 0;
const mouse = { x: 640, y: 360 };   // where the harness last left the pointer

async function snapshot(label, withText) {
  const file = path.join(OUT, `${String(++shotN).padStart(3, '0')}-${String(label).replace(/[^\w-]+/g, '_')}.png`);
  await page.screenshot({ path: file });
  if (!withText) return { shot: file };
  const info = await page.evaluate(() => {
    const lines = [...new Set(document.body.innerText.split('\n').map((l) => l.trim()).filter(Boolean))];
    const g = window.__game;
    let game = null;
    try {
      if (g) game = { state: g.state(), grace: g.branch.grace, pride: g.branch.pride, activity: g.activities?.()?.snapshot?.() ?? null };
    } catch (e) { game = { error: String(e) }; }
    return { text: lines.join('\n').slice(0, 2500), game };
  });
  return { shot: file, ...info };
}

async function step(s) {
  if (s.open !== undefined) {
    await page.goto(BASE);
    await page.evaluate(() => localStorage.clear());
    // ?debug matches the live dev build (VITE_DEBUG_DEFAULT=1) and exposes window.__game for reads
    await page.goto(`${BASE}?debug&${s.open.replace(/^\?/, '')}`);
    await page.waitForSelector('#start-btn', { state: 'visible', timeout: 30000 });
    return { opened: page.url() };
  }
  if (s.click) {
    // remember where the click left the pointer, so later looks move from there
    const box = await page.locator(s.click).first().boundingBox({ timeout: 5000 }).catch(() => null);
    await page.click(s.click, { timeout: 5000 });
    if (box) { mouse.x = box.x + box.width / 2; mouse.y = box.y + box.height / 2; }
    return { clicked: s.click };
  }
  if (s.press) { await page.keyboard.press(s.press); return { pressed: s.press }; }
  if (s.hold) {
    const keys = [...(s.with ?? []), s.hold];
    for (const k of keys) await page.keyboard.down(k);
    await sleep(s.ms ?? 800);
    for (const k of keys.reverse()) await page.keyboard.up(k);
    return { held: keys, ms: s.ms ?? 800 };
  }
  if (s.look !== undefined || s.dy !== undefined) {
    // Move from wherever the mouse is: with pointer lock on, any re-centering
    // move would count as looking (and tilt the camera).
    await page.mouse.down();
    const n = 8, dx = s.look ?? 0, dy = s.dy ?? 0;
    for (let i = 1; i <= n; i++) await page.mouse.move(mouse.x + (dx * i) / n, mouse.y + (dy * i) / n);
    mouse.x += dx; mouse.y += dy;
    await page.mouse.up();
    return { looked: s.look };
  }
  if (s.taps) {
    // Keep a tempo the way a player would: tap every `every` ms, `count` times,
    // skipping the listed tap numbers (0-based), all inside one call.
    const t0 = Date.now(), skip = new Set(s.skip ?? []);
    for (let i = 0; i < (s.count ?? 4); i++) {
      const due = t0 + (s.offset ?? 0) + i * (s.every ?? 1000);
      while (Date.now() < due) await sleep(Math.min(5, due - Date.now()));
      if (!skip.has(i)) await page.keyboard.press(s.taps);
    }
    return { tapped: s.taps, count: s.count ?? 4, every: s.every ?? 1000 };
  }
  if (s.wait) { await sleep(s.wait); return { waited: s.wait }; }
  if (s.read) return snapshot(s.read, true);
  if (s.shot) return snapshot(s.shot, false);
  if (s.assist) return { assist: s.assist, result: await page.evaluate((code) => { const g = window.__game; return eval(code); }, s.assist) };
  return { error: `unknown step ${JSON.stringify(s)}` };
}

const server = http.createServer(async (req, res) => {
  // Screenshots by name, so a critic on another machine can fetch them (tools/critic/run.mjs does).
  if (req.url.startsWith('/file/')) {
    const file = path.join(OUT, path.basename(decodeURIComponent(req.url.slice(6))));
    if (!fs.existsSync(file)) { res.statusCode = 404; res.end('not found'); return; }
    res.setHeader('content-type', 'image/png'); fs.createReadStream(file).pipe(res); return;
  }
  if (req.url === '/renderer') {
    res.end(JSON.stringify(await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl'), ext = gl?.getExtension('WEBGL_debug_renderer_info');
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'no webgl';
    })));
    return;
  }
  if (req.url === '/quit') { res.end('bye\n'); await browser.close(); preview?.kill(); server.close(); return; }
  let body = '';
  for await (const chunk of req) body += chunk;
  const results = [];
  try {
    const steps = body ? JSON.parse(body) : [{ read: 'now' }];
    for (const s of Array.isArray(steps) ? steps : [steps]) results.push(await step(s));
  } catch (e) { results.push({ error: String(e.message ?? e) }); }
  if (errors.length) results.push({ pageErrors: errors.splice(0) });
  res.setHeader('content-type', 'application/json');
  try {
    res.end(JSON.stringify(results, null, 1) + '\n');
  } catch (e) {
    // An assist can return a Three.js object with circular references. Report
    // the tool error without losing the browser and the ongoing playthrough.
    res.statusCode = 500;
    res.end(JSON.stringify([{ error: `Could not serialize step results: ${e.message}` }]) + '\n');
  }
});
server.listen(PORT, '127.0.0.1', () => console.log(`critic session on http://127.0.0.1:${PORT}/run · screenshots in ${OUT}`));
