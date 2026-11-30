import fs from 'node:fs';

export async function testWelcome(browser, newPage, check) {
  const { page, errors } = await newPage(browser);
  // Isolate movement practice; the complete first favor has its own route test.
  await page.evaluate(() => localStorage.setItem('pride-humility:first-journey-seen', '1'));
  check('welcome: even the debug title has one invitation and no opening control sheet', await page.evaluate(() =>
    document.getElementById('title-screen').querySelectorAll('p').length === 1 && !document.getElementById('title-dev') && !document.getElementById('first-steps')));
  const shots = 'tools/critic/runs/phase2'; fs.mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: `${shots}/title.png` });
  await page.evaluate(() => { HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(new Error('denied')); });
  await page.locator('#start-btn').click();
  await page.waitForFunction(() => window.__game.welcome.active);
  await page.evaluate(() => window.__game.tickWalk(600));
  const waiting = await page.evaluate(() => {
    const g = window.__game;
    return { state: g.state(), step: g.welcome.step, elapsed: g.morning.run.elapsed,
      cue: document.getElementById('welcome-cue').textContent, figure: g.welcome.group.visible,
      map: getComputedStyle(document.getElementById('minimap')).visibility };
  });
  check('welcome: hesitation keeps one walking cue, a visible person and a paused clock',
    waiting.state === 'explore' && waiting.step === 'walk' && waiting.elapsed === 0 && waiting.figure && waiting.map === 'hidden' && waiting.cue.includes('Keep holding'), JSON.stringify(waiting));
  await page.screenshot({ path: `${shots}/walk.png` });
  await page.keyboard.down('w');
  await page.evaluate(() => window.__game.tickWalk(80));
  await page.keyboard.up('w');
  check('welcome: walking to Anna starts her greeting without an interaction key', await page.evaluate(() => window.__game.welcome.step === 'greet'));
  await page.evaluate(() => window.__game.tickWalk(210));
  check('welcome: Anna next teaches looking toward the archway', await page.evaluate(() => window.__game.welcome.step === 'look' && /drag to look/.test(document.getElementById('welcome-cue').textContent)));
  await page.screenshot({ path: `${shots}/look.png` });
  await page.mouse.move(700, 330); await page.mouse.down();
  await page.mouse.move(645, 330, { steps: 5 }); await page.mouse.up();
  await page.evaluate(() => window.__game.tickWalk(2));
  check('welcome: actually turning toward the marker advances to walking through the arch', await page.evaluate(() => window.__game.welcome.step === 'road'));
  await page.keyboard.down('w'); await page.evaluate(() => window.__game.tickWalk(380)); await page.keyboard.up('w');
  const finished = await page.evaluate(() => {
    const g = window.__game;
    return { active: g.welcome.active, x: g.player.pos.x, z: g.player.pos.z, elapsed: g.morning.run.elapsed,
      seen: localStorage.getItem('pride-humility:welcome-v2'), objective: document.getElementById('errand-info').textContent,
      grace: g.branch.grace, pride: g.branch.pride };
  });
  check('welcome: the physical route reaches the street, starts the clock and points to Theodora',
    !finished.active && finished.x >= 46 && finished.elapsed > 0 && finished.seen === '1' && finished.objective.includes('Theodora') && finished.grace === 0 && finished.pride === 0, JSON.stringify(finished));
  await page.locator('#help-button').click();
  const helpElapsed = await page.evaluate(() => { const g = window.__game, before = g.morning.run.elapsed; g.tickWalk(200); return { before, after: g.morning.run.elapsed, state: g.state() }; });
  check('welcome: Help pauses time after the welcome and traps keyboard focus',
    helpElapsed.state === 'help' && helpElapsed.before === helpElapsed.after);
  await page.keyboard.press('Tab');
  check('welcome: help focus wraps to the first control', await page.evaluate(() => document.activeElement.id === 'walk-mode'));
  await page.screenshot({ path: `${shots}/help.png` });
  await page.locator('#walk-mode').click(); await page.locator('#close-help').click();

  async function clickGround(x, z, yaw = -Math.PI / 2) {
    const at = await page.evaluate(({ x, z, yaw }) => {
      const g = window.__game; g.teleport(14, 16.5); g.camera.rotation.set(0, yaw, 0); g.camera.updateMatrixWorld(true);
      const point = new g.player.pos.constructor(x, 0, z).project(g.camera), box = document.getElementById('game').getBoundingClientRect();
      return { x: box.left + (point.x + 1) * box.width / 2, y: box.top + (1 - point.y) * box.height / 2 };
    }, { x, z, yaw });
    await page.mouse.click(at.x, at.y);
  }
  await clickGround(18, 16.5);
  await page.evaluate(() => window.__game.tickWalk(100));
  check('welcome: optional click walking moves and stops on open ground without mouse capture', await page.evaluate(() => {
    const g = window.__game; return g.player.pos.x > 17 && g.player.pos.x < 18.6 && !g.player.walkTarget && !document.pointerLockElement;
  }));
  await clickGround(3, 16.5, Math.PI / 2);
  check('welcome: click walking refuses a destination through a wall', await page.evaluate(() => !window.__game.player.walkTarget && /side of the wall/.test(document.getElementById('msg').textContent)));
  await clickGround(19, 16.5);
  await page.keyboard.down('s'); await page.evaluate(() => window.__game.tickWalk(20)); await page.keyboard.up('s');
  check('welcome: keyboard movement cancels a click destination', await page.evaluate(() => !window.__game.player.walkTarget && window.__game.player.pos.x < 14));
  await page.locator('#help-button').click(); await page.locator('#practice-welcome').click();
  check('welcome: Help can replay the welcome without resetting story or inventory', await page.evaluate(() => window.__game.welcome.active && window.__game.welcome.step === 'walk' && window.__game.market.activeErrand(window.__game.branch)?.id === 'bread'));
  await page.locator('#skip-welcome').click();
  await page.reload(); await page.waitForFunction(() => window.__game);
  await page.evaluate(() => { HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(new Error('denied')); });
  await page.locator('#start-btn').click();
  check('welcome: a completed welcome stays completed on a later visit', await page.evaluate(() => !window.__game.welcome.active && window.__game.state() === 'explore'));
  check('welcome: no page or console errors', errors.length === 0, JSON.stringify(errors));
  const phoneContext = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 812, height: 375 } });
  const phone = await phoneContext.newPage(); const phoneErrors = [];
  phone.on('pageerror', error => phoneErrors.push(error.message));
  await phone.goto(page.url()); await phone.waitForFunction(() => window.__game);
  await phone.evaluate(() => localStorage.setItem('pride-humility:first-journey-seen', '1'));
  await phone.tap('#start-btn');
  await phone.waitForFunction(() => window.__game.welcome.active && document.getElementById('touch-layer').style.display === 'block');
  await phone.screenshot({ path: `${shots}/phone.png` });
  const touchWalk = await phone.evaluate(() => {
    const g = window.__game, layer = document.getElementById('touch-layer'), box = layer.getBoundingClientRect();
    const t = (x, y) => new Touch({ identifier: 1, target: layer, clientX: box.left + x * box.width, clientY: box.top + y * box.height });
    const send = (type, touch) => layer.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [touch], changedTouches: [touch], bubbles: true, cancelable: true }));
    send('touchstart', t(0.12, 0.8)); send('touchmove', t(0.12, 0.6)); g.tickWalk(80); send('touchend', t(0.12, 0.6));
    const greeted = g.welcome.step === 'greet'; g.tickWalk(210);
    const cue = document.getElementById('welcome-cue').textContent;
    const start = t(0.8, 0.4), end = new Touch({ identifier: 1, target: layer, clientX: start.clientX - 22, clientY: start.clientY });
    send('touchstart', start); send('touchmove', end); send('touchend', end); g.tickWalk(3);
    const hint = document.getElementById('welcome-hint').getBoundingClientRect();
    return { greeted, step: g.welcome.step, cue, elapsed: g.morning.run.elapsed, fits: hint.left >= box.left && hint.right <= box.right && hint.bottom <= box.bottom };
  });
  check('welcome: touch walking and looking advance the same welcome without keyboard instructions',
    touchWalk.greeted && touchWalk.step === 'road' && touchWalk.cue.includes('Drag on the right') && touchWalk.elapsed === 0 && touchWalk.fits, JSON.stringify(touchWalk));
  check('welcome: no phone page errors', phoneErrors.length === 0, JSON.stringify(phoneErrors));
  await phoneContext.close();
  await page.close();
}
