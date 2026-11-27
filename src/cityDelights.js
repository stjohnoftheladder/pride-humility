import * as THREE from 'three';
import { FEATURES } from './config.js';
import { makePerson } from './activities/siteKit.js';
import { repairFinished } from './repentance.js';

const MEMORIES = [
  {id:'forumConstantine',name:'Menas',x:58,z:105,color:0x537887,line:'You stopped to hear me. I have work again. If you need a hand with anything, ask.'},
  {id:'chalke',name:'Photeine',x:59,z:335,color:0x66517c,line:'The clerk heard my request. I wanted you to know. Thank you for making room for it.'},
  {id:'harbour',name:'Gregorios',x:59,z:345,color:0x537887,line:'There you are! The grain is aboard, and my back is still in one piece. Walk with me a little.'},
];
const CAT_HOME={x:58,z:260};
const BIRD={x:69,z:269};
const CHANT={x:90,z:318};
const material=color=>new THREE.MeshLambertMaterial({color});

/** Small discoveries belong to the street, outside the timed activities. */
export class CityDelights {
  constructor({level,player,branch,hud,audio}) {
    Object.assign(this,{level,player,branch,hud,audio});
    this.group=new THREE.Group();this.group.name='city-delights';level.group.add(this.group);
    this.time=0;this.petUntil=0;this.catMode='rest';this.birdSeen=false;
    this.memories=MEMORIES.map(m=>{
      const person={...m,...makePerson(level,this.group,{...m,id:`remembered-${m.id}`}),siteId:m.id,wave:0,greeted:false};
      person.arm=new THREE.Group();person.arm.position.set(-0.25,1,0);person.figure.add(person.arm);
      const hand=this.mesh(new THREE.BoxGeometry(0.1,0.65,0.1),m.color,person.arm);hand.position.y=-0.3;
      return person;
    });
    this.buildCat();this.buildBird();this.buildWater();
    this.rehearsal=new THREE.Group();this.group.add(this.rehearsal);
    makePerson(level,this.rehearsal,{id:'rehearsal-cantor',name:'Romanos · rehearsing',x:87.5,z:316.4,color:0x3d4a6b});
    makePerson(level,this.rehearsal,{id:'rehearsal-kassia',name:'Kassia · answering softly',x:92.5,z:316.4,color:0x6b4a5d});
    this.churchDoor=new THREE.Group();this.churchDoor.name='rehearsal-doorway';this.group.add(this.churchDoor);
    const opening=new THREE.Shape();opening.moveTo(-1.1,0);opening.lineTo(-1.1,2.2);opening.absarc(0,2.2,1.1,Math.PI,0,true);opening.lineTo(1.1,0);opening.closePath();
    const dark=this.mesh(new THREE.ShapeGeometry(opening),0x211b15,this.churchDoor);dark.position.set(90,0,315.1);
    for(const x of [88.8,91.2]){const post=this.mesh(new THREE.BoxGeometry(0.16,2.2,0.2),0xa9987a,this.churchDoor);post.position.set(x,1.1,315.15);}
    const arch=this.mesh(new THREE.TorusGeometry(1.2,0.09,4,16,Math.PI),0xa9987a,this.churchDoor);arch.position.set(90,2.2,315.15);
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(0.09,6,5),new THREE.MeshBasicMaterial({color:0xffce79}));lamp.position.set(90,2.5,315.25);this.churchDoor.add(lamp);
    this.update(0,'explore');
  }
  mesh(geometry,color,parent=this.group){const mesh=new THREE.Mesh(geometry,material(color));parent.add(mesh);return mesh;}
  buildCat(){
    const cat=this.cat=new THREE.Group();cat.name='courtyard-cat';cat.position.set(CAT_HOME.x,0,CAT_HOME.z);this.group.add(cat);
    const body=this.mesh(new THREE.BoxGeometry(0.25,0.24,0.48),0xb28b59,cat);body.position.y=0.25;
    this.catHead=new THREE.Group();this.catHead.position.set(0,0.42,-0.27);cat.add(this.catHead);
    this.mesh(new THREE.BoxGeometry(0.24,0.22,0.22),0xb28b59,this.catHead);
    const muzzle=this.mesh(new THREE.BoxGeometry(0.12,0.065,0.035),0xd8c49e,this.catHead);muzzle.position.set(0,-0.04,-0.12);
    const nose=this.mesh(new THREE.BoxGeometry(0.035,0.025,0.02),0x65463c,this.catHead);nose.position.set(0,-0.015,-0.145);
    for(const side of [-1,1]){
      const ear=this.mesh(new THREE.ConeGeometry(0.075,0.14,3),0x967043,this.catHead);ear.position.set(side*0.085,0.15,0);ear.rotation.y=Math.PI;
      const eye=this.mesh(new THREE.BoxGeometry(0.035,0.035,0.01),0xabc378,this.catHead);eye.position.set(side*0.065,0.025,-0.116);
    }
    this.catLegs=[];
    for(const x of [-0.085,0.085])for(const z of [-0.16,0.16]){const leg=this.mesh(new THREE.BoxGeometry(0.065,0.17,0.065),0x8d6843,cat);leg.position.set(x,0.1,z);this.catLegs.push(leg);}
    this.catTail=this.mesh(new THREE.CylinderGeometry(0.025,0.035,0.45,5),0x967043,cat);this.catTail.position.set(0,0.42,0.3);this.catTail.rotation.x=0.45;
  }
  buildBird(){
    this.bird=new THREE.Group();this.bird.name='hidden-mosaic-bird';this.bird.position.set(BIRD.x,0.17,BIRD.z);this.group.add(this.bird);
    this.mesh(new THREE.BoxGeometry(1.6,0.045,1.4),0xa99473,this.bird);
    // Individual tesserae: a little blue bird carrying an olive-colored sprig.
    const rows=['.............','.......bb....','......bwwk...','..b..bbbb....','..bbbbbbb....','...bbggb.....','....bbb......','....o.o......','........ggg..'];
    const colors={b:0x476f91,w:0xe6dfca,k:0x252a28,g:0x79844c,o:0xb08c42};
    const tile=new THREE.BoxGeometry(0.075,0.025,0.075);
    rows.forEach((row,z)=>[...row].forEach((c,x)=>{if(colors[c]){const t=this.mesh(tile,colors[c],this.bird);t.position.set((x-6)*0.085,0.04,(z-4)*0.085);}}));
  }
  buildWater(){
    const group=this.water=new THREE.Group();group.name='water-for-the-neighborhood';group.position.x=4;this.group.add(group);
    const trough=this.mesh(new THREE.BoxGeometry(1.2,0.3,3),0x8c887c,group);trough.position.set(25,0.15,155);
    this.flow=this.mesh(new THREE.PlaneGeometry(0.8,2.8),0x65adc4,group);this.flow.rotation.x=-Math.PI/2;this.flow.position.set(25,0.32,155);
    this.wheel=new THREE.Group();this.wheel.position.set(25,1,153.7);group.add(this.wheel);
    const rim=this.mesh(new THREE.TorusGeometry(0.75,0.07,4,16),0x775333,this.wheel);
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4,spoke=this.mesh(new THREE.BoxGeometry(0.07,1.5,0.12),0x775333,this.wheel);spoke.rotation.z=angle;
      const paddle=this.mesh(new THREE.BoxGeometry(0.3,0.12,0.4),0x775333,this.wheel);paddle.position.set(Math.sin(angle)*0.75,Math.cos(angle)*0.75,0);paddle.rotation.z=-angle;
    }
    this.ripples=Array.from({length:5},(_,i)=>{const ripple=this.mesh(new THREE.BoxGeometry(0.2,0.008,0.035),0xb4dbe0,group);ripple.position.set(24.75+(i%3)*0.2,0.335,154+i*0.4);return ripple;});
    this.waterKeeper=makePerson(this.level,group,{id:'neighbor-pitcher',name:'A neighbor · filling her pitcher',x:26.1,z:155.5,color:0x797052});
    this.pitcher=this.mesh(new THREE.CylinderGeometry(0.13,0.18,0.35,7),0xa16c45,this.waterKeeper.figure);this.pitcher.position.set(-0.3,0.6,-0.15);
    this.child=makePerson(this.level,group,{id:'neighbor-child',name:'A child · watching the water',x:26.4,z:157,color:0x818f9a});this.child.figure.scale.setScalar(0.65);
    rim.name='mill-wheel-rim';
  }
  near(){
    const p=this.player.pos;
    const person=this.memories.find(m=>m.figure.visible&&Math.hypot(p.x-m.x,p.z-m.z)<2.5);
    if(person)return {kind:'memory',person,prompt:`${person.name} recognizes you · E`};
    if(FEATURES.mosaicPeristyle!==false&&Math.hypot(p.x-BIRD.x,p.z-BIRD.z)<2.2)return {kind:'bird',prompt:'Look closely at the little mosaic · E'};
    if(Math.hypot(p.x-this.cat.position.x,p.z-this.cat.position.z)<2)return {kind:'cat',prompt:'Greet the courtyard cat · E'};
    if(FEATURES.hagiaEirene!==false&&Math.hypot(p.x-CHANT.x,p.z-CHANT.z)<3.5)return {kind:'choir',prompt:'Join the quiet rehearsal · E'};
    return null;
  }
  interact(){
    const near=this.near();if(!near)return false;
    if(near.kind==='choir')return false;
    if(near.kind==='memory'){
      near.person.wave=3;
      const repaired=repairFinished(this.branch,near.person.siteId);
      const line=repaired?(near.person.siteId==='forumConstantine'?'You came back and told them the truth. I have work again.':'You came back for the rest of the load. That walk was easier together.'):near.person.line;
      this.hud.message(`${near.person.name}: “${line}”`,6500);
    }
    else if(near.kind==='cat'){this.petUntil=this.time+5;this.catGuide=0;this.catMode='greeting';this.hud.message('The cat leans toward your hand and purrs. After a while, it glances toward the mosaic court.',4500);this.audio._t(82,0.8,'sine',0.025);}
    else {this.birdSeen=true;this.hud.message('Between the larger patterns: a little blue bird, one bright stone for its eye. Someone took care over this small corner.',6500);}
    return true;
  }
  update(dt,state){
    const exploring=state==='explore';
    const dx=this.player.pos.x-CHANT.x,dz=this.player.pos.z-CHANT.z,yaw=this.player.camera.rotation.y;
    this.audio.doorwayChant?.(exploring&&FEATURES.hagiaEirene!==false?Math.hypot(dx,dz):Infinity,Math.cos(yaw)*dx-Math.sin(yaw)*dz);
    if(!exploring)return;
    this.time+=dt;const p=this.player.pos;
    this.rehearsal.visible=FEATURES.hagiaEirene!==false&&!this.level.npcs.some(n=>n.id==='activity-cantor');
    this.churchDoor.visible=FEATURES.hagiaEirene!==false;
    for(const m of this.memories){
      m.figure.visible=FEATURES[m.siteId]!==false&&(this.branch.flags[`activity:${m.siteId}`]==='humble'||repairFinished(this.branch,m.siteId));
      const close=Math.hypot(p.x-m.x,p.z-m.z)<6;
      if(m.figure.visible&&close){if(!m.greeted){m.wave=3;m.greeted=true;}m.figure.rotation.y=Math.atan2(p.x-m.x,p.z-m.z);}
      if(!close)m.greeted=false;
      m.wave=Math.max(0,m.wave-dt);m.arm.rotation.z=m.wave>0?2.5+Math.sin(m.wave*7)*0.25:0;
    }
    this.water.visible=FEATURES.aqueduct!==false&&this.branch.flags['activity:aqueduct']==='humble';
    if(this.water.visible){this.wheel.rotation.z-=dt*1.3;this.flow.position.y=0.32+Math.sin(this.time*4)*0.008;this.ripples.forEach((r,i)=>r.position.z=153.7+(this.time*0.7+i*0.55)%2.6);this.waterKeeper.figure.rotation.z=0.1+Math.sin(this.time*0.8)*0.07;this.child.figure.rotation.y=Math.sin(this.time)*0.3;}
    this.bird.visible=FEATURES.mosaicPeristyle!==false;
    const c=this.cat.position,distance=Math.hypot(p.x-c.x,p.z-c.z),homeGap=Math.hypot(c.x-CAT_HOME.x,c.z-CAT_HOME.z);
    let target=null;
    if(this.time<this.petUntil){this.catMode='greeting';this.catHead.rotation.x=Math.sin(this.time*5)*0.12;}
    else if(this.catGuide!=null&&FEATURES.mosaicPeristyle!==false&&distance<7){
      const path=[{x:58,z:270},{x:64,z:270},{x:68,z:269}];target=path[this.catGuide];
      if(target&&Math.hypot(c.x-target.x,c.z-target.z)<0.3)target=path[++this.catGuide];
      if(!target){this.catGuide=null;this.catReturn=[{x:64,z:270},{x:58,z:270},CAT_HOME];this.petUntil=this.time+8;this.catMode='rest';}else this.catMode=distance>5?'waiting':'leading';
      if(distance>5)target=null;
    }
    else if(homeGap>0.2&&(homeGap>7||distance>9)){
      this.catMode='return';target=this.catReturn?.[0]??CAT_HOME;
      if(Math.hypot(c.x-target.x,c.z-target.z)<0.3){this.catReturn?.shift();target=this.catReturn?.[0]??CAT_HOME;}
    }
    else if(distance<5&&distance>1.6){this.catMode='follow';target=p;}
    else {this.catMode='rest';this.catHead.rotation.x=0;}
    if(target){const dx=target.x-c.x,dz=target.z-c.z,d=Math.hypot(dx,dz);if(d>0.15){const step=Math.min(d,dt*1.1),next={x:c.x+dx/d*step,z:c.z+dz/d*step};this.level.collideCircle(next.x,next.z,0.18,next);c.set(next.x,0,next.z);this.cat.rotation.y=Math.atan2(-dx,-dz);}}
    this.cat.scale.y=this.catMode==='rest'?0.8+Math.sin(this.time*1.5)*0.025:1;
    this.cat.scale.z=this.catMode==='rest'?1+Math.max(0,Math.sin(this.time*0.3))*0.2:1;
    this.catLegs.forEach((leg,i)=>leg.rotation.x=target?Math.sin(this.time*9+i*Math.PI)*0.35:0);
    this.catTail.rotation.z=Math.sin(this.time*2)*0.25;
  }
  snapshot(){return {cat:{x:this.cat.position.x,z:this.cat.position.z,mode:this.catMode},memories:this.memories.filter(m=>m.figure.visible).map(m=>m.name),water:this.water.visible,wheel:this.wheel.rotation.z,birdSeen:this.birdSeen};}
}
