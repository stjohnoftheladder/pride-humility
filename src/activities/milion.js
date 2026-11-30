import * as THREE from 'three';
import { SiteActivity, makeLabel, makePerson } from './siteKit.js';

export const ROOM = 'The Milion';
const BOARD = { x: 63, z: 318 };
const PORTER = { x: 68, z: 317 };
// Board arms, in turning order. The pointer starts north.
const ARMS = [
  { name: 'north', carving: 'carved horses', route: [[57, 318], [55, 304]] },
  { name: 'west', carving: 'carved dome', route: [[57, 318], [53.5, 311.5]] },
  { name: 'south', carving: 'worn smooth', route: [[57, 318], [55, 334]] },
  { name: 'east', carving: 'carved gate', route: [[63, 320.3], [70, 319.6], [76, 320]] },
];
const TRAVELERS = [
  { name: 'Pilgrim from Nicaea', seeks: 'the Great Church', arm: 1, color: 0x7a5a3a },
  { name: 'Cappadocian groom', seeks: 'the races', arm: 0, color: 0x3f6b4f },
  { name: 'Widow from Chios', seeks: 'the grain ships', arm: 2, color: 0x6a4d6e },
];
const SPEED = 2.6;

export default class Milion extends SiteActivity {
  constructor(options) {
    super(options, { room: ROOM, title: 'MILE ZERO', center: BOARD, radius: 13, timeLimit: 120,
      controls: 'WASD walk · E turn the board / ask · Space point the way · 2 wave them on as if you knew · Q / Esc leave · R retry' });
  }
  build(group) {
    this.group = group;
    const stone = this.level.mat.get('stone_wall'), gold = this.level.mat.get('gold');
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.85, 10), stone);
    pedestal.position.set(BOARD.x, 0.425, BOARD.z);
    this.board = new THREE.Group(); this.board.position.set(BOARD.x, 0.9, BOARD.z);
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 20), stone);
    const pointer = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 4).rotateX(-Math.PI / 2), gold);
    pointer.position.set(0, 0.12, -0.35); this.board.add(disk, pointer);
    const armGeometry = new THREE.BoxGeometry(0.22, 0.06, 0.6);
    ARMS.forEach((arm, i) => {
      const a = i * Math.PI / 2, mesh = new THREE.Mesh(armGeometry, stone);
      mesh.position.set(BOARD.x - Math.sin(a) * 0.95, 0.9, BOARD.z - Math.cos(a) * 0.95); mesh.rotation.y = a; group.add(mesh);
      makeLabel(group, arm.carving, BOARD.x - Math.sin(a) * 1.35, 1.25 + (i % 2) * 0.25, BOARD.z - Math.cos(a) * 1.35);
    });
    group.add(pedestal, this.board);
    this.level.addCollider(BOARD.x, BOARD.z, 0.9, 0.9, 1, 'milion');
    this.porter = makePerson(this.level, group, { id: 'milion-porter', name: 'Zosimos · Local porter', ...PORTER, color: 0x537887 });
    this.level.npcs.push({ id: this.porter.id, name: this.porter.name, role: 'worker', ...PORTER });
    this.walkers = TRAVELERS.map((t, i) => makePerson(this.level, group, { id: `milion-traveler-${i}`, name: `Seeks ${t.seeks}`, x: 0, z: 0, color: t.color }));
  }
  reset() {
    this.porter.figure.rotation.set(0,0,0);
    const travelers = TRAVELERS.map((t, i) => ({ ...t, state: 'waiting', x: 61.6 - i * 1.1, z: 319.4 + i * 0.7, path: null, asked: false, pause: 0 }));
    return { pointer: 0, shown: 0, current: 0, travelers, thanks: null };
  }
  intro() { return 'Three travelers ask the way at mile zero, and the square is watching. Wave one on as if you knew the city by heart (2 at the board) and they admire the sure guide; or turn the board until its pointer matches what they seek, then point (Space).'; }
  timeoutText() { return 'The square empties before every traveler finds the way. Try again.'; }
  traveler() { return this.game.travelers[this.game.current] ?? null; }
  /** The worn arm has no carving to read: that traveler needs someone who knows. */
  unsure() { const t = this.traveler(); return t?.state === 'waiting' && t.arm === 2 && !t.asked; }
  goal() {
    const t = this.traveler();
    if (!t || t.state !== 'waiting') return null;
    return !t.asked ? PORTER : BOARD;
  }
  arrived() { return this.game.travelers.filter(t => t.reached || ['arrived', 'thanking', 'thanked'].includes(t.state)).length; }
  /** The square's clock waits until you first use the board or ask Zosimos. */
  holdClock() { return !this.game.started; }
  near() { return this.nearest(2.4, [{ role: 'board', ...BOARD }, { role: 'porter', ...PORTER }]); }
  act(code) {
    const g = this.game, t = this.near(), traveler = this.traveler();
    if (!t) { if (code === 'Space') this.hud.message('Walk back to the route board (gold marker) to point the way.', 2200); return; }
    if (code === 'KeyE' || code === 'Space') g.started = true;
    if (t.role === 'porter' && code === 'KeyE') {
      if (!traveler || traveler.state !== 'waiting') { this.hud.message('Zosimos: “Wait for the next traveler to step up.”', 3500); return; }
      traveler.asked = true;
      this.hud.message(`Zosimos: “${traveler.seeks[0].toUpperCase()}${traveler.seeks.slice(1)}? Turn the pointer ${ARMS[traveler.arm].name}${traveler.arm === 2 ? ', down the road to the sea walls. That arm wore smooth years ago' : ''}.”`, 6500);
    } else if (t.role === 'board' && code === 'KeyE') {
      g.pointer = (g.pointer + 1) % 4;
    } else if (t.role === 'board' && code === 'KeyF' && traveler?.state === 'waiting') {
      // Pride: answer at once, without the board or Zosimos, to look like the one who knows.
      traveler.chosen = g.pointer; traveler.state = 'guessed'; traveler.path = ARMS[g.pointer].route.map(([x, z]) => ({ x, z })); g.current++;
      this.audio?._t(523, 0.3, 'triangle', 0.08); this.audio?._t(784, 0.4, 'triangle', 0.07, 0.1);
      this.hud.message(`You wave ${traveler.name} ${ARMS[g.pointer].name} without a glance at the board. People in the square nod at the sure guide.`, 4000);
    } else if (t.role === 'board' && code === 'Space' && traveler?.state === 'waiting') {
      const right = g.pointer === traveler.arm, route = ARMS[g.pointer].route.map(([x, z]) => ({ x, z }));
      // A confident guess at the worn arm sends the traveler off for good.
      const guessed = traveler.arm === 2 && !traveler.asked;
      // The first time, say plainly that this is a guess; a second Space points anyway.
      if (guessed && !traveler.warned) {
        traveler.warned = true;
        this.hud.message(`You do not know where ${traveler.seeks} lie, and no carving says. Ask Zosimos the porter (gold marker), or press Space again (or 2) to point anyway, as if you knew.`, 6500);
        return;
      }
      traveler.chosen = g.pointer;
      if (right || guessed) {
        traveler.state = guessed ? 'guessed' : 'walking'; traveler.path = route; g.current++;
        if (!guessed) this.hud.message(`You point ${traveler.name} toward the ${ARMS[g.pointer].carving}. Off they go.`, 2500);
      }
      else {
        // A wrong turn walks out, stops short, and retraces its steps.
        const out = route.slice(0, -1);
        this.hud.message(`${traveler.name} sets off toward the ${ARMS[g.pointer].carving}… that is not where ${traveler.seeks} lie. Watch: he will come back to ask again.`, 4500);
        Object.assign(traveler, { state: 'astray', returning: false, path: out, back: [...out].reverse().slice(1).concat({ x: traveler.x, z: traveler.z }) });
      }
    }
  }
  move(t, dt) {
    const to = t.path[0]; if (!to) return true;
    const d = Math.hypot(to.x - t.x, to.z - t.z), step = SPEED * dt;
    if (d <= step) { t.x = to.x; t.z = to.z; t.path.shift(); return !t.path.length; }
    t.x += (to.x - t.x) / d * step; t.z += (to.z - t.z) / d * step; t.facing = Math.atan2(to.x - t.x, to.z - t.z);
    return false;
  }
  tick(dt) {
    const g = this.game;
    if(g.done)this.aftermath(dt);
    if (!g.done) {
      g.travelers.forEach((t, i) => {
        if (t.state === 'waiting' && i > g.current) {
          // Queue shuffles forward when the one ahead leaves.
          const slot = { x: 61.6 - (i - g.current) * 1.1, z: 319.4 + (i - g.current) * 0.7 };
          t.path = [slot]; this.move(t, dt);
        } else if (t.state === 'waiting' && i === g.current && Math.hypot(t.x - 61.6, t.z - 319.4) > 0.05) {
          t.path = [{ x: 61.6, z: 319.4 }]; this.move(t, dt);
        } else if (t.state === 'walking' || t.state === 'guessed') {
          if (this.move(t, dt)) {
            if (t.state === 'guessed') {
              t.state = 'gone';
              this.finish('proud', t.chosen === t.arm
                ? `${t.name} sets off ${ARMS[t.chosen].name} on your word, the right way this time, by luck. The square admired a guide who never asked.`
                : `${t.name} sets off ${ARMS[t.chosen].name} on your word, the wrong road for ${t.seeks}. The square admired your sure answer; Zosimos shakes his head.`);
            }
            else {
              t.state = 'arrived'; t.reached = true;
              this.hud.message(`${t.name} reaches ${t.seeks}. ${this.arrived()} of ${TRAVELERS.length} on their way.`, 3500);
              this.audio?._t(660, 0.12, 'triangle', 0.06); this.audio?._t(880, 0.16, 'triangle', 0.05, 0.08);
              if (this.arrived() === TRAVELERS.length) {
                // Someone comes back to thank the porter before the moment closes.
                const first = g.travelers[0]; first.state = 'thanking'; first.path = [{ x: 57, z: 318 }, { x: 63, z: 320.3 }, { x: PORTER.x - 0.9, z: PORTER.z + 0.4 }];
                first.x = ARMS[first.arm].route.at(-1)[0]; first.z = ARMS[first.arm].route.at(-1)[1];
              }
            }
          }
        } else if (t.state === 'astray') {
          if (t.pause > 0) { t.pause -= dt; t.facing = (t.facing ?? 0) + dt * 4; if (t.pause <= 0) t.path = [...t.back]; }
          else if (this.move(t, dt)) {
            if (!t.returning) { t.returning = true; t.pause = 1.2; }
            else { t.state = 'waiting'; t.returning = false; this.hud.message(`${t.name} comes back, unsure. Check the carving and correct your directions.`, 4500); }
          }
        } else if (t.state === 'thanking' && this.move(t, dt)) {
          t.state = 'thanked';
          this.finish('humble', `${t.name} returns to thank Zosimos. All three travelers found their way, and you learned the worn arm from someone who knew.`);
        }
      });
    }
    let delta = g.pointer - g.shown; if (delta < 0) delta += 4;
    g.shown = delta < 0.02 ? g.pointer : (g.shown + Math.min(delta, dt * 5)) % 4;
    this.board.rotation.y = g.shown * Math.PI / 2;
    g.travelers.forEach((t, i) => {
      const fig = this.walkers[i].figure;
      fig.visible = !['arrived', 'gone'].includes(t.state);
      fig.position.set(t.x, 0, t.z); fig.rotation.y = t.facing ?? 0;
    });
  }
  aftermath(dt) {
    const g=this.game;if((g.aftermath??0)>=10)return;
    g.aftermath=Math.min(10,(g.aftermath??0)+dt);const t=g.aftermath;
    this.porter.figure.rotation.y=g.done==='proud'&&t<3?Math.sin(t*7)*0.25:0;
    g.travelers.forEach((traveler,i)=>{
      if(['arrived','gone'].includes(traveler.state))return;
      if(g.done==='humble'&&t<2){this.walkers[i].figure.rotation.x=Math.sin(t*Math.PI/2)*0.16;return;}
      traveler.x-=dt*1.8;traveler.z+=dt*0.6;traveler.facing=-Math.PI/2;
      const figure=this.walkers[i].figure;figure.position.set(traveler.x,0,traveler.z);figure.rotation.set(0,traveler.facing,0);
      if(t>=8){traveler.state='gone';figure.visible=false;}
    });
  }
  status() {
    const g = this.game, t = this.traveler();
    return `Travelers on their way ${this.arrived()}/${TRAVELERS.length} · pointer ${ARMS[g.pointer].name} (${ARMS[g.pointer].carving})${t ? ` · ${t.name} seeks ${t.seeks}` : ''} · ${Math.max(0, Math.ceil(120 - g.time))}s`;
  }
  prompt() {
    const t = this.near(), traveler = this.traveler();
    if (!t) return this.unsure() ? 'This one is not carved on the board: ask Zosimos the porter (gold marker)' : 'Walk to the route board (gold marker) · Zosimos the porter knows the city';
    if (t.role === 'porter') return 'E · ask Zosimos the way';
    if (!traveler) return 'All three travelers are on their way';
    if (traveler.state !== 'waiting') return `${traveler.name} is walking…`;
    const hint = this.unsure() ? ' · not sure? ask Zosimos (gold marker)' : '';
    return `[2] Wave ${traveler.name} on as if you knew · E turn the pointer · Space point toward the ${ARMS[this.game.pointer].carving}${hint}`;
  }
  snapshot() {
    if (!this.active) return null; const g = this.game;
    return { id: 'milion', outcome: g.done, pointer: g.pointer, current: g.current, arrived: this.arrived(), travelers: g.travelers.map(t => ({ state: t.state, asked: t.asked, x: t.x, z: t.z })), time: g.time };
  }
}
