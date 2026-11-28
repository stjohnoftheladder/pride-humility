export async function testMorning(browser,newPage,check){
 const {page,errors}=await newPage(browser);
 await page.evaluate(()=>{const g=window.__game;g.setState('explore');g.morning.begin();});
 check('morning: begins with a bread responsibility',await page.evaluate(()=>window.__game.branch.flags['errand:bread']==='carrying'));
 const timing=await page.evaluate(()=>{const m=window.__game.morning,before=m.run.elapsed;m.update(240,'explore');const elapsed=m.run.elapsed;m.update(120,'journal');m.update(120,'market');m.update(120,'paused');return {delta:elapsed-before,elapsed,after:m.run.elapsed,bell:m.run.bell};});
 check('morning: bells advance during play; reading and rest pause time',Math.abs(timing.delta-240)<0.001&&timing.after===timing.elapsed&&timing.bell===1,JSON.stringify(timing));
 check('morning: winnings buy a real speed upgrade once',await page.evaluate(()=>{const g=window.__game,m=g.morning;const paid=m.reward('race',20),repeat=m.reward('race',20),bought=m.buyShoes();return paid&&!repeat&&bought&&m.run.gold===0&&g.player.travelBoost===1.15&&!m.buyShoes();}));
 await page.reload();await page.waitForFunction(()=>window.__game);
 check('morning: reload retains elapsed time, responsibility and purchases',await page.evaluate(()=>{const g=window.__game;g.morning.begin();g.setState('explore');return g.morning.run.elapsed>=240&&g.morning.run.boots&&g.branch.flags['errand:bread']==='carrying'&&g.player.travelBoost===1.15;}));
 check('hagia sophia: the old road sign is no longer a remote entrance',await page.evaluate(()=>{const g=window.__game;g.teleport(52.5,310.5);g.key('KeyE');return g.state()==='explore'&&!g.morning.run.arrived;}));
 check('wayfinding: signs shrink with distance, stay capped nearby, and long names fit',await page.evaluate(()=>{
  const g=window.__game,sign=g.level.group.getObjectByName('hagia-sophia-sign');
  const samples=[[70,304.5],[52.5,250],[52.5,190]].map(([x,z])=>{
    g.teleport(x,z);g.camera.lookAt(sign.position);g.level.update(0,0,g.camera);
    // Measure its rendered size even when another name wins overlap priority.
    sign.visible=true;g.renderer.render(g.scene,g.camera);
    const depth=-sign.position.clone().applyMatrix4(g.camera.matrixWorldInverse).z;
    return {pixels:sign.scale.y*g.camera.projectionMatrix.elements[5]/depth*g.renderer.domElement.height/2,opacity:sign.material.opacity};
  });
  return samples[0].pixels<=26.1&&samples[0].pixels>samples[1].pixels&&samples[1].pixels>samples[2].pixels&&samples[2].opacity<samples[0].opacity&&!sign.material.fog&&!sign.material.toneMapped&&g.level.wayfindingLabels.every(s=>{const c=s.material.map.image;return c.getContext('2d').measureText(s.userData.text).width<=c.width-90;});
 }));
 check('hagia sophia: the paved approach reaches the actual door without walls or pillars blocking it',await page.evaluate(()=>{
  const g=window.__game,e=g.level.hagiaEntrance;
  for(let x=52.5;x<=e.x;x+=0.25){const out={x,z:e.z};if(g.level.collideCircle(x,e.z,0.45,out))return false;}
  for(let i=0;i<=100;i++){const x=53+(e.x-53)*i/100,z=299+(e.z-299)*i/100;if(g.level.collideCircle(x,z,0.45,{x,z}))return false;}
  return g.level.hagiaSophia.getObjectByName('hagia-sophia-west-entrance')&&g.level.landmarks().find(l=>l.id==='hagiaSophia').x===e.x;
 }));
 await page.evaluate(()=>{const g=window.__game;const target=g.market.npcs.find(n=>n.id==='vendor-5-1');g.market.errandAction(target,'deliverQuietly',g.branch);g.teleport(52.5,g.level.hagiaEntrance.z);g.camera.rotation.set(0,-Math.PI/2,0);});
 await page.keyboard.down('w');
 // Advance ordinary movement/collision with fixed steps: software-rendered CI
 // must not turn a five-second walk into a wall-clock timeout.
 await page.evaluate(()=>{const g=window.__game;g.tickWalk(400);});
 await page.keyboard.up('w');
 check('hagia sophia: walking through the exterior doorway enters and records arrival without E',await page.evaluate(()=>window.__game.state()==='sophia'&&window.__game.sophia.inside&&window.__game.morning.run.arrived==='on-time'));
 check('hagia sophia: the entry spawn stays inside without immediately exiting',await page.evaluate(()=>{const g=window.__game;g.tickWalk(60);return g.state()==='sophia'&&g.player.pos.z<25.2;}));
 await page.evaluate(()=>{const g=window.__game;g.camera.rotation.set(0,Math.PI,0);});
 await page.keyboard.down('w');await page.evaluate(()=>window.__game.tickWalk(90));await page.keyboard.up('w');
 check('hagia sophia: walking back through the interior doors exits without E',await page.evaluate(()=>!window.__game.sophia.inside&&window.__game.player.level===window.__game.level));
 check('morning: church arrival recalls a quiet delivery without requiring battles',await page.evaluate(()=>window.__game.state()==='ending'&&window.__game.morning.run.arrived==='on-time'&&document.getElementById('ending-text').textContent.includes('quietly')));
 check('hagia sophia: returning outside does not re-enter, and walking beside the door stays outside',await page.evaluate(()=>{
  const g=window.__game,e=g.level.hagiaEntrance;g.setState('explore');g.tickWalk(30);
  if(g.sophia.inside||g.player.pos.x>=e.wallX-1)return false;
  g.teleport(e.wallX-1.5,e.z+3);g.camera.rotation.set(0,-Math.PI/2,0);g.player.keys.KeyW=true;g.tickWalk(60);g.player.clearKeys();return g.state()==='explore'&&!g.sophia.inside;
 }));
 await page.evaluate(()=>localStorage.removeItem('pride-humility:homily'));
 const titles=[];
 for(let i=0;i<2;i++){
   await page.evaluate(async()=>{const g=window.__game;g.setState('explore');g.teleport(g.level.hagiaEntrance.x,g.level.hagiaEntrance.z);await g.enterSophia();});
   await page.waitForFunction(()=>!!window.__game.sophia.voice?.homily.title,{},{timeout:15000});
   titles.push(await page.evaluate(()=>window.__game.sophia.voice.homily.title));
   await page.evaluate(()=>window.__game.exitSophia());
 }
 const visits=await page.evaluate(titles=>({titles,state:window.__game.state(),people:window.__game.sophia.people.length}),titles);
 check('hagia sophia: each visit Chrysostom preaches the next homily, among a full congregation',visits.titles.length===2&&visits.titles[0]&&visits.titles[1]&&visits.titles[0]!==visits.titles[1]&&visits.people>300,JSON.stringify(visits));
 await page.reload();await page.waitForFunction(()=>window.__game);
 check('morning: after a finished morning the title offers to continue or begin anew',await page.evaluate(()=>document.getElementById('start-btn').textContent==='CONTINUE IN THE CITY'&&document.getElementById('new-morning-btn').style.display!=='none'));
 await page.click('#start-btn');
 check('morning: continuing a finished morning goes to the city without replaying the arrival card',await page.waitForFunction(()=>window.__game.state()==='explore'&&document.getElementById('ending-screen')?.style.display!=='flex',{},{timeout:5000}).then(()=>true,()=>false),await page.evaluate(()=>JSON.stringify({state:window.__game.state()})));
 check('morning: no page errors',errors.length===0,JSON.stringify(errors));await page.close();
 for(const [elapsed,expected] of [[730,'late'],[901,'missed']]){
 const fresh=await newPage(browser);await fresh.page.evaluate(({elapsed})=>{const g=window.__game;g.setState('explore');g.morning.begin();g.morning.update(elapsed,'explore');g.teleport(g.level.hagiaEntrance.x,g.level.hagiaEntrance.z);g.key('KeyE');g.exitSophia();},{elapsed});
 check(`morning: ${expected} arrival is remembered with unfinished responsibility`,await fresh.page.evaluate(expected=>window.__game.morning.run.arrived===expected&&document.getElementById('ending-text').textContent.includes('still with you'),expected));await fresh.page.close();
 }
}
