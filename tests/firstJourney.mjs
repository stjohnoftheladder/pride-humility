import fs from 'node:fs';

export async function testFirstJourney(browser, newPage, check) {
  const { page, errors } = await newPage(browser);
  const shots = 'tools/critic/runs/phase3'; fs.mkdirSync(shots, { recursive: true });
  await page.locator('#start-btn').click();
  await page.waitForFunction(() => window.__game.welcome.active && window.__game.firstJourney.active);
  await page.evaluate(() => window.__game.tickWalk(4));
  check('first favor: the fountain flows during the welcome, with the real parcel in the satchel', await page.evaluate(() => {
    const g = window.__game; return g.level.courtFountain.flow.visible && g.branch.inventory.count('parcel:bread') === 1 && g.firstJourney.recipient.z === 24 && g.morning.run.elapsed === 0;
  }));
  check('first favor: the opening keeps passing crowds and distant activity signs out of the favor', await page.evaluate(() => {
    const g = window.__game;
    const matrix = g.market.dummy.matrix.clone(); g.market.bodies.getMatrixAt(20, matrix);
    return g.market.focusId === 'vendor-5-1' && matrix.elements[0] === 0 && g.level.quietSigns
      && !g.level.group.getObjectByName('activity-mosaicPeristyle').visible;
  }));
  await page.screenshot({ path: `${shots}/welcome.png` });
  async function walk(x, z, frames = 600) {
    await page.evaluate(({ x, z }) => { const g = window.__game; g.camera.rotation.set(0, Math.atan2(-(x - g.player.pos.x), -(z - g.player.pos.z)), 0); }, { x, z });
    await page.keyboard.down('w');
    await page.evaluate(({ frames, x, z }) => { const g = window.__game; for (let i = 0; i < frames && g.player.keys.KeyW && Math.hypot(g.player.pos.x - x, g.player.pos.z - z) > 0.8; i++) g.tickWalk(1); }, { frames, x, z });
    await page.keyboard.up('w');
  }
  await walk(21.5, 16.5, 100);
  await page.evaluate(() => window.__game.tickWalk(200));
  await walk(47, 13.5);
  check('first favor: walking out of the welcome introduces a nearby delivery with no deadline', await page.evaluate(() => {
    const g = window.__game; return !g.welcome.active && g.firstJourney.stage === 'deliver' && g.player.pos.x >= 46 && g.morning.run.elapsed === 0;
  }));
  await walk(52, 24, 260);
  const delivered = await page.evaluate(() => {
    const g = window.__game; g.branch.save();
    return { stage: g.firstJourney.stage, player: g.branch.inventory.count('parcel:bread'), recipient: g.firstJourney.recipient.inventory.count('parcel:bread'),
      outcome: g.branch.flags['errand:bread'], grace: g.branch.grace, state: g.state() };
  });
  check('first favor: approaching Theodora hands over exactly one parcel without a menu or action key',
    delivered.stage === 'share' && delivered.player === 0 && delivered.recipient === 1 && delivered.outcome === 'quiet' && delivered.grace === 2 && delivered.state === 'explore', JSON.stringify(delivered));
  const shareSave = await page.evaluate(() => localStorage.getItem('pride-humility-save-v1'));
  await page.evaluate(() => window.__game.tickWalk(200));
  check('first favor: the basket lands on the table and both workers visibly receive bread', await page.evaluate(() => {
    const f = window.__game.firstJourney; return f.workers.every(w => w.bread.visible) && f.basket.position.distanceTo({ x: 54.5, y: 0.9, z: 25.5 }) < 0.01 && !f.loaves[0].visible && !f.loaves[1].visible && !f.marker.visible;
  }));
  await page.screenshot({ path: `${shots}/bread-shared.png` });
  await page.locator('#help-button').click();
  check('first favor: opening Help pauses the scene as well as the morning', await page.evaluate(() => {
    const g = window.__game, before = g.firstJourney.elapsed; g.tickWalk(300); return g.firstJourney.elapsed === before && g.morning.run.elapsed === 0;
  }));
  await page.locator('#close-help').click();
  await page.evaluate(() => window.__game.tickWalk(200));
  await walk(53, 40, 400);
  await page.evaluate(() => window.__game.tickWalk(240));
  check('first favor: Theodora and both workers walk to the candles with the player', await page.evaluate(() => {
    const g = window.__game, f = g.firstJourney;
    return f.stage === 'pray' && f.recipient.z > 38 && f.workers.every(w => w.figure.position.z > 40) && g.morning.run.elapsed === 0;
  }));
  await page.evaluate(() => { const g = window.__game; g.camera.rotation.set(0, Math.atan2(-(57.5 - g.player.pos.x), -(40 - g.player.pos.z)), 0); });
  await page.screenshot({ path: `${shots}/prayer.png` });
  await page.evaluate(() => window.__game.tickWalk(650));
  check('first favor: shared prayer closes the journey with a short ending and two clear choices', await page.evaluate(() => {
    const g = window.__game; return g.state() === 'firstJourneyEnd' && g.firstJourney.stage === 'done' && !document.getElementById('first-journey-end').hidden && g.branch.grace === 2 && g.morning.run.elapsed === 0;
  }));
  await page.screenshot({ path: `${shots}/ending.png` });
  const endingSave = await page.evaluate(() => localStorage.getItem('pride-humility-save-v1'));
  await page.keyboard.press('Shift+Tab');
  check('first favor: keyboard focus stays in the ending card', await page.evaluate(() => document.activeElement.id === 'journey-feedback'));
  await page.reload(); await page.waitForFunction(() => window.__game);
  await page.locator('#start-btn').click();
  check('first favor: reloading the ending restores it without repeating delivery or its reward', await page.evaluate(() => {
    const g = window.__game; return g.state() === 'firstJourneyEnd' && g.branch.inventory.count('parcel:bread') === 0 && g.firstJourney.recipient.inventory.count('parcel:bread') === 1 && g.branch.grace === 2;
  }));
  await page.locator('#first-journey-explore').click(); await page.evaluate(() => window.__game.tickWalk(60));
  check('first favor: Explore opens the city, resumes the clock and preserves the shared scene', await page.evaluate(() => {
    const g = window.__game, matrix = g.market.dummy.matrix.clone(); g.market.bodies.getMatrixAt(20, matrix);
    return g.state() === 'explore' && !g.firstJourney.active && g.firstJourney.data.acknowledged && g.morning.run.elapsed > 0 && g.firstJourney.workers.every(w => w.bread.visible)
      && !g.market.focusId && matrix.elements[0] !== 0 && !g.level.quietSigns && g.level.group.getObjectByName('activity-mosaicPeristyle').visible;
  }));
  await page.evaluate(() => {
    const g = window.__game, stop = g.activityStops.find(s => s.id === 'mosaicPeristyle');
    g.teleport(stop.x, stop.z); g.tickWalk(30);
  });
  await page.waitForFunction(() => window.__game.state() === 'activity');
  check('first favor: activities become available after choosing to explore', await page.evaluate(() => window.__game.activities()?.snapshot()?.id === 'mosaicPeristyle'));
  await page.keyboard.press('q');
  await page.evaluate(() => window.__game.morning.arrive());
  check('first favor: the later church arrival recalls the real quiet bread delivery', await page.evaluate(() => /bread reached the stable hands quietly/.test(document.getElementById('ending-text').textContent)));
  check('first favor: no page or console errors', errors.length === 0, JSON.stringify(errors));
  const gameUrl = page.url();
  // CI renders in software. Release each 3D world before loading the next
  // device/save scenario instead of running three animation loops at once.
  await page.close();

  const resumed = await newPage(browser);
  await resumed.page.evaluate(save => {
    localStorage.setItem('pride-humility-save-v1', save); localStorage.setItem('pride-humility:welcome-v2', '1');
  }, shareSave);
  await resumed.page.reload(); await resumed.page.waitForFunction(() => window.__game);
  await resumed.page.locator('#start-btn').click(); await resumed.page.evaluate(() => window.__game.tickWalk(30));
  check('first favor: a partial visit resumes beside Theodora with its transfer intact', await resumed.page.evaluate(() => {
    const g = window.__game; return g.firstJourney.active && g.firstJourney.stage === 'share' && g.player.pos.distanceTo({ x: 50, y: 0, z: 22 }) < 0.1 && g.branch.inventory.count('parcel:bread') === 0 && g.firstJourney.recipient.inventory.count('parcel:bread') === 1 && g.branch.grace === 2;
  }));
  check('first favor: resuming has no page or console errors', resumed.errors.length === 0, JSON.stringify(resumed.errors));
  await resumed.page.close();

  const phoneContext = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 812, height: 375 } });
  const phone = await phoneContext.newPage(), phoneErrors = [];
  phone.on('pageerror', error => phoneErrors.push(error.message));
  await phone.goto(gameUrl); await phone.waitForFunction(() => window.__game);
  await phone.evaluate(save => { localStorage.setItem('pride-humility-save-v1', save); localStorage.setItem('pride-humility:welcome-v2', '1'); }, shareSave);
  await phone.reload(); await phone.waitForFunction(() => window.__game);
  await phone.tap('#start-btn'); await phone.evaluate(() => window.__game.tickWalk(200));
  check('first favor: a resumed phone visit keeps moral meters out of the short favor', await phone.evaluate(() => getComputedStyle(document.getElementById('meters')).visibility === 'hidden'));
  await phone.screenshot({ path: `${shots}/phone-bread.png` });
  await phone.evaluate(() => window.__game.tickWalk(200));
  await phone.waitForFunction(() => document.getElementById('touch-layer').style.display === 'block');
  const phoneWalk = await phone.evaluate(() => {
    const g = window.__game, layer = document.getElementById('touch-layer'), box = layer.getBoundingClientRect();
    g.camera.rotation.set(0, Math.atan2(-(53 - g.player.pos.x), -(40 - g.player.pos.z)), 0);
    const t = (y) => new Touch({ identifier: 1, target: layer, clientX: box.left + box.width * 0.12, clientY: box.top + box.height * y });
    const send = (type, touch) => layer.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [touch], changedTouches: [touch], bubbles: true, cancelable: true }));
    send('touchstart', t(0.8)); send('touchmove', t(0.6));
    for (let i = 0; i < 300 && Math.hypot(g.player.pos.x - 53, g.player.pos.z - 40) > 0.9; i++) g.tickWalk(1);
    send('touchend', t(0.6)); g.tickWalk(300);
    return { stage: g.firstJourney.stage, elapsed: g.morning.run.elapsed };
  });
  check('first favor: touch walking reaches prayer without an interaction button', phoneWalk.stage === 'pray' && phoneWalk.elapsed === 0, JSON.stringify(phoneWalk));
  await phone.evaluate(() => window.__game.tickWalk(650));
  await phone.screenshot({ path: `${shots}/phone-ending.png` });
  check('first favor: the phone ending and both choices fit the screen', await phone.evaluate(() => {
    const g = window.__game, buttons = [...document.querySelectorAll('#first-journey-end button')];
    return g.state() === 'firstJourneyEnd' && buttons.every(b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; });
  }));
  await phone.tap('#first-journey-explore');
  check('first favor: the phone can open the city and has no page errors', await phone.evaluate(() => window.__game.state() === 'explore' && !window.__game.firstJourney.active) && phoneErrors.length === 0, JSON.stringify(phoneErrors));
  await phoneContext.close();

  const replay = await newPage(browser);
  await replay.page.evaluate(save => { localStorage.setItem('pride-humility-save-v1', save); localStorage.setItem('pride-humility:welcome-v2', '1'); }, endingSave);
  await replay.page.reload(); await replay.page.waitForFunction(() => window.__game);
  await replay.page.locator('#start-btn').click(); await replay.page.locator('#first-journey-restart').click();
  await replay.page.waitForFunction(() => window.__game?.state() === 'menu');
  await replay.page.locator('#start-btn').click();
  check('first favor: Begin a new morning starts a fresh parcel and clears the previous reward', await replay.page.evaluate(() => {
    const g = window.__game; return g.firstJourney.active && g.firstJourney.stage === 'deliver' && g.branch.inventory.count('parcel:bread') === 1 && g.firstJourney.recipient.inventory.count('parcel:bread') === 0 && g.branch.grace === 0;
  }));
  check('first favor: replay has no page or console errors', replay.errors.length === 0, JSON.stringify(replay.errors));
  await replay.page.close();
}
