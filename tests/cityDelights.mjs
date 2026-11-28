export async function testCityDelights(browser,newPage,check){
  const {page,errors}=await newPage(browser);
  await page.evaluate(()=>window.__game.setState('explore'));
  check('opening: no red banners and a short unobstructed walk from the house to the Forum',await page.evaluate(()=>{
    const g=window.__game,start=g.level.spawns.S[0],points=[[start.x,start.z],[31,73],[31,78],[35,85.5]];
    if(g.level.spawns.V.length||Math.hypot(start.x-35,start.z-85.5)>35)return false;
    let length=0;for(let j=1;j<points.length;j++){const [ax,az]=points[j-1],[bx,bz]=points[j];length+=Math.hypot(bx-ax,bz-az);for(let i=0;i<=100;i++){const x=ax+(bx-ax)*i/100,z=az+(bz-az)*i/100;if(g.level.collideCircle(x,z,0.35,{x,z}))return false;}}
    return length<40&&g.level.courtFountain.z<start.z+4;
  }));
  check('delights: recognition and neighborhood water wait for the saved humble outcomes',await page.evaluate(()=>{
    const g=window.__game,d=g.delights;d.update(0,'explore');const fresh=d.snapshot();
    for(const id of ['forumConstantine','chalke','harbour','aqueduct'])g.branch.flags[`activity:${id}`]='proud';
    d.update(0,'explore');return fresh.memories.length===0&&!fresh.water&&!fresh.fountain&&d.snapshot().memories.length===0&&!d.water.visible&&!g.level.courtFountain.flow.visible;
  }));
  check('delights: Menas recognizes you and greeting does not change meters or inventory',await page.evaluate(()=>{
    const g=window.__game,d=g.delights;g.branch.flags['activity:forumConstantine']='humble';g.teleport(58,107);d.update(0,'explore');
    const before=JSON.stringify(g.branch.inventory.toJSON?.()??g.branch.inventory),meters=[g.branch.grace,g.branch.pride];g.key('KeyE');
    return d.near()?.person.name==='Menas'&&d.memories[0].wave>0&&g.branch.grace===meters[0]&&g.branch.pride===meters[1]&&JSON.stringify(g.branch.inventory.toJSON?.()??g.branch.inventory)===before;
  }));
  check('delights: shared water turns the wheel; pausing stops the street animations',await page.evaluate(()=>{
    const g=window.__game,d=g.delights;g.branch.flags['activity:aqueduct']='humble';d.update(1,'explore');const moving=d.wheel.rotation.z;d.update(1,'pause');return d.water.visible&&g.level.courtFountain.flow.visible&&g.level.courtFountain.water.visible&&moving!==0&&d.wheel.rotation.z===moving;
  }));
  check('delights: the cat and bird mosaic are removed',await page.evaluate(()=>{const g=window.__game;return !g.level.group.getObjectByName('courtyard-cat')&&!g.level.group.getObjectByName('hidden-mosaic-bird');}));
  check('market: handwritten codices replace generic goods and the stall is clear of the church court',await page.evaluate(()=>{
    const g=window.__game,n=g.market.npcs.find(n=>n.trade?.goods==='books');return n.id==='vendor-9-1'&&n.z<297&&n.trade.name==='Manuscript seller'&&g.market.manuscripts.getObjectByName('open-parchment-codex');
  }));
  check('quarter: the Augustaion opens into a square with a clear center and a real choir room',await page.evaluate(()=>{
    const g=window.__game,square=g.level.featureGroups.augustaion.getObjectByName('augustaion-marble-square'),room=g.level.featureGroups.hagiaEirene.getObjectByName('choir-practice-room');
    if(!room||square.geometry.parameters.depth<25)return false;
    for(let x=66;x<=81;x+=0.5)for(let z=329;z<=332;z+=0.5)if(g.level.collideCircle(x,z,0.35,{x,z}))return false;
    for(let z=318;z<=326;z+=0.2)if(g.level.collideCircle(90,z,0.35,{x:90,z}))return false;
    return g.level.collideCircle(86,320,0.35,{x:86,z:320})&&!g.delights.churchDoor.children.some(m=>m.geometry?.type==='ShapeGeometry');
  }));
  check('quarter: walking through the choir door reaches a separate room and returns to the square',await page.evaluate(()=>{
    const g=window.__game;g.teleport(90,318);g.camera.rotation.set(0,Math.PI,0);g.player.keys.KeyW=true;
    for(let i=0;i<130;i++)g.player.update(1/60);g.player.clearKeys();g.level.update(0,0,g.camera);
    const inside=g.player.pos.z>324&&g.player.pos.z<333&&g.level.wayfindingLabels.every(l=>!l.visible);
    g.camera.rotation.set(0,0,0);g.player.keys.KeyW=true;for(let i=0;i<130;i++)g.player.update(1/60);g.player.clearKeys();
    return inside&&g.player.pos.z<320&&g.state()==='explore';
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
  check('delights: returning to a saved city restores recognition and flowing water',await page.evaluate(()=>{const d=window.__game.delights;return d.snapshot().memories.length===3&&d.water.visible&&window.__game.level.courtFountain.flow.visible;}));
  check('delights: no page or console errors',errors.length===0,errors.join('\n'));
  await page.close();
}
