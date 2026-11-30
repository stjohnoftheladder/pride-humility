import * as THREE from 'three';
import { FEATURES, SITES } from './config.js';
import { ACTIVITY_STOPS } from './activitySites.js';
import { grantKeepsake } from './inventory.js';
import { asChoice, makeBeacon } from './activities/siteKit.js';
export const ACTIVITIES = ACTIVITY_STOPS;

const CHANNELS = ['Mill lane', 'Hospital', 'Homes', 'Patron’s fountain'];
const TESTIMONY = [
  'Merchant: “I saw him near my stall. I did not see him take it.”',
  'Porter: “My cart struck the counter. Something fell behind it. Please look there.”',
  'Sweeper: “The purse fell when the cart caught the cloth. I tried to speak, but the crowd shouted.”',
  'The purse lies under a folded cloth. Its seal is unbroken.',
];

// One lightweight coordinator; props stay in their landmark's existing scene.
export class LocationActivities {
  constructor({ level, player, branch, parent, hud, leave, onResult }) {
    Object.assign(this, { level, player, branch, hud, leave, onResult });
    this.keys = {}; this.active = null; this.sites = new Map();
    this.el = document.createElement('div'); this.el.id = 'world-activity-hud'; this.el.className = 'panel';
    this.el.style.cssText = 'display:none;top:72px;left:50%;transform:translateX(-50%);max-width:90%;text-align:center;font-size:11px;line-height:1.7;pointer-events:none';
    this.el.innerHTML = '<strong style="color:var(--gold)"></strong><div class="world-status"></div><div class="world-keys">WASD walk · Q / Esc leave · R retry</div>';
    parent.appendChild(this.el);
    this.statusEl = this.el.querySelector('.world-status');
    this.bodyGeometry = new THREE.CylinderGeometry(0.22, 0.3, 1.05, 6);
    this.headGeometry = new THREE.SphereGeometry(0.18, 6, 5);
    this.skin = new THREE.MeshLambertMaterial({ color: 0xb68b68 });
    this.waterMaterial = new THREE.MeshLambertMaterial({ color: 0x57a9c5 });
    window.addEventListener('blur', () => { this.keys = {}; this.player.clearKeys(); });
  }
  label(group, text, x, y, z) {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 64;
    const c = canvas.getContext('2d'); c.fillStyle = '#20180fe6'; c.fillRect(0, 0, 512, 64);
    c.fillStyle = '#f3d276'; c.font = '24px monospace'; c.textAlign = 'center'; c.fillText(text, 256, 42);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas) }));
    sprite.position.set(x, y, z); sprite.scale.set(3.2, 0.4, 1); group.add(sprite);
    (group.userData.labels ??= []).push(sprite);
    return sprite;
  }
  person(group, name, role, x, z, color) {
    const figure = new THREE.Group(); figure.position.set(x, 0, z);
    const body = new THREE.Mesh(this.bodyGeometry, new THREE.MeshLambertMaterial({ color })); body.position.y = 0.58;
    const head = new THREE.Mesh(this.headGeometry, this.skin); head.position.y = 1.3;
    figure.add(body, head); group.add(figure); const label = this.label(group, name, x, 1.9, z);
    const target = { name, role, x, z, figure, label };
    target.npc = { id: `activity-${role}`, name, role: 'witness', x, z };
    this.level.npcs.push(target.npc);
    return target;
  }
  build(id) {
    if (this.sites.has(id)) return this.sites.get(id);
    const group = new THREE.Group(); group.name = `world-activity-${id}`; this.level.featureGroups[id].add(group);
    const wood = this.level.mat.get('wood_floor'), stone = this.level.mat.get('stone_wall');
    const site = { group, targets: [] };
    if (id === 'aqueduct') {
      site.keeper = this.person(group, 'Eudokia · Water keeper', 'keeper', 47, 80, 0x687e69);
      site.targets.push(site.keeper); site.water = []; site.handles = [];
      const basinGeometry = new THREE.BoxGeometry(1.5, 0.12, 1.5), edgeGeometry = new THREE.BoxGeometry(1.6, 0.65, 0.12);
      const waterGeometry = new THREE.BoxGeometry(1.36, 0.52, 1.36), handleGeometry = new THREE.TorusGeometry(0.28, 0.055, 4, 12);
      for (let i = 0; i < 4; i++) {
        const x = 52.2, z = 80 + i * 3;
        const basin = new THREE.Mesh(basinGeometry, stone); basin.position.set(x, 0.06, z); group.add(basin);
        for (let side = 0; side < 4; side++) {
          const edge = new THREE.Mesh(edgeGeometry, stone); edge.rotation.y = side * Math.PI / 2;
          edge.position.set(x + Math.sin(side * Math.PI / 2) * 0.75, 0.35, z + Math.cos(side * Math.PI / 2) * 0.75); group.add(edge);
        }
        const water = new THREE.Mesh(waterGeometry, this.waterMaterial); water.position.set(x, 0.12, z); group.add(water); site.water.push(water);
        const handle = new THREE.Mesh(handleGeometry, wood); handle.position.set(x - 1.1, 0.95, z); group.add(handle); site.handles.push(handle);
        site.targets.push({ name: CHANNELS[i], role: 'gate', index: i, x: x - 1.1, z });
        this.label(group, CHANNELS[i], x, 1.8, z);
      }
      const gauge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.12), stone); gauge.position.set(49, 1.1, 80); group.add(gauge);
      site.needle = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.16), this.waterMaterial); group.add(site.needle);
      for (const fraction of [0.3, 0.8]) {
        const mark = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.035, 0.13), wood); mark.position.set(49, 0.5 + fraction * 1.2, 80); group.add(mark);
      }
      this.label(group, 'Pressure · between marks', 49, 2.3, 80);
    } else {
      site.targets.push(this.person(group, 'Leontios · Cloth merchant', 'merchant', 51.5, 157.5, 0x995942));
      site.targets.push(this.person(group, 'Menas · Young porter', 'porter', 47, 160.5, 0x537887));
      site.targets.push(this.person(group, 'Anna · Square sweeper', 'sweeper', 51.5, 163.5, 0x777347));
      const stall = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 1.2), wood); stall.position.set(53, 0.425, 156); group.add(stall);
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 0.6), new THREE.MeshLambertMaterial({ color: 0x7f4262 })); cloth.position.set(53, 0.1, 154.8); group.add(cloth);
      site.purse = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshLambertMaterial({ color: 0xb29552 })); site.purse.scale.set(1, 0.7, 1); site.purse.position.set(53.3, 0.17, 154.7); group.add(site.purse);
      site.targets.push({ name: 'Behind the stall · Purse', role: 'purse', x: 53, z: 154.8 });
      this.label(group, 'Inspect behind the stall', 53, 1.8, 154.8);
    }
    // Keep the road free: the water court sits beside the arches, while the
    // Forum scene occupies its eastern court, clear of the column and portico.
    const offset = id === 'aqueduct' ? -18 : -20;
    group.position.x = offset;
    // Anchor the whole activity to its landmark so a road move carries props,
    // people, interactions and collision together. Geometry above is local.
    const zOffset = SITES.find(s => s.id === id).area.y * 3 - (id === 'aqueduct' ? 72 : 144);
    group.position.z = zOffset;
    for (const target of site.targets) {
      target.x += offset; target.z += zOffset;
      if (target.npc) { target.npc.x = target.x; target.npc.z = target.z; }
    }
    if (id === 'aqueduct') {
      for (let i = 0; i < 4; i++) this.level.addCollider(52.2 + offset, 80 + i * 3 + zOffset, 1.6, 1.6, 0.7, id);
    } else this.level.addCollider(53 + offset, 156 + zOffset, 1.7, 1.2, 0.85, id);
    if (id === 'forumConstantine') {
      site.guard = this.person(group, 'Watchman', 'forum-watchman', 45.7, 160.5, 0x6d5940);
      site.spectators = [this.person(group, 'A neighbor', 'forum-neighbor', 49, 159, 0x776d54), this.person(group, 'A cloth buyer', 'forum-buyer', 49.5, 155, 0x61706c)];
      for (const person of site.spectators) {
        person.arms = [-1, 1].map(side => {
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.12), new THREE.MeshLambertMaterial({color:0x776d54}));
          arm.position.set(side * 0.28, 0.8, 0); person.figure.add(arm); return arm;
        });
      }
      for (const person of [site.guard, ...site.spectators]) { person.x += offset; person.z += zOffset; }
      site.people = [...site.targets.filter(t=>t.figure), site.guard, ...site.spectators];
      for (const person of site.people) person.home = {x:person.x,z:person.z};
    }
    site.beacon = makeBeacon(group);
    this.sites.set(id, site); return site;
  }
  /** Face the people and props of the scene on entry (main.js reads this). */
  get focus() {
    const t = this.site?.targets ?? [];
    return t.length ? { x: t.reduce((a, b) => a + b.x, 0) / t.length, z: t.reduce((a, b) => a + b.z, 0) / t.length } : null;
  }
  /** The next step, marked in gold. */
  goal() {
    const g = this.game, t = this.site.targets;
    if (g.done) return null;
    if (this.active.id === 'aqueduct') {
      // The easy pull first: the patron's fountain, until the pilgrim asks Eudokia or opens a city gate.
      if (!g.advice && g.filled.slice(0, 3).every(n => n === 0)) return this.site.keeper;
      return t.find(x => x.role === 'gate' && x.index < 3 && g.filled[x.index] < 18) ?? null;
    }
    const order = [['porter', 'Digit2'], ['sweeper', 'Digit3'], ['purse', 'Digit4']];
    const next = order.find(([, k]) => !g.seen.has(k));
    // The crowd's verdict first: Leontios is marked until you start hearing the witnesses.
    if (!g.seen.size) return t.find(x => x.role === 'merchant');
    const target = t.find(x => x.role === (next ? next[0] : 'merchant'));
    if (target?.role === 'purse') {
      const sx = 53 + this.site.group.position.x, sz = 156 + this.site.group.position.z, p = this.player.pos;
      if (p.z > sz - 0.8) return { ...target, x: sx + 2.5, z: p.x < sx + 1.8 ? Math.max(p.z, sz + 1.5) : sz - 1.2 };
    }
    return target;
  }
  updateBeacon(dt) {
    const b = this.site.beacon, goal = this.goal();
    b.visible = !!goal; if (!goal) return;
    const t = (this.beaconTime = (this.beaconTime ?? 0) + dt);
    b.position.set(goal.x - this.site.group.position.x, 0, goal.z - this.site.group.position.z);
    b.userData.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.12);
    b.userData.diamond.visible = Math.hypot(goal.x - this.player.pos.x, goal.z - this.player.pos.z) > 1.4;
    b.userData.diamond.position.y = 2.3 + Math.sin(t * 3) * 0.12; b.userData.diamond.rotation.y = t * 1.5;
  }
  start(def) { this.hud.clearResult();
    this.active = def; this.site = this.build(def.id);
    if (def.id === 'forumConstantine') {
      this.forumAftermath = null;
      for (const person of this.site.people) {
        this.poseForumPerson(this.site, person, person.home.x, person.home.z);
        person.figure.visible = person.label.visible = true; person.figure.rotation.set(0,0,0);
        person.label.userData.departed = false;
        for (const arm of person.arms ?? []) arm.rotation.set(0,0,0);
      }
    } this.keys = {}; this.player.clearKeys();
    this.game = { water: 64, filled: [0,0,0,0], selected: -1, time: 0, advice: false, done: null, seen: new Set(), asked: false };
    this.el.style.display = 'block'; this.el.querySelector('strong').textContent = def.id === 'aqueduct' ? 'THE WATER KEEPER' : 'THE PURSE IN THE SQUARE';
    this.hud.message(def.id === 'aqueduct' ? 'Fill the mill, hospital and homes, or fill the patron’s fountain first and take his praise (the homes may go short). Eudokia the keeper knows the gates.' : 'The merchant accuses Menas, and the crowd wants a verdict. Hear the witnesses and look behind the stall, then decide at Leontios: explain, or accuse.', 7000);
    if (this.site.purse) this.site.purse.visible = true;
    this.el.lastElementChild.textContent = def.id === 'aqueduct'
      ? 'WASD walk · E ask the keeper · hold Space at a gate · Q / Esc leave · R retry'
      : 'WASD walk · E hear / inspect · 1 / 2 decide at Leontios · Q / Esc leave · R retry';
    this.update(0);
  }
  inArea() {
    const area = SITES.find(site => site.id === this.active?.id)?.area;
    if (!area) return false;
    // Include the court and its road entrance, but release the activity once
    // the pilgrim walks onward to another part of the city.
    const margin = 8, cell = 3;
    return this.player.pos.x >= area.x * cell - margin
      && this.player.pos.x <= (area.x + area.w) * cell + margin
      && this.player.pos.z >= area.y * cell - margin
      && this.player.pos.z <= (area.y + area.h) * cell + margin;
  }
  nearest() {
    return this.site.targets.reduce((best, t) => {
      const distance = Math.hypot(this.player.pos.x-t.x, this.player.pos.z-t.z);
      return distance < 1.8 && (!best || distance < best.distance) ? { ...t, distance } : best;
    }, null);
  }
  key(e, down) {
    if (!this.active) return;
    e = asChoice(e);
    this.player.onKey(e, down);
    if (!this.inArea()) { this.close({ walkingAway: true }); return; }
    this.keys[e.code] = down;
    if (down && this.game && ['KeyW','KeyA','KeyS','KeyD','KeyE','Space','Digit1','Digit2','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) this.game.started = true;   // the clock waits for the first action
    if (['Space','KeyE','KeyF','KeyH','KeyQ','KeyR','Escape'].includes(e.code)) e.preventDefault();
    if (!down || e.repeat) return;
    if (e.code === 'KeyQ' || e.code === 'Escape') { this.close(); return; }
    if (e.code === 'KeyR') { this.start(this.active); return; }
    if (this.game.done) return;
    let target = this.nearest();
    // E speaks to the keeper even with a gate closer at hand.
    const keeper = this.site.keeper;
    if (e.code === 'KeyE' && keeper && Math.hypot(this.player.pos.x - keeper.x, this.player.pos.z - keeper.z) < 3.5) target = keeper;
    if (!target) {
      if (e.code === 'KeyE') this.hud.message('Nobody close enough. Walk to the gold marker.', 2200);
      if (e.code === 'Space' && this.active.id === 'aqueduct') this.hud.message('Stand at a gate (gold marker), then hold Space while the needle is in the band.', 2400);
      return;
    }
    if (this.active.id === 'aqueduct') {
      if (e.code === 'KeyE' && target.role === 'keeper') {
        this.game.advice = true; this.hud.message('Eudokia: “Open while the pressure sits between the marks. Each neighborhood needs eighteen measures.”', 6500);
      }
    } else if ((e.code === 'KeyF' || e.code === 'KeyH') && target.role !== 'merchant') {
      this.hud.message('Decide at Leontios the merchant: walk to him, then 1 or 2.', 2400);
    } else if (e.code === 'KeyE') {
      const index = ['merchant','porter','sweeper','purse'].indexOf(target.role);
      this.game.seen.add(`Digit${index+1}`); this.hud.message(TESTIMONY[index], 6500);
    } else if (target.role === 'merchant' && e.code === 'KeyF') this.finish('proud');
    else if (target.role === 'merchant' && e.code === 'KeyH') {
      if (['Digit2','Digit3','Digit4'].every(k=>this.game.seen.has(k))) { this.site.purse.visible = false; this.finish('humble'); }
      else { this.game.asked = true; this.hud.message('“I do not yet know.” Hear Menas and Anna and inspect behind the stall before explaining.', 6500); }
    }
  }
  update(dt) {
    if (!this.active) return;
    if (FEATURES[this.active.id] === false) { this.close(); return; }
    if (document.hidden) { this.keys = {}; this.player.clearKeys(); return; }
    this.player.update(dt);
    if (this.active.id === 'forumConstantine' && this.game.done) this.advanceForumAftermath(dt);
    if (!this.inArea()) { this.close({ walkingAway: true }); return; }
    for (const label of this.site.group.userData.labels) {
      const distance = Math.hypot(label.position.x + this.site.group.position.x - this.player.pos.x, label.position.z + this.site.group.position.z - this.player.pos.z);
      const scale = THREE.MathUtils.clamp(distance / 4, 0.2, 1);
      label.scale.set(2.4 * scale, 0.3 * scale, 1);
      label.visible = !label.userData.departed && distance > 1.3;
    }
    const g = this.game, target = this.nearest();
    if (this.active.id === 'aqueduct') {
      const pressure = (Math.sin(g.time * 1.8)+1)/2;
      if (!g.done) {
        if (g.started) g.time += dt;
        g.selected = target?.role === 'gate' ? target.index : -1;
        if (this.keys.Space && g.selected >= 0 && g.filled[g.selected] < 18) {
          const amount = Math.min(g.water, dt*4, (18-g.filled[g.selected])/0.55);
          g.water -= amount; g.filled[g.selected] = Math.min(18, g.filled[g.selected]+amount*(pressure>0.3&&pressure<0.8?1:g.advice?0.8:0.55));
        }
        if (g.selected === 3 && this.keys.Space && !g.fountainNoted && g.filled[3] > 0.5) { g.fountainNoted = true; this.hud.message('You are filling the patron’s fountain first. Fill it to 12 and he praises you, while the homes wait. Step away to fill the homes instead.', 5000); }
        if (g.filled[3] >= 12) this.finish('proud');
        else if (g.filled.slice(0,3).every(n=>n>=18)||g.water<=0.001||g.time>=140)
          this.finish(g.filled[3]>=12?'proud':g.filled.slice(0,3).every(n=>n>=18)?'humble':'unfinished');
      }
      this.site.water.forEach((mesh,i)=> { const height=g.filled[i]/18; mesh.scale.y=Math.max(0.001,height); mesh.position.y=0.12+0.26*height; this.site.handles[i].rotation.z=g.selected===i&&this.keys.Space?g.time*2:0; });
      this.site.needle.position.set(49, 0.5+pressure*1.2, 80);
      // The needle stands at the far end of the court; the gauge rides in the HUD too.
      const inBand = pressure > 0.3 && pressure < 0.8, at = Math.round(pressure * 10);
      const gauge = Array.from({ length: 11 }, (_, i) => (i === at ? '◆' : i >= 3 && i <= 8 ? '═' : '─')).join('');
      const filling = g.selected >= 0 && this.keys.Space && !g.done ? (inBand ? ' · FLOWING WELL' : ' · wasting water: wait for the band') : '';
      this.statusEl.innerHTML = `Pressure <span style="color:${inBand ? '#9fd18b' : '#e07a5f'}">${gauge}</span> ${inBand ? 'in the band' : 'out of the band'}${filling}<br>Reservoir ${Math.ceil(g.water)} · supplied ${g.filled.slice(0,3).filter(n=>n>=18).length}/3 (${g.filled.slice(0,3).map(n=>Math.floor(n)).join(' · ')} of 18) · patron’s fountain ${Math.floor(g.filled[3])}/12 · ${Math.max(0, Math.ceil(140 - g.time))}s`;
    } else this.statusEl.textContent = `${g.seen.size}/4 accounts inspected · ${g.asked?'You asked for time to listen':'The crowd wants a quick answer'}`;
    this.hud.showPrompt(g.done ? `${g.done.toUpperCase()} · R retry · Q / Esc return to the road` : target ? this.active.id==='aqueduct' ? target.role==='keeper'?'E · Ask Eudokia for advice':target.index===3?'Patron’s fountain · Hold Space to fill it first and win his praise (the homes may go short)':`${target.name} · Hold Space to open gate` : target.role==='merchant'?`E hear merchant · [1] Explain and return the purse · [2] Accuse Menas${g.seen.size<4?` · ${4-g.seen.size} account${g.seen.size===3?'':'s'} still unheard`:''}`:g.seen.has(`Digit${['merchant','porter','sweeper','purse'].indexOf(target.role)+1}`)?`${target.name.split(' ·')[0]} has been heard · ${this.idlePrompt()}`:`E · ${target.role==='purse'?'Inspect':'Hear'} ${target.name}` : this.idlePrompt());
    this.updateBeacon(dt);
  }
  idlePrompt() {
    const g = this.game;
    if (this.active.id === 'aqueduct') {
      const next = this.goal();
      if (next?.role === 'keeper') return 'Walk to Eudokia the water keeper (gold marker) and ask how the gates work';
      if (next?.index === 3) return 'The patron’s fountain (gold marker): hold Space at its gate to fill it first and win his praise · or ask Eudokia the keeper (E) how to serve the city';
      return next ? `Next: the ${next.name} gate (gold marker). Hold Space while the needle sits between the marks` : '';
    }
    const next = this.goal();
    if (next?.role === 'merchant' && !g.seen.size) return 'Leontios the merchant wants a verdict now (gold marker): 2 accuses Menas · or hear the witnesses first';
    if (next?.role === 'merchant') return 'Every account is in: go back to Leontios the merchant (gold marker) and decide';
    return next ? `Next: ${next.role === 'purse' ? 'look behind the stall' : `hear ${next.name.split(' ·')[0]}`} (gold marker), before anyone decides` : '';
  }
  poseForumPerson(site, person, x, z) {
    person.x=x; person.z=z;
    person.figure.position.set(x-site.group.position.x,0,z-site.group.position.z);
    person.label.position.set(x-site.group.position.x,1.9,z-site.group.position.z);
    person.npc.x=x; person.npc.z=z;
  }
  advanceForumAftermath(dt) {
    const aftermath=this.forumAftermath; if (!aftermath || aftermath.time>=18) return;
    const {site,outcome}=aftermath;
    aftermath.time=Math.min(18,aftermath.time+dt);
    const t=aftermath.time;
    const merchant=site.targets.find(p=>p.role==='merchant'), porter=site.targets.find(p=>p.role==='porter'), sweeper=site.targets.find(p=>p.role==='sweeper');
    const bow=Math.sin(Math.min(1,t/2)*Math.PI)*0.28;
    if(outcome==='proud') {
      const distance=Math.min(20,t*1.4);
      for(const [person,lag] of [[porter,0],[site.guard,1.3]]) {
        this.poseForumPerson(site,person,porter.home.x+distance-lag,porter.home.z);
        person.figure.rotation.set(0,-Math.PI/2,Math.sin(t*7)*0.025);
        person.figure.visible=person.label.visible=person.x<44.5;
        person.label.userData.departed=!person.figure.visible;
      }
      for(const person of site.spectators) {
        person.arms.forEach((arm,i)=>arm.rotation.set(t<3?-0.9:0,0,t<3?(i?1:-1)*(0.55+Math.sin(t*12)*0.2):0));
      }
      merchant.figure.rotation.x=-bow;
    } else {
      const progress=Math.min(1,t/2);
      merchant.figure.rotation.x=bow;
      porter.figure.rotation.x=bow*0.5;
      this.poseForumPerson(site,sweeper,sweeper.home.x-progress*0.7,sweeper.home.z-progress*0.8);
      sweeper.figure.rotation.x=bow*0.5;
      for(const person of site.spectators) person.figure.rotation.x=bow*0.4;
    }
  }
  updateAftermath(dt) {
    if(this.forumAftermath && !(this.active?.id==='forumConstantine'&&this.game.done)) this.advanceForumAftermath(dt);
  }
  finish(outcome) {
    if (this.game.done) return;
    if(this.active.id==='forumConstantine') this.forumAftermath={site:this.site,outcome,time:0};
    this.game.done = outcome; this.keys = {}; this.player.clearKeys();
    const key=`activity:${this.active.id}`, reward=outcome!=='unfinished'&&!this.branch.flags[key];
    const kept = reward ? grantKeepsake(this.branch.inventory, this.active.id, outcome) : null;
    if (reward) { this.branch.setFlag(key,outcome); if(outcome==='humble')this.branch.addGrace(3);else this.branch.addPride(4);this.branch.save();this.onResult(); }
    const text = this.active.id==='aqueduct' ? outcome==='humble'?'Water reaches the mill, hospital and homes. Eudokia nods.':outcome==='proud'?`The patron praises his fountain and your name is spoken in the square. Still short of water: ${['mill','hospital','homes'].filter((_,i)=>this.game.filled[i]<18).join(', ')}.`:(this.game.time>=140?`The day's water time ran out with ${this.game.filled.slice(0,3).filter(n=>n>=18).length} of 3 supplied (still short: ${['mill','hospital','homes'].filter((_,i)=>this.game.filled[i]<18).join(', ')}). Try again.`:'The reservoir ran short. Ask the keeper and try again.') : outcome==='humble'?'You return the purse and explain the accident. Leontios apologizes; Menas is cleared and Anna is heard.':'The crowd applauds your certainty. Menas is led away protesting, and the purse still lies behind the stall where no one looked.';
    this.hud.message(`${text} ${outcome==='unfinished'?'Meters unchanged.':reward?outcome==='humble'?'(+3 grace)':'(+4 pride)':`Practice: meters unchanged (your first finish here was ${this.branch.flags[key]}).`}${kept ? ` Added to your satchel: ${kept}.` : ''}`, 7500);
    this.hud.pinResult(`${text} ${outcome==='unfinished'?'Meters unchanged.':reward?outcome==='humble'?'(+3 grace)':'(+4 pride)':`Practice: meters unchanged (your first finish here was ${this.branch.flags[key]}).`}${kept ? ` Added to your satchel: ${kept}.` : ''}`);
  }
  close({ walkingAway = false } = {}) { this.hud.clearResult();
    const place = this.room, unfinished = this.game && !this.game.done;
    this.keys = {};
    if (!walkingAway) this.player.clearKeys();
    this.active = null; this.el.style.display = 'none'; this.hud.hidePrompt();
    // Walking out ends the activity: say so, rather than ending in silence.
    if (walkingAway) this.hud.message(unfinished ? `You walk out of ${place ?? 'the court'} with the work unfinished. Its sign by the road starts it again.` : '', unfinished ? 4500 : 0);
    this.leave({ walkingAway });
  }
  snapshot() { if(!this.active)return null;const g=this.game;return {id:this.active.id,outcome:g.done,water:g.water,filled:[...g.filled],time:g.time,evidence:[...g.seen]}; }
}

const ROOMS = { aqueduct: 'The Aqueduct of Valens', forumConstantine: 'The Forum of Constantine' };
export default class extends LocationActivities { get room() { return ROOMS[this.active?.id]; } }
