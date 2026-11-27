export async function testPathFeedback(browser, newPage, check) {
  const {page, errors} = await newPage(browser);
  check('road sequence: Forum precedes hospital and aqueduct', await page.evaluate(()=>{
    const stops=window.__game.activityStops;
    const z=id=>stops.find(s=>s.id===id).z;
    return z('forumConstantine')<z('pantokrator')&&z('pantokrator')<z('aqueduct');
  }));
  async function enter(id) {
    await page.evaluate(id => {
      const g=window.__game;
      if(g.state()==='activity') g.key('KeyQ');
      const stop=g.activityStops.find(s=>s.id===id);
      g.setState('explore'); g.teleport(stop.x,stop.z); g.key('KeyE');
    },id);
    await page.waitForFunction(id=>window.__game.activities()?.snapshot()?.id===id,id);
  }
  await enter('aqueduct');
  const water=await page.evaluate(()=>{
    const g=window.__game,a=g.activities();
    for(const i of [0,1,3]) {
      const t=a.site.targets.find(t=>t.role==='gate'&&t.index===i);
      g.teleport(t.x,t.z); a.keys.Space=true;
      for(let n=0;n<2000&&!a.game.done&&a.game.filled[i]<(i===3?12:18);n++)a.update(1/60);
      a.keys.Space=false;
    }
    return {outcome:a.game.done,text:document.getElementById('activity-result').textContent};
  });
  check('path feedback: partial water delivery names only homes still short',water.outcome==='proud'&&water.text.includes('Still short of water: homes.')&&!water.text.includes('mill, hospital'));
  await page.evaluate(()=>window.__game.activities().hud.message('Other news'));
  check('path feedback: result stays visible after other messages',await page.locator('#activity-result').isVisible());
  await enter('chalke');
  check('path feedback: entering another activity clears the old result',await page.locator('#activity-result').isHidden());
  const late=await page.evaluate(()=>{
    const g=window.__game,a=g.activities();
    for(let i=0;i<60*60&&a.game.served<5;i++)a.update(1/60);
    const c=a.site.clerk;g.teleport(c.x,c.z);a.update(0);g.key('Digit2');
    return {text:document.getElementById('msg').textContent,keys:a.el.querySelector('.world-keys').textContent,outcome:a.game.done};
  });
  check('path feedback: expired queue jump explains itself and leaves controls',late.text.includes('already your turn')&&!late.keys.includes('claim the Magistros')&&late.outcome===null);
  check('path feedback: no page errors',errors.length===0,JSON.stringify(errors));
  await page.close();
}
