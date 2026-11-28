// Ending scenes must survive Q, reset on retry, and never pay a second reward.
export async function testAftermath(browser,newPage,check){
  const {page,errors}=await newPage(browser);
  async function enter(id){
    await page.evaluate(id=>{const g=window.__game;if(['activity','cart'].includes(g.state()))g.key('KeyQ');g.setState('explore');const stop=g.activityStops.find(s=>s.id===id);g.teleport(stop.x,stop.z);g.key('KeyE');},id);
    await page.waitForFunction(id=>window.__game.state()==='activity'&&window.__game.activities().active.id===id,id);
  }
  await enter('stoudios');
  check('aftermath: scribe lifts the gilded page, continues after Q, and retry restores the desk',await page.evaluate(()=>{
    const g=window.__game,a=g.activities();a.game.hidden=true;a.finish('proud');const pride=g.branch.pride;
    a.update(3);const lifted=a.page.position.y>1.5;a.close();a.updateAftermath(4);const kept=g.branch.pride===pride;
    a.start({id:'stoudios'});return lifted&&kept&&a.page.position.y===1.25&&a.site.targets.find(t=>t.role==='elder').x===69.5;
  }));
  check('aftermath: repaired page is kept after leaving the scriptorium',await page.evaluate(()=>{
    const g=window.__game,a=g.activities();a.finish('humble');const grace=g.branch.grace;a.close();a.updateAftermath(6);return a.page.position.x<66&&a.page.rotation.x===-Math.PI/2&&g.branch.grace===grace;
  }));
  await enter('cistern');
  check('aftermath: exhausted lamp brings the foreman to the worker and both back out after Q',await page.evaluate(()=>{
    const g=window.__game,a=g.activities();a.finish('unfinished');a.close();a.updateAftermath(20);const reached=a.site.foreman.x===a.site.worker.x;a.updateAftermath(24);return reached&&a.site.worker.x===46&&a.site.foreman.x===46.5&&a.site.worker.figure.position.y===3.2&&a.site.light.intensity===0;
  }));
  await enter('zeuxippus');
  check('aftermath: basin drains when the baths close, and retry fills it again',await page.evaluate(()=>{
    const g=window.__game,a=g.activities();a.finish('unfinished');a.close();a.updateAftermath(5);const drained=a.site.water.position.y<0.1&&a.site.attendant.x===19.3;a.start({id:'zeuxippus'});return drained&&a.site.water.position.y===0.44&&a.site.attendant.x===24;
  }));
  check('aftermath: Anastasia sits in the basin and another bather arrives after Q',await page.evaluate(()=>{
    const g=window.__game,a=g.activities();a.finish('humble');a.close();a.updateAftermath(10);return a.site.visitor.x===20&&a.site.visitor.figure.position.y===-0.25&&a.game.guest===1;
  }));
  await enter('mosaicPeristyle');
  check('aftermath: Melania walks away gradually when her work is claimed, including after Q',await page.evaluate(()=>{
    const g=window.__game,a=g.activities();const from=a.novice.figure.position.clone();a.finish('proud');a.update(1);const mid=a.novice.figure.position.clone();a.close();a.updateAftermath(6);return mid.distanceTo(from)>0&&mid.x<82&&a.novice.figure.position.x===82&&a.novice.figure.position.z===270;
  }));
  await enter('milion');
  check('aftermath: travelers leave the square when the guide runs out of time',await page.evaluate(()=>{
    const g=window.__game,a=g.activities();a.finish('unfinished');a.close();a.updateAftermath(10);return a.walkers.every(w=>!w.figure.visible);
  }));
  await page.evaluate(()=>{const g=window.__game;g.setState('explore');g.harbourCart.start();g.setState('cart');});
  check('aftermath: harbour cargo unloads, porter follows, and replay restores sacks and worker',await page.evaluate(()=>{
    const g=window.__game,c=g.harbourCart;c.x=34;c.z=359.5;c.helped=true;c.finish('humble');const grace=g.branch.grace;c.close();c.updateAftermath(8);
    const delivered=c.unloaded===8&&!c.porterLoad.visible&&c.worker.position.x===32.5&&g.branch.grace===grace;
    c.start();return delivered&&c.unloaded===0&&!c.delivered.visible&&c.porterLoad.visible&&c.worker.position.x===49;
  }));
  check('aftermath: ignored porter struggles while the foreman receives the delivery',await page.evaluate(()=>{
    const g=window.__game,c=g.harbourCart;c.x=34;c.z=359.5;c.finish('proud');c.update(1);return c.worker.position.x<49&&c.porterLoad.visible&&c.foreman.figure.position.x>32;
  }));
  await page.evaluate(()=>{window.__game.harbourCart.close();window.__game.sophia.build();window.__game.sophia.buildCandleStand();});
  check('aftermath: widow nods beside the small flames and steps away from the tall candle',await page.evaluate(()=>{
    const s=window.__game.sophia;s.resetCandles();s.lightBeside();s.update(1,1);const nodded=s.widow.figure.rotation.x>0;s.resetCandles();const x=s.widow.x;s.setTallCandle();s.update(2,2);const moved=s.widow.x<x&&s.widowCollider.x===s.widow.x;s.resetCandles();return nodded&&moved&&s.widow.x===x&&s.widow.figure.rotation.y===0;
  }));
  check('aftermath: no page or console errors',errors.length===0,errors.join('\n'));
  await page.close();
}
