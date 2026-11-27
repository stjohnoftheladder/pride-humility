export async function testCityDelights(browser,newPage,check){
  const {page,errors}=await newPage(browser);
  await page.evaluate(()=>window.__game.setState('explore'));
  check('delights: recognition and neighborhood water wait for the saved humble outcomes',await page.evaluate(()=>{
    const g=window.__game,d=g.delights;d.update(0,'explore');const fresh=d.snapshot();
    for(const id of ['forumConstantine','chalke','harbour','aqueduct'])g.branch.flags[`activity:${id}`]='proud';
    d.update(0,'explore');return fresh.memories.length===0&&!fresh.water&&d.snapshot().memories.length===0&&!d.water.visible;
  }));
  check('delights: Menas recognizes you and greeting does not change meters or inventory',await page.evaluate(()=>{
    const g=window.__game,d=g.delights;g.branch.flags['activity:forumConstantine']='humble';g.teleport(58,107);d.update(0,'explore');
    const before=JSON.stringify(g.branch.inventory.toJSON?.()??g.branch.inventory),meters=[g.branch.grace,g.branch.pride];g.key('KeyE');
    return d.near()?.person.name==='Menas'&&d.memories[0].wave>0&&g.branch.grace===meters[0]&&g.branch.pride===meters[1]&&JSON.stringify(g.branch.inventory.toJSON?.()??g.branch.inventory)===before;
  }));
  check('delights: shared water turns the wheel; pausing stops the street animations',await page.evaluate(()=>{
    const g=window.__game,d=g.delights;g.branch.flags['activity:aqueduct']='humble';d.update(1,'explore');const moving=d.wheel.rotation.z;d.update(1,'pause');return d.water.visible&&moving!==0&&d.wheel.rotation.z===moving;
  }));
  check('delights: the cat and bird mosaic are removed',await page.evaluate(()=>{const g=window.__game;return !g.level.group.getObjectByName('courtyard-cat')&&!g.level.group.getObjectByName('hidden-mosaic-bird');}));
  check('market: handwritten codices replace generic goods and the stall is clear of the church court',await page.evaluate(()=>{
    const g=window.__game,n=g.market.npcs.find(n=>n.trade?.goods==='books');return n.id==='vendor-9-1'&&n.z<297&&n.trade.name==='Manuscript seller'&&g.market.manuscripts.getObjectByName('open-parchment-codex');
  }));
  check('delights: doorway rehearsal fades with distance and reuses its audio voices',await page.evaluate(async()=>{
    const g=window.__game,d=g.delights;d.audio.resume();await d.audio.ctx.resume();g.teleport(87,320);d.update(0,'explore');const choir=d.audio._doorwayChoir;
    d.update(1,'explore');const stable=d.audio._doorwayChoir===choir&&choir.voices.length===3;
    await new Promise(r=>setTimeout(r,500));const near=choir.gain.gain.value;g.teleport(50,200);d.update(0,'explore');await new Promise(r=>setTimeout(r,500));return stable&&near>0&&choir.gain.gain.value<near;
  }));
  check('delights: disabled landmarks hide their discoveries and remembered greetings',await page.evaluate(()=>{
    const g=window.__game,d=g.delights;for(const id of ['mosaicPeristyle','aqueduct','forumConstantine'])g.setFeature(id,false);d.update(0,'explore');const hidden=!d.water.visible&&!d.memories[0].figure.visible;for(const id of ['mosaicPeristyle','aqueduct','forumConstantine'])g.setFeature(id,true);return hidden;
  }));
  await page.evaluate(()=>{const g=window.__game;g.teleport(90,318);g.key('KeyE');});
  await page.waitForFunction(()=>window.__game.state()==='activity');
  check('delights: following the sound to the doorway lets you join the real choir without duplicate singers',await page.evaluate(()=>{const g=window.__game;g.key('KeyQ');g.delights.update(0,'explore');return g.activities().site.targets.some(t=>t.role==='cantor')&&!g.delights.rehearsal.visible;}));
  await page.evaluate(()=>{const g=window.__game;for(const id of ['forumConstantine','chalke','harbour','aqueduct'])g.branch.flags[`activity:${id}`]='humble';g.branch.save();});
  await page.reload();await page.waitForFunction(()=>window.__game);
  check('delights: returning to a saved city restores recognition and flowing water',await page.evaluate(()=>{const d=window.__game.delights;return d.snapshot().memories.length===3&&d.water.visible;}));
  check('delights: no page or console errors',errors.length===0,errors.join('\n'));
  await page.close();
}
