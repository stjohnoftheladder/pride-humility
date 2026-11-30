// Pilgrimage level construction: geometry, collision, candle lights, triggers.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LEVEL, CELL, WALL_H, MAP_W, MAP_H, PALETTE, HARBOURS, SITES, FEATURES, MONASTERY, HAGIA_ENTRANCE } from './config.js';
import { HOUSE, HAGIA, HAGIA_NOTE, DOME_CELLS, TOWER_CELLS, roofKind } from './city.js';
import { Materials } from './textures.js';
import { AnimatedSprite } from './SpriteSystem.js';
import { buildRoadSite } from './roadSites.js';

// Light-blue daylight gradient sky, drawn once into a canvas texture and
// stretched over a back-side dome so the whole walk is open air.
function makeSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const top = ctx.createLinearGradient(0, 0, 0, 256);
  top.addColorStop(0.0, '#5d9fd6');   // zenith blue
  top.addColorStop(0.55, '#9cc9e8');  // mid sky
  top.addColorStop(0.82, '#cfe4f2');  // high horizon
  top.addColorStop(1.0, '#e9f3fa');   // pale horizon
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, 64, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  return tex;
}

// Projected panel height: nearby names stay modest, distant names recede.
function wayfindingHeight(depth, aspect) {
  return Math.min(26, 145 / Math.sqrt(Math.max(1, depth)), 150 / aspect);
}

function makeWayfindingLabel(text) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = 'bold 56px sans-serif';
  canvas.width = Math.ceil(ctx.measureText(text).width + 96);
  canvas.height = 144;
  ctx.fillStyle = 'rgba(18,13,7,0.84)';
  ctx.strokeStyle = '#f3d276';
  ctx.lineWidth = 3;
  ctx.fillRect(3, 3, canvas.width-6, 138);
  ctx.strokeRect(3, 3, canvas.width-6, 138);
  ctx.fillStyle = '#ffe5a0';
  ctx.font = 'bold 56px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width/2, 74);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture, transparent: true, depthTest: false, depthWrite: false,
    fog: false, toneMapped: false,
  }));
  const aspect = canvas.width/canvas.height;
  sprite.scale.set(1.6*aspect, 1.6, 1);
  sprite.userData.text = text;
  sprite.userData.wayfindingAspect = aspect;
  // Scale gently with distance instead of enforcing one large screen size.
  // Cap close signs and fade the farthest names before they become visual noise.
  const view = new THREE.Vector3(), size = new THREE.Vector2();
  sprite.onBeforeRender = (renderer, _scene, camera) => {
    sprite.getWorldPosition(view).applyMatrix4(camera.matrixWorldInverse);
    renderer.getDrawingBufferSize(size);
    const depth=Math.max(1,-view.z);
    const height = wayfindingHeight(depth,aspect) * 2 * Math.tan(THREE.MathUtils.degToRad(camera.getEffectiveFOV()/2)) * depth/size.y;
    sprite.material.opacity=THREE.MathUtils.clamp((180-depth)/70,0,1);
    sprite.scale.set(height*aspect,height,1);
    sprite.updateMatrix(); sprite.updateMatrixWorld(true);
    sprite.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse,sprite.matrixWorld);
  };
  sprite.frustumCulled = false;
  return sprite;
}

export class Level {
  constructor(scene, materials) {
    this.scene = scene;
    this.mat = materials;
    this.colliders = [];
    this.candleLights = [];
    this.group = new THREE.Group();
    scene.add(this.group);
    this.featureGroups = {}; // feature id -> the group holding that addition
    this.seaTextures = [];   // one per water plane, across every wing
    this.spawns = { S: [], E: [], A: [], K: [], B: [], P: [], L: [], V: [], c: [] };
    this.worldEnemies = {};  // id -> { sprite, shadow }
    this.animSprites = [];   // every animated billboard in the world
  }

  centerOf(x, z) {
    return new THREE.Vector3((x + 0.5) * CELL, 0, (z + 0.5) * CELL);
  }
  groundHeight(x,z){
    if(MONASTERY||FEATURES.cistern===false)return 0;
    if(x>=6&&x<42&&z>=279&&z<=297)return -3.2;
    if(x>=42&&x<45&&z>=288&&z<=294)return -3.2*(45-x)/3;
    return 0;
  }
  updateUnderground(player){
    const depth=Math.min(1,Math.max(0,-this.groundHeight(player.pos.x,player.pos.z)/3.2));
    const hemi=this.group.children.find(c=>c.isHemisphereLight),sun=this.group.children.find(c=>c.isDirectionalLight),fog=this.scene.fog;
    if(depth>0){
      this.streetLight??={sun:sun?.intensity,hemi:hemi?.intensity,fog:fog?{color:fog.color.getHex(),near:fog.near,far:fog.far}:null};
      if(hemi)hemi.intensity*=1-depth*0.65;if(sun)sun.intensity=this.streetLight.sun*(1-depth*0.96);
      if(fog&&this.streetLight.fog){fog.color.setHex(this.streetLight.fog.color).lerp(new THREE.Color(0x141411),depth);fog.near=2;fog.far=280-(260*depth);}
    }else if(this.streetLight){
      if(sun)sun.intensity=this.streetLight.sun;if(hemi)hemi.intensity=this.streetLight.hemi;
      if(fog&&this.streetLight.fog){fog.color.setHex(this.streetLight.fog.color);fog.near=this.streetLight.fog.near;fog.far=this.streetLight.fog.far;}
      this.streetLight=null;
    }
  }

  /** Register a blocking box. `feature` ties it to an entry in FEATURES, so
   *  turning that addition off also takes its blocks out of the way. */
  addCollider(cx, cz, w, h, top = WALL_H, feature = null) {
    this.colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - h / 2, maxZ: cz + h / 2, top, feature });
  }

  /** Is this collider live right now? A disabled addition neither blocks the
   *  pilgrim nor shadows a light. */
  colliderLive(c) {
    if (c.off) return false;   // set aside for a moment (the chariots leave their start line)
    return !c.feature || FEATURES[c.feature] !== false;
  }

  trackFlicker(light, baseIntensity) {
    light.userData.flickerBase = baseIntensity;
    this.candleLights.push(light);
  }

  /** Give each passion a visual argument before it speaks: abundance without
   * use, a wound made into a room, and eyes that turn every surface inward. */
  addThresholdStorytelling() {
    const { tempter: tr, brother: br, ladder: lr } = LEVEL.rooms;
    const story = new THREE.Group();
    story.name = 'threshold-storytelling';

    const tempter = new THREE.Group();
    tempter.name = 'tempter-coins';
    const coinSpots = [
      [3.2, 15.2, 0], [4.1, 16.0, 1], [5.0, 15.5, 2], [7.7, 16.1, 0],
      [8.6, 15.4, 1], [9.4, 17.2, 0], [4.8, 17.3, 1], [8.0, 17.6, 2],
    ];
    for (const [gx, gz, stack] of coinSpots) {
      for (let i = 0; i <= stack; i++) {
        const coin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.28, 0.055, 10),
          this.mat.get('gold'),
        );
        coin.position.set((gx - 2 + tr.x + 0.5) * CELL, 0.04 + i * 0.06, (gz - 14 + tr.y + 0.5) * CELL);
        coin.rotation.y = (gx * 1.7 + gz) % Math.PI;
        tempter.add(coin);
      }
    }
    tempter.userData.storytelling = 'Abundance glitters, but nothing here is fed.';
    story.add(tempter);

    const brother = new THREE.Group();
    brother.name = 'brother-wound';
    const bedAt = this.centerOf(br.x + 6, br.y + 3);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.45, 1.45), this.mat.get('wood_floor'));
    bed.position.set(bedAt.x, 0.32, bedAt.z);
    const pallet = new THREE.Mesh(
      new THREE.BoxGeometry(4.1, 0.16, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x8a765f, roughness: 1 }),
    );
    pallet.position.set(bedAt.x, 0.63, bedAt.z);
    const bandage = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 0.34),
      new THREE.MeshBasicMaterial({ color: 0xd6c6aa, side: THREE.DoubleSide }),
    );
    bandage.rotation.x = -Math.PI / 2;
    bandage.rotation.z = -0.22;
    bandage.position.set(bedAt.x + 0.35, 0.73, bedAt.z);
    const stain = new THREE.Mesh(
      new THREE.CircleGeometry(0.2, 10),
      new THREE.MeshBasicMaterial({ color: 0x6d1d18, side: THREE.DoubleSide }),
    );
    stain.rotation.x = -Math.PI / 2;
    stain.position.set(bedAt.x + 0.45, 0.74, bedAt.z);
    const stool = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.18, 0.85), this.mat.get('wood_floor'));
    stool.position.set((br.x + 1.5) * CELL, 0.25, (br.y + 3.5) * CELL);
    stool.rotation.z = 0.72;
    brother.add(bed, pallet, bandage, stain, stool);
    brother.userData.storytelling = 'The grievance has become furniture.';
    story.add(brother);

    const pride = new THREE.Group();
    pride.name = 'pride-eyes';
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xd9c89a, emissive: 0x5a2a16, emissiveIntensity: 0.35, roughness: 0.55 });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x160906 });
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), eyeMat);
        eye.scale.set(0.45, 1, 0.22);
        // on the Ladder chamber's two side walls, climbing toward the gate
        eye.position.set(side < 0 ? lr.x * CELL + 0.4 : (lr.x + lr.w) * CELL - 0.4, 1.7 + i * 1.45, (lr.y + 1.5) * CELL + i * 2.15);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 6), pupilMat);
        pupil.position.copy(eye.position);
        pupil.position.x += side < 0 ? 0.14 : -0.14;
        pride.add(eye, pupil);
      }
    }
    pride.userData.storytelling = 'Every eye watches for an audience.';
    story.add(pride);

    this.group.add(story);
    this.storytelling = story;
  }

  /** A destination, not a bright patch on a wall: a gold ladder held inside
   * a pointed gate. The label, floor path, and descending light appear only
   * once Pride has been resolved. */
  addLadderGate() {
    const p = this.spawns.L[0];
    if (!p) return;
    const gate = new THREE.Group();
    gate.name = 'ladder-gate-landmark';
    const z = p.z + 1.28;
    const gold = new THREE.MeshStandardMaterial({
      color: PALETTE.goldDim,
      emissive: PALETTE.accent,
      emissiveIntensity: 0.65,
      metalness: 0.7,
      roughness: 0.28,
    });
    const dark = new THREE.MeshStandardMaterial({ color: 0x090604, roughness: 1 });

    const doorway = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.8), dark);
    doorway.name = 'ladder-dark-doorway';
    doorway.position.set(p.x, 3.0, z + 0.06);
    gate.add(doorway);

    for (const x of [-2.35, 2.35]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.1, 0.32), gold);
      pillar.position.set(p.x + x, 2.55, z);
      gate.add(pillar);
    }
    for (const [x, angle] of [[-1.18, -0.52], [1.18, 0.52]]) {
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.72, 0.32), gold);
      crown.position.set(p.x + x, 5.35, z);
      crown.rotation.z = angle;
      gate.add(crown);
    }

    // The Ladder itself is unmistakable even before its wayfinding light wakes.
    for (const x of [-0.72, 0.72]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.4, 0.22), gold);
      rail.position.set(p.x + x, 2.55, z - 0.18);
      gate.add(rail);
    }
    for (let i = 0; i < 7; i++) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.15, 0.24), gold);
      rung.position.set(p.x, 0.7 + i * 0.62, z - 0.2);
      gate.add(rung);
    }

    const guidance = new THREE.Group();
    guidance.name = 'ladder-guidance';
    guidance.visible = false;
    const pathMat = new THREE.MeshBasicMaterial({
      color: PALETTE.gold,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    for (let i = 0; i < 7; i++) {
      const step = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), pathMat);
      step.name = `ladder-path-${i + 1}`;
      step.rotation.x = -Math.PI / 2;
      step.rotation.z = Math.PI / 4;
      step.position.set(p.x, 0.055, p.z - 1.1 - i * 1.45);
      guidance.add(step);
    }
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 2.0, 6.6, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: PALETTE.gold,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    beam.name = 'ladder-light-beam';
    beam.position.set(p.x, 3.3, p.z - 0.15);
    guidance.add(beam);
    const label = makeWayfindingLabel('THE LADDER  ↑');
    label.name = 'ladder-label';
    label.position.set(p.x, 6.05, z - 0.35);
    guidance.add(label);
    gate.add(guidance);
    this.group.add(gate);
    this.ladderGate = gate;
    this.ladderGuidance = guidance;
    this.ladderPathMaterial = pathMat;
  }

  setLadderRevealed(revealed) {
    if (this.ladderGuidance) this.ladderGuidance.visible = !!revealed;
  }

  /** A dry neighborhood fountain whose supply returns with the aqueduct. */
  addCourtFountain(x,z) {
    const group=new THREE.Group();group.name='start-court-fountain';group.position.set(x,0,z);this.group.add(group);
    const stone=this.mat.get('stone_wall');
    const profile=[[0,0],[1.1,0],[1.25,0.12],[1.25,0.7],[1.05,0.7],[1.05,0.18],[0,0.18]].map(([r,y])=>new THREE.Vector2(r,y));
    group.add(new THREE.Mesh(new THREE.LatheGeometry(profile,20),stone));
    const rim=new THREE.Mesh(new THREE.TorusGeometry(1.15,0.08,6,24),stone);rim.rotation.x=Math.PI/2;rim.position.y=0.7;group.add(rim);
    const pillar=new THREE.Mesh(new THREE.BoxGeometry(0.35,1.5,0.35),stone);pillar.position.set(0,0.75,-0.6);group.add(pillar);
    const spout=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.12,0.5),this.mat.get('gold'));spout.position.set(0,1.42,-0.3);group.add(spout);
    const water=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.02,0.035,24),new THREE.MeshPhongMaterial({color:0x6aabba,transparent:true,opacity:0.8,shininess:80}));water.position.y=0.5;water.visible=false;group.add(water);
    const flow=new THREE.Group();flow.name='restored-court-fountain-flow';flow.visible=false;group.add(flow);
    const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,1.42,-0.05),new THREE.Vector3(0,1.5,0.6),new THREE.Vector3(0,0.52,0.6));
    flow.add(new THREE.Mesh(new THREE.TubeGeometry(curve,16,0.035,6,false),new THREE.MeshBasicMaterial({color:0x92cbd3,transparent:true,opacity:0.75})));
    const ripples=Array.from({length:3},(_,i)=>{const m=new THREE.Mesh(new THREE.RingGeometry(0.12,0.14,20),new THREE.MeshBasicMaterial({color:0xd8eff0,transparent:true,opacity:0.5,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,0.525,0.6);flow.add(m);return m;});
    this.courtFountain={group,x,z,water,flow,ripples};this.addCollider(x,z,2.5,2.5,1.5);
  }

  /** The nobleman's house, sitting on the wall band north of the Gate Court.
   * Faces south so the pilgrim steps out of his door onto the street. */
  addHouse() {
    const g = new THREE.Group();
    g.name = 'noble-house';
    const { x, y, w, h } = HOUSE;
    const cx = (x + w / 2) * CELL;
    const cz = (y + h / 2) * CELL;
    const depth = h * CELL;

    const base = new THREE.Mesh(new THREE.BoxGeometry(w * CELL, 2.5, depth), this.mat.get('stone_wall'));
    base.position.set(cx, 1.25, cz);
    const upper = new THREE.Mesh(
      new THREE.BoxGeometry(w * CELL - 0.4, 2.3, depth - 0.4),
      this.mat.get('plaster'),
    );
    upper.position.set(cx, 4.15, cz);
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(w * CELL + 0.3, 0.3, depth + 0.3),
      this.mat.get('gold'),
    );
    trim.position.set(cx, 5.35, cz);
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(w, h) * CELL * 0.62, 2.4, 4),
      this.mat.get('roof'),
    );
    roof.position.set(cx, 6.8, cz);
    roof.rotation.y = Math.PI / 4;

    // door + window on the south facade (toward the court)
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 2.2, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x2a1c10, roughness: 1 }),
    );
    door.position.set(cx, 1.7, cz + depth / 2 + 0.05);
    const doorArch = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.3, 0.24),
      this.mat.get('gold'),
    );
    doorArch.position.set(cx, 2.95, cz + depth / 2 + 0.06);
    const winL = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.1, 0.16),
      this.mat.get('gold'),
    );
    winL.position.set(cx - 1.9, 3.1, cz + depth / 2 + 0.04);
    const winR = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.1, 0.16),
      this.mat.get('gold'),
    );
    winR.position.set(cx + 1.9, 3.1, cz + depth / 2 + 0.04);

    g.add(base, upper, trim, roof, door, doorArch, winL, winR);
    this.group.add(g);
    this.house = g;
  }

  /** Hagia Sophia rises on the wall band south of the Ladder chamber — the
   * destination of the whole walk. The golden Ladder gate stands in front of
   * it, so the pilgrim climbs with the great dome behind. */
  addHagiaSophia() {
    const g = new THREE.Group();
    g.name = 'hagia-sophia-landmark';
    const cx = (HAGIA.x + HAGIA.w / 2) * CELL; // dome centre x
    const cz = (HAGIA.y + 0.5) * CELL;          // dome centre z
    const plaster = this.mat.get('plaster');
    const gold = this.mat.get('gold');

    const podium = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.2, 4.6), this.mat.get('stone_wall'));
    podium.position.set(cx, 0.6, cz);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.5, 1.8, 20), plaster);
    drum.position.set(cx, WALL_H + 0.9, cz);
    const drumTrim = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 0.3, 20), gold);
    drumTrim.position.set(cx, WALL_H + 1.7, cz);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.6, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), plaster);
    dome.position.set(cx, WALL_H + 1.8, cz);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.5, 0.22), gold);
    crossV.position.set(cx, WALL_H + 5.3, cz);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.85), gold);
    crossH.position.set(cx, WALL_H + 5.5, cz);

    // flanking semi-domes, resting on the band the drum stands on
    const semiMat = plaster;
    for (const s of [-1, 1]) {
      const semi = new THREE.Mesh(new THREE.SphereGeometry(1.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), semiMat);
      semi.position.set(cx + s * 4.1, WALL_H, cz);
      g.add(semi);
    }

    if(!MONASTERY)this.addHagiaEntrance(g);

    const glow = new THREE.PointLight(PALETTE.gold, 26, 16, 2);
    glow.position.set(cx, 8, cz - 2);
    this.group.add(glow);

    // As findable as the sites: its own sign, high over the road it faces, and
    // the centre the approach card and the dev transport read.
    this.hagiaCentre = { x: cx, z: cz };
    const sign = makeWayfindingLabel('HAGIA SOPHIA');
    sign.name = 'hagia-sophia-sign';
    sign.position.set(cx - 3.4, 13.6, cz);
    this.group.add(sign);
    this.trackFlicker(glow, 26);

    g.add(podium, drum, drumTrim, dome, crossV, crossH);
    this.group.add(g);
    this.hagiaSophia = g;
  }

  /** The visible west door, its portico and the paved approach share one threshold. */
  addHagiaEntrance(parent){
    const entry=HAGIA_ENTRANCE,portal=new THREE.Group();portal.name='hagia-sophia-west-entrance';
    portal.position.set(entry.wallX-0.03,0,entry.z);portal.rotation.y=-Math.PI/2;parent.add(portal);
    const marble=this.mat.get('plaster'),bronze=new THREE.MeshLambertMaterial({color:0x846039}),gold=this.mat.get('gold');
    const box=(w,h,d,x,y,z,mat=marble)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);portal.add(m);return m;};
    // A compact western atrium and outer narthex, with several public doors.
    // The Imperial Door belongs inside the church, not on this street facade.
    for(let bay=-2;bay<=2;bay++){
      const x=bay*2.8,height=bay===0?3.5:3.2;
      const dark=new THREE.Mesh(new THREE.PlaneGeometry(1.9,height),new THREE.MeshBasicMaterial({color:0x30271d}));dark.position.set(x,height/2,0.04);portal.add(dark);
      for(const side of [-1,1]){
        box(0.17,height+0.2,0.25,x+side*1.05,(height+0.2)/2,0.18);
        const hinge=new THREE.Group();hinge.position.set(x+side*0.9,0,0.25);hinge.rotation.y=side*1.05;portal.add(hinge);
        const leaf=new THREE.Mesh(new THREE.BoxGeometry(0.85,height-0.05,0.1),bronze);leaf.position.set(-side*0.425,(height-0.05)/2,0);hinge.add(leaf);
        for(const y of [0.4,height/2,height-0.4]){const band=new THREE.Mesh(new THREE.BoxGeometry(0.83,0.04,0.12),gold);band.position.set(-side*0.425,y,0);hinge.add(band);}
      }
      box(2.3,0.2,0.35,x,height+0.15,0.18);
      const vaultMat=marble.clone();vaultMat.side=THREE.DoubleSide;
      const vault=new THREE.Mesh(new THREE.CylinderGeometry(1.38,1.38,3.2,12,1,true,Math.PI/2,Math.PI),vaultMat);vault.rotation.x=Math.PI/2;vault.scale.z=0.42;vault.position.set(x,3.65,1.7);portal.add(vault);
    }
    for(let bay=0;bay<6;bay++){
      const x=-7+bay*2.8;
      const column=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.24,3.7,10),marble);column.position.set(x,1.85,2);portal.add(column);
      box(0.6,0.16,0.6,x,3.7,2,gold);this.addCollider(entry.wallX-2.03,entry.z+x,0.48,0.48,3.8);
    }
    box(14.8,0.2,3.5,0,4.25,1.65);box(14.9,0.06,3.6,0,4.38,1.65,gold);
    box(14.5,0.08,3.7,0,0.04,1.5);
    for(const z of [entry.z-6.8,entry.z+6.8]){
      for(const x of [64,70,76]){
        const shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.23,3.7,8),marble);shaft.position.set(x,1.85,z);parent.add(shaft);this.addCollider(x,z,0.46,0.46,3.8);
      }
      const beam=new THREE.Mesh(new THREE.BoxGeometry(17.2,0.23,1.3),marble);beam.position.set(70,3.8,z);parent.add(beam);
    }
    const glow=new THREE.PointLight(0xffcc82,5,9,2);glow.position.set(0,2.8,1);portal.add(glow);
    const path=new THREE.Mesh(new THREE.BoxGeometry(entry.wallX-58.5,0.06,3.6),this.mat.get('stone_floor'));
    path.name='hagia-sophia-approach';path.position.set((entry.wallX+58.5)/2,0.03,entry.z);parent.add(path);
    for(const z of [entry.z-1.9,entry.z+1.9]){const edge=new THREE.Mesh(new THREE.BoxGeometry(entry.wallX-58.5,0.07,0.12),marble);edge.position.set(path.position.x,0.035,z);parent.add(edge);}
    this.hagiaEntrance={x:entry.x,z:entry.z,wallX:entry.wallX};
  }

  // -------------------------------------------------------------------------
  // The Port of Theodosius — built from the friend's sketch
  // (`public/assets/design/port-theodosius-sketch.svg`), which is an elevation of the walled
  // harbour read here as a plan: sea wall + towers to the north, a quay in
  // front of it, lateen-rigged ships at the mole, and open sea to the south.

  /** Daylight Marmara water, drawn as the sketch draws its sea: dark blue
   * with rows of thin horizontal streak lines. */
  makeSeaTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#22445a';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 6; y < 128; y += 9) {
      const a = 0.05 + ((y % 27) / 27) * 0.12;
      ctx.strokeStyle = `rgba(206, 226, 238, ${a.toFixed(3)})`;
      ctx.lineWidth = 1 + (y % 3);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y + ((y / 7) % 3) - 1);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    return tex;
  }

  /** Open water beyond the quay, wrapping whichever of its ends are open. */
  addSea(wing, group) {
    const { id, quay, sea, wrap } = wing;
    const plane = (x0, y0, x1, y1, repeatX, repeatY) => {
      const g = new THREE.PlaneGeometry((x1 - x0) * CELL, (y1 - y0) * CELL);
      g.rotateX(-Math.PI / 2);
      g.translate(((x0 + x1) / 2) * CELL, 0.05, ((y0 + y1) / 2) * CELL);
      const tex = this.makeSeaTexture();
      tex.repeat.set(repeatX, repeatY);
      const m = new THREE.Mesh(
        g,
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 0.12, color: 0xffffff }),
      );
      m.name = 'port-sea';
      group.add(m);
      this.seaTextures.push(tex);
    };
    const width = sea.x1 - sea.x0 + 1;
    plane(sea.x0, sea.y0, sea.x1 + 1, sea.y1 + 1, width * 0.75, 5);   // the open sea
    if (wrap.west > 0) plane(0, quay.y, wrap.west, quay.y + quay.h, 1.5, 2);
    if (wrap.east > 0) plane(MAP_W - wrap.east, quay.y, MAP_W, quay.y + quay.h, 1.5, 2);

    // The water blocks the pilgrim like a low wall (one box per plane).
    this.addCollider(((sea.x0 + sea.x1 + 1) / 2) * CELL, ((sea.y0 + sea.y1 + 1) / 2) * CELL, width * CELL, (sea.y1 - sea.y0 + 1) * CELL, 1.2, id);
    const wrapBox = (cells, cx) => this.addCollider(cx * CELL, ((quay.y + quay.y + quay.h) / 2) * CELL, cells * CELL, quay.h * CELL, 1.2, id);
    if (wrap.west > 0) wrapBox(wrap.west, wrap.west / 2);
    if (wrap.east > 0) wrapBox(wrap.east, MAP_W - wrap.east / 2);
  }

  /** The seaward wall of the city: a crenellated parapet with square towers,
   * pierced by the sea gate. Mirrors the sketch's wall band and its gold rule. */
  addSeaWall(wing, group) {
    const { id, wall: band, gate } = wing;
    const z = (band.y + 0.5) * CELL;
    const wallGeo = [], trimGeo = [], merlonGeo = [];
    for (let x = band.x0; x <= band.x1; x++) {
      if (x >= gate.x0 && x <= gate.x1) continue;   // the sea gate
      const cx = (x + 0.5) * CELL;
      const wall = new THREE.BoxGeometry(CELL, 5.2, CELL);
      wall.translate(cx, 2.6, z);
      wallGeo.push(wall);
      const trim = new THREE.BoxGeometry(CELL + 0.12, 0.28, CELL + 0.12);
      trim.translate(cx, 5.08, z);
      trimGeo.push(trim);
      for (let m = -1; m <= 1; m++) {
        const merlon = new THREE.BoxGeometry(0.62, 0.8, 0.62);
        merlon.translate(cx + m * 0.95, 5.66, z - CELL * 0.22);
        merlonGeo.push(merlon);
      }
    }
    const wall = new THREE.Mesh(mergeGeometries(wallGeo), this.mat.get('plaster'));
    const trim = new THREE.Mesh(mergeGeometries(trimGeo), this.mat.get('gold'));
    const merlons = new THREE.Mesh(mergeGeometries(merlonGeo), this.mat.get('plaster'));
    wall.name = 'sea-wall'; trim.name = 'sea-wall-trim'; merlons.name = 'sea-wall-merlons';
    group.add(wall, trim, merlons);
    wallGeo.forEach((g) => g.dispose());
    trimGeo.forEach((g) => g.dispose());
    merlonGeo.forEach((g) => g.dispose());

    // Square crenellated towers: at the wall ends, at intervals along it, and
    // flanking the sea gate (the sketch's tower pairs around its wall openings).
    // Derived from the wall band rather than listed, so a narrower harbour gets
    // its own spacing instead of towers left standing out in the city.
    const gateX = ((gate.x0 + gate.x1 + 1) / 2) * CELL, gateHalf = ((gate.x1 - gate.x0 + 1) / 2) * CELL;
    const x0 = band.x0 * CELL, x1 = (band.x1 + 1) * CELL, span = x1 - x0;
    const towers = [x0 + 1.5, x1 - 1.5, gateX - gateHalf - 1.5, gateX + gateHalf + 1.5];
    const steps = Math.max(0, Math.round(span / 24) - 1);
    for (let i = 1; i <= steps; i++) towers.push(x0 + (span * i) / (steps + 1));
    const placed = [];
    for (const tx of towers.sort((a, b) => a - b)) {
      if (tx < x0 || tx > x1) continue;                          // off the wall band
      if (Math.abs(tx - gateX) < gateHalf + 1.3) continue;     // never in the gate's own opening
      if (placed.length && tx - placed[placed.length - 1] < 3) continue;  // too close to the last
      placed.push(tx);
    }
    const towerGeo = [], towerTrimGeo = [], towerMerlonGeo = [];
    for (const tx of placed) {
      const b = new THREE.BoxGeometry(2.7, 9.4, 2.7);
      b.translate(tx, 4.7, z);
      towerGeo.push(b);
      const t = new THREE.BoxGeometry(3.0, 0.32, 3.0);
      t.translate(tx, 9.52, z);
      towerTrimGeo.push(t);
      for (const [mx, mz] of [[-0.92, -0.92], [0.92, -0.92], [-0.92, 0.92], [0.92, 0.92]]) {
        const m = new THREE.BoxGeometry(0.6, 0.75, 0.6);
        m.translate(tx + mx, 10.05, z + mz);
        towerMerlonGeo.push(m);
      }
    }
    const towersMesh = new THREE.Mesh(mergeGeometries(towerGeo), this.mat.get('plaster'));
    const towersTrim = new THREE.Mesh(mergeGeometries(towerTrimGeo), this.mat.get('gold'));
    const towersMerlons = new THREE.Mesh(mergeGeometries(towerMerlonGeo), this.mat.get('plaster'));
    towersMesh.name = 'sea-wall-towers';
    group.add(towersMesh, towersTrim, towersMerlons);
    towerGeo.forEach((g) => g.dispose());
    towerTrimGeo.forEach((g) => g.dispose());
    towerMerlonGeo.forEach((g) => g.dispose());
  }

  /** A moored lateen-rigged ship from the sketch: hull, prow, mast, yard and a
   * single triangular sail, tied to the quay. */
  addShip(parent, x, z) {
    const ship = new THREE.Group();
    ship.name = 'harbour-ship';
    const wood = this.mat.get('wood_floor');
    const hull = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.95, 1.5), wood);
    hull.position.set(x, 0.5, z);
    const prow = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.05, 1.35), wood);
    prow.position.set(x - 2.15, 0.55, z);
    prow.rotation.z = 0.35;
    const stern = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.05, 1.35), wood);
    stern.position.set(x + 2.15, 0.55, z);
    stern.rotation.z = -0.35;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.4, 6), wood);
    mast.position.set(x, 2.5, z);
    const yard = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.07, 0.07), wood);
    yard.position.set(x, 4.1, z);
    const sailShape = new THREE.Shape();
    sailShape.moveTo(0, 0);
    sailShape.lineTo(2.7, 0);
    sailShape.lineTo(1.0, 2.1);
    sailShape.closePath();
    const sail = new THREE.Mesh(
      new THREE.ShapeGeometry(sailShape),
      new THREE.MeshStandardMaterial({ color: 0xd9cba4, roughness: 1, side: THREE.DoubleSide }),
    );
    sail.position.set(x - 0.5, 1.9, z + 0.06);
    sail.rotation.y = -0.12;
    const rope = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.05, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x3a2c1c }),
    );
    rope.position.set(x - 0.6, 1.0, z - 1.0);
    rope.rotation.x = 0.5;
    ship.add(hull, prow, stern, mast, yard, sail, rope);
    parent.add(ship);
  }

  /** Quay props: curb, bollards, the two ornamented columns, grain cargo, the
   * Horrea storehouses against the wall, moored ships, and a wayfinding label
   * at the sea gate. Atmosphere only — no threshold lives here. */
  addHarbourProps(wing, group) {
    const { id, quay, gate } = wing;
    const qx0 = quay.x * CELL, qx1 = (quay.x + quay.w) * CELL;
    const qz0 = quay.y * CELL, qz1 = (quay.y + quay.h) * CELL;
    const qw = qx1 - qx0;
    // The wing is dressed by fraction of the quay's width, so it fills a wide
    // mole and a narrow one without props drifting out over the water or the
    // street. fx(0) is the quay's west edge, fx(1) its east edge.
    const fx = (f) => qx0 + f * qw;
    const g = new THREE.Group();
    g.name = 'port-props';
    const stone = this.mat.get('stone_wall');
    const wood = this.mat.get('wood_floor');
    const gold = this.mat.get('gold');

    // --- quay curb: a low stone rim where the quay meets the water ------------
    const curbGeo = [];
    const curb = (cx, cz, w, d) => {
      const b = new THREE.BoxGeometry(w, 0.55, d);
      b.translate(cx, 0.27, cz);
      curbGeo.push(b);
    };
    curb((qx0 + qx1) / 2, qz1 - 0.3, qx1 - qx0, 0.7);
    curb(qx0 + 0.3, (qz0 + qz1) / 2, 0.7, qz1 - qz0);
    curb(qx1 - 0.3, (qz0 + qz1) / 2, 0.7, qz1 - qz0);
    g.add(new THREE.Mesh(mergeGeometries(curbGeo), stone));
    curbGeo.forEach((b) => b.dispose());

    // --- mooring bollards along the south edge --------------------------------
    const bollardGeo = [];
    for (let bx = qx0 + 6; bx <= qx1 - 6; bx += 6) {
      const b = new THREE.CylinderGeometry(0.14, 0.2, 0.85, 8);
      b.translate(bx, 0.42, qz1 - 1.15);
      bollardGeo.push(b);
      const c = new THREE.SphereGeometry(0.2, 8, 6);
      c.translate(bx, 0.92, qz1 - 1.15);
      bollardGeo.push(c);
    }
    g.add(new THREE.Mesh(mergeGeometries(bollardGeo), stone));
    bollardGeo.forEach((b) => b.dispose());

    // --- the two ornamented columns from the sketch's twin pilasters ----------
    for (const colX of [fx(0.233), fx(0.767)]) {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.5, 10), stone);
      base.position.set(colX, 0.25, (qz0 + qz1) / 2);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 5.6, 10), stone);
      shaft.position.set(colX, 3.05, (qz0 + qz1) / 2);
      const capital = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.34, 0.42, 10), gold);
      capital.position.set(colX, 6.0, (qz0 + qz1) / 2);
      g.add(base, shaft, capital);
      this.addCollider(colX, (qz0 + qz1) / 2, 0.9, 0.9, 6.2, id);
    }

    // --- grain storehouses (the Horrea Theodosiana) against the sea wall -------
    // They line the wall frontage in the spans either side of the sea gate, so
    // no placement can leave one standing across the mouth of the stair (the
    // player collides with every collider regardless of its height).
    const gateCell0 = gate.x0 * CELL, gateCell1 = (gate.x1 + 1) * CELL;
    for (const [frontage0, frontage1] of [[qx0, gateCell0], [gateCell1, qx1]]) {
      const across = frontage1 - frontage0;
      if (across < 8) continue;                 // no room for a storehouse on this side
      const len = Math.min(20, across * 0.72);  // shorter storehouses on a narrow quay
      const cx = (frontage0 + frontage1) / 2;
      const store = new THREE.Mesh(new THREE.BoxGeometry(len, 3.4, 2.6), this.mat.get('plaster'));
      store.position.set(cx, 1.7, qz0 + 1.35);
      const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(len + 0.5, 0.3, 3.0), gold);
      roofTrim.position.set(cx, 3.5, qz0 + 1.35);
      g.add(store, roofTrim);
      for (let dx = -len / 2 + 2.5; dx <= len / 2 - 2.5; dx += 4) {
        const arch = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 2.1, 0.2),
          new THREE.MeshStandardMaterial({ color: 0x0d0a08, roughness: 1 }),
        );
        arch.position.set(cx + dx, 1.2, qz0 + 1.35 + 1.31);
        g.add(arch);
      }
      this.addCollider(cx, qz0 + 1.35, len, 2.6, 3.6, id);
    }

    // --- grain cargo: crates and amphorae on the quay --------------------------
    // One cluster per ~18 world units of quay, as the wing was originally
    // dressed, so a narrow quay is not packed with the same five clusters as a
    // wide one (that crowding was sealing single cells off between props).
    const cargoCount = Math.max(2, Math.min(5, Math.round(qw / 18)));
    const cargoSpots = Array.from({ length: cargoCount }, (_, i) => [
      fx((i + 1) / (cargoCount + 1)),
      qz0 + (i % 2 ? 3.6 : 4.7),
      i % 3,
    ]);
    for (const [cx, cz, n] of cargoSpots) {
      const cluster = new THREE.Group();
      const crate = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 1.05), wood);
      crate.position.set(cx, 0.55, cz);
      cluster.add(crate);
      if (n >= 1) {
        const crate2 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.7, 0.8), wood);
        crate2.position.set(cx + 1.15, 0.35, cz + 0.1);
        cluster.add(crate2);
      }
      for (let i = 0; i < 3; i++) {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.72, 8), stone);
        body.position.set(cx - 1.0 + i * 0.5, 0.38, cz + 1.3);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.3, 8), stone);
        neck.position.set(cx - 1.0 + i * 0.5, 0.88, cz + 1.3);
        cluster.add(body, neck);
      }
      g.add(cluster);
      this.addCollider(cx, cz, 3.0, 2.2, 1.4, id);
    }

    // --- the two moored ships (the sketch's lateen-rigged pair) ---------------
    for (const sx of [fx(0.311), fx(0.689)]) this.addShip(g, sx, qz1 + 2.2);
    // a third at anchor further out, square in the sea gate, so its mast and
    // sail close the long view down the Pilgrim Way
    this.addShip(g, ((gate.x0 + gate.x1 + 1) / 2) * CELL, qz1 + 9);

    // --- the port announces itself, standing over its own quay ---------------
    // Sited over the quay's centre rather than at the stair mouth, so when more
    // than one site is built each sign visibly belongs to the quay it names.
    // It hangs above the sea wall's merlons (top 6.06) so it can still be read
    // from the approach on the other side of the wall.
    const label = makeWayfindingLabel(wing.label);
    label.name = `port-label-${wing.id}`;
    label.material.depthTest = true;
    label.position.set((quay.x + quay.w / 2) * CELL, 7.4, (quay.y + quay.h / 2) * CELL);
    group.add(label);

    group.add(g);
  }

  /** Assemble one wing: sea, sea wall, and quay, all into a group of their own
   *  so the whole addition can be shown or hidden as one thing. */
  addHarbour(wing) {
    const group = new THREE.Group();
    group.name = `port-of-theodosius-${wing.id}`;
    group.userData.feature = wing.id;
    this.addSea(wing, group);
    this.addSeaWall(wing, group);
    this.addHarbourProps(wing, group);
    // The afternoon sun comes from the north, so the sea wall's quay-facing
    // side would sit in deep shade; a warm fill hanging over the quay lifts it
    // without re-lighting the rest of the street (point light, short reach).
    const fill = new THREE.PointLight(0xffe3bd, 55, 26, 2);
    fill.name = 'harbour-fill';
    fill.position.set((wing.quay.x + wing.quay.w / 2) * CELL, 8, (wing.quay.y + wing.quay.h / 2) * CELL);
    group.add(fill);
    this.group.add(group);
    this.featureGroups[wing.id] = group;
    if (FEATURES[wing.id] === false) group.visible = false;
  }

  /** Turn an addition on or off while the game is running: its geometry shows
   *  or hides, and its colliders stop or resume blocking (they consult FEATURES
   *  at collision time, so nothing has to be rebuilt). The ground plan stays
   *  carved until the next reload — flip the flag in config.js for that. */
  setFeature(id, on) {
    FEATURES[id] = !!on;
    if(id==='cistern'&&this.cisternClosedGround)this.cisternClosedGround.visible=!on;
    for (const group of Object.values(this.featureGroups)) {
      if (group.userData.feature === id) group.visible = !!on;
    }
    return FEATURES[id];
  }

  // -------------------------------------------------------------------------
  // The monumental quarter around Hagia Sophia.
  //
  // Six sites of the real city, each raised from its own data block in SITES,
  // into a group of its own (so a feature flag can take it out) and with its own
  // sign, like the wings. They keep the game's level of abstraction: courts the
  // pilgrim can cross, and silhouettes read from the road.

  /** A site's centre in world units, whichever shape its data uses. */
  siteCentre(site) {
    const box = site.area || site.band
      || { x: site.at.x, y: site.at.y, w: site.at.w || 1, h: site.at.h || 1 };
    return { x: (box.x + box.w / 2) * CELL, z: (box.y + (box.h || 1) / 2) * CELL };
  }

  /** Raise one site and hang its sign over it. */
  addSite(site) {
    const group = new THREE.Group();
    group.name = `site-${site.id}`;
    group.userData.feature = site.id;
    const builders = {
      court: 'addAugustaion',
      tetrapylon: 'addMilion',
      gate: 'addChalke',
      peristyle: 'addZeuxippus',
      cistern: 'addCistern',
      domeBand: 'addHagiaEirene',
    };
    if (builders[site.kind]) this[builders[site.kind]](site, group);
    else buildRoadSite(this, site, group);

    const label = makeWayfindingLabel(site.label);
    label.name = `site-label-${site.id}`;
    if(['hagiaEirene','cistern'].includes(site.id))label.material.depthTest=true;
    const c = this.siteCentre(site);
    label.position.set(c.x, 9.4, c.z);
    group.add(label);

    this.group.add(group);
    this.featureGroups[site.id] = group;
    if (FEATURES[site.id] === false) group.visible = false;
  }

  /** The Augustaion: the marble forecourt, with a peristyle down its long sides
   *  — the court the pilgrim crosses on the way to the chapel. */
  addAugustaion(site, g) {
    const { x, y, w, h } = site.area;
    const x0 = x * CELL, x1 = (x + w) * CELL, z0 = y * CELL, z1 = (y + h) * CELL;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const gold = this.mat.get('gold'), plaster = this.mat.get('plaster');
    const slab = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 - 0.9, 0.14, z1 - z0 - 0.9), new THREE.MeshLambertMaterial({color:0xd6cebb}));
    slab.position.set(cx, 0.07, cz);
    g.add(slab);
    for (const [kx, kz, kw, kd] of [[cx, z0 + 0.45, x1 - x0 - 0.9, 0.26], [cx, z1 - 0.45, x1 - x0 - 0.9, 0.26]]) {
      const kerb = new THREE.Mesh(new THREE.BoxGeometry(kw, 0.24, kd), gold);
      kerb.position.set(kx, 0.12, kz);
      g.add(kerb);
    }
    slab.name='augustaion-marble-square';
    // Leave the middle open. Porticoes belong to the edges of a public square.
    const columns=[];
    for(const z of [z0+1.5,z1-1.5])for(const px of [67.5,73.5,79.5,85.5,91.5,96])columns.push([px,z]);
    const matrix=new THREE.Matrix4();
    const shafts=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3,0.36,5.2,10),plaster,columns.length);
    const caps=new THREE.InstancedMesh(new THREE.BoxGeometry(0.95,0.32,0.95),gold,columns.length);
    columns.forEach(([px,z],i)=>{matrix.makeTranslation(px,2.6,z);shafts.setMatrixAt(i,matrix);matrix.makeTranslation(px,5.35,z);caps.setMatrixAt(i,matrix);this.addCollider(px,z,0.9,0.9,5.6,site.id);});
    g.add(shafts,caps);
    for(const z of [z0+1.5,z1-1.5]){
      const beam=new THREE.Mesh(new THREE.BoxGeometry(30,0.3,1.6),plaster);beam.position.set(81.75,5.65,z);g.add(beam);
    }
    const joints=new THREE.MeshBasicMaterial({color:0xaaa08a});
    const lines=[];for(let px=x0+3;px<x1;px+=3)lines.push([px,cz,0.025,z1-z0-1]);
    for(let z=z0+3;z<z1;z+=3)lines.push([cx,z,x1-x0-1,0.025]);
    const paving=new THREE.InstancedMesh(new THREE.BoxGeometry(1,0.008,1),joints,lines.length);
    lines.forEach(([px,z,w,d],i)=>{matrix.makeScale(w,1,d);matrix.setPosition(px,0.145,z);paving.setMatrixAt(i,matrix);});g.add(paving);

  }

  /** The Milion: mile zero — four piers, four arches, a dome, and a crossing
   *  the pilgrim can walk through, as a tetrapylon invites. */
  addMilion(site, g) {
    const { x, y, w, h } = site.at;
    const cx = (x + w / 2) * CELL, cz = (y + h / 2) * CELL;
    const half = 2.5;
    const plaster = this.mat.get('plaster'), gold = this.mat.get('gold');
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.15, 5.4, 1.15), plaster);
      pier.position.set(cx + sx * half, 2.7, cz + sz * half);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.3, 1.35), gold);
      cap.position.set(cx + sx * half, 5.55, cz + sz * half);
      g.add(pier, cap);
      this.addCollider(cx + sx * half, cz + sz * half, 1.25, 1.25, 5.7, site.id);
    }
    for (const [ax, az, ww, dd] of [[0, -half, 5.2, 0.55], [0, half, 5.2, 0.55], [-half, 0, 0.55, 5.2], [half, 0, 0.55, 5.2]]) {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.7, dd), plaster);
      arch.position.set(cx + ax, 5.65, cz + az);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.18, 0.22, dd + 0.18), gold);
      trim.position.set(cx + ax, 6.11, cz + az);
      g.add(arch, trim);
    }
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.45, 14), plaster);
    drum.position.set(cx, 6.4, cz);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.65, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), plaster);
    dome.position.set(cx, 6.6, cz);
    const finial = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.0, 0.14), gold);
    finial.position.set(cx, 8.3, cz);
    g.add(drum, dome, finial);
  }

  /** The Chalke: the palace gate, shut, with the icon of Christ above the doors
   *  — the first act of iconoclasm was the taking down of this image. */
  addChalke(site, g) {
    const { x, y } = site.at;
    const cx = (x + 0.5) * CELL;
    const face = y * CELL;                     // the wall's north face, toward the square
    const gold = this.mat.get('gold'), stone = this.mat.get('stone_wall');
    for (const s of [-1, 1]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.95, 5.6, 1.1), stone);
      pier.position.set(cx + s * 2.5, 2.8, face);
      g.add(pier);
      this.addCollider(cx + s * 2.5, face, 1.05, 1.2, 5.8, site.id);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.95, 1.25), stone);
    lintel.position.set(cx, 5.85, face);
    const lintelTrim = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.24, 1.4), gold);
    lintelTrim.position.set(cx, 6.42, face);
    const doors = new THREE.Mesh(new THREE.BoxGeometry(4.1, 4.7, 0.32), gold);   // bronze, and shut
    doors.position.set(cx, 2.35, face - 0.15);
    const iconFrame = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.5, 0.14), gold);
    iconFrame.position.set(cx, 4.85, face - 0.22);
    const icon = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.1), this.mat.get('icon'));
    icon.position.set(cx, 4.85, face - 0.31);
    icon.rotation.y = Math.PI;                 // facing north, out over the square
    g.add(lintel, lintelTrim, doors, iconFrame, icon);
    const glow = new THREE.PointLight(PALETTE.gold, 14, 13, 2);
    glow.position.set(cx, 5.2, face - 1.4);
    g.add(glow);
  }

  /** The Baths of Zeuxippus: a peristyle court, and the statues the poets
   *  catalogued — gods, heroes, poets and statesmen, all of them bronze. */
  addZeuxippus(site, g) {
    const { x, y, w, h } = site.area;
    const x0 = x * CELL, x1 = (x + w) * CELL, z0 = y * CELL, z1 = (y + h) * CELL;
    const stone = this.mat.get('stone_floor'), plaster = this.mat.get('plaster'), gold = this.mat.get('gold');
    const slab = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 - 1.1, 0.1, z1 - z0 - 1.1), stone);
    slab.position.set((x0 + x1) / 2, 0.05, (z0 + z1) / 2);
    g.add(slab);
    // A separate bath frontage across the street, not a pool on the church approach.
    for(const [a,b]of [[z0,310.7],[313.7,z1]]){
      const wall=new THREE.Mesh(new THREE.BoxGeometry(0.35,3.1,b-a),plaster);wall.position.set(x1-0.2,1.55,(a+b)/2);g.add(wall);this.addCollider(x1-0.2,(a+b)/2,0.35,b-a,3.1,site.id);
    }
    const lintel=new THREE.Mesh(new THREE.BoxGeometry(1.4,0.24,3.4),stone);lintel.position.set(x1-0.35,3.15,312.2);g.add(lintel);
    const roof=new THREE.Mesh(new THREE.BoxGeometry(9,0.3,12),plaster);roof.name='zeuxippus-bathing-room-roof';roof.position.set(20.5,4.4,312.2);g.add(roof);
    for(const px of [16.5,24.5])for(const pz of [307.2,317.2]){const pier=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.26,4.3,8),plaster);pier.position.set(px,2.15,pz);g.add(pier);this.addCollider(px,pz,0.52,0.52,4.3,site.id);}
    // A peristyle one cell in from the edge — in cell units, so the columns
    // stand in the aisle and the rim cells stay clear to walk.
    const seen = new Set();
    const columns = [];
    const push = (px, pz) => {
      const k = `${px.toFixed(2)},${pz.toFixed(2)}`;
      if (seen.has(k)) return;
      seen.add(k);
      columns.push([px, pz]);
    };
    for (let i = 1; i < w - 1; i += 2) {
      push((x + i + 0.5) * CELL, y * CELL + CELL * 1.5);
      push((x + i + 0.5) * CELL, (y + h) * CELL - CELL * 1.5);
    }
    for (let j = 1; j < h - 1; j += 2) {
      push(x * CELL + CELL * 1.5, (y + j + 0.5) * CELL);
      push((x + w) * CELL - CELL * 1.5, (y + j + 0.5) * CELL);
    }
    for (const [px, pz] of columns) {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 5.4, 10), plaster);
      shaft.position.set(px, 2.7, pz);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.44, 10), gold);
      cap.position.set(px, 5.62, pz);
      g.add(shaft, cap);
      this.addCollider(px, pz, 1.0, 1.0, 5.8, site.id);
    }
    // the collection: a plinth and a figure apiece
    const figures = [
      [x + 2.5, y + 2.5], [x + w - 3.5, y + 2.5],
      [x + 2.5, y + h - 3.5], [x + w - 3.5, y + h - 3.5],
      [x + w / 2, y + h / 2],
    ];
    for (const [fx, fz] of figures) {
      const px = fx * CELL, pz = fz * CELL;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.9, 1.05), stone);
      plinth.position.set(px, 0.45, pz);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.36, 1.9, 8), plaster);
      body.position.set(px, 1.85, pz);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), plaster);
      head.position.set(px, 2.95, pz);
      g.add(plinth, body, head);
      this.addCollider(px, pz, 1.15, 1.15, 3.2, site.id);
    }
  }

  /** The Basilica Cistern: the water it held, with its column forest standing
   *  in it and a dry rim to walk — the court reads as sunken. */
  addCistern(site, g) {
    g.position.y=-3.2;
    const { x, y, w, h } = site.water;
    const cx = (x + w / 2) * CELL, cz = (y + h / 2) * CELL;
    const stone = this.mat.get('stone_wall'), gold = this.mat.get('gold');
    const tex = this.makeSeaTexture();
    tex.repeat.set(w * 0.8, h * 0.8);
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(w * CELL, h * CELL).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.24, metalness: 0.14, color: 0xd8e4ea }),
    );
    plane.name = 'cistern-water';
    plane.position.set(cx, 0.07, cz);
    g.add(plane);
    this.seaTextures.push(tex);
    this.addCollider(cx, cz, w * CELL, h * CELL, 1.1, site.id);
    for (let j = 0; j < h; j += 2) {
      for (let i = 0; i < w; i += 2) {
        const px = (x + i + 0.5) * CELL, pz = (y + j + 0.5) * CELL;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 2.7, 8), stone);
        shaft.position.set(px, 1.35, pz);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 0.95), stone);
        cap.position.set(px, 2.84, pz);
        g.add(shaft, cap);
      }
    }
    // the kerb of the dry rim, so the water sits below the paving
    for (const [kx, kz, kw, kd] of [
      [cx, (y * CELL) - 0.2, w * CELL + 0.4, 0.4], [cx, ((y + h) * CELL) + 0.2, w * CELL + 0.4, 0.4],
      [(x * CELL) - 0.2, cz, 0.4, h * CELL], [((x + w) * CELL) + 0.2, cz, 0.4, h * CELL],
    ]) {
      const kerb = new THREE.Mesh(new THREE.BoxGeometry(kw, 0.34, kd), gold);
      kerb.position.set(kx, 0.17, kz);
      g.add(kerb);
    }
    const room=site.area,x0=room.x*CELL,x1=(room.x+room.w)*CELL,z0=room.y*CELL,z1=(room.y+room.h)*CELL;
    const floor=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,0.15,z1-z0),this.mat.get('stone_floor'));floor.position.set((x0+x1)/2,-0.05,(z0+z1)/2);g.add(floor);
    const roof=this.cisternRoof=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,0.5,z1-z0),this.mat.get('brick'));roof.name='cistern-permanent-vault-roof';roof.position.set((x0+x1)/2,3.55,(z0+z1)/2);g.add(roof);
    for(const [px,pz,ww,dd]of [[x0,(z0+z1)/2,0.3,z1-z0],[(x0+x1)/2,z0,x1-x0,0.3],[(x0+x1)/2,z1,x1-x0,0.3],[x1,283.5,0.3,9],[x1,295.5,0.3,3]]){
      const wall=new THREE.Mesh(new THREE.BoxGeometry(ww,3.5,dd),stone);wall.position.set(px,1.75,pz);g.add(wall);
    }
    for(const pz of [283.5,289.5])for(const px of [13.5,19.5,25.5,31.5]){
      const arch=new THREE.Mesh(new THREE.TorusGeometry(3,0.16,4,16,Math.PI),this.mat.get('brick'));arch.position.set(px,2.7,pz);arch.scale.y=0.2;g.add(arch);
    }
    const stairs=new THREE.Group();stairs.name='cistern-descending-stairs';g.add(stairs);
    for(let i=0;i<8;i++){
      const step=new THREE.Mesh(new THREE.BoxGeometry(0.375,0.16,5.8),stone);step.position.set(42+(i+0.5)*0.375,(i+0.5)*0.4-0.08,291);stairs.add(step);
      const edge=new THREE.Mesh(new THREE.BoxGeometry(0.04,0.018,5.7),this.mat.get('plaster'));edge.position.set(42+i*0.375+0.02,(i+0.5)*0.4+0.01,291);stairs.add(edge);
    }
    for(const pz of [287.9,294.1]){
      const side=new THREE.Mesh(new THREE.BoxGeometry(3.3,3.9,0.25),stone);side.position.set(43.5,1.9,pz);g.add(side);
    }
    const portal=new THREE.Mesh(new THREE.BoxGeometry(0.45,0.3,6.5),stone);portal.position.set(45,6,291);g.add(portal);
    for(const pz of [287.9,294.1]){const post=new THREE.Mesh(new THREE.BoxGeometry(0.45,2.8,0.45),stone);post.position.set(45,4.6,pz);g.add(post);}
    const lamp=new THREE.PointLight(0xffc185,5,9,2);lamp.position.set(42,2.6,291);g.add(lamp);
  }

  /** Hagia Eirene: the other great church, its dome rising from the band that
   *  shares a wall with Hagia Sophia's. */
  addHagiaEirene(site, g) {
    const { x, y, w } = site.band;
    const cx = (x + w / 2) * CELL, cz = (y + 0.5) * CELL;
    const plaster = this.mat.get('plaster'), gold = this.mat.get('gold');
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 1.5, 16), plaster);
    drum.position.set(cx, WALL_H + 0.75, cz);
    const trim = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.26, 16), gold);
    trim.position.set(cx, WALL_H + 1.42, cz);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), plaster);
    dome.position.set(cx, WALL_H + 1.5, cz);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.16), gold);
    crossV.position.set(cx, WALL_H + 4.1, cz);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.6), gold);
    crossH.position.set(cx, WALL_H + 4.25, cz);
    // A small practice hall off the square, with a genuine walkable doorway.
    const room=new THREE.Group();room.name='choir-practice-room';g.add(room);
    this.choirRoomBounds=new THREE.Box3(new THREE.Vector3(84,0,320),new THREE.Vector3(99,7,333));
    const wall=(w,h,d,x,y,z,solid=true)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),plaster);m.position.set(x,y,z);room.add(m);if(solid)this.addCollider(x,z,w,d,h,site.id);};
    wall(0.3,7,13,84,3.5,326.5);wall(0.3,7,13,99,3.5,326.5);
    wall(15,7,0.3,91.5,3.5,333);
    wall(4.7,7,0.3,86.35,3.5,320);wall(7.7,7,0.3,95.15,3.5,320);
    wall(2.6,3.8,0.3,90,5.1,320,false);
    wall(15.3,0.25,13.3,91.5,7.05,326.5,false);
    const floor=new THREE.Mesh(new THREE.BoxGeometry(14.7,0.08,12.7),this.mat.get('wood_floor'));floor.position.set(91.5,0.18,326.5);room.add(floor);
    for(const x of [87.5,92.5]){
      const stand=new THREE.Mesh(new THREE.BoxGeometry(0.55,0.06,0.4),this.mat.get('wood_floor'));stand.position.set(x,1.05,323.7);stand.rotation.x=0.25;room.add(stand);
      const support=new THREE.Mesh(new THREE.BoxGeometry(0.06,1,0.06),this.mat.get('wood_floor'));support.position.set(x,0.5,323.7);room.add(support);
      const page=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.012,0.3),new THREE.MeshLambertMaterial({color:0xe3d5b3}));page.position.set(x,1.09,323.7);page.rotation.x=0.25;room.add(page);
    }
    const light=new THREE.PointLight(0xffd29b,18,16,2);light.position.set(90,4.5,325);room.add(light);
    g.add(drum, trim, dome, crossV, crossH);
  }

  /** Everything the approach card knows about: the additions, each with its
   *  explanation, plus Hagia Sophia, which is fixed scenery but deserves to be
   *  named as you come up to it. Assembled here because this is where every
   *  position is known. */
  landmarks() {
    const out = [
      ...HARBOURS.map((w) => ({
        id: w.id, label: w.label, note: w.note,
        x: (w.quay.x + w.quay.w / 2) * CELL, z: (w.quay.y + w.quay.h / 2) * CELL,
      })),
      ...SITES.map((s) => {
        const c = s.approach
          ? { x: s.approach.x * CELL, z: s.approach.y * CELL }
          : this.siteCentre(s);
        // Roadside sites are big enough to walk into, so the card answers to
        // their whole footprint, not just the point at the road edge.
        const box = s.approach && {
          minX: s.area.x * CELL, maxX: (s.area.x + s.area.w) * CELL,
          minZ: s.area.y * CELL, maxZ: (s.area.y + s.area.h) * CELL,
        };
        return { id: s.id, label: s.label, note: s.note, x: c.x, z: c.z, ...(box && { box }) };
      }),
    ];
    if (this.hagiaCentre) {
      out.push({
        id: 'hagiaSophia', label: 'HAGIA SOPHIA', note: HAGIA_NOTE, fixed: true,
        x: this.hagiaEntrance?.x??this.hagiaCentre.x, z: this.hagiaEntrance?.z??this.hagiaCentre.z,
      });
    }
    return out;
  }

  build() {
    const { grid, cells } = LEVEL;
    const wallGeo = [], colGeo = [], woodGeo = [], ceilGeo = [];
    const corniceGeo = [], roofGeo = [], domeGeo = [], domeCrossGeo = [], towerGeo = [], towerCapGeo = [];

    const isHouse = (x, z) => x >= HOUSE.x && x < HOUSE.x + HOUSE.w && z >= HOUSE.y && z < HOUSE.y + HOUSE.h;
    const inHagia = (x, z) => x >= HAGIA.x && x < HAGIA.x + HAGIA.w && z >= HAGIA.y && z < HAGIA.y + HAGIA.h;
    // Any dome band keeps its mass, for the same reason Hagia Sophia's does: the
    // drum stands on the band the mass raises, and skipping the mass leaves the
    // dome floating over a see-through void.
    const domeBands = SITES.filter((s) => s.kind === 'domeBand').map((s) => s.band);
    const inDomeBand = (x, z) => inHagia(x, z)
      || domeBands.some((b) => x >= b.x && x < b.x + b.w && z >= b.y && z < b.y + 1);
    const inSet = (cells, x, z) => cells.some(([a, b]) => a === x && b === z);

    for (let z = 0; z < MAP_H; z++) {
      for (let x = 0; x < MAP_W; x++) {
        const t = grid[z][x];
        const cx = (x + 0.5) * CELL;
        const cz = (z + 0.5) * CELL;
        switch (t) {
          case '#': {
            // A wing's sea wall band is built by addHarbour() as a crenellated
            // parapet rather than a roofed building, but its cells still collide
            // like any wall cell — tagged with the wing, so hiding the wing lifts
            // the block as well as the parapet.
            const band = HARBOURS.find((w) => w.wall.y === z && x >= w.wall.x0 && x <= w.wall.x1);
            this.addCollider(cx, cz, CELL, CELL, WALL_H, band ? band.id : null);
            // The nobleman's house covers its own cells — its mesh is solid to
            // the ground, so it needs no wall mass underneath.
            if (isHouse(x, z)) break;
            // The parapet stands in for the mass, so no mass here.
            if (band) break;
            // Building mass: light plaster facade up to the roofline.
            const g = new THREE.BoxGeometry(CELL, WALL_H, CELL);
            g.translate(cx, WALL_H / 2, cz);
            wallGeo.push(g);
            // The band the dome stands on is solid but unroofed: skipping this
            // mass left the drum floating over a see-through void, which the
            // lowered sea wall then exposed from the harbour.
            if (inDomeBand(x, z)) break;
            if (MONASTERY) break;   // indoors: the ceiling covers the mass
            const kind = inSet(DOME_CELLS, x, z) ? 'dome' : inSet(TOWER_CELLS, x, z) ? 'tower' : roofKind(x, z);
            if (kind === 'dome') {
              const drum = new THREE.CylinderGeometry(1.0, 1.0, 0.7, 10);
              drum.translate(cx, WALL_H + 0.35, cz);
              domeGeo.push(drum);
              const hemis = new THREE.SphereGeometry(1.05, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
              hemis.translate(cx, WALL_H + 0.7, cz);
              domeGeo.push(hemis);
              const cv = new THREE.BoxGeometry(0.09, 0.52, 0.09);
              cv.translate(cx, WALL_H + 1.55, cz);
              domeCrossGeo.push(cv);
              const ch = new THREE.BoxGeometry(0.09, 0.09, 0.28);
              ch.translate(cx, WALL_H + 1.63, cz);
              domeCrossGeo.push(ch);
            } else if (kind === 'tower') {
              const shaft = new THREE.BoxGeometry(CELL * 0.7, 4.2, CELL * 0.7);
              shaft.translate(cx, WALL_H + 2.1, cz);
              towerGeo.push(shaft);
              const cap = new THREE.ConeGeometry(0.95, 1.1, 8);
              cap.translate(cx, WALL_H + 4.75, cz);
              towerCapGeo.push(cap);
              const cv = new THREE.BoxGeometry(0.09, 0.55, 0.09);
              cv.translate(cx, WALL_H + 5.6, cz);
              domeCrossGeo.push(cv);
            } else {
              const parapet = new THREE.BoxGeometry(CELL, 1.1, CELL);
              parapet.translate(cx, WALL_H + 0.55, cz);
              roofGeo.push(parapet);
              const cornice = new THREE.BoxGeometry(CELL + 0.42, 0.36, CELL + 0.42);
              cornice.translate(cx, WALL_H + 1.18, cz);
              corniceGeo.push(cornice);
            }
            break;
          }
          case 'c': {
            const g = new THREE.BoxGeometry(CELL * 0.8, WALL_H, CELL * 0.8);
            g.translate(cx, WALL_H / 2, cz);
            colGeo.push(g);
            this.addCollider(cx, cz, CELL * 0.8, CELL * 0.8);
            break;
          }
          case 'F': {
            if(!MONASTERY){this.addCourtFountain(cx,cz);break;}
            // fountain in the gate court: stone basin + still water + glow
            const basin = new THREE.Mesh(
              new THREE.CylinderGeometry(1.1, 1.25, 0.7, 10),
              this.mat.get('stone_wall')
            );
            basin.position.set(cx, 0.35, cz);
            const water = new THREE.Mesh(
              new THREE.CylinderGeometry(0.9, 0.9, 0.06, 12),
              new THREE.MeshStandardMaterial({
                color: 0x22445a, emissive: 0x16384a, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.1,
              })
            );
            water.position.set(cx, 0.72, cz);
            const rim = new THREE.Mesh(
              new THREE.TorusGeometry(1.12, 0.08, 6, 14),
              this.mat.get('gold')
            );
            rim.position.set(cx, 0.72, cz);
            rim.rotation.x = Math.PI / 2;
            this.group.add(basin, water, rim);
            const fl = new THREE.PointLight(0x7fb4d8, 12, 9, 2);
            fl.position.set(cx, 1.6, cz);
            this.group.add(fl);
            this.trackFlicker(fl, 12);
            this.addCollider(cx, cz, 2.3, 2.3, 1.1);
            break;
          }
          case 'w': {
            // pew / bench in the chapel
            const pew = new THREE.Mesh(
              new THREE.BoxGeometry(CELL * 0.9, 0.55, 0.7),
              this.mat.get('wood_floor')
            );
            pew.position.set(cx, 0.28, cz);
            this.group.add(pew);
            this.addCollider(cx, cz, CELL * 0.9, 0.7, 0.6);
            break;
          }
          default: {
            if (t === '_') {
              const g = new THREE.PlaneGeometry(CELL - 0.08, CELL - 0.08);
              g.rotateX(-Math.PI / 2);
              g.translate(cx, 0.03, cz);
              woodGeo.push(g);
            }
            // the city is open air under the sky dome; the monastery is roofed
            // everywhere but its gate court
            if (MONASTERY && !this.inCourt(x, z)) {
              const c = new THREE.PlaneGeometry(CELL, CELL);
              c.rotateX(Math.PI / 2);
              c.translate(cx, WALL_H, cz);
              ceilGeo.push(c);
            }
          }
        }
      }
    }

    if (wallGeo.length) {
      const mesh = new THREE.Mesh(mergeGeometries(wallGeo), this.mat.get('plaster'));
      this.group.add(mesh);
      wallGeo.forEach((g) => g.dispose());
    }
    if (colGeo.length) {
      const mesh = new THREE.Mesh(mergeGeometries(colGeo), this.mat.get('stone_wall'));
      this.group.add(mesh);
      colGeo.forEach((g) => g.dispose());
    }
    if (woodGeo.length) {
      const mesh = new THREE.Mesh(mergeGeometries(woodGeo), this.mat.get('wood_floor'));
      this.group.add(mesh);
      woodGeo.forEach((g) => g.dispose());
    }
    if (ceilGeo.length) {
      const mesh = new THREE.Mesh(mergeGeometries(ceilGeo), this.mat.get('stone_wall'));
      this.group.add(mesh);
      ceilGeo.forEach((g) => g.dispose());
    }
    if (roofGeo.length) {
      const mesh = new THREE.Mesh(mergeGeometries(roofGeo), this.mat.get('plaster'));
      this.group.add(mesh);
      roofGeo.forEach((g) => g.dispose());
    }
    if (corniceGeo.length) {
      const mesh = new THREE.Mesh(mergeGeometries(corniceGeo), this.mat.get('gold'));
      this.group.add(mesh);
      corniceGeo.forEach((g) => g.dispose());
    }
    if (domeGeo.length) {
      const mesh = new THREE.Mesh(mergeGeometries(domeGeo), this.mat.get('plaster'));
      this.group.add(mesh);
      domeGeo.forEach((g) => g.dispose());
    }
    if (domeCrossGeo.length) {
      const mesh = new THREE.Mesh(mergeGeometries(domeCrossGeo), this.mat.get('gold'));
      this.group.add(mesh);
      domeCrossGeo.forEach((g) => g.dispose());
    }
    if (towerGeo.length) {
      const mesh = new THREE.Mesh(mergeGeometries(towerGeo), this.mat.get('plaster'));
      this.group.add(mesh);
      towerGeo.forEach((g) => g.dispose());
    }
    if (towerCapGeo.length) {
      const mesh = new THREE.Mesh(mergeGeometries(towerCapGeo), this.mat.get('roof'));
      this.group.add(mesh);
      towerCapGeo.forEach((g) => g.dispose());
    }

    // Street paving is cut away over the stair and reservoir; the cistern has
    // its own lower floor and a permanent masonry roof at street level.
    let floorGeometry=new THREE.PlaneGeometry(MAP_W*CELL,MAP_H*CELL);
    if(!MONASTERY){
      const outline=new THREE.Shape();outline.moveTo(0,0);outline.lineTo(MAP_W*CELL,0);outline.lineTo(MAP_W*CELL,-MAP_H*CELL);outline.lineTo(0,-MAP_H*CELL);outline.closePath();
      const hole=new THREE.Path();hole.moveTo(6,-279);hole.lineTo(6,-297);hole.lineTo(42,-297);hole.lineTo(42,-294);hole.lineTo(45,-294);hole.lineTo(45,-288);hole.lineTo(42,-288);hole.lineTo(42,-279);hole.closePath();outline.holes.push(hole);
      const geometry=new THREE.ShapeGeometry(outline),positions=geometry.attributes.position,uv=geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,positions.getX(i)/(MAP_W*CELL),-positions.getY(i)/(MAP_H*CELL));
      geometry.rotateX(-Math.PI/2);floorGeometry.dispose();floorGeometry=geometry;
      const fillShape=new THREE.Shape(hole.getPoints());const fillGeometry=new THREE.ShapeGeometry(fillShape),fp=fillGeometry.attributes.position,fu=fillGeometry.attributes.uv;
      for(let i=0;i<fu.count;i++)fu.setXY(i,fp.getX(i)/(MAP_W*CELL),-fp.getY(i)/(MAP_H*CELL));fillGeometry.rotateX(-Math.PI/2);
      this.cisternClosedGround=new THREE.Mesh(fillGeometry,this.mat.get('stone_floor'));this.cisternClosedGround.visible=FEATURES.cistern===false;this.group.add(this.cisternClosedGround);
    }
    const floor = new THREE.Mesh(
      floorGeometry,
      this.mat.get('stone_floor')
    );
    if(MONASTERY){floor.rotation.x=-Math.PI/2;floor.position.set((MAP_W*CELL)/2,0,(MAP_H*CELL)/2);}
    this.group.add(floor);
    // Tile every map of the floor, not just its colour: a normal, roughness or
    // AO map left at 1×1 is stretched over the whole city, and a dark seam in
    // it became a stripe running the length of the Pilgrim Way.
    const floorMat = this.mat.get('stone_floor');
    for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) floorMat[key]?.repeat.set(MAP_W, MAP_H);

    if (MONASTERY) {
      // the city's systems still expect a group per addition; here each is empty and hidden
      for (const id of Object.keys(FEATURES)) {
        if (this.featureGroups[id]) continue;
        const g = new THREE.Group(); g.name = `feature-${id}`; g.visible = false;
        this.featureGroups[id] = g; this.group.add(g);
      }
      this.buildMonasteryLight();
      return this.buildMonasteryFigures(cells);
    }

    // --- lights: daylight sun + warm sky; no candles — it is broad daylight ----
    const hemi = new THREE.HemisphereLight(0xbfd8ef, 0x8a7a5a, 1.0);
    this.group.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff1d6, 2.6);
    sun.position.set(-24, 36, -14);
    this.group.add(sun);

    // --- sky dome: the open-air roof of the whole walk -----------------------
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(250, 24, 12),   // wide enough to hold the whole city, so the long views keep their sky
      new THREE.MeshBasicMaterial({
        map: makeSkyTexture(),
        side: THREE.BackSide,
        fog: false,
        depthWrite: false,
      }),
    );
    sky.renderOrder = -10;
    sky.position.set((MAP_W * CELL) / 2, 9, (MAP_H * CELL) / 2);
    this.group.add(sky);
    this.skyDome = sky;

    this.addHouse();
    this.addHagiaSophia();
    for (const wing of HARBOURS) this.addHarbour(wing);
    for (const site of SITES) this.addSite(site);

    this.placeDecor(cells);
    return this.spawns;
  }

  inCourt(x, z) {
    const c = LEVEL.rooms.court;
    return x >= c.x && x < c.x + c.w && z >= c.y && z < c.y + c.h;
  }

  /** Banners and the other decor cells, then every marker's position. */
  placeDecor(cells) {
    for (const [key, t] of cells) {
      const [x, z] = key.split(',').map(Number);
      const p = this.centerOf(x, z);
      switch (t) {
        case 'V': {
          const icon = new AnimatedSprite('banner', 2.6);
          icon.mesh.position.set(p.x, 2.6 / 2 + 0.8 + 0.05, p.z);
          icon.setAnimation('idle', { fps: 2 });
          this.group.add(icon.mesh);
          this.spawns.V.push(icon);
          this.animSprites.push(icon);
          break;
        }
        default: {
          if (this.spawns[t]) this.spawns[t].push(p.clone());
        }
      }
    }

  }

  /** The old monastery, lit as it first was: a dim blue night, torches along
   *  the walls, and candle pools at the elder and the altar. */
  buildMonasteryLight() {
    this.group.add(new THREE.HemisphereLight(0x3a4a7a, 0x141008, 0.95));
    const { mainroad, tempter, brother, ladder, chapel, court } = LEVEL.rooms;
    const spots = [];
    for (let y = mainroad.y + 2; y < mainroad.y + mainroad.h; y += 5) spots.push([mainroad.x, y], [mainroad.x + mainroad.w - 1, y]);
    for (const r of [tempter, brother, ladder, chapel]) spots.push([r.x, r.y], [r.x + r.w - 1, r.y]);
    spots.push([court.x, court.y + court.h - 1]);
    for (const [x, y] of spots) {
      const p = this.centerOf(x, y);
      const torch = new AnimatedSprite('torch', 1.25);
      torch.mesh.position.set(p.x, 1.25 / 2 + 0.05, p.z);
      torch.setAnimation('idle', { fps: 9 });
      this.group.add(torch.mesh);
      this.animSprites.push(torch);
      const light = new THREE.PointLight(0xffa04a, 14, 10, 2);
      light.position.set(p.x, 1.9, p.z);
      this.group.add(light);
      this.trackFlicker(light, 14);
    }
    const sign = makeWayfindingLabel('TEST AREA · OLD MONASTERY');
    sign.name = 'test-area-sign';
    const s = this.centerOf(court.x + 5, court.y + 1);
    sign.position.set(s.x, 4.6, s.z);
    sign.scale.set(9.6, 1.6, 1);
    this.group.add(sign);
  }

  /** The monastery's people and thresholds: the decor, the Ladder gate, the
   *  elder and altar, the three adversaries in their rooms, and the
   *  storytelling props that belong to each room. */
  buildMonasteryFigures(cells) {
    this.placeDecor(cells);
    // gold trim on the Ladder gate (decorative, non-solid)
    const gateLight = new THREE.PointLight(PALETTE.gold, 18, 14, 2);
    gateLight.position.copy(this.spawns.L[0]);
    gateLight.position.y = 2.2;
    this.group.add(gateLight);
    this.gateLight = gateLight;
    this.addLadderGate();

    // the elder sits in candle-light so he is plainly visible
    const pastoral = new THREE.Group();
    pastoral.name = 'pastoral-landmarks';
    if (this.spawns.E.length) {
      const elderLight = new THREE.PointLight(0xffb45e, 30, 8, 2);
      elderLight.position.copy(this.spawns.E[0]);
      elderLight.position.y = 1.8;
      this.group.add(elderLight);
      this.trackFlicker(elderLight, 30);

      const elder = new AnimatedSprite('elder', 2.55);
      elder.mesh.position.copy(this.spawns.E[0]);
      elder.mesh.position.y = 1.32;
      elder.setAnimation('idle', { fps: 6 });
      const elderShadow = new AnimatedSprite('shadow', 1.45);
      elderShadow.mesh.position.copy(this.spawns.E[0]);
      elderShadow.mesh.position.y = 0.06;
      elderShadow.setAnimation('idle');
      elder.mesh.name = 'elder-visible';
      elderShadow.mesh.name = 'elder-shadow';
      pastoral.add(elder.mesh, elderShadow.mesh);
      this.animSprites.push(elder, elderShadow);
      this.elder = elder;
      this.addCollider(this.spawns.E[0].x, this.spawns.E[0].z, 0.8, 0.8, 2.4);
    }

    if (this.spawns.A.length) {
      const p = this.spawns.A[0];
      const altar = new THREE.Group();
      altar.name = 'confession-altar';
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 0.78, 2.35),
        this.mat.get('stone_wall'),
      );
      base.position.set(p.x, 0.39, p.z);
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(1.48, 0.12, 2.5),
        this.mat.get('gold'),
      );
      top.position.set(p.x, 0.84, p.z);
      const crossVertical = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.25, 0.14),
        this.mat.get('gold'),
      );
      crossVertical.position.set(p.x, 1.55, p.z);
      const crossHorizontal = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.14, 0.82),
        this.mat.get('gold'),
      );
      crossHorizontal.position.set(p.x, 1.68, p.z);
      const rug = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 2.4),
        this.mat.get('icon'),
      );
      rug.rotation.x = -Math.PI / 2;
      rug.rotation.z = Math.PI / 2;
      rug.position.set(p.x - 2.4, 0.045, p.z);
      altar.add(base, top, crossVertical, crossHorizontal, rug);

      const altarLight = new THREE.PointLight(PALETTE.gold, 32, 9, 2);
      altarLight.position.set(p.x - 0.45, 2.0, p.z);
      this.group.add(altarLight);
      this.trackFlicker(altarLight, 32);
      pastoral.add(altar);
      this.altar = altar;
      this.addCollider(p.x, p.z, 1.35, 2.35, 0.9);
    }
    this.group.add(pastoral);
    this.pastoralLandmarks = pastoral;

    // the three thresholds wait visibly in their rooms, so the pilgrim sees
    // who is coming before stumbling into the encounter
    const { tempter: tr, brother: br, ladder: lr } = LEVEL.rooms;
    const spots = { tempter: [tr.x + 4, tr.y + 3], brother: [br.x + 4, br.y + 3], pride: [lr.x + 2, lr.y + 1] };
    const heights = { tempter: 2.0, brother: 2.2, pride: 3.0 };
    for (const [id, [gx, gz]] of Object.entries(spots)) {
      const p = this.centerOf(gx, gz);
      const h = heights[id];
      const spr = new AnimatedSprite(id, h);
      spr.mesh.position.set(p.x, h / 2 + 0.05, p.z);
      spr.setAnimation('idle', { fps: 7 });
      this.group.add(spr.mesh);
      const sh = new AnimatedSprite('shadow', 1);
      sh.size = h * 0.8;
      sh.mesh.position.set(p.x, 0.06, p.z);
      sh.setAnimation('idle');
      this.group.add(sh.mesh);
      this.worldEnemies[id] = { sprite: spr, shadow: sh };
      this.animSprites.push(spr, sh);
    }

    this.addThresholdStorytelling();

    return this.spawns;
  }

  /** Keep nearby names from covering one another as their type stays legible. */
  updateWayfinding(camera) {
    if(!this.wayfindingLabels){this.wayfindingLabels=[];this.group.traverse(o=>{if(o.userData.wayfindingAspect)this.wayfindingLabels.push(o);});}
    if(this.quietSigns){for(const label of this.wayfindingLabels)label.visible=false;return;}
    // The practice room has its own names; distant city signs stay outdoors.
    if(FEATURES.hagiaEirene!==false&&this.choirRoomBounds?.containsPoint(camera.position)){for(const label of this.wayfindingLabels)label.visible=false;return;}
    camera.updateMatrixWorld();
    const position=new THREE.Vector3(),projected=new THREE.Vector3(),candidates=[];
    for(const label of this.wayfindingLabels){
      label.visible=false;
      let enabled=true;for(let p=label.parent;p;p=p.parent)if(!p.visible){enabled=false;break;}
      if(!enabled)continue;
      label.getWorldPosition(position);projected.copy(position).project(camera);
      const depth=-position.applyMatrix4(camera.matrixWorldInverse).z;
      if(depth<=0||depth>=180||Math.abs(projected.y)>1.1||Math.abs(projected.x)>1.2)continue;
      const height=wayfindingHeight(depth,label.userData.wayfindingAspect),width=height*label.userData.wayfindingAspect;
      const x=(projected.x+1)*320,y=(1-projected.y)*180;
      candidates.push({label,x,y,width,height,score:Math.hypot(projected.x,projected.y)+depth*0.001});
    }
    const placed=[];
    for(const c of candidates.sort((a,b)=>a.score-b.score)){
      if(placed.length>=3)break;
      if(placed.some(p=>Math.abs(c.x-p.x)<(c.width+p.width)/2+6&&Math.abs(c.y-p.y)<(c.height+p.height)/2+6))continue;
      c.label.visible=true;placed.push(c);
    }
  }

  /** Flicker candle lights + face world billboards toward the camera every frame. */
  update(dt, time, camera) {
    if(camera)this.updateWayfinding(camera);
    // the harbour sea drifts slowly, like the sketch's ruled water breathing
    if (this.seaTextures) {
      for (const tex of this.seaTextures) {
        tex.offset.x = (tex.offset.x + dt * 0.006) % 1;
        tex.offset.y = (tex.offset.y + dt * 0.003) % 1;
      }
    }
    for (let i = 0; i < this.candleLights.length; i++) {
      const l = this.candleLights[i];
      const base = l.userData.flickerBase ?? 20;
      l.intensity = base * (1 + Math.sin(time * 11 + i * 2.7) * 0.08 + Math.sin(time * 27 + i * 5.1) * 0.04);
    }
    if (this.ladderGuidance?.visible && this.ladderPathMaterial) {
      this.ladderPathMaterial.opacity = 0.32 + Math.sin(time * 2.4) * 0.1;
    }
    // the Ladder gate shines brighter as grace grows (set externally)
    if (camera) {
      for (const s of this.animSprites) s.update(dt, camera);
    }
  }

  raycast(ox, oy, oz, dx, dy, dz, maxT) {
    let best = maxT;
    for (const c of this.colliders) {
      if (!this.colliderLive(c)) continue;
      let tmin = 0, tmax = maxT;
      if (Math.abs(dx) < 1e-9) { if (ox < c.minX || ox > c.maxX) continue; }
      else {
        let t1 = (c.minX - ox) / dx, t2 = (c.maxX - ox) / dx;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (Math.abs(dy) < 1e-9) { if (oy < 0 || oy > c.top) continue; }
      else {
        let t1 = (0 - oy) / dy, t2 = (c.top - oy) / dy;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (Math.abs(dz) < 1e-9) { if (oz < c.minZ || oz > c.maxZ) continue; }
      else {
        let t1 = (c.minZ - oz) / dz, t2 = (c.maxZ - oz) / dz;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (tmin < best) best = tmin;
    }
    return best;
  }

  collideCircle(px, pz, radius, out) {
    for (const c of this.colliders) {
      if (!this.colliderLive(c)) continue;
      const nx = Math.max(c.minX, Math.min(px, c.maxX));
      const nz = Math.max(c.minZ, Math.min(pz, c.maxZ));
      const ddx = px - nx, ddz = pz - nz;
      const d2 = ddx * ddx + ddz * ddz;
      if (d2 >= radius * radius) continue;
      const d = Math.sqrt(d2);
      if (d < 1e-6) {
        const pl = px - c.minX, pr = c.maxX - px;
        const pb = pz - c.minZ, pt = c.maxZ - pz;
        const m = Math.min(pl, pr, pb, pt);
        if (m === pl) out.x = c.minX - radius;
        else if (m === pr) out.x = c.maxX + radius;
        else if (m === pb) out.z = c.minZ - radius;
        else out.z = c.maxZ + radius;
      } else {
        const push = (radius - d) / d;
        out.x = px + ddx * push;
        out.z = pz + ddz * push;
      }
      return true;
    }
    return false;
  }
}
