// Saint John of Stoudios: the scriptorium. Copy the exemplar with timed
// strokes. When the quill catches and blots, the ink is wet for a short time:
// hide the blot under gilding (pride) or show Brother Ioannikios and lift it
// as he teaches (humility). The repair stays visible on the finished page.
import * as THREE from 'three';
import { SiteActivity } from './siteKit.js';

const STROKES = [
  [40, 40, 216, 40], [216, 40, 216, 280], [216, 280, 40, 280], [40, 280, 40, 40],
  [128, 70, 128, 250], [70, 150, 186, 150], [82, 100, 174, 200], [174, 100, 82, 200],
];
const SLIP = 4;            // the vellum is rough here: the quill catches on this stroke
const BEAT = 1.2, WET = 18;
const DESK = { x: 66, z: 195 };

/** Where in the pulse the pilgrim is: 1 is the ring closing on the stroke. */
export function strokePhase(time) { return (time % BEAT) / BEAT; }
export function onStroke(time) { const p = strokePhase(time); return p >= 0.76 || p <= 0.1; }

export class StoudiosActivity extends SiteActivity {
  clock = false;
  listPeople = true;
  title = 'THE SCRIPTORIUM';
  room = 'Saint John of Stoudios';
  controls = 'WASD walk · Space lay a stroke as the ring closes · E ask / present · 2 gild over · Q / Esc leave · R retry';
  intro = 'Copy the exemplar onto the page. Lay each stroke as the ring closes on its start. Brother Ioannikios praises a flawless page; if your quill slips, a little gold over the blot (2) and nobody will know.';
  area = { minX: 54, maxX: 77, minZ: 182, maxZ: 208 };
  build(group) {
    const wood = this.level.mat.get('wood_floor');
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1, 1), wood); desk.position.set(DESK.x, 0.5, DESK.z); group.add(desk);
    this.level.addCollider(DESK.x, DESK.z, 1.6, 1, 1, 'stoudios');
    this.canvas = document.createElement('canvas'); this.canvas.width = 256; this.canvas.height = 320;
    this.ink = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    const page = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1), new THREE.MeshBasicMaterial({ map: this.texture }));
    page.rotation.x = -Math.PI / 3; page.position.set(DESK.x, 1.25, DESK.z + 0.1); group.add(page);
    this.page = page;
    // the exemplar: the same pattern, finished, on its own stand
    const ex = document.createElement('canvas'); ex.width = 256; ex.height = 320;
    const c = ex.getContext('2d'); c.fillStyle = '#e8dcb8'; c.fillRect(0, 0, 256, 320);
    c.strokeStyle = '#2a1b10'; c.lineWidth = 7; c.lineCap = 'round';
    for (const [x0, y0, x1, y1] of STROKES) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), wood); stand.position.set(63.5, 0.7, 193.2); group.add(stand);
    const exemplar = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.88), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(ex) }));
    exemplar.position.set(63.5, 1.75, 193.25); group.add(exemplar);
    this.label(group, 'Exemplar', 63.5, 2.45, 193.2);
    this.label(group, 'Your page', DESK.x, 2.1, DESK.z);
    this.site.targets.push({ name: 'Your page', role: 'desk', x: DESK.x, z: DESK.z + 1.5 });
    this.site.targets.push({ ...this.person(this.site.group, 'Brother Ioannikios · Elder scribe', 'elder', 69.5, 192, 0x3f3a33), role: 'elder', range: 2.5 });
    const elder=this.site.targets.find(t=>t.role==='elder');
    this.elderArms=[-1,1].map(side=>{
      const pivot=new THREE.Group();pivot.position.set(side*0.24,1,0);
      const arm=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.7,0.12),new THREE.MeshLambertMaterial({color:0x3f3a33}));arm.position.y=0.35;pivot.add(arm);elder.figure.add(pivot);return pivot;
    });
  }
  reset() {
    const elder=this.site.targets.find(t=>t.role==='elder');
    this.place(elder,69.5,192); elder.figure.rotation.set(0,0,0);
    this.elderArms.forEach(arm=>arm.rotation.set(0,0,Math.PI));
    this.page.position.set(DESK.x,1.25,DESK.z+0.1);this.page.rotation.set(-Math.PI/3,0,0);
    return { time: 0, stroke: 0, laid: [], wobbles: 0, blot: null, revealed: false, repaired: false, hidden: false, page: [] };
  }
  aftermath(dt) {
    const g=this.game;if((g.aftermath??0)>=6)return;
    g.aftermath=Math.min(6,(g.aftermath??0)+dt);const t=g.aftermath;
    const elder=this.site.targets.find(p=>p.role==='elder');
    const walk=Math.min(1,t/2);
    this.place(elder,69.5-2.5*walk,192+2*walk);
    if(g.done==='unfinished') {
      elder.figure.rotation.y=t<3?Math.sin(t*6)*0.2:0;
      return;
    }
    const lift=Math.min(1,Math.max(0,t-2)/1.5);
    this.elderArms.forEach((arm,i)=>arm.rotation.set(lift*0.5,0,Math.PI*(1-lift)+(i?-0.25:0.5)*lift));
    this.page.position.set(DESK.x+0.6*lift,1.25+(g.done==='proud'?0.8:0.35)*lift,DESK.z+0.1-0.7*lift);
    this.page.rotation.x=-Math.PI/3+(Math.PI/3)*lift;
    elder.figure.rotation.x=Math.sin(lift*Math.PI)*0.15;
    if(g.done==='humble'&&t>4){const keep=Math.min(1,(t-4)/2);this.page.position.x-=keep*2;this.page.position.y-=keep*0.35;this.page.rotation.x=-Math.PI/2*keep;}
  }
  /** Face the desk and the elder on entry. */
  get focus() { return { x: 67, z: 194 }; }
  goal() {
    const g = this.game, t = this.site.targets;
    if (g.blot?.wet && !g.revealed) return t.find((x) => x.role === 'desk');   // gild it where you sit; the elder is a walk away
    if (g.stroke >= STROKES.length) return t.find((x) => x.role === 'elder');
    return t.find((x) => x.role === 'desk');
  }
  act(code, target) {
    const g = this.game;
    if (code === 'Space' && target?.role !== 'desk') this.hud.message('Stand at your page (gold marker) to write.', 2000);
    if (target?.role === 'desk' && code === 'Space') this.layStroke();
    else if (code === 'KeyF' && !(g.blot?.wet && !g.revealed)) this.hud.message(g.hidden ? 'The blot is already under gold.' : 'Nothing to hide yet. If the quill slips, 2 at the page gilds over the blot.', 2600);
    else if (target?.role === 'desk' && code === 'KeyH' && g.blot?.wet && !g.revealed) {
      // 1 at the page: call the elder over rather than racing the ink to him.
      g.revealed = true;
      this.hud.message('Ioannikios comes to your desk: “Good that you showed me while it is wet. Tilt the knife, lift the ink, then lay the stroke again: Space.”', 8000);
    } else if (target?.role === 'desk' && code === 'KeyF' && g.blot?.wet && !g.revealed) {
      g.hidden = true; g.blot.wet = false; g.blot.gilded = true; g.laid.push(SLIP); g.stroke++; this.audio?._t(880, 0.15, 'triangle', 0.06);
      this.hud.message('You paint a gold flourish over the blot. From a step away the page looks flawless.', 5000);
    } else if (target?.role === 'elder' && code === 'KeyE') {
      if (g.blot?.wet && !g.revealed) {
        g.revealed = true;
        this.hud.message('Ioannikios: “Good that you showed me while it is wet. Tilt the knife, lift the ink, then lay the stroke again: Space at the page.” He keeps the ink wet while you walk back.', 8000);
      } else if (g.stroke >= STROKES.length) {
        if (g.hidden) { this.audio?._t(523, 0.3, 'triangle', 0.08); this.audio?._t(784, 0.4, 'triangle', 0.07, 0.1); }
        this.finish(g.hidden ? 'proud' : 'humble');
      }
      else this.hud.message('Ioannikios: “Watch the ring, not your hand. Lay the stroke as it closes.”', 4500);
    }
  }
  layStroke() {
    const g = this.game;
    if (g.stroke >= STROKES.length) { this.hud.message('The page is finished. Present it to Brother Ioannikios.', 3500); return; }
    if (g.blot?.wet) {
      if (!g.revealed) { this.hud.message('The blot is still wet. Scraping alone could tear the vellum.', 3500); return; }
      g.blot.wet = false; g.blot.repaired = true; g.repaired = true; g.laid.push(SLIP); g.stroke++;
      this.audio?._noise(0.2, 0.06, 2400);
      this.hud.message('The ink lifts. A pale, scraped patch remains under the new stroke.', 4500);
      return;
    }
    if (g.stroke === SLIP && !g.blot) {
      g.blot = { wet: true, left: WET, x: 128, y: 160 };
      this.audio?._t(150, 0.2, 'sawtooth', 0.08, 0, -60);
      this.hud.message('The quill catches on rough vellum and a blot spreads, glistening. The ink is still wet.', 6000);
      return;
    }
    if (onStroke(g.time)) { g.laid.push(g.stroke); g.stroke++; g.call = { text: 'Clean stroke', at: g.time }; this.audio?._t(440 + g.stroke * 30, 0.08, 'triangle', 0.06); }
    else {
      g.wobbles++; g.page.push({ stroke: g.stroke, wobble: g.time }); this.audio?._t(200, 0.08, 'square', 0.04);
      g.call = { text: strokePhase(g.time) < 0.5 ? 'Too late: it wavers' : 'Too early: it wavers', at: g.time };
    }
  }
  tick(dt) {
    const g = this.game;
    if (g.done) { this.aftermath(dt); this.draw(); return; }
    g.time += dt;
    if (g.blot?.wet) {
      if (!g.revealed) g.blot.left -= dt;   // once Ioannikios has seen it, he holds the page wet for you
      if (g.blot.left <= 0) { g.blot.wet = false; g.blot.dried = true; this.draw(); this.finish('unfinished'); return; }
    }
    this.draw();
  }
  draw() {
    const g = this.game, c = this.ink;
    c.fillStyle = '#e8dcb8'; c.fillRect(0, 0, 256, 320);
    c.lineCap = 'round';
    // faint guide of what remains
    c.strokeStyle = '#b9a98266'; c.lineWidth = 2;
    for (let i = g.stroke; i < STROKES.length; i++) { const [x0, y0, x1, y1] = STROKES[i]; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    if (g.blot?.repaired) { c.fillStyle = '#f4ecd4'; c.fillRect(g.blot.x - 26, g.blot.y - 34, 52, 68); }
    for (const w of g.page.slice(-3)) {
      const [x0, y0, x1, y1] = STROKES[w.stroke]; c.strokeStyle = '#5a463488'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0);
      c.quadraticCurveTo((x0 + x1) / 2 + Math.sin(w.wobble * 9) * 18, (y0 + y1) / 2 + Math.cos(w.wobble * 7) * 18, x1, y1); c.stroke();
    }
    for (const i of g.laid) {
      const [x0, y0, x1, y1] = STROKES[i];
      c.strokeStyle = i === SLIP && g.blot?.repaired ? '#4a2c1a' : '#2a1b10'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    }
    if (g.blot && !g.blot.repaired) {
      c.fillStyle = g.blot.gilded ? '#c9a23a' : g.blot.wet ? '#0a0604' : '#2b231c';
      c.beginPath(); c.ellipse(g.blot.x, g.blot.y, 22, 16, 0.4, 0, Math.PI * 2); c.fill();
      if (g.blot.wet) { c.fillStyle = `rgba(255,255,255,${0.15 + 0.35 * g.blot.left / WET})`; c.beginPath(); c.ellipse(g.blot.x - 6, g.blot.y - 5, 7, 4, 0.4, 0, Math.PI * 2); c.fill(); }
    }
    if (!g.done && g.stroke < STROKES.length && !g.blot?.wet) {
      const [x0, y0] = STROKES[g.stroke], p = strokePhase(g.time);
      c.strokeStyle = onStroke(g.time) ? '#d4a017' : '#7a2a1a'; c.lineWidth = onStroke(g.time) ? 7 : 4;
      c.beginPath(); c.arc(x0, y0, 8 + 60 * (1 - p), 0, Math.PI * 2); c.stroke();
    }
    this.texture.needsUpdate = true;
  }
  status() {
    const g = this.game;
    if(g.done)return g.done==='proud'?'Ioannikios raises the gilded page for the brothers':g.done==='humble'?'Ioannikios examines the repair and keeps your page':'Ioannikios examines the spoiled sheet';
    const blot = g.blot?.wet ? ` · Wet blot: ${Math.ceil(g.blot.left)}s before it dries` : g.blot?.repaired ? ' · Repaired' : g.blot?.gilded ? ' · Gilded over' : '';
    // The ring on the page, repeated in the HUD so it can be read at any angle.
    let ring = '';
    if (!g.done && g.stroke < STROKES.length && !g.blot?.wet && this.nearest()?.role === 'desk') {
      const p = strokePhase(g.time), fill = Math.round(p * 10), now = onStroke(g.time);
      ring = ` · Quill ${'●'.repeat(Math.min(10, fill))}${'○'.repeat(Math.max(0, 10 - fill))} ${now ? 'NOW' : ''}`;
    }
    if (!ring && !g.done && g.stroke < STROKES.length && !g.blot?.wet && g.stroke > 0) ring = ' · Step back to your page (gold marker) to keep writing';
    const call = g.call && g.time - g.call.at < 1 ? ` · ${g.call.text}` : '';
    return `Strokes ${Math.min(g.stroke, STROKES.length)}/${STROKES.length} · wavering ${g.wobbles}${blot}${ring}${call}`;
  }
  prompt(target) {
    const g = this.game;
    if (!target) return g.blot?.wet && !g.revealed ? 'The blot is wet: gild over it at your page (gold marker, 2) · or show Brother Ioannikios' : g.stroke >= STROKES.length ? 'Present the page to Brother Ioannikios (gold marker)' : 'Walk to your page at the gold marker';
    if (target.role === 'desk') {
      if (g.blot?.wet) return g.revealed ? 'Space · Lift the wet ink and lay the stroke again' : '[2] Gild over the blot · [1] Call Brother Ioannikios to see it';
      return g.stroke >= STROKES.length ? 'The page is finished · present it to Brother Ioannikios' : 'Space · Lay the stroke as the ring closes';
    }
    if (g.blot?.wet && !g.revealed) return 'E · Show Brother Ioannikios the blot';
    return g.stroke >= STROKES.length ? 'E · Present the page' : 'E · Ask Brother Ioannikios';
  }
  resultText(outcome) {
    if (outcome === 'humble' && this.game.wobbles > 6) return `Ioannikios turns the page to the light and points to the pale repair: “This is the honest part of the page.” Then, gently: “${this.game.wobbles} strokes wavered. The ring will teach your hand.”`;
    if (outcome === 'humble') return 'Ioannikios turns the page to the light and points to the pale repair: “This is the honest part of the page.” He keeps it with the others.';
    if (outcome === 'proud') return 'Ioannikios holds up your flawless page for the brothers to see. Under the gold, the blot remains, and only you know it.';
    return 'The ink dried over the blot. The page is spoiled; take a fresh sheet and try again.';
  }
  details() { const g = this.game; return { stroke: g.stroke, wobbles: g.wobbles, revealed: g.revealed, repaired: g.repaired, hidden: g.hidden, blot: g.blot && { ...g.blot }, time: g.time }; }
}
export default StoudiosActivity;
