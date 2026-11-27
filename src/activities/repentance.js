import * as THREE from 'three';
import { SiteActivity, makeLabel, makeBeacon } from './siteKit.js';
import { canReturn, REPAIR_SUMMARIES } from '../repentance.js';

const LOCATIONS={
  mosaicPeristyle:{room:'The Mosaic Peristyle',title:'THE BORDER YOU DID NOT MAKE',area:{minX:61,maxX:90,minZ:250,maxZ:278}},
  harbour:{room:'The Port of Theodosius',title:'BACK TO THE QUAY',area:{minX:29,maxX:67,minZ:349,maxZ:367}},
  forumConstantine:{room:'The Forum of Constantine',title:'THE ACCUSATION YOU MADE',area:{minX:14,maxX:44,minZ:76,maxZ:101}},
};
const wood=0x826344,stone=0xc3b18d;

/** A continuation, not a replay: checkpoints preserve both harm and repair. */
export default class Repentance extends SiteActivity {
  clock=false;
  controls='WASD walk · E speak / examine · Q / Esc return to the road';
  constructor(options){super(options);this.harbourCart=options.harbourCart;this.sites=new Map();this.saveClock=0;}
  start(def){
    if(!canReturn(this.branch,def.id))return;
    Object.assign(this,LOCATIONS[def.id]);this.id=def.id;this.site=this.sites.get(def.id)??null;
    this.beacon=this.site?.beacon;
    super.start(def);this.site.beacon=this.beacon;this.sites.set(def.id,this.site);
  }
  prepare(def){
    if(!canReturn(this.branch,def.id)||this.sites.has(def.id))return;
    Object.assign(this,LOCATIONS[def.id]);this.id=def.id;
    const group=new THREE.Group();group.name=`world-activity-${def.id}`;this.level.featureGroups[def.id].add(group);
    this.site={group,targets:[]};this.build(group,this.site);this.site.beacon=makeBeacon(group);this.sites.set(def.id,this.site);this.sync();
  }
  record(id=this.id){return this.branch.flags[`repair:${id}`];}
  checkpoint(stage,extra={}){Object.assign(this.record(),extra,{stage});this.branch.save();}
  mesh(group,geometry,color,x,y,z){const m=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color}));m.position.set(x,y,z);group.add(m);return m;}
  actor(group,name,role,x,z,color){const p=this.person(group,name,role,x,z,color);this.site.targets.push(p);return p;}
  build(group,s){
    // Replace the previous staging so a person is never present twice in this court.
    const old=this.level.featureGroups[this.id].children.find(g=>g!==group&&g.name===`world-activity-${this.id}`);if(old)old.visible=false;
    if(this.id==='harbour'){this.harbourCart.worker.visible=false;this.harbourCart.foreman.figure.visible=false;}
    const r=this.branch.flags[`repair:${this.id}`]??={stage:'unmet',tileRepaired:!!this.branch.flags['repair-seed:mosaicPeristyle']?.tileRepaired};
    if(this.id==='mosaicPeristyle'){
      s.person=this.actor(group,'Melania','melania',82,270,0x6c7d5a);s.authority=this.actor(group,'Kosmas · Master','kosmas',71.5,262,0x5d4a7a);
      this.mesh(group,new THREE.BoxGeometry(6.8,0.06,6.8),0x8b7c66,76,0.12,264);
      for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++)this.mesh(group,new THREE.BoxGeometry(1.1,0.025,1.1),(Math.abs(x)===2||Math.abs(z)===2)?0xb99842:(x+z)%2?0xd7c89e:0x98644c,76+x*1.3,0.17,264+z*1.3);
      s.tile=this.mesh(group,new THREE.BoxGeometry(1.1,0.06,1.1),0xd7c89e,77.3,0.24,264);s.targets.push({role:'tile',name:'The loose tile',x:77.3,z:264,range:1.4});
      s.shared=makeLabel(group,'One floor, two hands',76,2.6,264);s.shared.visible=r.stage==='complete';
    }else if(this.id==='harbour'){
      s.person=this.actor(group,'Gregorios · Dock porter','gregorios',r.x??48,r.z??358.5,0x537887);s.authority=this.actor(group,'The foreman','foreman',32.5,358,0x86603e);
      s.load=this.mesh(group,new THREE.CapsuleGeometry(0.23,0.36,3,6),0xbdae79,50,0.43,359.5);s.targets.push({role:'load',name:'Gregorios’s remaining load',x:50,z:359.5});
      s.workerLoad=this.mesh(s.person.figure,new THREE.CapsuleGeometry(0.23,0.36,3,6),0xbdae79,0.3,0.85,0.15);
      s.carried=this.mesh(group,s.load.geometry,0xbdae79,0,0,0);s.carried.visible=false;
      s.delivered=this.mesh(group,s.load.geometry,0xbdae79,33,0.4,360.5);s.delivered.rotation.z=Math.PI/2;
    }else{
      s.person=this.actor(group,'Menas · Young porter','menas',23.3,96,0x537887);s.guard=this.actor(group,'Watchman','watchman',22,96,0x6d5940);
      s.authority=this.actor(group,'Leontios · Cloth merchant','leontios',31.5,85.5,0x995942);s.anna=this.actor(group,'Anna · Square sweeper','anna',31.5,91.5,0x777347);
      s.witnesses=[this.actor(group,'A neighbor','neighbor',30,88,0x776d54),this.actor(group,'A cloth buyer','buyer',29,83,0x61706c)];
      this.mesh(group,new THREE.BoxGeometry(1.7,0.85,1.2),wood,33,0.425,84);
      s.purse=this.mesh(group,new THREE.SphereGeometry(0.2,8,6),0xb29552,33.3,0.17,82.7);s.targets.push({role:'purse',name:'Behind the stall',x:33,z:82.8});
    }
  }
  reset(){
    const r=this.record();this.sync();
    return {done:r.stage==='complete'?'reconciled':null};
  }
  intro(){return this.record().stage==='complete'?REPAIR_SUMMARIES[this.id]:this.id==='mosaicPeristyle'?'Melania works apart from Kosmas. Her border still frames the floor.':this.id==='harbour'?'The cheering has faded. Gregorios still has grain to carry.':'Anna is still near the stall. Menas waits beside the watchman.';}
  get focus(){return this.site?.person;}
  say(text){this.hud.message(text,6500);}
  act(code,t){
    if(!t)return;const r=this.record(),role=t.role;
    if(r.stage==='complete'){this.say(role==='melania'?'Melania makes room beside her. “There is more border to set, if you want to work.”':role==='gregorios'?'Gregorios: “You came back for the rest of the load. That walk was easier together.”':role==='menas'?'Menas: “You came back and told them the truth. I have work again.”':REPAIR_SUMMARIES[this.id]);return;}
    if(this.id==='mosaicPeristyle'){
      if(role==='melania'&&code==='KeyE'){
        if(r.stage==='unmet')this.checkpoint('heard');
        this.say(r.stage==='heard'?'Melania: “The border was my work. You heard him praise you for it.”':'Melania: “Kosmas is the one who heard you claim it.”');
      }else if(role==='melania'&&code==='KeyH'&&r.stage==='heard'){
        this.checkpoint('admitted');this.say('You: “I took credit for your work.” Melania looks toward Kosmas, then back at the floor.');
      }else if(role==='kosmas'&&code==='KeyH'&&r.stage==='admitted'){
        if(!r.tileRepaired){this.say('Kosmas notices the rocking tile. “That part is still yours to put right.”');return;}
        this.checkpoint('correcting',{sceneTime:0});this.say('You tell Kosmas: “The border is Melania’s work. I took credit for it.” He turns toward her.');
      }else if(code==='KeyE'&&role==='tile')this.say('The tile you left loose rocks under your hand.');
      else if(code==='KeyE'&&role==='kosmas')this.say('Kosmas waits beside the floor. The praise you accepted has not been corrected.');
    }else if(this.id==='harbour'){
      if(role==='gregorios'&&code==='KeyE'){
        if(r.stage==='unmet')this.checkpoint('heard');
        this.say(r.stage==='heard'?'Gregorios: “The ship got its grain. I still have these sacks.”':r.stage==='carrying'?'Gregorios: “Stay near me. We can take this stretch together.”':'Gregorios nods toward the remaining sack.');
      }else if(role==='gregorios'&&code==='KeyH'&&r.stage==='heard'){
        this.checkpoint('admitted');this.say('You: “I left you carrying this alone.” Gregorios shifts the sack. “There is still work, if you mean to help.”');
      }else if(role==='load'&&code==='KeyE'&&r.stage==='admitted'){
        this.checkpoint('carrying',{x:48,z:358.5,waypoint:0});this.say('You take the second sack. Gregorios straightens a little and starts toward the ship.');
      }else if(role==='foreman'&&code==='KeyE'&&r.stage==='carrying'){
        if((r.x??48)>36){this.say('Gregorios is still on the quay with his share of the load.');return;}
        this.checkpoint('unloaded');this.say('You set the grain down together. The foreman looks from you to Gregorios.');
      }else if(role==='foreman'&&code==='KeyH'&&r.stage==='unloaded'){
        this.checkpoint('correcting',{sceneTime:0});this.say('You: “Gregorios carried this with me. I left him behind on the first delivery.” The foreman thanks him by name.');
      }else if(role==='foreman'&&code==='KeyE')this.say(r.stage==='unloaded'?'The foreman looks from you to Gregorios. The load is down; the first praise is still uncorrected.':'The foreman remembers the first delivery. Gregorios still has work on the quay.');
    }else{
      if(role==='anna'&&code==='KeyE'){
        if(r.stage==='unmet')this.checkpoint('heard');
        this.say('Anna: “The cart caught the cloth. The purse fell behind the stall. I tried to tell you.”');
      }else if(role==='purse'&&code==='KeyE'&&r.stage==='heard'){
        this.checkpoint('found');this.say('You lift the purse. Its seal is unbroken. Menas waits with the watchman at the edge of the court.');
      }else if(role==='watchman'&&code==='KeyE')this.say('Watchman: “Menas is here. If you spoke wrongly, tell the merchant and the people who heard you.”');
      else if(role==='menas'&&code==='KeyE')this.say('Menas: “You did not ask me. That accusation cost me my morning.”');
      else if(role==='menas'&&code==='KeyH'&&r.stage==='found'){
        this.checkpoint('admitted');this.say('You: “I accused you without hearing everyone.” Menas looks toward Leontios. “Then tell them.”');
      }else if(role==='leontios'&&code==='KeyH'&&r.stage==='admitted'){
        this.checkpoint('correcting',{sceneTime:0});this.say('Before Leontios and the witnesses, you show the purse and repeat Anna’s account: “I accused Menas without hearing everyone.”');
      }else if(role==='leontios'&&code==='KeyE')this.say('Leontios: “You said he took it. What have you learned?”');
    }
    this.sync();
  }
  goal(){
    const r=this.record(),s=this.site;if(['unmet','heard','complete','correcting'].includes(r.stage))return null;
    if(this.id==='harbour'&&r.stage==='carrying'&&Math.hypot(this.player.pos.x-s.person.x,this.player.pos.z-s.person.z)>5)return s.person;
    const role=this.id==='mosaicPeristyle'?(!r.tileRepaired?'tile':'kosmas'):this.id==='harbour'?(r.stage==='admitted'?'load':'foreman'):(r.stage==='found'?'menas':'leontios');
    return s.targets.find(t=>t.role===role);
  }
  prompt(t){
    if(!t)return this.id==='harbour'&&this.record().stage==='carrying'?'Gregorios follows at his own pace':'Walk through the court · E to speak or examine';
    const r=this.record();
    if(r.stage==='complete')return 'E · Speak';
    if(this.id==='mosaicPeristyle'){
      if(t.role==='melania')return r.stage==='heard'?'[1] “I took credit for your work.” · E listen':'E · Speak with Melania';
      if(t.role==='tile')return r.stage==='admitted'&&!r.tileRepaired?'Hold Space · Set your loose tile':'E · Examine the tile';
      return r.stage==='admitted'&&r.tileRepaired?'[1] Correct the praise before Kosmas':'E · Speak with Kosmas';
    }
    if(this.id==='harbour'){
      if(t.role==='gregorios')return r.stage==='heard'?'[1] “I left you carrying this alone.” · E listen':'E · Speak with Gregorios';
      if(t.role==='load')return r.stage==='admitted'?'E · Take part of the remaining load':'Gregorios’s remaining load';
      return r.stage==='unloaded'?'[1] Acknowledge Gregorios before the foreman':'E · Speak with the foreman';
    }
    if(t.role==='menas'&&r.stage==='found')return '[1] “I accused you without hearing everyone.” · E listen';
    if(t.role==='leontios'&&r.stage==='admitted')return '[1] Correct the accusation before the witnesses';
    return `E · ${t.role==='purse'?'Examine behind the stall':`Speak with ${t.name.split(' ·')[0]}`}`;
  }
  tick(dt,t){
    const r=this.record(),s=this.site;
    if(r.stage==='complete'){this.game.done='reconciled';return;}
    if(this.id==='mosaicPeristyle'&&r.stage==='admitted'&&!r.tileRepaired&&t?.role==='tile'&&this.keys.Space){
      r.press=(r.press??0)+dt;if(r.press>=1.2){this.checkpoint('admitted',{tileRepaired:true});this.say('Your tile settles flush. Melania’s border surrounds it.');}
    }
    if(this.id==='harbour'&&r.stage==='carrying'){
      const points=[{x:48,z:359.5},{x:34.5,z:359.5}],to=points[r.waypoint??0];
      if(to&&Math.hypot(this.player.pos.x-s.person.x,this.player.pos.z-s.person.z)<6){
        const dx=to.x-s.person.x,dz=to.z-s.person.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*1.3);
        if(d>0.01){this.place(s.person,s.person.x+dx/d*step,s.person.z+dz/d*step);s.person.figure.rotation.y=Math.atan2(dx,dz);}
        if(d<=step+0.01)r.waypoint=(r.waypoint??0)+1;
        r.x=s.person.x;r.z=s.person.z;
      }
      const yaw=this.player.camera.rotation.y;s.carried.position.set(this.player.pos.x-Math.sin(yaw)*0.7,0.9,this.player.pos.z-Math.cos(yaw)*0.7);
    }
    this.advance(this.id,s,r,dt);this.sync();
    this.saveClock+=dt;if(this.saveClock>=1){this.saveClock=0;this.branch.save();}
  }
  advance(id,s,r,dt){
    if(r.stage!=='correcting')return;
    r.sceneTime=Math.min(6,(r.sceneTime??0)+dt);const p=r.sceneTime/6,bow=Math.sin(Math.min(1,r.sceneTime/2)*Math.PI)*0.18;
    if(id==='mosaicPeristyle'){
      this.place(s.person,82-9*p,270-8.5*p);s.authority.figure.rotation.y=-Math.PI/2;s.authority.figure.rotation.x=bow;
    }else if(id==='harbour'){
      this.place(s.person,34.5-1.4*p,359.5+1.4*p);s.person.figure.rotation.x=bow*0.5;s.authority.figure.rotation.x=bow;
    }else{
      this.place(s.person,23.3+3.7*p,96-7.5*p);this.place(s.guard,22+3.7*p,96-7.5*p);s.authority.figure.rotation.x=bow;s.anna.figure.rotation.x=bow*0.5;
      for(const witness of s.witnesses)witness.figure.rotation.y=Math.PI/2;
      s.purse.visible=true;s.purse.position.set(33.3-1.8*p,0.17+0.7*p,82.7+2.8*p);
    }
    if(r.sceneTime>=6){
      r.stage='complete';if(!r.rewarded){r.rewarded=true;this.branch.addGrace(2);}this.branch.save();this.hud.setMeters(this.branch.pride,this.branch.grace);this.hud.revealMeters();
      if(s.shared)s.shared.visible=true;
      if(this.active?.id===id){this.game.done='reconciled';this.keys={};this.player.clearKeys();const text=REPAIR_SUMMARIES[id]+(id==='forumConstantine'?' Menas: “I can return to work. You should have heard me first.”':id==='harbour'?' Gregorios sets down his sack and rests.':' Melania returns to the shared floor.');this.say(text);this.hud.pinResult(text);}
    }
  }
  sync(){
    const r=this.record(),s=this.site;if(!r||!s)return;
    if(this.id==='mosaicPeristyle'){
      s.tile.rotation.z=r.tileRepaired?0:0.07;s.tile.position.y=r.tileRepaired?0.19:0.24;s.shared.visible=r.stage==='complete';
      if(r.stage==='complete'){this.place(s.person,73,261.5);s.authority.figure.rotation.y=-Math.PI/2;}
    }else if(this.id==='harbour'){
      s.load.visible=['unmet','heard','admitted'].includes(r.stage)||(r.stage==='carrying'&&!this.active);s.workerLoad.visible=!['unloaded','correcting','complete'].includes(r.stage);s.carried.visible=!!this.active&&r.stage==='carrying';s.delivered.visible=['unloaded','correcting','complete'].includes(r.stage);
      if(r.stage==='carrying'&&!this.active)s.load.position.set((r.x??48)+0.8,0.43,r.z??358.5);
      if(r.stage==='carrying')this.place(s.person,r.x??48,r.z??358.5);
      if(r.stage==='complete')this.place(s.person,33.1,360.9);
    }else{s.purse.visible=!['found','admitted'].includes(r.stage);if(r.stage==='complete'){this.place(s.person,27,88.5);this.place(s.guard,25.7,88.5);s.purse.position.set(31.5,0.87,85.5);}}
  }
  status(){const r=this.record();return r.stage==='complete'?'You came back and put something right':r.stage==='correcting'?'Your words are heard by the people who heard the first claim':this.id==='harbour'&&r.stage==='carrying'?'Sharing the load · stay within Gregorios’s pace':'';}
  key(e,down){
    if(this.active&&this.inArea()&&this.record().stage==='complete'&&down&&!e.repeat&&e.code==='KeyE'){e.preventDefault?.();this.act('KeyE',this.nearest());return;}
    super.key(e,down);
  }
  update(dt){super.update(dt);if(this.active){this.el.querySelector('.world-keys').textContent='Q / Esc return to the road · progress is kept';if(this.record().stage==='complete')this.hud.showPrompt(this.prompt(this.nearest()));}}
  cleanup(){if(this.site?.carried)this.site.carried.visible=false;if(this.beacon)this.beacon.visible=false;this.sync();this.branch.save();}
  close(options={}){super.close(options);if(options.walkingAway&&this.record()?.stage!=='complete')this.say('The work is still here when you return.');}
  updateAftermath(dt){
    for(const [id,s]of this.sites){if(this.active?.id===id)continue;const r=this.record(id);if(r?.stage==='correcting'){this.advance(id,s,r,dt);this.saveClock+=dt;if(this.saveClock>=1){this.saveClock=0;this.branch.save();}}}
  }
  details(){return {repair:true,...this.record()};}
}
