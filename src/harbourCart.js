import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FEATURES } from './config.js';
import { grantKeepsake } from './inventory.js';
import { makeBeacon, makePerson } from './activities/siteKit.js';

const START = { x: 61.5, z: 356.5 };
// Start angled toward the open lane past the first crates, not straight into them.
const START_YAW = Math.atan2(61.5 - 54, 356.5 - 361);   // the lane z 358.5-361.5 runs clear to the dock
const PORTER = { x: 49, z: 354.9 };
const DOCK = { x: 34, z: 359.5 };

/** A small vehicle inside the existing quay. No second scene or renderer. */
export class HarbourCart {
  constructor({ level, player, camera, branch, hud, leave, onDelivery = () => {} }) {
    Object.assign(this, { level, player, camera, branch, hud, leave, onDelivery });
    this.keys = {}; this.active = false;
    this.porter = { id: 'harbour-porter', name: 'Gregorios · Dock porter', role: 'worker', ...PORTER };
    level.npcs.push(this.porter);
    this.group = new THREE.Group(); this.group.name = 'harbour-cart-experience';
    level.featureGroups.harbour.add(this.group);
    this.cart = new THREE.Group(); this.cart.name = 'grain-handcart'; this.group.add(this.cart);
    const wood = level.mat.get('wood_floor');
    const parts = [];
    const box = (w,h,d,x,y,z) => { const g = new THREE.BoxGeometry(w,h,d); g.translate(x,y,z); parts.push(g); };
    box(1.35,0.16,1.7,0,0.65,0);
    for (const x of [-0.67,0.67]) { box(0.1,0.46,1.7,x,0.94,0); box(0.08,0.08,2.1,x,0.7,1.2); }
    box(1.35,0.46,0.1,0,0.94,-0.85);
    const frame = new THREE.Mesh(mergeGeometries(parts), wood); this.cart.add(frame); parts.forEach(g=>g.dispose());
    this.wheels = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.37,0.37,0.14,10).rotateZ(Math.PI/2), level.mat.get('stone_wall'), 4);
    this.cart.add(this.wheels);
    this.sacks = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.22,0.32,3,6), new THREE.MeshLambertMaterial({color:0xbdae79}),8);
    this.cart.add(this.sacks); this.dummy = new THREE.Object3D();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.23,0.33,1.08,6), new THREE.MeshLambertMaterial({color:0x537887}));
    body.position.y=0.61;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19,6,5), new THREE.MeshLambertMaterial({color:0xad805e})); head.position.y=1.35;
    this.worker = new THREE.Group(); this.worker.name=this.porter.id; this.worker.add(body,head); this.group.add(this.worker);
    const porterLoad = new THREE.Mesh(this.sacks.geometry,this.sacks.material);
    porterLoad.position.set(0.35,0.85,0.2);porterLoad.rotation.z=0.6;this.worker.add(porterLoad);
    this.porterLoad=porterLoad;
    this.foreman=makePerson(level,this.group,{id:'harbour-foreman',name:'The foreman',x:32,z:358,color:0x86603e});
    this.foremanArms=[-1,1].map(side=>{const arm=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.6,0.12),new THREE.MeshLambertMaterial({color:0x86603e}));arm.position.set(side*0.3,0.85,0);this.foreman.figure.add(arm);return arm;});
    this.delivered=new THREE.InstancedMesh(this.sacks.geometry,this.sacks.material,8);this.group.add(this.delivered);
    const crateGeo = new THREE.BoxGeometry(1.1,1.1,1.1);
    this.crates = new THREE.InstancedMesh(crateGeo,wood,2);
    [{x:54,z:357.1},{x:43,z:356.4}].forEach((p,i)=>{
      this.dummy.position.set(p.x,0.55,p.z);this.dummy.updateMatrix();this.crates.setMatrixAt(i,this.dummy.matrix);
      level.addCollider(p.x,p.z,1.1,1.1,1.1,'harbour');
    }); this.group.add(this.crates);
    this.goal = new THREE.Mesh(new THREE.TorusGeometry(1.25,0.07,4,24).rotateX(Math.PI/2),new THREE.MeshLambertMaterial({color:0xf3d276}));
    this.goal.position.set(DOCK.x,0.09,DOCK.z);this.group.add(this.goal);
    // Gold markers you can see down the quay: the porter until he is helped, and the ship's loading point.
    this.dockBeacon=makeBeacon(this.group);this.dockBeacon.position.set(DOCK.x,0,DOCK.z);
    this.porterBeacon=makeBeacon(this.group);this.bumpAt=0;
    this.el=document.createElement('div'); this.el.id='cart-hud';this.el.className='panel';this.el.style.display='none';
    this.el.innerHTML='<strong>THE LAST CART</strong><div class="cart-status"></div><div class="cart-controls">W / ↑ push · S / ↓ brake · A/D steer · E help · Q / Esc leave · R restart</div>';
    document.getElementById('hud').appendChild(this.el);
    window.addEventListener('blur',()=>{this.keys={};});
    this.steeringHelp=true;
    this.reset();
  }
  reset() {
    this.aftermathTime=0;this.unloaded=0;this.delivered.visible=false;this.porterLoad.visible=true;
    this.worker.rotation.set(0,0,0);this.foreman.figure.position.set(32,0,358);this.foreman.figure.rotation.set(0,0,0);
    this.foremanArms.forEach(arm=>arm.rotation.set(0,0,0));
    this.x=START.x;this.z=START.z;this.yaw=START_YAW;this.speed=0;this.balance=0;this.cargo=100;this.time=0;
    this.stuckFor=0;this.sHeld=0;this.jamAt=-9;this.bumpAt=0;
    this.helped=false;this.nearPorter=false;this.cheered=false;this.helpTime=0;this.wheelAngle=0;this.result=null;this.lookYaw=0;this.pitch=-0.15;this.keys={};
    this.worker.position.set(PORTER.x,0,PORTER.z);this.porter.x=PORTER.x;this.porter.z=PORTER.z;
    this.syncMeshes();
  }
  canBoard(pos) { return FEATURES.harbour!==false && (Math.hypot(pos.x-this.x,pos.z-this.z)<3.4 || Math.hypot(pos.x-START.x,pos.z-START.z)<3.4); }
  start() { this.hud.clearResult(); this.hud.message('The last grain cart must reach the ship before the bell. Push on alone and the foreman praises you, or stop on the way to help Gregorios the porter with his load.',6500);this.active=true;this.reset();this.el.style.display='block';this.player.clearKeys();this.followCamera();this.status(); }
  lookBy(x,y) { this.lookYaw=THREE.MathUtils.clamp(this.lookYaw-x,-1.5,1.5);this.pitch=THREE.MathUtils.clamp(this.pitch-y,-1.1,0.7); }
  key(e,down) {
    const code=({ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'})[e.code] || e.code;
    if (['KeyW','KeyS','KeyA','KeyD','KeyE','KeyQ','KeyR','Escape'].includes(code)) e.preventDefault();
    this.keys[code]=down;
    if(!down||e.repeat)return;
    if(code==='KeyQ'||code==='Escape')this.close();
    else if(code==='KeyR')this.start();
    else if(code==='KeyE'&&!this.result&&!this.helped&&Math.hypot(this.x-PORTER.x,this.z-PORTER.z)<7&&this.speed>=0.7)this.hud.message('Stop the cart first (S), then E.',1800);
    else if(code==='KeyE'&&!this.result&&!this.helped&&Math.hypot(this.x-PORTER.x,this.z-PORTER.z)<7&&this.speed<0.7){
      this.helped=true;this.helpTime=2.5;this.speed=0;
      this.hud.message('Gregorios: “Thank you. Let me steady your grain while we walk.”',3500);
    }
  }
  update(dt) {
    if(!this.active)return;
    if(FEATURES.harbour===false){this.close();return;}
    if(document.hidden){this.keys={};return;}
    if(!this.result){
      this.time+=dt;
      if(this.helpTime>0)this.helpTime=Math.max(0,this.helpTime-dt);
      else {
        const previousX=this.x,previousZ=this.z;
        const turn=(this.keys.KeyA?1:0)-(this.keys.KeyD?1:0);
        // S brakes; just after a bump it also backs the cart up slowly, so a jam against a crate can be cleared.
        // Held S also backs up once the cart has stopped (after a short hold, so braking to turn does not reverse).
        this.sHeld=this.keys.KeyS&&!this.keys.KeyW&&this.speed<=0.05?(this.sHeld??0)+dt:0;
        const jammed=this.time-(this.jamAt??-9)<2.5||this.sHeld>0.6, drag=-Math.sign(this.speed)*Math.min(Math.abs(this.speed),dt*2.2);
        this.speed=THREE.MathUtils.clamp(this.keys.KeyS?this.speed-dt*(this.speed>0?6:1.6):this.keys.KeyW?this.speed+dt*(Math.hypot(this.x-DOCK.x,this.z-DOCK.z)<6&&this.speed>1.6?0:2.8):this.speed+drag,jammed&&this.keys.KeyS&&!this.keys.KeyW?-1.2:0,4.2);
        this.yaw+=turn*dt*(0.45+0.45*Math.min(1,Math.abs(this.speed)/2));   // gentle at a crawl, fuller at speed
        // Follow the open side of the quay, leaving the choice to stop to the player.
        if(this.steeringHelp&&!turn&&this.keys.KeyW){
          const target=this.x>57?{x:57,z:360}:DOCK;
          let off=Math.atan2(this.x-target.x,this.z-target.z)-this.yaw;
          off=Math.atan2(Math.sin(off),Math.cos(off));
          this.yaw+=THREE.MathUtils.clamp(off,-dt*1.8,dt*1.8);
          this.speed=Math.min(this.speed,2);
        }
        // On the last stretch the dockhands guide the shafts: with no A/D held, the cart eases toward the ship.
        if(!turn&&this.keys.KeyW&&Math.hypot(this.x-DOCK.x,this.z-DOCK.z)<10){let off=Math.atan2(this.x-DOCK.x,this.z-DOCK.z)-this.yaw;off=Math.atan2(Math.sin(off),Math.cos(off));this.yaw+=THREE.MathUtils.clamp(off,-dt*0.8,dt*0.8);}
        this.balance=(this.balance+turn*this.speed*dt*0.48)*Math.exp(-dt*(this.helped?3:1.2));
        if(Math.abs(this.balance)>0.9)this.cargo=Math.max(0,this.cargo-dt*8);
        const nx=this.x-Math.sin(this.yaw)*this.speed*dt,nz=this.z-Math.cos(this.yaw)*this.speed*dt;
        const out={x:nx,z:nz};
        let hit=false;
        for(let i=0;i<3;i++){if(!this.level.collideCircle(out.x,out.z,0.92,out))break;hit=true;}
        // The pusher must fit behind the handles too: reuse the same quay collisions.
        const behind={x:out.x+Math.sin(this.yaw)*2.1,z:out.z+Math.cos(this.yaw)*2.1};
        // If the pusher brushes a wall, slide the whole cart off it instead of freezing in place.
        const pushed={...behind};let blocked=false;
        for(let i=0;i<3;i++){if(!this.level.collideCircle(pushed.x,pushed.z,0.45,pushed))break;blocked=true;}
        if(blocked){out.x+=pushed.x-behind.x;out.z+=pushed.z-behind.z;blocked=this.level.collideCircle(out.x,out.z,0.92,{...out});}
        if(!blocked){this.wheelAngle+=Math.hypot(out.x-this.x,out.z-this.z)/0.37;this.x=out.x;this.z=out.z;}
        if(hit||blocked){
          const hard=this.speed>2;this.speed*=hard?0.3:0.8;   // a glancing scrape slides along; a hard knock stops the cart
          this.cargo=Math.max(0,this.cargo-dt*(hard?4:0.8));this.jamAt=this.time;
          if(this.time>this.bumpAt){this.bumpAt=this.time+3;this.hud.message('Bump! Grain spills while the cart scrapes. Hold S to back off, then steer around.',2200);}
        }
        // A scraping cart can have speed without making progress along the quay.
        this.stuckFor=this.keys.KeyW&&Math.hypot(this.x-previousX,this.z-previousZ)<dt*0.25?this.stuckFor+dt:0;
      }
      if(this.stuckFor>4){
        // Dockhands lift the cart back into the open lane and point it at the ship.
        this.stuckFor=0;this.z=THREE.MathUtils.clamp(this.z,359,361.5);this.x=Math.max(this.x,DOCK.x+2);
        this.yaw=Math.atan2(this.x-DOCK.x,this.z-DOCK.z);this.speed=0;
        this.hud.message('Two dockhands lift the cart back into the open lane and point it at the ship.',3500);
      }
      if(this.helped&&this.helpTime<=0){
        this.worker.position.set(this.x+Math.cos(this.yaw)*1.5,0,this.z-Math.sin(this.yaw)*1.5);
        this.porter.x=this.worker.position.x;this.porter.z=this.worker.position.z;
      }
      // Passing Gregorios without stopping: the foreman on the ship cheers you on.
      const porterGap=Math.hypot(this.x-PORTER.x,this.z-PORTER.z);
      if(!this.helped&&porterGap<5)this.nearPorter=true;
      else if(!this.helped&&this.nearPorter&&!this.cheered&&porterGap>8){this.cheered=true;this.hud.message('The foreman shouts from the ship: “That is my fastest cart! Keep it coming!” Behind you, Gregorios struggles on alone.',3500);}
      // Dockhands catch the cart anywhere in the gold ring, as long as it is not crashing in.
      if(Math.hypot(this.x-DOCK.x,this.z-DOCK.z)<2.6&&this.speed<2.6){this.speed=0;this.finish(this.helped?'humble':'proud');}
      else if(this.time>=100||this.cargo<=0)this.finish('unfinished',this.cargo<=0?'The last sack spills onto the quay. Try again, and slow down on the turns.':`The bell rings with the cart ${Math.round(Math.hypot(this.x-DOCK.x,this.z-DOCK.z))} paces short of the ship. Try again.`);
    }
    if(this.result)this.advanceAftermath(dt);
    this.syncMeshes();this.followCamera();this.status();
  }
  advanceAftermath(dt) {
    if(!this.result||this.aftermathTime>=8)return;
    this.aftermathTime=Math.min(8,this.aftermathTime+dt);const t=this.aftermathTime;
    if(this.result==='unfinished'){this.worker.rotation.z=t<4?Math.sin(t*4)*0.12:0;return;}
    const p=Math.min(1,t/3);
    this.foreman.figure.position.set(32+(this.x-1.5-32)*p,0,358+(this.z-358)*p);
    this.foreman.figure.rotation.x=t<4?Math.sin(t*5)*0.15:0;
    this.foremanArms.forEach((arm,i)=>{arm.rotation.x=t<4?-0.8:0;arm.rotation.z=t<4?(i?-1:1)*(0.3+Math.abs(Math.sin(t*6))*0.6):0;});
    this.unloaded=Math.min(Math.ceil(this.cargo/12.5),Math.floor(Math.max(0,t-1)*2));
    this.delivered.visible=true;
    for(let i=0;i<8;i++){
      this.dummy.position.set(31+(i%2)*0.5,0.4+Math.floor(i/4)*0.4,359+Math.floor((i%4)/2)*0.5);
      this.dummy.rotation.set(0,0,Math.PI/2);this.dummy.scale.setScalar(i<this.unloaded?1:0);this.dummy.updateMatrix();this.delivered.setMatrixAt(i,this.dummy.matrix);
    }
    this.delivered.instanceMatrix.needsUpdate=true;this.delivered.boundingSphere=null;
    if(this.result==='humble'){
      this.afterWorkerFrom??={x:this.worker.position.x,z:this.worker.position.z};
      const walk=Math.min(1,t/4),from=this.afterWorkerFrom;
      this.worker.position.set(from.x+(32.5-from.x)*walk,0,from.z+(360.5-from.z)*walk);this.porterLoad.visible=t<3;
    } else {
      this.worker.position.set(PORTER.x-Math.min(1,t/8)*2,0,PORTER.z);
      this.worker.rotation.z=t<8?Math.sin(t*5)*0.12:0;
    }
    this.porter.x=this.worker.position.x;this.porter.z=this.worker.position.z;
  }
  updateAftermath(dt){if(!this.active&&this.result){this.advanceAftermath(dt);this.syncMeshes();}}
  syncMeshes() {
    this.cart.position.set(this.x,0,this.z);this.cart.rotation.y=this.yaw;
    for(let i=0;i<4;i++){
      this.dummy.position.set(i%2?0.77:-0.77,0.38,i<2?-0.52:0.52);this.dummy.rotation.set(this.wheelAngle,0,0);this.dummy.scale.set(1,1,1);
      this.dummy.updateMatrix();this.wheels.setMatrixAt(i,this.dummy.matrix);
    } this.wheels.instanceMatrix.needsUpdate=true;
    const remaining=Math.ceil(this.cargo/12.5);
    for(let i=0;i<8;i++){
      this.dummy.position.set((i%2?0.27:-0.27)+this.balance*0.07,1.01+(i>=4?0.38:0),(i%4<2?-0.3:0.3));
      this.dummy.rotation.set(0,0,Math.PI/2+this.balance*0.16);this.dummy.scale.setScalar(i<remaining-this.unloaded?1:0);
      this.dummy.updateMatrix();this.sacks.setMatrixAt(i,this.dummy.matrix);
    }this.sacks.instanceMatrix.needsUpdate=true;
    // Small moving meshes: fixed local bounds avoid per-frame scans.
    this.wheels.boundingSphere??=new THREE.Sphere(new THREE.Vector3(0,0.6,0),2);
    this.sacks.boundingSphere??=new THREE.Sphere(new THREE.Vector3(0,1.2,0),2);
  }
  followCamera() {
    this.player.pos.set(this.x+Math.sin(this.yaw)*2.1,0,this.z+Math.cos(this.yaw)*2.1);
    this.player.vel.set(0,0,0);this.camera.position.set(this.player.pos.x,1.62,this.player.pos.z);
    this.camera.rotation.set(this.pitch,this.yaw+this.lookYaw,0);
  }
  finish(outcome,why) {
    if(this.result)return;
    this.afterWorkerFrom=null;
    this.result=outcome;this.speed=0;this.keys={};
    if(outcome!=='unfinished')this.onDelivery();
    const key='activity:harbour',reward=outcome!=='unfinished'&&!this.branch.flags[key];
    const kept=reward?grantKeepsake(this.branch.inventory,'harbour',outcome):null;
    if(reward){this.branch.setFlag(key,outcome);if(outcome==='humble')this.branch.addGrace(3);else this.branch.addPride(4);this.branch.save();this.hud.revealMeters();this.hud.setMeters(this.branch.pride,this.branch.grace);}
    const text=outcome==='humble'?'You bring the grain aboard together. The foreman thanks you both.' : outcome==='proud'?'The foreman claps you on the back before the whole crew: the fastest cart of the day. Gregorios is still struggling back on the quay.' : `${why??'The bell rings before your delivery. Try again.'} The meters are unchanged.`;
    this.hud.message(`${text}${outcome==='unfinished'?'':reward?outcome==='humble'?' (+3 grace)':' (+4 pride)':' (Practice: meters unchanged.)'}${kept ? ` Added to your satchel: ${kept}.` : ''}`,6500);
    this.hud.pinResult(`${text}${outcome==='unfinished'?'':reward?outcome==='humble'?' (+3 grace)':' (+4 pride)':' (Practice: meters unchanged.)'}${kept ? ` Added to your satchel: ${kept}.` : ''}`);
  }
  status() {
    const t=this.time;
    this.porterBeacon.visible=!this.result&&!this.helped;this.porterBeacon.position.set(this.worker.position.x,0,this.worker.position.z);
    this.dockBeacon.visible=!this.result;
    for(const b of [this.porterBeacon,this.dockBeacon]){b.userData.ring.scale.setScalar(1+Math.sin(t*4)*0.12);b.userData.diamond.position.y=2.3+Math.sin(t*3)*0.12;b.userData.diamond.rotation.y=t*1.5;}
    const distance=Math.round(Math.hypot(this.x-DOCK.x,this.z-DOCK.z));
    let off=Math.atan2(this.x-DOCK.x,this.z-DOCK.z)-this.yaw;off=Math.atan2(Math.sin(off),Math.cos(off));
    const ship=Math.abs(off)<0.35?'ahead':Math.abs(off)>2.4?'behind you':off>0?'to your left':'to your right';
    this.el.querySelector('.cart-status').textContent=this.result?`${this.result==='unfinished'?'DELIVERY UNFINISHED':'DELIVERY COMPLETE'} · grain ${Math.round(this.cargo)}% · R retry / Q step away`:`Grain ${Math.round(this.cargo)}% · speed ${this.speed.toFixed(1)} · ship ${distance} paces ${ship} · bell ${Math.max(0,Math.ceil(100-this.time))}s`;
    if(this.result)this.hud.showPrompt('R · another delivery     Q / Esc · step away');
    else if(this.helpTime>0)this.hud.showPrompt('You help Gregorios steady his load…');
    else if(!this.helped&&Math.hypot(this.x-PORTER.x,this.z-PORTER.z)<7)this.hud.showPrompt('Gregorios needs a hand · S to stop, then E to help');
    else if(!this.helped&&Math.hypot(this.x-PORTER.x,this.z-PORTER.z)<11)this.hud.showPrompt('Gregorios the porter is struggling with his load ahead (gold marker) · stop beside him to help, or push on to the ship');
    else if(distance<5)this.hud.showPrompt('Gold ring: roll in and the dockhands catch the cart');
    else if((this.stuckFor??0)>1.2)this.hud.showPrompt('Stuck: hold S to back out, then turn toward the ship ('+ship+')');
    else this.hud.showPrompt(this.helped?'Gregorios steadies the grain. Hold Drive to reach the ship.':this.steeringHelp?'Hold Drive to follow the clear lane. Brake beside Gregorios to help him.':'Hold W to push · A/D turn · S brakes, then backs up · the ship is the far gold marker');
  }
  close() { this.hud.clearResult();
    this.active=false;this.keys={};this.el.style.display='none';this.hud.hidePrompt();this.player.clearKeys();
    this.porterBeacon.visible=this.dockBeacon.visible=false;
    // Keep the delivery visible; boarding again starts a fresh cart at the gate.
    this.leave();
  }
  snapshot(){return {active:this.active,outcome:this.result,x:this.x,z:this.z,yaw:this.yaw,speed:this.speed,cargo:this.cargo,helped:this.helped,time:this.time,porter:{...PORTER},dock:{...DOCK}};}
}
