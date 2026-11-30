import * as THREE from 'three';
import { FEATURES } from './config.js';
import { makePerson } from './activities/siteKit.js';
import { repairFinished } from './repentance.js';

const MEMORIES = [
  {id:'forumConstantine',name:'Menas',x:58,z:105,color:0x537887,line:'You stopped to hear me. I have work again. If you need a hand with anything, ask.'},
  {id:'chalke',name:'Photeine',x:59,z:335,color:0x66517c,line:'The clerk heard my request. I wanted you to know. Thank you for making room for it.'},
  {id:'harbour',name:'Gregorios',x:59,z:345,color:0x537887,line:'There you are! The grain is aboard, and my back is still in one piece. Walk with me a little.'},
];
const CHANT={x:90,z:318};
const material=color=>new THREE.MeshLambertMaterial({color});

/** Small discoveries belong to the street, outside the timed activities. */
export class CityDelights {
  constructor({level,player,branch,hud,audio}) {
    Object.assign(this,{level,player,branch,hud,audio});
    this.group=new THREE.Group();this.group.name='city-delights';level.group.add(this.group);
    this.time=0;
    this.memories=MEMORIES.map(m=>{
      const person={...m,...makePerson(level,this.group,{...m,id:`remembered-${m.id}`}),siteId:m.id,wave:0,greeted:false};
      person.arm=new THREE.Group();person.arm.position.set(-0.25,1,0);person.figure.add(person.arm);
      const hand=this.mesh(new THREE.BoxGeometry(0.1,0.65,0.1),m.color,person.arm);hand.position.y=-0.3;
      return person;
    });
    this.buildWater();
    this.rehearsal=new THREE.Group();this.group.add(this.rehearsal);
    makePerson(level,this.rehearsal,{id:'rehearsal-cantor',name:'Romanos · rehearsing',x:87.5,z:324.4,color:0x3d4a6b});
    makePerson(level,this.rehearsal,{id:'rehearsal-kassia',name:'Kassia · answering softly',x:92.5,z:324.4,color:0x6b4a5d});
    this.churchDoor=new THREE.Group();this.churchDoor.name='rehearsal-doorway';this.group.add(this.churchDoor);
    for(const x of [88.8,91.2]){const post=this.mesh(new THREE.BoxGeometry(0.16,2.2,0.2),0xa9987a,this.churchDoor);post.position.set(x,1.1,319.8);}
    const arch=this.mesh(new THREE.TorusGeometry(1.2,0.09,4,16,Math.PI),0xa9987a,this.churchDoor);arch.position.set(90,2.2,319.8);
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(0.09,6,5),new THREE.MeshBasicMaterial({color:0xffce79}));lamp.position.set(90,2.5,319.7);this.churchDoor.add(lamp);
    this.update(0,'explore');
  }
  mesh(geometry,color,parent=this.group){const mesh=new THREE.Mesh(geometry,material(color));parent.add(mesh);return mesh;}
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
    return true;
  }
  update(dt,state){
    const exploring=state==='explore';
    const supplied=FEATURES.aqueduct!==false&&this.branch.flags['activity:aqueduct']==='humble';
    const fountain=this.level.courtFountain;
    const fountainFlowing = supplied || !!this.branch.flags.firstJourney;
    if(fountain){fountain.water.visible=fountainFlowing;fountain.flow.visible=fountainFlowing;}
    this.audio.fountain?.(exploring && fountainFlowing ? Math.hypot(this.player.pos.x - 28.5, this.player.pos.z - 13.5) : Infinity);
    const dx=this.player.pos.x-CHANT.x,dz=this.player.pos.z-CHANT.z,yaw=this.player.camera.rotation.y;
    this.audio.doorwayChant?.(exploring&&FEATURES.hagiaEirene!==false?Math.hypot(dx,dz):Infinity,Math.cos(yaw)*dx-Math.sin(yaw)*dz);
    if(!exploring)return;
    this.time+=dt;const p=this.player.pos;
    if(fountain&&fountainFlowing)fountain.ripples.forEach((r,i)=>{const phase=(this.time*0.7+i/3)%1;r.scale.setScalar(0.4+phase*2.2);r.material.opacity=0.5*(1-phase);});
    this.rehearsal.visible=FEATURES.hagiaEirene!==false&&!this.level.npcs.some(n=>n.id==='activity-cantor');
    this.churchDoor.visible=FEATURES.hagiaEirene!==false;
    for(const m of this.memories){
      m.figure.visible=FEATURES[m.siteId]!==false&&(this.branch.flags[`activity:${m.siteId}`]==='humble'||repairFinished(this.branch,m.siteId));
      const close=Math.hypot(p.x-m.x,p.z-m.z)<6;
      if(m.figure.visible&&close){if(!m.greeted){m.wave=3;m.greeted=true;}m.figure.rotation.y=Math.atan2(p.x-m.x,p.z-m.z);}
      if(!close)m.greeted=false;
      m.wave=Math.max(0,m.wave-dt);m.arm.rotation.z=m.wave>0?2.5+Math.sin(m.wave*7)*0.25:0;
    }
    this.water.visible=supplied;
    if(this.water.visible){this.wheel.rotation.z-=dt*1.3;this.flow.position.y=0.32+Math.sin(this.time*4)*0.008;this.ripples.forEach((r,i)=>r.position.z=153.7+(this.time*0.7+i*0.55)%2.6);this.waterKeeper.figure.rotation.z=0.1+Math.sin(this.time*0.8)*0.07;this.child.figure.rotation.y=Math.sin(this.time)*0.3;}
  }
  snapshot(){return {memories:this.memories.filter(m=>m.figure.visible).map(m=>m.name),water:this.water.visible,fountain:this.level.courtFountain?.flow.visible??false,wheel:this.wheel.rotation.z};}
}
