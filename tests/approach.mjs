// Reproduce the non-gamer's route without an interaction key.
export async function testApproach(browser, newPage, check) {
  const { page, errors } = await newPage(browser);
  await page.evaluate(() => {
    const g = window.__game;
    HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(new Error('denied'));
    g.setState('explore'); g.hud.showExplore();
    g.teleport(54, 50); g.key('KeyF');
  });
  check('approach: F does not open Fellowship while exploring', await page.evaluate(() => window.__game.state() === 'explore'));

  async function walkToVendor() {
    await page.evaluate(() => {
      const g = window.__game, npc = g.market.npcs.find(n => n.id === 'vendor-0-1');
      g.teleport(npc.x - 6, npc.z); g.tickWalk(2);
      g.teleport(npc.x - 4.4, npc.z); g.camera.rotation.set(0, -Math.PI / 2, 0);
      g.player.keys.KeyW = true; g.tickWalk(40); g.player.clearKeys();
    });
    await page.waitForFunction(() => window.__game.state() === 'market');
  }
  await walkToVendor();
  check('approach: walking up to a vendor opens their conversation without E or F',
    await page.locator('#market-screen').isVisible());
  await page.keyboard.press('Escape');
  await page.evaluate(() => window.__game.tickWalk(90));
  check('approach: leaving a vendor lets the player stay nearby without reopening', await page.evaluate(() => window.__game.state() === 'explore'));
  await walkToVendor();
  check('approach: walking clear and returning opens another visit', await page.evaluate(() => window.__game.state() === 'market'));
  await page.keyboard.press('Escape');

  const wall = await page.evaluate(() => {
    const g = window.__game, npc = g.market.npcs.find(n => n.id === 'vendor-0-1');
    g.teleport(npc.x - 7, npc.z); g.tickWalk(2);
    const count = g.level.colliders.length;
    g.level.addCollider(npc.x - 1.5, npc.z, 0.3, 4, 7);
    g.teleport(npc.x - 2.7, npc.z); g.tickWalk(90);
    const state = g.state(); g.level.colliders.length = count;
    g.teleport(54, 50); g.tickWalk(2);
    return state;
  });
  check('approach: a solid wall prevents a vendor conversation opening through it', wall === 'explore', wall);

  await page.evaluate(() => {
    const g = window.__game, stop = g.activityStops.find(s => s.id === 'mosaicPeristyle');
    g.teleport(stop.x - 4.4, stop.z); g.camera.rotation.set(0, -Math.PI / 2, 0);
    g.player.keys.KeyW = true; g.tickWalk(40); g.player.clearKeys();
  });
  await page.waitForFunction(() => window.__game.state() === 'activity' && window.__game.activities()?.snapshot()?.id === 'mosaicPeristyle');
  check('approach: walking into the mosaic entrance starts the mini game without a key', await page.locator('#site-activity-hud').isVisible());
  await page.keyboard.press('q');
  await page.evaluate(() => window.__game.tickWalk(90));
  check('approach: leaving the mosaic does not immediately start it again', await page.evaluate(() => window.__game.state() === 'explore'));
  await page.evaluate(() => {
    const g = window.__game, stop = g.activityStops.find(s => s.id === 'mosaicPeristyle');
    g.teleport(stop.x - 7, stop.z); g.tickWalk(2);
    g.teleport(stop.x, stop.z); g.tickWalk(30);
  });
  await page.waitForFunction(() => window.__game.state() === 'activity');
  check('approach: walking away and back allows a second mosaic visit', await page.evaluate(() => window.__game.activities()?.snapshot()?.id === 'mosaicPeristyle'));
  await page.keyboard.press('q');
  await page.evaluate(() => window.__game.tickWalk(2));
  await page.waitForFunction(() => !document.pointerLockElement && !document.getElementById('fellowship-dock').hidden);
  await page.locator('#fellowship-dock').click();
  check('approach: Fellowship remains available from its labeled button', await page.evaluate(() => window.__game.state() === 'fellowship'));
  check('approach: no console errors', errors.length === 0, JSON.stringify(errors));
  await page.close();
}
