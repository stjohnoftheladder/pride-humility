import * as THREE from 'three';
import { SiteActivity } from './siteKit.js';

// The Basilica Cistern: walk the dark rim with a lamp, follow the echoes to a
// worker whose lamp went out, then either race for the exit or guide him out.
const OIL = 130;              // seconds of lamp oil
const SHARED_BURN = 0.6;      // the lamp burns slower held low and steady between two
const LIGHT = 8;              // how far the lamp lets someone see the kerb (forgiving: keyboard walking runs ahead)
const WORKER_SPEED = 3.4;     // slower than your walk: guiding means slowing down
const HOME = { x: 7.5, z: 288 };
const EXIT = { x0: 40.5, z0: 287.5, z1: 294.5 };
const LANES = [[14, 280], [20, 281], [26, 280], [32, 281], [14, 296], [20, 295], [26, 296], [32, 295]];
const DRY_ROUTE = [[43.5,291],[40.5,291],[40.5,281],[35,279.6],[29,279.6],[29,281.2],[23,281.2],[23,279.6],[17,279.6],[17,281.2],[7.5,281.2],[HOME.x,HOME.z]].map(([x,z])=>({x,z}));

export default class CisternActivity extends SiteActivity {
  constructor(options) {
    super(options, { room: 'The Basilica Cistern', title: 'THE LAMP IN THE CISTERN', waitForStart: true,
      controls: 'WASD walk · E call / share the lamp · 2 claim at the exit · Q / Esc leave · R retry' });
    this.scene = this.level.scene;
  }
  build(group, site) {
    const { targets } = site, stone = this.level.mat.get('stone_wall');
    site.vault=this.level.cisternRoof;
    // Column lanes along the dry rim: the walk weaves between them.
    const shafts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.34, 3, 8), stone, LANES.length);
    const m = new THREE.Matrix4();
    LANES.forEach(([x, z], i) => { m.makeTranslation(x, 1.5, z); shafts.setMatrixAt(i, m); this.level.addCollider(x, z, 0.7, 0.7, 3, 'cistern'); });
    group.add(shafts);
    site.lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc46a }));
    site.light = new THREE.PointLight(0xffb45a, 0, 9, 1.6);
    group.add(site.lamp, site.light);
    // Echo rings spread on the water beside the missing worker.
    site.ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 1, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xf3e2a0, transparent: true, opacity: 0, depthTest: false }));
    site.ring.renderOrder = 998;
    // The ripple ignores the dark: it is the one thing you can see from the entrance.
    site.ring.material.fog = false;
    site.ring.position.set(10.2, 0.1, 288); group.add(site.ring);
    site.worker = this.person(group, 'Theodoros · Water worker', 'worker', HOME.x, HOME.z, 0x5d6b77);
    // His voice in the dark: a pale glow at his feet that you can see from a dozen paces.
    site.glow = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xcfe6f0, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    site.glow.position.set(HOME.x, 0.06, HOME.z); group.add(site.glow);
    site.foreman = this.person(group, 'Ioannes · Foreman', 'foreman', 44.2, 293.4, 0x7a5a3a);
    site.bearer = this.person(group, 'Pelagia · Next lamp bearer', 'bearer', 44.2, 288.6, 0x6e5f82);
    site.worker.range = 2.6;
    site.foreman.range = 2.6;
    targets.push(site.worker, site.foreman);
    const routeGeometry = new THREE.BufferGeometry().setFromPoints(DRY_ROUTE.map(p => new THREE.Vector3(p.x, this.level.groundHeight(p.x,p.z) - group.parent.position.y + 0.06, p.z)));
    site.route = new THREE.Line(routeGeometry, new THREE.LineDashedMaterial({ color: 0xe3c478, dashSize: 0.35, gapSize: 0.25, transparent: true, opacity: 0.65, fog: false }));
    site.route.computeLineDistances(); group.add(site.route);
  }
  reset(g) {
    Object.assign(g, { oil: OIL, found: false, sharing: false, waiting: false, trail: [], echo: 0, last: Infinity, louder: false, passed: 0 });
    const s = this.site;
    this.place(s.foreman,46,293.4);
    for(const person of [s.worker,s.foreman,s.bearer])person.figure.rotation.set(0,0,0);
    this.place(s.worker, HOME.x, HOME.z); this.place(s.bearer,46,288.6);
    s.lamp.visible = true; s.vault.visible = true;
    this.hud.message('A worker, Theodoros, has not come back from the far wall (gold marker). Lead him out with your lamp, or explore alone and claim the survey at the exit (2). Your lamp holds about two minutes of oil.', 7000);
    this.darken();
  }
  /** Dim the day while inside; the pause screen may restore it, so this runs every frame. */
  darken() {
    const hemi = this.level.group.children.find(c => c.isHemisphereLight), sun = this.level.group.children.find(c => c.isDirectionalLight);
    this.saved ??= { fog: this.scene.fog && { color: this.scene.fog.color.getHex(), near: this.scene.fog.near, far: this.scene.fog.far }, hemi: hemi?.intensity, sun: sun?.intensity };
    if (this.scene.fog) { this.scene.fog.color.setHex(0x07090c); this.scene.fog.near = 2; this.scene.fog.far = 24; }
    if (hemi) hemi.intensity = 0.28;
    if (sun) sun.intensity = 0.1;
  }
  cleanup() {
    this.player.speedLimit = null;
    const s = this.saved; if (!s) return;
    const hemi = this.level.group.children.find(c => c.isHemisphereLight), sun = this.level.group.children.find(c => c.isDirectionalLight);
    if (s.fog && this.scene.fog) { this.scene.fog.color.setHex(s.fog.color); this.scene.fog.near = s.fog.near; this.scene.fog.far = s.fog.far; }
    if (hemi && s.hemi !== undefined) hemi.intensity = s.hemi;
    if (sun && s.sun !== undefined) sun.intensity = s.sun;
    this.saved = null;
    this.site.light.intensity = 0; this.site.ring.material.opacity = 0;
  }
  place(target,x,z){
    super.place(target,x,z);const y=this.level.groundHeight(x,z)-this.site.group.parent.position.y;
    target.figure.position.y=y;target.tag?.position.set(x,y+1.9,z);
  }
  close(options={}){
    super.close(options);
    if(!options.walkingAway){this.player.pos.set(46.5,0,291);this.player.vel.set(0,0,0);this.player.camera.position.set(46.5,1.62,291);this.player.camera.rotation.set(0,-Math.PI/2,0);}
    this.level.updateUnderground(this.player);
  }
  get focus() { return HOME; }
  goal() {
    const g = this.game;
    if (g.waiting) return this.site.worker;
    const leg = g.found ? 'return' : 'out';
    if (g.routeLeg !== leg) { g.routeLeg = leg; g.routeStep = 0; }
    const points = g.found ? [...DRY_ROUTE].reverse().slice(1) : DRY_ROUTE.slice(1);
    while (g.routeStep < points.length - 1 && Math.hypot(this.player.pos.x-points[g.routeStep].x,this.player.pos.z-points[g.routeStep].z) < 1) g.routeStep++;
    return points[g.routeStep];
  }
  /** Where the echo comes from (or, with `to`, where a spot lies), relative to where you face. */
  echoSide(to = HOME) {
    const p = this.player.pos, yaw = this.player.camera.rotation.y;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), dx = to.x - p.x, dz = to.z - p.z;
    const ahead = fx * dx + fz * dz, right = -fz * dx + fx * dz;
    if (Math.abs(ahead) >= Math.abs(right)) return ahead >= 0 ? 'ahead' : 'behind you';
    return right > 0 ? 'to your right' : 'to your left';
  }
  exitSpot() { return { x: EXIT.x0 + 1, z: (EXIT.z0 + EXIT.z1) / 2 }; }
  atExit() { const p = this.player.pos; return p.x >= EXIT.x0 && p.z >= EXIT.z0 && p.z <= EXIT.z1; }
  workerGap() { const w = this.site.worker, p = this.player.pos; return Math.hypot(w.x - p.x, w.z - p.z); }
  act(code, target) {
    const g = this.game;
    if (code === 'KeyE' && target?.role === 'worker') {
      if (!g.found) { g.found = true; this.hud.message('Theodoros: “My lamp went out. I cannot see the kerb.” Share your lamp (E) and lead him out, or go to the exit alone and claim the survey (2).', 7000); }
      else if (!g.sharing) { g.sharing = true; g.trail = [{ x: this.player.pos.x, z: this.player.pos.z }]; this.hud.message('You hold the lamp low between you. He can only walk where its light reaches.', 6000); }
    } else if (code === 'KeyF' && !g.found) {
      this.hud.message('Explore to the far wall first (gold marker); then claim the survey at the exit by the road (2).', 2600);
    } else if (code === 'KeyF' && !this.atExit()) {
      this.hud.message(`Claim the survey at the exit by the road (gold marker, ${this.echoSide(this.exitSpot())}), then press 2.`, 2600);
    } else if (code === 'KeyF' && this.atExit() && !(g.sharing && this.workerGap() < 3)) {
      this.audio?._t(523, 0.3, 'triangle', 0.08); this.audio?._t(784, 0.4, 'triangle', 0.07, 0.1);
      this.finish('proud', 'Ioannes writes in the survey that you explored the cistern alone, and reads your name aloud to the workers. Theodoros is still in the dark.');
    }
  }
  tick(dt, target) {
    this.player.speedLimit = this.game.sharing ? WORKER_SPEED * 0.95 : null;
    const g = this.game, s = this.site, p = this.player.pos;
    this.darken();
    if(g.done){this.aftermath(dt);return;}
    const forward = new THREE.Vector3(0, 0, -0.5).applyEuler(new THREE.Euler(0, this.player.camera.rotation.y, 0));
    if (g.done !== 'humble') s.lamp.position.set(p.x + forward.x,1.1+this.level.groundHeight(p.x,p.z)-s.group.parent.position.y,p.z+forward.z);
    s.light.position.copy(s.lamp.position);s.light.position.y+=0.5;
    s.light.intensity = g.oil > 0 ? 6 + 10 * Math.min(1, g.oil / 20) + Math.sin(g.time * 13) * 0.6 : 0;
    if (!g.done) {
      if (g.started) g.oil = Math.max(0, g.oil - dt * (g.sharing ? SHARED_BURN : 1));   // the lamp burns from your first step, not while you read
      if (!g.found) {
        // The echo: a ripple on the water every few seconds, and whether it grew louder.
        g.echo += dt;
        if (g.echo >= 3) { g.echo = 0; const d = Math.hypot(p.x - HOME.x, p.z - HOME.z); g.louder = d < g.last; g.last = d; }
      }
      if (g.sharing) this.guide(dt);
      if (g.sharing && this.atExit() && this.workerGap() < 3) {
        this.finish('humble', 'You and Theodoros climb out together. You pass the lamp to Pelagia, who carries it down for the next shift.');
      } else if (g.oil <= 0) {
        this.finish('unfinished', 'The lamp gutters out. Ioannes brings a torch and leads everyone out. Try again with the oil you have.');
      }
    }
    const near = Math.hypot(p.x - s.worker.x, p.z - s.worker.z);
    s.glow.position.set(s.worker.x, 0.06, s.worker.z);
    s.glow.material.opacity = g.done || g.sharing ? 0 : Math.max(0, 1 - near / 14) * (0.35 + 0.2 * Math.sin(g.time * 3));
    const pulse = g.found ? 1 : g.echo / 3;
    s.ring.scale.setScalar(0.6 + pulse * 4.5); s.ring.material.opacity = g.found ? 0 : (1 - pulse) * 0.9;
    if(g.done)this.aftermath(dt);
  }
  along(points,progress){
    if(progress>=1)return points.at(-1);if(progress<=0)return points[0];
    const lengths=points.slice(1).map((p,i)=>Math.hypot(p.x-points[i].x,p.z-points[i].z));let left=lengths.reduce((a,b)=>a+b,0)*Math.min(1,Math.max(0,progress));
    for(let i=0;i<lengths.length;i++){if(left<=lengths[i]&&lengths[i]>0){const f=left/lengths[i];return {x:points[i].x+(points[i+1].x-points[i].x)*f,z:points[i].z+(points[i+1].z-points[i].z)*f};}left-=lengths[i];}return points.at(-1);
  }
  aftermath(dt) {
    const g=this.game,s=this.site;if((g.aftermath??0)>=44)return;
    g.aftermath=Math.min(44,(g.aftermath??0)+dt);const t=g.aftermath;
    g.afterWorker??={x:s.worker.x,z:s.worker.z};
    if(g.done==='humble'){
      const bearer=this.along([{x:46,z:288.6},{x:40.5,z:291},{x:40.5,z:295.5}],t/7);this.place(s.bearer,bearer.x,bearer.z);
      const worker=this.along([g.afterWorker,{x:40.5,z:g.afterWorker.z},{x:40.5,z:291},{x:46.5,z:291.5}],t/7);this.place(s.worker,worker.x,worker.z);
      s.lamp.position.set(s.bearer.x-0.3,1.1+s.bearer.figure.position.y,s.bearer.z);
      s.foreman.figure.rotation.x=t<3?Math.sin(t*4)*0.12:0;
    }else if(g.done==='unfinished'){
      const rim=g.afterWorker.z<288?280.5:295.5;
      const route=[{x:46,z:293.4},{x:40.5,z:291},{x:40.5,z:rim},{x:g.afterWorker.x,z:rim},g.afterWorker];
      const back=[g.afterWorker,{x:g.afterWorker.x,z:rim},{x:40.5,z:rim},{x:40.5,z:291},{x:46.5,z:291.5}];
      const foreman=t<=21?this.along(route,t/20):this.along(back,(t-21)/20);this.place(s.foreman,foreman.x,foreman.z);
      const worker=this.along([...back.slice(0,-1),{x:46,z:291.5}],(t-22)/20);this.place(s.worker,worker.x,worker.z);
      s.lamp.position.set(s.foreman.x-0.3,1.1+s.foreman.figure.position.y,s.foreman.z);
    }else{
      s.foreman.figure.rotation.x=t<4?Math.sin(t*5)*0.16:0;
      s.worker.figure.rotation.z=t<5?Math.sin(t*3)*0.1:0;
    }
    s.ring.material.opacity=0;s.glow.material.opacity=0;
    s.light.position.copy(s.lamp.position);s.light.position.y+=0.5;
    if(this.active)s.light.intensity=12;
  }
  /** Theodoros follows your footsteps, at his own pace, while he can see the lamp. */
  guide(dt) {
    const g = this.game, w = this.site.worker, p = this.player.pos, last = g.trail[g.trail.length - 1];
    if (Math.hypot(p.x - last.x, p.z - last.z) > 0.4) g.trail.push({ x: p.x, z: p.z });
    const gap = this.workerGap();
    g.waiting = gap > LIGHT;
    if (g.waiting || gap < 1.3) return;
    let step = WORKER_SPEED * dt;
    while (step > 0 && g.trail.length) {
      const t = g.trail[0], d = Math.hypot(t.x - w.x, t.z - w.z);
      if (d <= step) { this.place(w, t.x, t.z); step -= d; g.trail.shift(); }
      else { this.place(w, w.x + (t.x - w.x) * step / d, w.z + (t.z - w.z) * step / d); step = 0; }
    }
    if (!g.trail.length) g.trail.push({ x: p.x, z: p.z });
  }
  status() {
    const g = this.game, oil = `Lamp oil ${Math.ceil(g.oil)}s`;
    if (!g.found) {
      // How near the voice is, as a bar that fills as you close in (steadier than louder/fainter).
      const d = Math.hypot(this.player.pos.x - HOME.x, this.player.pos.z - HOME.z), near = Math.round(10 * (1 - Math.min(1, d / 36)));
      return `${oil} · Echo ${this.echoSide()} · nearness ${'▰'.repeat(near)}${'▱'.repeat(10 - near)} · watch for the ripple`;
    }
    if (!g.sharing) return `${oil} · Theodoros found · his lamp is out · the exit by the road is ${this.echoSide(this.exitSpot())}`;
    return `${oil} · Exit ${this.echoSide(this.exitSpot())} · Theodoros ${Math.round(this.workerGap())} paces away · ${g.waiting ? 'Theodoros has lost your light. Go back to him.' : 'Theodoros follows your lamp'}`;
  }
  prompt(target) {
    const g = this.game;
    if (target?.role === 'worker' && !g.found) return 'E · Call to Theodoros';
    if (target?.role === 'worker' && !g.sharing) return 'E · Share the lamp with Theodoros';
    if (g.found && this.atExit() && !(g.sharing && this.workerGap() < 3)) return '[2] Tell Ioannes you explored alone · or go back for Theodoros';
    if (g.sharing) return g.waiting ? 'Slow down: walk back until Theodoros sees the lamp (gold marker)' : 'Walk at his pace to the exit by the road (gold marker)';
    if (g.found) return `Walk to the exit by the road alone (gold marker, ${this.echoSide(this.exitSpot())}) and press 2 to claim the survey · or E beside Theodoros shares the lamp`;
    return `Follow the lit path around the dry rim (gold marker) · E calls Theodoros when you reach him`;
  }
  snapshot() {
    if (!this.active) return null; const g = this.game, w = this.site.worker;
    return { id: this.active.id, outcome: g.done, found: g.found, sharing: g.sharing, waiting: g.waiting, oil: g.oil, worker: { x: w.x, z: w.z }, bearer: { x: this.site.bearer.x, z: this.site.bearer.z,y:this.site.bearer.figure.position.y+this.site.group.parent.position.y } };
  }
}
