export async function testRepentance(browser,newPage,check){
  const {page,errors}=await newPage(browser);
  async function enter(id){
    await page.evaluate(id=>{const g=window.__game;if(['activity','cart'].includes(g.state()))g.key('KeyQ');g.setState('explore');const stop=g.activityStops.find(s=>s.id===id);g.teleport(stop.x,stop.z);g.key('KeyE');},id);
    await page.waitForFunction(()=>['activity','cart'].includes(window.__game.state()));
  }
  async function at(role,code='KeyE'){
    return page.evaluate(({role,code})=>{const g=window.__game,a=g.activities(),t=a.site.targets.find(t=>t.role===role);g.teleport(t.x,t.z+0.65);g.key(code);return a.snapshot();},{role,code});
  }
  async function reload(){await page.reload();await page.waitForFunction(()=>window.__game);}
  await page.evaluate(()=>{window.__game.setState('explore');window.__game.morning.begin({quiet:true});});
  await enter('mosaicPeristyle');
  await page.evaluate(()=>{const g=window.__game;g.activities().finish('proud','Kosmas praises the floor as yours.');g.key('KeyQ');});
  await enter('mosaicPeristyle');
  const baseline=await page.evaluate(()=>{const g=window.__game;return {grace:g.branch.grace,pride:g.branch.pride,gold:g.branch.inventory.count('gold')};});
  check('repentance: a proud return opens a continuation with no deadline or immediate reward',await page.evaluate(()=>{const a=window.__game.activities();return a.snapshot().repair&&a.record().stage==='unmet'&&a.timeLimit===null&&a.goal()===null;}));
  await at('kosmas','Digit1');
  check('repentance: Melania must be heard before a correction can be claimed',await page.evaluate(()=>window.__game.activities().record().stage==='unmet'));
  await at('melania');await at('melania','Digit1');await at('kosmas','Digit1');
  check('repentance: an apology does not excuse leaving your own tile loose or grant grace',await page.evaluate(before=>{const g=window.__game,a=g.activities();return a.record().stage==='admitted'&&!a.record().tileRepaired&&g.branch.grace===before.grace;},baseline));
  await at('tile');
  await page.evaluate(()=>{const a=window.__game.activities();a.keys.Space=true;a.update(1.3);a.keys.Space=false;});
  await at('kosmas','Digit1');
  check('repentance: Melania visibly returns toward Kosmas as the credit is corrected',await page.evaluate(()=>{const a=window.__game.activities();a.update(1);return a.record().stage==='correcting'&&a.site.person.x<82&&a.site.person.x>73;}));
  await page.evaluate(()=>window.__game.key('KeyQ'));await reload();await enter('mosaicPeristyle');
  check('repentance: the public correction resumes after leaving and reloading',await page.evaluate(()=>{const a=window.__game.activities();return a.record().stage==='correcting'&&a.record().sceneTime>=1&&a.record().tileRepaired;}));
  await page.evaluate(()=>window.__game.activities().update(6));
  check('repentance: repair preserves the proud history, awards grace once, and grants no replacement token or gold',await page.evaluate(before=>{
    const g=window.__game,a=g.activities();g.key('KeyR');a.update(8);
    return a.record().stage==='complete'&&g.branch.flags['activity:mosaicPeristyle']==='proud'&&g.branch.pride===before.pride&&g.branch.grace===before.grace+2&&g.branch.inventory.count('gold')===before.gold&&g.branch.inventory.count('honor:mosaicPeristyle')===1&&g.branch.inventory.count('token:mosaicPeristyle')===0&&a.site.shared.visible;
  },baseline));
  await at('melania');
  check('repentance: Melania can be spoken to again after reconciliation',await page.evaluate(()=>window.__game.activities().record().stage==='complete'));
  await page.evaluate(()=>window.__game.key('KeyQ'));
  await enter('harbour');
  await page.evaluate(()=>{const g=window.__game;g.harbourCart.finish('proud');g.key('KeyQ');});await enter('harbour');
  await at('gregorios');await at('gregorios','Digit1');await at('load');
  check('repentance: returning for Gregorios puts a real sack in your hands',await page.evaluate(()=>{const a=window.__game.activities();return a.record().stage==='carrying'&&a.site.carried.visible&&!a.site.load.visible&&!window.__game.harbourCart.worker.visible;}));
  await at('foreman');
  check('repentance: reaching the foreman alone cannot complete Gregorios’s repair',await page.evaluate(()=>window.__game.activities().record().stage==='carrying'));
  await page.evaluate(()=>{const g=window.__game,a=g.activities();for(let i=0;i<350;i++){g.teleport(a.site.person.x-2,a.site.person.z+1);a.update(1/60);}g.key('KeyQ');});
  const halfway=await page.evaluate(()=>window.__game.branch.flags['repair:harbour'].x);
  await reload();await enter('harbour');
  check('repentance: the shared load and porter’s progress survive a reload',await page.evaluate(x=>{const a=window.__game.activities();return a.record().stage==='carrying'&&Math.abs(a.site.person.x-x)<0.1&&a.site.carried.visible&&x<47;},halfway));
  await page.evaluate(()=>{const g=window.__game,a=g.activities();for(let i=0;i<1600;i++){g.teleport(a.site.person.x-2,a.site.person.z+1);a.update(1/60);}});
  await at('foreman');await at('foreman','Digit1');await page.evaluate(()=>window.__game.activities().update(6));
  check('repentance: carrying together and acknowledging Gregorios changes the quay scene',await page.evaluate(()=>{const g=window.__game,a=g.activities();return a.record().stage==='complete'&&a.site.delivered.visible&&!a.site.workerLoad.visible&&!a.site.carried.visible&&g.branch.flags['activity:harbour']==='proud';}));
  await page.evaluate(()=>window.__game.key('KeyQ'));await enter('forumConstantine');
  await page.evaluate(()=>{const g=window.__game;g.activities().finish('proud');g.branch.inventory.set('honor:forumConstantine',0);g.branch.inventory.set('gold',0);g.key('KeyQ');});await enter('forumConstantine');
  await at('leontios','Digit1');await at('menas','Digit1');
  check('repentance: Menas cannot be cleared by an unsupported apology',await page.evaluate(()=>window.__game.activities().record().stage==='unmet'));
  await at('anna');await at('purse');await page.evaluate(()=>window.__game.key('KeyQ'));await reload();await enter('forumConstantine');
  check('repentance: Anna’s account and the recovered purse survive leaving',await page.evaluate(()=>{const a=window.__game.activities();return a.record().stage==='found'&&!a.site.purse.visible;}));
  await at('menas','Digit1');await at('leontios','Digit1');
  check('repentance: the watchman visibly brings Menas back after the public correction',await page.evaluate(()=>{const a=window.__game.activities();a.update(2);return a.record().stage==='correcting'&&a.site.person.z<96&&a.site.person.z>88.5&&a.site.guard.z<96;}));
  await page.evaluate(()=>window.__game.activities().update(5));
  check('repentance: Menas returns to work without requiring money or the original keepsake',await page.evaluate(()=>{const g=window.__game,a=g.activities();return a.record().stage==='complete'&&a.site.person.x===27&&g.branch.inventory.count('honor:forumConstantine')===0&&g.branch.inventory.count('gold')===0&&g.branch.flags['activity:forumConstantine']==='proud';}));
  await page.evaluate(()=>window.__game.key('KeyQ'));await enter('mosaicPeristyle');
  check('repentance: revisiting different repaired sites keeps their scenes, markers, and rewards separate',await page.evaluate(()=>{const g=window.__game,a=g.activities(),grace=g.branch.grace;g.key('KeyR');a.update(20);return a.id==='mosaicPeristyle'&&a.beacon.parent===a.site.group&&a.record().stage==='complete'&&a.site.person.x===73&&g.branch.grace===grace;}));
  await page.evaluate(()=>{const g=window.__game;g.key('KeyQ');g.delights.update(0,'explore');g.morning.refreshJournal();g.showInventory();});
  check('repentance: journal, keepsakes, and remembered greetings acknowledge repair',await page.evaluate(()=>{
    const g=window.__game,text=g.morning.journalJourney.textContent,inventory=document.getElementById('inventory-screen').textContent;
    return text.includes('Melania’s credit')&&text.includes('Menas returned to work')&&inventory.includes('Later:')&&g.delights.snapshot().memories.includes('Menas')&&g.delights.snapshot().memories.includes('Gregorios');
  }));
  check('repentance: each completed repair grants grace exactly once while all original choices remain proud',await page.evaluate(before=>{const g=window.__game;return g.branch.grace===before.grace+6&&['mosaicPeristyle','harbour','forumConstantine'].every(id=>g.branch.flags[`activity:${id}`]==='proud'&&g.branch.flags[`repair:${id}`].rewarded&&g.branch.inventory.count(`token:${id}`)===0);},baseline));
  await page.evaluate(()=>{const g=window.__game;g.key('KeyI');g.morning.arrive();});
  check('repentance: the arrival remembers the wrong choice and the later repair',await page.evaluate(()=>{const text=document.getElementById('ending-text').textContent;return text.includes('accused Menas')&&text.includes('corrected your accusation publicly')&&text.includes('restored Melania’s credit');}));
  check('repentance: no page or console errors',errors.length===0,errors.join('\n'));
  await page.close();
}
