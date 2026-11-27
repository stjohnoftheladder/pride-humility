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
  check('delights: cat approaches, accepts a greeting, and waits when you stop following',await page.evaluate(()=>{
    const g=window.__game,d=g.delights;d.cat.position.set(58,0,260);g.teleport(58,257);d.update(0.5,'explore');const approached=d.cat.position.z<260;
    g.teleport(d.cat.position.x,d.cat.position.z+1);g.key('KeyE');const greeted=d.catMode==='greeting';
    d.update(6,'explore');const pos=d.cat.position.clone();g.teleport(pos.x,pos.z-6);d.update(0.5,'explore');return approached&&greeted&&d.catMode==='waiting'&&d.cat.position.distanceTo(pos)<0.01;
  }));
  check('delights: cat reaches the mosaic corner and returns home through real city collisions',await page.evaluate(()=>{
    const g=window.__game,d=g.delights;d.cat.position.set(58,0,260);d.catGuide=0;d.petUntil=0;
    for(let i=0;i<2400;i++){g.teleport(d.cat.position.x,d.cat.position.z+1);d.update(1/60,'explore');if(d.catGuide===null)break;}
    const arrived=d.cat.position.distanceTo({x:68,y:0,z:269})<0.5;
    g.teleport(50,240);for(let i=0;i<2400;i++)d.update(1/60,'explore');
    return arrived&&d.cat.position.distanceTo({x:58,y:0,z:260})<0.5;
  }));
  check('delights: looking closely discovers the mosaic without paying a reward',await page.evaluate(()=>{
    const g=window.__game,d=g.delights;g.teleport(69,269);d.cat.position.set(58,0,260);const grace=g.branch.grace,pride=g.branch.pride;g.key('KeyE');return d.birdSeen&&grace===g.branch.grace&&pride===g.branch.pride;
  }));
  check('delights: doorway rehearsal fades with distance and reuses its audio voices',await page.evaluate(async()=>{
    const g=window.__game,d=g.delights;d.audio.resume();await d.audio.ctx.resume();g.teleport(87,320);d.update(0,'explore');const choir=d.audio._doorwayChoir;
    d.update(1,'explore');const stable=d.audio._doorwayChoir===choir&&choir.voices.length===3;
    await new Promise(r=>setTimeout(r,500));const near=choir.gain.gain.value;g.teleport(50,200);d.update(0,'explore');await new Promise(r=>setTimeout(r,500));return stable&&near>0&&choir.gain.gain.value<near;
  }));
  check('delights: disabled landmarks hide their discoveries and remembered greetings',await page.evaluate(()=>{
    const g=window.__game,d=g.delights;for(const id of ['mosaicPeristyle','aqueduct','forumConstantine'])g.setFeature(id,false);d.update(0,'explore');const hidden=!d.bird.visible&&!d.water.visible&&!d.memories[0].figure.visible;for(const id of ['mosaicPeristyle','aqueduct','forumConstantine'])g.setFeature(id,true);return hidden;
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
