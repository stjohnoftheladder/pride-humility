import fs from 'node:fs';

export async function testFriendlyActivities(browser, newPage, check) {
  const { page, errors } = await newPage(browser);
  await page.evaluate(() => { HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(new Error('denied')); });
  for (const id of ['mosaicPeristyle', 'aqueduct', 'forumConstantine', 'pantokrator', 'stoudios', 'hagiaEirene', 'cistern', 'zeuxippus', 'milion', 'augustaion', 'chalke', 'harbour']) {
    await page.evaluate(id => {
      const g = window.__game;
      if (g.state() === 'activity' || g.state() === 'cart') g.key('KeyQ');
      const stop = g.activityStops.find(s => s.id === id); g.setState('explore'); g.teleport(stop.x, stop.z); g.key('KeyE');
    }, id);
    await page.waitForFunction(() => ['activity', 'cart'].includes(window.__game.state()));
    const ready = await page.evaluate(() => {
      const g = window.__game, owner = g.state() === 'cart' ? g.harbourCart : g.activities();
      const before = owner.game?.time ?? owner.time; g.tickWalk(600);
      return { paused: (owner.game?.time ?? owner.time) === before, waiting: g.activityGuide.waiting,
        shown: !g.activityGuide.el.hidden, task: g.activityGuide.task.textContent,
        leave: !!g.activityGuide.el.querySelector('[data-code="KeyQ"]'), retry: !!g.activityGuide.el.querySelector('[data-code="KeyR"]') };
    });
    check(`friendly: ${id} has a short task, idle learning time, and visible retry and return`, ready.paused && ready.waiting && ready.shown && ready.leave && ready.retry && ready.task.length < 150, JSON.stringify(ready));
  }
  await page.evaluate(() => {
    const g = window.__game; g.key('KeyQ'); const stop = g.activityStops.find(s => s.id === 'mosaicPeristyle');
    g.teleport(stop.x, stop.z); g.key('KeyE');
  });
  await page.waitForFunction(() => window.__game.state() === 'activity');
  await page.evaluate(() => window.__game.tickWalk(2));
  await page.getByRole('button', { name: 'Walk to marker', exact: true }).click();
  await page.evaluate(() => window.__game.tickWalk(180));
  check('friendly: the visible marker-walking control reaches the first task through the world', await page.evaluate(() => {
    const g = window.__game, target = g.activities().goal(); return Math.hypot(g.player.pos.x-target.x,g.player.pos.z-target.z)<1.05 && g.activities().game.time===0;
  }));
  await page.evaluate(() => { const g = window.__game, tile = g.activities().targets()[0]; g.teleport(tile.x, tile.z); g.tickWalk(2); });
  const before = await page.evaluate(() => window.__game.activities().game.rotation[0]);
  await page.locator('#activity-guide [data-code="KeyE"]').click();
  const worked = await page.evaluate(() => { const g = window.__game; g.tickWalk(60); return { turn: g.activities().game.rotation[0], time: g.activities().game.time, waiting: g.activityGuide.waiting }; });
  check('friendly: clicking the contextual mosaic action turns a tile and starts its clock', worked.turn !== before && worked.time > 0 && !worked.waiting, JSON.stringify(worked));
  await page.evaluate(() => {
    const g = window.__game, a = g.activities(); a.game.rotation = a.targets().slice(0, 8).map(t => t.target); a.game.loose = 0;
    const tile = a.targets()[0]; g.teleport(tile.x, tile.z); g.tickWalk(2);
  });
  check('friendly: the mosaic marks the loose tile before asking for credit', await page.evaluate(() => {
    const a = window.__game.activities(); return a.goal().x === a.targets()[0].x && a.goal().z === a.targets()[0].z;
  }));
  const hold = page.locator('#activity-guide [data-code="Space"]'); await hold.hover(); await page.mouse.down();
  await page.evaluate(() => window.__game.tickWalk(90)); await page.mouse.up();
  check('friendly: holding the visible work button repairs the loose tile', await page.evaluate(() => window.__game.activities().game.repaired));
  await page.locator('#activity-guide [data-code="KeyR"]').click(); await page.evaluate(() => window.__game.tickWalk(5));
  check('friendly: retry restores a fresh task with its clock waiting', await page.evaluate(() => window.__game.activityGuide.waiting && window.__game.activities().game.time === 0));
  await page.locator('#activity-guide [data-code="KeyQ"]').click(); await page.evaluate(() => window.__game.tickWalk(2));
  check('friendly: the return button leaves the activity without reopening it', await page.evaluate(() => window.__game.state() === 'explore' && window.__game.activityGuide.el.hidden));

  await page.evaluate(() => { const g = window.__game, stop = g.activityStops.find(s => s.id === 'pantokrator'); g.teleport(stop.x, stop.z); g.key('KeyE'); });
  await page.waitForFunction(() => window.__game.state() === 'activity' && window.__game.activities()?.active?.id === 'pantokrator');
  await page.evaluate(() => { const g = window.__game, water = g.activities().site.targets.find(t => t.role === 'item' && t.item === 'water'); g.teleport(water.x, water.z + 1); g.tickWalk(2); });
  await page.getByRole('button', { name: 'Take Cool water', exact: true }).click();
  check('friendly: named hospital supply buttons select water rather than the adjacent bread', await page.evaluate(() => window.__game.activities().game.tray.includes('water') && !window.__game.activities().game.tray.includes('bread')));
  await page.getByRole('button', { name: 'Return Cool water', exact: true }).click();
  check('friendly: a named supply can be returned without changing another item', await page.evaluate(() => !window.__game.activities().game.tray.includes('water')));
  await page.evaluate(() => window.__game.key('KeyQ'));

  await page.evaluate(() => { const g = window.__game, stop = g.activityStops.find(s => s.id === 'cistern'); g.teleport(stop.x, stop.z); g.key('KeyE'); });
  await page.waitForFunction(() => window.__game.state() === 'activity' && window.__game.activities()?.active?.id === 'cistern');
  await page.evaluate(() => window.__game.tickWalk(2));
  await page.getByRole('button', { name: 'Walk to marker', exact: true }).click();
  await page.evaluate(() => window.__game.tickWalk(1000));
  check('friendly: one marker-walking request follows successive dry-rim markers to the worker', await page.evaluate(() => { const g=window.__game,w=g.activities().site.worker;return Math.hypot(g.player.pos.x-w.x,g.player.pos.z-w.z)<2.7; }));
  const reached = await page.evaluate(() => {
    const g = window.__game, a = g.activities(); let frames = 0;
    for (; frames < 2400 && Math.hypot(g.player.pos.x-a.site.worker.x,g.player.pos.z-a.site.worker.z)>2.4; frames++) {
      if (frames % 5 === 0) { g.activityGuide.face(); g.player.keys.KeyW = true; }
      g.tickWalk(1);
    }
    g.player.clearKeys(); return { frames, distance: Math.hypot(g.player.pos.x-a.site.worker.x,g.player.pos.z-a.site.worker.z), x:g.player.pos.x,z:g.player.pos.z };
  });
  check('friendly: the cistern marker leads a walking player around the water to the worker', reached.distance <= 2.4, JSON.stringify(reached));
  await page.evaluate(() => { const g = window.__game; g.key('KeyE'); g.key('KeyE'); });
  const returned = await page.evaluate(() => {
    const g = window.__game, a = g.activities(); let frames = 0;
    for (; frames < 4500 && !a.game.done; frames++) {
      if (frames % 5 === 0) { g.activityGuide.face(); g.player.keys.KeyW = true; }
      g.tickWalk(1);
    }
    g.player.clearKeys(); return { outcome: a.game.done, frames, x:g.player.pos.x,z:g.player.pos.z, gap:a.workerGap(), oil:a.game.oil };
  });
  check('friendly: the marked return path and shared walking pace bring both people out', returned.outcome === 'humble', JSON.stringify(returned));
  await page.evaluate(() => window.__game.key('KeyQ')); await page.evaluate(() => window.__game.tickWalk(2));
  await page.evaluate(() => { const g=window.__game,stop=g.activityStops.find(s=>s.id==='augustaion');g.teleport(stop.x,stop.z);g.key('KeyE'); });
  await page.waitForFunction(() => window.__game.state()==='activity'&&window.__game.activities()?.active?.id==='augustaion');
  await page.evaluate(() => {const g=window.__game;g.key('Digit2');g.tickWalk(60);});
  check('friendly: choosing to rush the procession starts its action clock',await page.evaluate(()=>window.__game.activities().game.pushed&&window.__game.activities().game.time>0));
  await page.evaluate(()=>window.__game.key('KeyQ'));
  await page.evaluate(() => { const g=window.__game, spot=g.race.boardSpot();g.teleport(spot.x,spot.z);g.race.start();g.tickWalk(2); });
  await page.getByRole('button', { name: 'Steering help: off', exact: true }).click();
  await page.keyboard.down('w');
  const assistedRace = await page.evaluate(() => {
    const g=window.__game, race=g.activityGuide.context().owner;let result=null,frames=0;
    for(;frames<12000&&!result;frames++)result=race.update(1/60);
    g.tickWalk(1);return {outcome:result?.outcome,frames,progress:race.me.progress};
  });
  await page.keyboard.up('w');
  check('friendly: optional steering help completes the physical course while the player drives', ['won','placed'].includes(assistedRace.outcome), JSON.stringify(assistedRace));
  await page.evaluate(() => { const g=window.__game;document.getElementById('race-btn').click();g.tickWalk(2); });

  await page.evaluate(() => { HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(new Error('denied')); });
  await page.locator('#help-button').click(); await page.locator('#feedback-open').click();
  await page.locator('#feedback-enjoyed').fill('The bread sharing.'); await page.locator('#feedback-return').selectOption('yes'); await page.locator('#feedback-friction').fill('I missed a tile.');
  await page.locator('#feedback-save').click();
  const download = page.waitForEvent('download'); await page.locator('#feedback-export').click();
  const file = await (await download).path(), exported = JSON.parse(fs.readFileSync(file, 'utf8'));
  check('playtest: optional answers and observed progress export locally without a player identity', exported.feedback.return === 'yes' && exported.feedback.enjoyed === 'The bread sharing.' && exported.events.some(e => e.type === 'progress') && !exported.name && !exported.email);
  await page.locator('#feedback-close').click();
  check('playtest: feedback returns to Help without changing the game outcome', await page.evaluate(() => window.__game.state() === 'help' && document.getElementById('playtest-feedback').hidden));
  check('friendly: no page or console errors', errors.length === 0, JSON.stringify(errors));
  await page.close();
}
