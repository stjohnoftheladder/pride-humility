import * as THREE from 'three';
import { SiteActivity } from './siteKit.js';

// The Baths of Zeuxippus: bring a basin to a safe warmth and lay mats over the
// wet tiles, then either take the bath yourself or prepare it for an older visitor.
const Z = 312.2;                                   // the walk from the bench to the basin
const TILES = [35.5, 32.5, 29.5, 26.5, 23.5];
const WET = [1, 3, 4];
const BENCH = { x: 38, z: Z }, BASIN = { x: 20, z: Z };
const BAND = [0.45, 0.65];                         // comfortable warmth
const CLOSING = 210;                               // seconds until the basin is drained (room for the mats)
const COLD = new THREE.Color(0x3f7fb0), HOT = new THREE.Color(0x78b0b5);

function wovenMat(width, depth, texture) {
  const group=new THREE.Group();
  const straw=new THREE.MeshLambertMaterial({map:texture,color:0xd7b879});
  group.add(new THREE.Mesh(new THREE.BoxGeometry(width,0.045,depth),straw));
  const fringe=new THREE.InstancedMesh(new THREE.BoxGeometry(0.025,0.018,0.13),straw,24),matrix=new THREE.Matrix4();
  for(let i=0;i<24;i++){matrix.makeTranslation(-width/2+0.05+(i%12)*(width-0.1)/11,0,(i<12?-1:1)*(depth/2+0.04));fringe.setMatrixAt(i,matrix);}
  group.add(fringe);return group;
}

export default class ZeuxippusActivity extends SiteActivity {
  constructor(options) {
    super(options, { room: 'The Baths of Zeuxippus', title: 'THE WARM BASIN', waitForStart: true,
      controls: 'WASD walk · E interact · Q / Esc leave · R retry' });
  }
  build(group, site) {
    const { targets } = site, stone = this.level.mat.get('stone_floor'), wood = this.level.mat.get('wood_floor');
    const tileGeometry = new THREE.BoxGeometry(1.4, 0.04, 1.4);
    const dry = new THREE.MeshLambertMaterial({ color: 0xcfc6b4 });
    const wet = new THREE.MeshStandardMaterial({ color: 0x82989d, roughness: 0.04, metalness: 0.15,transparent:true,opacity:0.7,depthWrite:false });
    const weave=document.createElement('canvas');weave.width=weave.height=64;const c=weave.getContext('2d');
    c.fillStyle='#a18043';c.fillRect(0,0,64,64);
    for(let y=0;y<64;y+=4)for(let x=0;x<64;x+=4){c.fillStyle=(x+y)%8?'#d9bc7d':'#b79958';c.fillRect(x,y,3,3);}
    const texture=new THREE.CanvasTexture(weave);texture.magFilter=THREE.NearestFilter;
    site.mats = [];site.puddles=[];site.unrolling=[];
    TILES.forEach((x, i) => {
      const tile = new THREE.Mesh(tileGeometry, dry); tile.position.set(x, 0.12, Z); group.add(tile);
      if (!WET.includes(i)) return;
      const puddle=new THREE.Group();puddle.position.set(x,0.15,Z);group.add(puddle);
      for(const [px,pz,r] of [[0,0,0.57],[-0.35,0.22,0.3],[0.3,-0.25,0.29]]){const patch=new THREE.Mesh(new THREE.CircleGeometry(r,13),wet);patch.rotation.x=-Math.PI/2;patch.position.set(px,0,pz);puddle.add(patch);}
      const glint=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.025),new THREE.MeshBasicMaterial({color:0xdbeaf0,transparent:true,opacity:0.6,depthWrite:false}));glint.rotation.x=-Math.PI/2;glint.position.set(0,0.008,0.15);puddle.add(glint);site.puddles.push(puddle);
      const mat = wovenMat(1.3,1.3,texture); mat.position.set(x, 0.19, Z); group.add(mat);
      site.mats.push(mat);
      targets.push({ name: 'Slippery stones', role: 'tile', index: site.mats.length - 1, x, z: Z, range: 2.2 });
    });
    site.bath=new THREE.Group();site.bath.name='stone-bath-with-steps';site.bath.position.set(BASIN.x,0,BASIN.z);group.add(site.bath);
    const block=(w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),stone);m.position.set(x,y,z);site.bath.add(m);};
    block(3.2,0.12,3.2,0,0.08,0);
    for(const z of [-1.45,1.45])block(3.2,0.85,0.3,0,0.425,z);
    block(0.3,0.85,2.6,-1.45,0.425,0);
    for(const z of [-1.05,1.05])block(0.3,0.85,0.8,1.45,0.425,z);
    block(0.45,0.3,1.2,1.3,0.15,0);block(0.4,0.5,1.2,1.7,0.25,0);
    site.water = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 2.6), new THREE.MeshPhongMaterial({ color: COLD,transparent:true,opacity:0.8,shininess:80 })); site.water.position.set(BASIN.x, 0.44, BASIN.z); group.add(site.water);
    site.ripples=new THREE.Group();group.add(site.ripples);
    for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.RingGeometry(0.18,0.195,24),new THREE.MeshBasicMaterial({color:0xc4e3e7,transparent:true,opacity:0.3,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(BASIN.x+(i-1)*0.5,0.48,BASIN.z+(i%2?0.4:-0.3));site.ripples.add(ring);}
    this.level.addCollider(BASIN.x, BASIN.z, 2.4, 2.4, 0.42, 'zeuxippus');
    // Steam rises once the water passes comfortable.
    site.steam = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }), 5);
    group.add(site.steam);
    const post = new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), wheel = new THREE.TorusGeometry(0.2, 0.05, 4, 12);
    for (const [name, role, x, color] of [['Warm tap', 'warm', 19.3, 0xb5523a], ['Cool tap', 'cool', 20.7, 0x3d6fa8]]) {
      const p = new THREE.Mesh(post, stone); p.position.set(x, 0.45, 310.4);
      const w = new THREE.Mesh(wheel, new THREE.MeshLambertMaterial({ color })); w.position.set(x, 0.95, 310.4);
      group.add(p, w); site[role] = w;
      targets.push({ name, role, x, z: 310.4, range: 1.6 });
      this.label(group, name, x, 1.5, 310.4 - 0.1);
    }
    targets.push({ name: 'The basin', role: 'basin', x: BASIN.x, z: BASIN.z, range: 2 });
    site.stack = new THREE.Group();site.stack.position.set(37.5,0.17,308.5);group.add(site.stack);
    for(let i=0;i<3;i++){const mat=wovenMat(1.3,1,texture);mat.position.y=i*0.065;mat.rotation.y=i*0.06;site.stack.add(mat);}
    const roll=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,1.25,12),new THREE.MeshLambertMaterial({map:texture,color:0xd7b879}));roll.rotation.z=Math.PI/2;roll.position.set(0,0.34,0.15);site.stack.add(roll);
    targets.push({ name: 'Bath mats', role: 'stack', x: 37.5, z: 308.5 });
    this.label(group, 'Woven mats', 37.5, 1.2, 308.5);
    site.carried = wovenMat(0.8,0.6,texture); group.add(site.carried);
    const bench=new THREE.Mesh(new THREE.BoxGeometry(1.3,0.4,0.6),wood);bench.position.set(BENCH.x+0.15,0.2,BENCH.z+0.15);group.add(bench);
    site.visitor = this.person(group, 'Anastasia · Older bather', 'visitor', BENCH.x, BENCH.z, 0x8a6f8e);
    const cane=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,0.85,5),wood);cane.position.set(-0.35,0.43,-0.1);site.visitor.figure.add(cane);
    site.guest = this.person(group, 'Bather', 'guest', 44, Z, 0x6f8a6a, false);
    site.attendant = this.person(group, 'Bath attendant', 'attendant', 24, 308.7, 0x537d83);
    site.attendant.figure.name='bath-attendant';
    const towel=new THREE.Mesh(new THREE.BoxGeometry(0.32,0.42,0.06),new THREE.MeshLambertMaterial({color:0xe3d6b9}));
    towel.position.set(0.27,0.67,-0.2);towel.rotation.z=-0.15;site.attendant.figure.add(towel);
    const bucket=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.14,0.28,10),wood);bucket.position.set(24.6,0.14,308.5);group.add(bucket);
    const handle=new THREE.Mesh(new THREE.TorusGeometry(0.15,0.018,5,12),wood);handle.position.set(24.6,0.4,308.5);group.add(handle);
    targets.push(site.attendant);
    targets.push(site.visitor);
  }
  reset(g) {
    Object.assign(g, { warmth: 0.15, covered: WET.map(() => false), matRoll:WET.map(()=>0), carrying: false, walking: false, along: 0, wobble: 0, guest: 0, flow: null, examinedBath:false,noticedWalk:false,testedWalk:false });
    const s = this.site;
    s.mats.forEach(m => { m.visible = false;m.scale.set(1,1,1); });s.puddles.forEach(p=>p.visible=true);s.ripples.visible=true;
    for (const t of s.targets) if (t.role === 'tile') t.hidden = false;
    this.place(s.visitor, BENCH.x, BENCH.z); s.visitor.figure.position.y = 0;
    s.visitor.figure.rotation.set(0,0,0);s.water.position.y=0.44;
    this.place(s.attendant,24,308.7);s.attendant.figure.rotation.set(0,0,0);
    s.guest.figure.visible = false; this.place(s.guest, 44, Z); s.guest.figure.position.y = 0;
    this.hud.message('Water glints below the stone rim. Anastasia rests on the bench, her cane beside her.', 5500);
  }
  /** Face down the wet walk toward the basin on entry. */
  get focus() { return BASIN; }
  goal() {
    const g = this.game, s = this.site;
    if (g.walking) return null;
    const open = s.targets.find(t => t.role === 'tile' && !t.hidden), tap = () => s.targets.find(t => t.role === (g.warmth > BAND[1] ? 'cool' : 'warm'));
    // Let the room introduce the problem. Markers follow things the player has investigated.
    if (g.carrying) return open;
    if (open) return g.noticedWalk ? s.targets.find(t => t.role === 'stack') : open;
    if (!g.examinedBath) return s.targets.find(t => t.role === 'basin');
    if (!this.comfortable()) return tap();
    return s.visitor;
  }
  safe() { return this.game.covered.every(Boolean); }
  comfortable() { const w = this.game.warmth; return w >= BAND[0] && w <= BAND[1]; }
  act(code, target) {
    const g = this.game, s = this.site;
    if (['KeyF', 'KeyH'].includes(code) && Math.hypot(this.player.pos.x - BASIN.x, this.player.pos.z - BASIN.z) < 2.4) target = s.targets.find(t => t.role === 'basin');
    if (code === 'KeyF' && target?.role !== 'basin' && !g.walking) {
      this.hud.message(this.comfortable() ? 'To take the basin, stand at it (the stone rim) and press 2.' : 'Warm the water first (hold Space at the warm tap), then press 2 at the basin to take it.', 3500);
      return;
    }
    if (!target) return;
    if(code==='KeyE'&&target.role==='attendant'){this.hud.message(this.comfortable()?'The attendant dips a hand into the water. “A good warmth. We keep the woven mats here for wet feet.”':'The attendant folds a towel. “I always test the water with my hand before anyone steps in.”',4500);}
    else if(code==='KeyE'&&target.role==='basin'){g.examinedBath=true;this.hud.message(this.comfortable()?'The water feels comfortably warm.':g.warmth>BAND[1]?'The water stings your fingers.':'The water is cold against your hand.',3500);}
    else if (code === 'KeyE' && target.role === 'stack' && !g.carrying) { g.carrying = true;g.noticedWalk=true; }
    else if (code === 'KeyE' && target.role === 'tile' && g.carrying) {
      g.carrying = false; g.covered[target.index] = true; s.mats[target.index].visible = true; target.ref.hidden = true;
      s.puddles[target.index].visible=false;s.mats[target.index].scale.x=0.12;
    } else if(code==='KeyE'&&target.role==='tile'){
      g.noticedWalk=true;this.hud.message('Your sandal slides on the wet stone. The woven mats nearby feel coarse and dry.',4000);
    } else if (((code === 'KeyE' || code === 'KeyH') && target.role === 'visitor' || code === 'KeyH' && target.role === 'basin') && !g.walking) {
      if (!this.safe()) { g.wobble = 1;g.noticedWalk=true;if(!g.testedWalk){g.demonstration=0;g.testedWalk=true;}this.hud.message('Anastasia: “One fall at my age ends my bathing.” She tests the wet stones with her cane.', 5500); }
      else if (!this.comfortable()) this.hud.message(`Anastasia watches the basin. “${g.warmth > BAND[1] ? 'That steam would scald me.' : 'That water is too cold for my joints.'}”`, 6000);
      else { g.walking = true;g.demonstration=null;g.along=Math.max(0,(BENCH.x-s.visitor.x)/(BENCH.x-BASIN.x-1.6));this.hud.message('Anastasia rises and crosses on the mats, one careful step at a time.', 6000); }
    } else if (code === 'KeyF' && target.role === 'basin' && !g.walking) {
      if (this.comfortable()) { this.audio?._t(523, 0.3, 'triangle', 0.08); this.audio?._t(784, 0.4, 'triangle', 0.07, 0.1); s.visitor.figure.rotation.y = Math.PI / 2; }
      if (this.comfortable()) this.finish('proud', 'You settle into the warm basin and tell the attendant it is taken. Anastasia looks away and waits on the bench with her cane.');
      else this.hud.message(g.warmth > BAND[1] ? 'Steam rises off the water. It is too hot to sit in.' : 'The water is cold. Warm it first.', 4000);
    }
  }
  tick(dt, target) {
    const g = this.game, s = this.site, p = this.player.pos;
    g.flow = !g.done && this.keys.Space && ['warm', 'cool'].includes(target?.role) ? target.role : null;
    if (!g.done) {
      if (g.flow === 'warm') g.warmth = Math.min(1, g.warmth + dt * 0.12);
      else if (g.flow === 'cool') g.warmth = Math.max(0, g.warmth - dt * 0.12);
      else g.warmth = Math.max(0.15, g.warmth - dt * 0.002);   // the basin slowly cools
      if (!g.warmNoted && this.comfortable() && !g.walking) { g.warmNoted = true;g.examinedBath=true; this.audio?._t(660, 0.12, 'triangle', 0.06); this.audio?._t(990, 0.18, 'triangle', 0.05, 0.08); this.hud.message('The water feels comfortably warm.', 3500); }
      if(!g.testedWalk&&!this.safe()&&g.time>2&&Math.hypot(p.x-BENCH.x,p.z-BENCH.z)<8){g.testedWalk=true;g.demonstration=0;}
      if(g.demonstration!=null&&!g.walking){
        g.demonstration+=dt;const t=g.demonstration;
        const progress=t<3?Math.min(1,t/3):t<4?1:Math.max(0,1-(t-4)/3);
        this.place(s.visitor,BENCH.x-4.8*progress,Z);s.visitor.figure.rotation.z=t>=3&&t<4?Math.sin((t-3)*Math.PI*2)*0.18:0;
        if(t>=3&&!g.slipSeen){g.slipSeen=true;this.hud.message('Her cane skids on the wet stone. Anastasia steadies herself.',3500);}
        if(t>=7)g.demonstration=null;
      }
      if (g.walking) {
        g.along = Math.min(1, g.along + dt * 1.4 / (BENCH.x - BASIN.x - 1.6));
        this.place(s.visitor, BENCH.x - g.along * (BENCH.x - BASIN.x - 1.6), Z);
        if (g.along >= 1) this.finish('humble', 'Anastasia lowers herself into the warm water and closes her eyes. Your own bath can wait.');
      } else if (g.time >= CLOSING) this.finish('unfinished', 'The attendant drains the basin before the bathers come in. Try again.');
    }
    if(!g.done){
      this.place(s.attendant,24+Math.sin(g.time*0.18)*0.6,308.7);
      s.attendant.figure.rotation.y=g.flow?Math.PI/2:0.25*Math.sin(g.time*0.3);
    }
    if (g.done)this.aftermath(dt);
    if(g.demonstration==null)s.visitor.figure.rotation.z = Math.sin(g.wobble * 18) * 0.2 * g.wobble; g.wobble = Math.max(0, g.wobble - dt);
    s.mats.forEach((mat,i)=>{if(!g.covered[i])return;g.matRoll[i]=Math.min(1,g.matRoll[i]+dt*2);mat.scale.x=0.12+0.88*g.matRoll[i];});
    s.water.material.color.copy(COLD).lerp(HOT, g.warmth);
    s.ripples.children.forEach((r,i)=>{r.position.y=s.water.position.y+0.04;r.scale.setScalar(1+((g.time*0.35+i/3)%1)*1.5);r.material.opacity=0.3*(1-(g.time*0.35+i/3)%1);});
    s.warm.rotation.y += g.flow === 'warm' ? dt * 6 : 0; s.cool.rotation.y += g.flow === 'cool' ? dt * 6 : 0;
    const steam = Math.max(0, (g.warmth - BAND[1]) / (1 - BAND[1]));
    s.steam.material.opacity = steam * 0.55;
    const m = new THREE.Matrix4();
    for (let i = 0; i < 5; i++) { const rise = (g.time * 0.5 + i / 5) % 1; m.makeTranslation(BASIN.x - 0.6 + i * 0.3, 0.6 + rise * 1.6, BASIN.z + Math.sin(i * 2.1) * 0.5); s.steam.setMatrixAt(i, m); }
    s.steam.instanceMatrix.needsUpdate = true;
    const forward = new THREE.Vector3(0, 0, -0.7).applyEuler(new THREE.Euler(0, this.player.camera.rotation.y, 0));
    s.carried.visible = g.carrying; s.carried.position.set(p.x + forward.x, 0.9, p.z + forward.z);s.carried.rotation.y=this.player.camera.rotation.y;
  }
  aftermath(dt) {
    const g=this.game,s=this.site;if((g.aftermath??0)>=10)return;
    g.aftermath=Math.min(10,(g.aftermath??0)+dt);const t=g.aftermath;
    if(g.done==='humble'){
      const sit=Math.min(1,t/2);this.place(s.visitor,21.6-1.6*sit,Z);s.visitor.figure.position.y=-0.25*sit;
      s.guest.figure.visible=true;g.guest=Math.min(1,g.guest+dt*0.12);
      this.place(s.guest,44-g.guest*(44-BASIN.x-1.8),Z+(g.guest>0.85?1.2*(g.guest-0.85)/0.15:0));
    }else if(g.done==='proud'){
      s.visitor.figure.position.y=-0.2*Math.min(1,t/2);s.visitor.figure.rotation.y=Math.PI/2;
    }else {
      const approach=Math.min(1,t/2);this.place(s.attendant,24+(19.3-24)*approach,308.7+approach);s.attendant.figure.rotation.y=Math.PI;
      if(t>2)s.warm.rotation.z+=dt*3;
      s.water.position.y=0.44-0.4*Math.min(1,Math.max(0,t-2)/3);s.ripples.visible=false;
    }
  }
  status() {
    const g = this.game;
    if(g.done)return g.done==='humble'?'Anastasia rests in the warm bath':g.done==='proud'?'Anastasia waits on the bench':'The attendant drains the bath';
    const feel = g.warmth > BAND[1] ? 'steaming' : g.warmth >= BAND[0] ? 'comfortable' : 'cold';
    const bar = Array.from({ length: 10 }, (_, i) => (i / 10 >= BAND[0] && i / 10 < BAND[1] ? (i < g.warmth * 10 ? '▰' : '▱') : (i < g.warmth * 10 ? '■' : '□'))).join('');
    const water=g.examinedBath||g.flow?`Water ${bar} ${feel} · `:'';
    const walk=g.noticedWalk?` · slippery patches covered ${g.covered.filter(Boolean).length}/${WET.length}`:'';
    return `${water}Bath closes in ${Math.max(0,Math.ceil(CLOSING-g.time))}s${walk}${g.carrying?' · carrying a woven mat':''}`;
  }
  prompt(target) {
    const g = this.game;
    if (!target) {
      if (g.carrying) return 'Carry the mat to the slippery patch at the gold marker';
      return g.walking?'Anastasia crosses carefully on the mats':'Anastasia watches the bath from her bench';
    }
    if (target.role === 'attendant') return 'E · Speak with the bath attendant';
    if (target.role === 'warm' || target.role === 'cool') return `${target.name} · Hold Space to run it`;
    if (target.role === 'stack') return g.carrying ? 'You are carrying a woven mat' : 'E · Take a woven mat';
    if (target.role === 'tile') return g.carrying ? 'E · Cover this slippery patch' : 'E · Examine the slippery stones';
    if (target.role === 'visitor') return g.walking ? 'Anastasia is crossing' : g.noticedWalk?'[1] Offer Anastasia the bath':'E · Speak with Anastasia';
    if (target.role === 'basin') return g.walking ? 'The bath is ready for Anastasia' : this.comfortable()?'[2] Take the bath for yourself · [1] Offer it to Anastasia':'E · Feel the bath water';
    return '';
  }
  snapshot() {
    if (!this.active) return null; const g = this.game;
    return { id: this.active.id, outcome: g.done, warmth: g.warmth, covered: [...g.covered], carrying: g.carrying, walking: g.walking, visitor: { x: this.site.visitor.x, z: this.site.visitor.z }, guest: g.guest };
  }
}
