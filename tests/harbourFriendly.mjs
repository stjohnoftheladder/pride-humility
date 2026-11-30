export async function testHarbourFriendly(browser, newPage, check) {
  const {page,errors}=await newPage(browser);
  await page.goto(new URL('?debug&play=harbour',page.url()).href);
  await page.waitForFunction(()=>window.__game);
  await page.locator('#start-btn').click();
  for(const help of [false,true]) {
    await page.evaluate(()=>{const g=window.__game;g.setState('cart');g.harbourCart.start();g.tickWalk(1);});
    check('cart: steering help starts enabled',await page.getByRole('button',{name:'Steering help: on',exact:true}).isVisible());
    const result=await page.evaluate(help=>{
      const g=window.__game,c=g.harbourCart;let stopped=false;
      window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      for(let frame=0;frame<6000&&!c.result;frame++) {
        if(help&&!stopped&&Math.hypot(c.x-c.porter.x,c.z-c.porter.z)<6.5){
          window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyS'}));
          for(let i=0;i<25;i++)g.tickWalk(1);
          window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyS'}));g.key('KeyE');stopped=true;window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
        }
        g.tickWalk(1);
      }
      window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));return c.snapshot();
    },help);
    check(`cart: Drive ${help?'with a stop to help':'without stopping'} reaches the ship through quay collisions`,result.outcome===(help?'humble':'proud')&&result.cargo>90,JSON.stringify(result));
  }
  await page.evaluate(()=>{const g=window.__game;g.harbourCart.start();g.tickWalk(1);});
  await page.getByRole('button',{name:'Steering help: on',exact:true}).click();
  check('cart: manual steering remains available',await page.evaluate(()=>!window.__game.harbourCart.steeringHelp));
  await page.evaluate(()=>{const g=window.__game;window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));g.tickWalk(6001);});
  check('cart: an abandoned delivery ends unfinished',await page.evaluate(()=>window.__game.harbourCart.result==='unfinished'));
  await page.evaluate(()=>{const c=window.__game.harbourCart;c.stuckFor=3;c.sHeld=2;c.jamAt=90;c.start();});
  check('cart: retry clears collision recovery state',await page.evaluate(()=>{const c=window.__game.harbourCart;return c.stuckFor===0&&c.sHeld===0&&c.jamAt<0;}));
  await page.evaluate(()=>{const g=window.__game;g.harbourCart.steeringHelp=true;g.tickWalk(1);});
  await page.getByRole('button',{name:'Drive',exact:true}).hover();await page.mouse.down();
  await page.evaluate(()=>window.__game.tickWalk(1200));await page.mouse.up();
  check('cart: holding the visible Drive button survives changing porter prompts',await page.evaluate(()=>window.__game.harbourCart.result==='proud'));
  check('cart: no page errors',errors.length===0,JSON.stringify(errors));
  await page.close();
}

