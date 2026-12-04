import { SITES, HARBOURS, HAGIA_ENTRANCE, THIS_NIGHT } from './config.js';
import { HAGIA_NOTE } from './city.js';
import { pictogram } from './pictograms.js';
import { repairNotes, repairFinished, REPAIR_SUMMARIES } from './repentance.js';
export const CHURCH_STEPS = { x:HAGIA_ENTRANCE.x, z:HAGIA_ENTRANCE.z };
const SERVICE = 720, CLOSE = 900;
// ?thisnight: the candle lasts CANDLE seconds of play, shown as eighteen hours (dawn to midnight).
// ?thisnight=60 shortens it to a minute, for a quick showing or a test.
const CANDLE = Math.max(20, Number(typeof location !== 'undefined' && new URLSearchParams(location.search).get('thisnight')) || 240), HOURS = 18;
const CANDLE_NOTES = [[CANDLE/3,'The sun is high. A third of your candle is gone.'],[CANDLE*2/3,'Evening comes on. The candle is burning low.'],[CANDLE*5/6,'The flame gutters. Midnight is close.']];
// What the arrival card remembers of each landmark, in road order: [humble, proud].
const ARRIVAL_FACTS={
  aqueduct:['Water reached the mill, the hospital and the homes in fair measure.','The patron’s fountain received water while households waited.'],
  pantokrator:['Gennadios and Maria were cared for first, and Theophano was thanked for her poultice.','At the Pantokrator, the patron came first or the credit went to you.'],
  forumConstantine:['You heard Menas out and returned the purse quietly.','You accused Menas before hearing the evidence.'],
  stoudios:['Your page at Stoudios keeps its honest repair.','Gold covers the blot on your Stoudios page.'],
  mosaicPeristyle:['Melania’s border and your tiles were credited as one floor.','You accepted praise for Melania’s border.'],
  cistern:['You and Theodoros came up from the cistern together, and Pelagia carried the lamp down.','You told the foreman you explored the cistern alone.'],
  zeuxippus:['Anastasia bathed in the basin you prepared.','You kept the warm basin while Anastasia waited.'],
  milion:['A traveler you guided came back to thank Zosimos the porter.','You sent a traveler off on a guess.'],
  augustaion:['The procession reached the palace together, at the pace of its slowest walkers.','You pushed to the front of the procession and left the elder behind.'],
  chalke:['Photeine’s request reached the palace with your petition.','You claimed a connection and left Photeine in the queue.'],
  hagiaEirene:['Kassia’s answer carried through Hagia Eirene.','You sang over Kassia in Hagia Eirene.'],
  harbour:['You and Gregorios brought the grain aboard together.','You took the foreman’s praise while Gregorios struggled on the quay.'],
};
export class Morning {
  constructor({branch,player,hud,audio,market,onArrival,onNight}) {
    Object.assign(this,{branch,player,hud,audio,market,onArrival,onNight});
    this.clock=false;this.savedAt=0;
    this.el=document.createElement('div');this.el.className='panel';this.el.id='morning-hud';
    this.el.style.cssText='display:none;top:10px;left:50%;transform:translateX(-50%);font-size:10px;text-align:center;max-width:65%';
    document.getElementById('hud').appendChild(this.el);
    this.journal=document.createElement('section');this.journal.className='screen';this.journal.id='morning-journal';
    this.journal.style.cssText='display:none;overflow:auto;align-items:stretch;justify-content:flex-start;text-align:left;padding:24px;background:#120d07;z-index:40;gap:12px';
    const title=document.createElement('h2');title.textContent='A MORNING IN CONSTANTINOPLE';title.prepend(pictogram('books'));this.journal.appendChild(title);
    const note=document.createElement('p');note.textContent='Time rests while you read. Your current tasks are below. Open a landmark to learn about it. J / Esc returns to the street.';this.journal.appendChild(note);
    this.journalJourney=document.createElement('div');this.journalJourney.className='journal-journey';this.journal.appendChild(this.journalJourney);
    const landmarks=[{label:'HAGIA SOPHIA',kind:'church',note:HAGIA_NOTE},...SITES,...HARBOURS.map(site=>({...site,kind:'ship'}))];
    for(const site of landmarks){const section=document.createElement('details'),heading=document.createElement('summary'),text=document.createElement('p');const label=document.createElement('span');label.textContent=site.label;heading.append(pictogram(site.kind),label);text.textContent=site.note;section.append(heading,text);this.journal.appendChild(section);}
    const back=document.createElement('button');back.className='btn journal-return';back.textContent='Return to the street · J / Esc';back.onclick=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));this.journal.appendChild(back);
    document.getElementById('stage').appendChild(this.journal);
  }
  get run(){
    const run=this.branch.flags.morning;
    if(run&&!Object.getOwnPropertyDescriptor(run,'gold')?.get){
      const inventory=this.branch.inventory;
      Object.defineProperties(run,{
        gold:{enumerable:true,configurable:true,get:()=>inventory.count('gold'),set:value=>inventory.set('gold',value)},
        boots:{enumerable:true,configurable:true,get:()=>inventory.count('swiftShoes')>0,set:value=>inventory.set('swiftShoes',value?1:0)},
      });
    }
    return run;
  }
  refreshJournal(){
    this.journalJourney.replaceChildren();
    const errand=this.market.activeErrand(this.branch);
    const card=(icon,text)=>{const el=document.createElement('div'),label=document.createElement('span');label.textContent=text;el.append(pictogram(icon),label);this.journalJourney.appendChild(el);};
    if(errand){const target=this.market.npcs.find(n=>n.id===errand.to);card(`parcel:${errand.id}`,`Carry ${errand.parcel} to ${target?.name??'its recipient'}.`);}
    card('church',THIS_NIGHT?'This night your soul will be required of you. Spend the candle well.':this.run?.arrived?'You have reached Hagia Sophia. The church remains open.':'Reach Hagia Sophia before the service bell.');
    for(const note of repairNotes(this.branch))card('books',note);
  }
  /** `quiet` while Anna's welcome supplies the first goal. */
  begin({quiet=false}={}){
    if(!this.run){this.branch.flags.morning={elapsed:0,bell:0,gold:0,boots:false,rewards:{},arrived:null};
      const sender=this.market.npcs.find(n=>n.id==='vendor-4--1');
      this.market.errandAction(sender,'accept',this.branch);this.branch.save();}
    this.player.travelBoost=this.run.boots?1.15:1;
    if(this.run.arrived||quiet)return;
    const errand = this.market.activeErrand(this.branch);
    this.hud.message(errand?.id === 'bread' ? 'Theodora is waiting for the bread. Follow the direction below.'
      : errand ? 'Follow the direction below to deliver your parcel.' : 'Hagia Sophia is down the road when you’re ready.',5000);
  }
  near(pos){return !!this.run&&!this.run.arrived&&Math.hypot(pos.x-CHURCH_STEPS.x,pos.z-CHURCH_STEPS.z)<3;}
  update(dt,state){
    const r=this.run;this.el.style.display=r&&state==='explore'&&!r.arrived?'block':'none';if(!r||r.arrived)return;
    if(THIS_NIGHT){this.updateCandle(dt,state);return;}
    if(['explore','race','cart','activity','battle'].includes(state)&&!document.hidden){
      r.elapsed+=dt;const bell=r.elapsed>=CLOSE?5:r.elapsed>=SERVICE?4:r.elapsed>=600?3:r.elapsed>=480?2:r.elapsed>=240?1:0;
      if(bell>r.bell){r.bell=bell;this.hud.message(['','The first bell carries across the city.','The second bell: the morning is passing.','The gathering bell: two minutes until the service.','The service bell rings. You can still arrive late.','The service has ended. The city carries on.'][bell],5000);this.soundBell();}
      if(r.elapsed-this.savedAt>=5){this.savedAt=r.elapsed;this.branch.save();}
    }
    this.el.textContent=`${r.bell>=4?'Service begun':r.bell===3?'Gathering bell':r.bell===2?'Second bell':r.bell===1?'First bell':'Before the first bell'} · ${r.gold} gold${r.boots?' · Swift shoes':''}${this.clock?` · ${Math.max(0,Math.ceil(SERVICE-r.elapsed))}s to service`:''} · J journal / C clock`;
  }
  /** ?thisnight: the candle burns while you play; at midnight, in the street, Fear of Death comes. */
  updateCandle(dt,state){
    const r=this.run;if(r.night)return;
    if(['explore','race','cart','activity'].includes(state)&&!document.hidden){
      const before=r.elapsed;r.elapsed+=dt;
      for(const [t,text] of CANDLE_NOTES)if(before<t&&r.elapsed>=t){this.hud.message(text,5000);this.soundBell();}
      if(r.elapsed-this.savedAt>=5){this.savedAt=r.elapsed;this.branch.save();}
    }
    if(r.elapsed>=CANDLE&&state==='explore'){r.night=true;this.branch.save();this.onNight?.();return;}
    const hrs=Math.max(0,Math.ceil(HOURS*(1-r.elapsed/CANDLE)));
    this.el.textContent=`${hrs?`Your candle · ${hrs} hour${hrs===1?'':'s'} until midnight`:'Midnight'} · ${r.gold} gold · J journal`;
  }
  /** ?thisnight: how much of the candle is gone, 0 at dawn to 1 at midnight. */
  get candleBurnt(){return this.run?Math.min(1,this.run.elapsed/CANDLE):0;}
  /** What the people of the city say at your burial: the day's choices, from the same flags the arrival card reads. */
  burialFacts(){
    const facts=[],delivery=this.branch.flags['errand:bread'];
    if(delivery==='quiet')facts.push('Theodora: “The bread came, and nobody was told who brought it.”');
    else if(delivery==='praise')facts.push('Theodora: “He brought the bread, and made sure we all knew it.”');
    if(this.branch.flags.helpedCharioteer)facts.push('A charioteer: “He left the race to carry me off the sand.”');
    for(const [id,[humble,proud]] of Object.entries(ARRIVAL_FACTS)){const o=this.branch.flags[`activity:${id}`];if(o==='humble')facts.push(humble);else if(o==='proud')facts.push(proud);}
    return facts;
  }
  soundBell(){const ctx=this.audio.ctx;if(!ctx||ctx.state!=='running')return;const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=440;gain.gain.setValueAtTime(0.15,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+1.8);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+1.8);osc.onended=()=>{osc.disconnect();gain.disconnect();};}
  reward(id,amount){const r=this.run;if(!r||r.arrived||r.rewards[id])return false;r.rewards[id]=true;r.gold+=amount;this.branch.save();this.hud.later(`${amount} gold earned. Faster shoes cost 20 gold at a market stall. There is always another opportunity, but the bells keep moving.`,5000);return true;}
  buyShoes(){const r=this.run;if(!r||r.boots||r.gold<20)return false;r.gold-=20;r.boots=true;this.player.travelBoost=1.15;this.branch.save();return true;}
  /** Entering Hagia Sophia is the arrival: remember the time now; the card comes when the pilgrim leaves. */
  attend(){const r=this.run;if(!r||THIS_NIGHT)return;r.arrived??=r.elapsed<SERVICE?'on-time':r.elapsed<CLOSE?'late':'missed';this.branch.save();}
  arrive(){const r=this.run;if(!r)return;
    if(THIS_NIGHT){this.hud.message('You pray a while under the dome. The candle burns on.',4000);return;}
    r.arrived??=r.elapsed<SERVICE?'on-time':r.elapsed<CLOSE?'late':'missed';this.branch.save();
    const delivery=this.branch.flags['errand:bread'],facts=[delivery==='quiet'?'The bread reached the stable hands quietly.':delivery==='praise'?'The bread arrived, and you asked for your generosity to be announced.':'The bread you promised to deliver is still with you.'];
    if(this.branch.flags.helpedCharioteer)facts.push('You stopped for the injured charioteer.');
    for(const [id,[humble,proud]] of Object.entries(ARRIVAL_FACTS)){const o=this.branch.flags[`activity:${id}`];if(o==='humble')facts.push(humble);else if(o==='proud')facts.push(proud);}
    for(const id of Object.keys(REPAIR_SUMMARIES))if(repairFinished(this.branch,id))facts.push(`Later: ${REPAIR_SUMMARIES[id]}`);
    facts.push(`You brought ${r.gold} gold${r.boots?' and your swift shoes':''}.`);
    // The morning's meters close the card: who you were on the way here.
    const {grace,pride}=this.branch;
    if(grace||pride)facts.push(grace-pride>=8?'You come in quietly, and find you are not thinking about yourself.':pride-grace>=8?'You come in wanting to be seen, and notice who is watching.':'You come in carrying both: the help you gave and the praise you kept.');
    this.onArrival(r.arrived==='on-time'?'BEFORE THE SERVICE BELL':r.arrived==='late'?'THE SERVICE HAS BEGUN':'AFTER THE SERVICE',`${r.arrived==='on-time'?'You reach Hagia Sophia before the service begins.':r.arrived==='late'?'You enter quietly after the service has begun.':'The service has ended. You sit in the quiet forecourt; tomorrow offers another morning.'} ${facts.join(' ')}`);
  }
}
