const TASKS = {
  mosaicPeristyle: 'Help finish the shared floor. Turn the marked tiles so gold meets the red line.',
  aqueduct: 'Bring water to the neighborhoods. Walk to a marked gate, then hold to open it.',
  forumConstantine: 'A purse is missing. Hear the people and look behind the stall before deciding.',
  pantokrator: 'Carry what the patients need. Walk to the gold marker and speak with them.',
  stoudios: 'Copy the page. At the desk, lay a stroke when the ring closes.',
  hagiaEirene: 'Join the choir. Listen once, then sing on the lit beats and leave Kassia her answer.',
  cistern: 'Find the worker below and bring the lamp back together. Follow the gold marker.',
  zeuxippus: 'Prepare a safe, warm bath. Start with the wet tiles at the gold marker.',
  milion: 'Help the travelers find their way. Ask the porter, then turn the route board.',
  augustaion: 'Make room for the procession. Ask the marked bystanders to step aside.',
  chalke: 'Carry your petition to the clerk. Speak with the people waiting beside you.',
  harbour: 'Hold Drive to follow the clear lane. Brake beside Gregorios to help, or continue to the ship.',
  race: 'Hold Drive to start. Steering help can follow the course. Brake beside a fallen driver.',
  sophia: 'Listen with the congregation. The candle stand is just inside the doors, on the left.',
};
const send = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));

export class ActivityGuide {
  constructor({ player, camera, hud, context, wayTo }) {
    Object.assign(this, { player, camera, hud, context, wayTo });
    this.el = document.createElement('div'); this.el.id = 'activity-guide'; this.el.hidden = true;
    this.task = document.createElement('div'); this.task.className = 'activity-task';
    this.direction = document.createElement('div'); this.direction.className = 'activity-direction';
    this.actions = document.createElement('div'); this.actions.className = 'activity-actions';
    this.details = document.createElement('div'); this.details.className = 'activity-details'; this.details.hidden = true;
    this.el.append(this.task, this.direction, this.actions, this.details);
    document.getElementById('world-play-dock').append(this.el);
    this.held = new Set();
    window.addEventListener('pointerup', () => this.release());
    window.addEventListener('blur', () => this.release());
  }
  enter(id) {
    this.release(); this.id = id; this.visible = true; this.waiting = id !== 'sophia'; this.details.hidden = true;
    this.hud.el.msg.classList.remove('show'); this.signature = null;
    if (id === 'sophia') { const caption=document.getElementById('sophia-caption');if(caption)caption.hidden=false; }
  }
  release() { for (const key of this.held) send(key, false); this.held.clear(); }
  key(e) {
    if (!this.visible || e.repeat) return;
    this.following = false;
    if (e.code === 'KeyR') { this.enter(this.id); return; }
    if (!this.waiting) return;
    const c = this.context(), vehicle = c.kind === 'race' || c.kind === 'cart';
    const action = vehicle ? ['KeyW', 'ArrowUp'].includes(e.code) : ['KeyE', 'Space', 'Digit1', 'Digit2', 'KeyH', 'KeyF'].includes(e.code);
    const target = c.owner?.near?.() ?? c.owner?.nearest?.();
    const goal = c.goal?.();
    if (action && (vehicle || target || (c.id==='augustaion' && ['Digit2','KeyF'].includes(e.code)) || (goal && Math.hypot(goal.x - this.player.pos.x, goal.z - this.player.pos.z) < 3))) {
      this.waiting = false;
      if (c.owner?.game) c.owner.game.started = true;
    }
  }
  face() {
    this.following = false;
    const goal = this.context().goal?.(); if (!goal) return;
    const dx = goal.x - this.player.pos.x, dz = goal.z - this.player.pos.z;
    this.player.clearKeys();
    this.camera.rotation.set(Math.hypot(dx, dz) < 3 ? -0.65 : -0.1, Math.atan2(-dx, -dz), 0);
  }
  button(label, key, hold = false, className = '') {
    const b = document.createElement('button'); b.type = 'button'; b.className = `btn ${className}`; b.textContent = label; b.dataset.code = key;
    const start = e => { e.preventDefault(); if (this.held.has(key)) return; this.held.add(key); send(key, true); };
    const stop = e => { e?.preventDefault(); if (this.held.delete(key)) send(key, false); };
    if (hold) {
      b.onpointerdown = e => { b.setPointerCapture?.(e.pointerId); start(e); };
      b.onpointerup = stop; b.onpointercancel = stop;
      b.onclick = e => e.preventDefault();
    } else b.onclick = e => { e.preventDefault(); send(key, true); send(key, false); };
    b.onkeydown = e => { if (['Enter', 'Space'].includes(e.code)) { e.stopPropagation(); start(e); } };
    b.onkeyup = e => { if (['Enter', 'Space'].includes(e.code)) { e.stopPropagation(); stop(e); } };
    return b;
  }
  update() {
    const c = this.context(); this.visible = ['activity', 'cart', 'race', 'sophia'].includes(c.kind);
    this.el.hidden = !this.visible;
    if (!this.visible) { this.release(); return; }
    if (c.id !== this.id) this.enter(c.id);
    const done = c.owner?.game?.done || c.owner?.result || c.owner?.done;
    this.task.hidden = (!this.waiting && this.id !== 'sophia') || !!done; this.task.textContent = c.repair ? 'Return to the people affected. Follow the gold marker to put something right.' : TASKS[this.id] ?? 'Walk to the gold marker to begin.';
    const goal = c.goal?.();
    const distance = goal ? Math.hypot(goal.x - this.player.pos.x, goal.z - this.player.pos.z) : Infinity;
    this.direction.textContent = goal && !done ? `${distance < 1.2 ? 'At the marker' : `${this.wayTo(goal.x, goal.z)} · ${Math.max(1,Math.round(distance))} paces`}${this.waiting ? ' · time waits while you find the task' : ''}` : '';
    if (!this.details.hidden) this.direction.textContent = 'Controls open · close Controls to resume working';
    for (const panel of document.querySelectorAll('#world-play-dock .world-keys')) panel.hidden = true;
    const prompt = this.hud.el.prompt?.textContent ?? '';
    const vehicle = ['race', 'cart'].includes(c.kind);
    const near = c.owner?.near?.() ?? c.owner?.nearest?.();
    if (this.following) {
      const reached = !goal || distance < 0.8 || (near && Math.hypot(near.x-goal.x,near.z-goal.z)<0.2);
      if (done || reached || this.player.walkBlocked) { this.following=false;this.player.walkTarget=null; }
      else if (!this.player.walkTarget) { this.camera.rotation.set(-0.1,Math.atan2(-(goal.x-this.player.pos.x),-(goal.z-this.player.pos.z)),0);this.player.walkTarget={x:goal.x,z:goal.z}; }
    }
    const inReach = !!near || vehicle || c.kind === 'sophia';
    const wantsE = /\bE\b/.test(prompt) && inReach, wantsSpace = /\bSpace\b/i.test(prompt) && inReach;
    const label = prompt.match(/\bE\s*[·:]?\s+([^·]+)/)?.[1]?.replace(/^to /, '').trim().slice(0, 55) ?? 'Use / speak';
    const supplies = c.id === 'pantokrator' ? (c.owner.site?.targets ?? []).filter(t => t.role === 'item' && Math.hypot(t.x-this.player.pos.x,t.z-this.player.pos.z)<3) : [];
    // Keep pointer capture and held input intact as nearby prompts change.
    // The contextual actions refresh when the player releases the control.
    if (vehicle && !done && this.held.size) return;
    const signature = [c.kind, !!done, wantsE, wantsSpace, !!goal, wantsE ? label : '', supplies.map(t=>t.item).join(','), supplies.length ? c.owner.game.tray.join(',') : '', vehicle ? !!c.owner.steeringHelp : ''].join('|');
    if (signature === this.signature) return;
    this.signature = signature; this.release();
    const list = [];
    if (!done && vehicle) { const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=`Steering help: ${c.owner.steeringHelp?'on':'off'}`;b.onclick=()=>{c.owner.steeringHelp=!c.owner.steeringHelp;};list.push(b); }
    if (!done) for (const target of supplies) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn';
      b.textContent = `${c.owner.game.tray.includes(target.item) ? 'Return' : 'Take'} ${target.name}`;
      b.onclick = () => { this.player.clearKeys(); this.player.vel.set(0,0,0); this.waiting = false; c.owner.game.started = true; c.owner.act('KeyE', { ...target, ref: target }); };
      list.push(b);
    }
    if (!done && vehicle) for (const [label, key] of [['Drive', 'KeyW'], ['Steer left', 'KeyA'], ['Steer right', 'KeyD'], ['Brake', 'KeyS']]) list.push(this.button(label, key, true, 'vehicle-move'));
    if (!done && wantsE && !(supplies.length && near?.role === 'item')) list.push(this.button(c.kind === 'sophia' ? (c.owner.nearDoor(this.player.pos) ? 'Use the doorway' : 'Light a small candle') : label, 'KeyE'));
    if (!done && wantsSpace) list.push(this.button(/hold/i.test(prompt) ? 'Hold to work · Space' : ['stoudios', 'hagiaEirene'].includes(this.id) ? 'Act on the beat · Space' : 'Act · Space', 'Space', /hold/i.test(prompt)));
    if (!done && goal && !vehicle) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Face the marker'; b.onclick = () => this.face(); list.push(b); }
    if (!done && goal && !vehicle) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Walk to marker'; b.onclick = () => { const next = this.context().goal?.(); if (!next) return; this.face(); this.following=true;this.camera.rotation.x = -0.1; this.player.walkTarget = { x: next.x, z: next.z }; }; list.push(b); }
    if (c.kind !== 'sophia') list.push(this.button('Try again', 'KeyR'));
    list.push(this.button(c.kind === 'sophia' ? 'Leave church' : 'Return to the street', 'KeyQ'));
    if (c.kind==='sophia') { const b=document.createElement('button');b.type='button';b.className='btn';b.textContent='Hide homily text';b.onclick=()=>{const caption=document.getElementById('sophia-caption');if(caption){caption.hidden=!caption.hidden;b.textContent=caption.hidden?'Show homily text':'Hide homily text';}};list.push(b); }
    const help = document.createElement('button'); help.type = 'button'; help.className = 'btn'; help.textContent = 'Controls';
    help.onclick = () => { this.release(); this.details.hidden = !this.details.hidden; help.textContent = this.details.hidden ? 'Controls' : 'Close controls'; this.details.textContent = `${TASKS[this.id] ?? ''} Hold W to walk. Hold the mouse button and drag to look. ${c.owner?.controls ?? 'Use the buttons below. Your choices appear when needed.'}`; };
    list.push(help); this.actions.replaceChildren(...list);
  }
}
