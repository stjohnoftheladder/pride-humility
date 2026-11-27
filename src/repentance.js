export const REPAIR_SITES = ['mosaicPeristyle','harbour','forumConstantine'];
export const canReturn = (branch,id) => REPAIR_SITES.includes(id)&&branch.flags[`activity:${id}`]==='proud';
export const repairFinished = (branch,id) => branch.flags[`repair:${id}`]?.stage==='complete';
export const REPAIR_SUMMARIES = {
  mosaicPeristyle:'You returned, corrected the praise before Kosmas, and restored Melania’s credit for the border.',
  harbour:'You returned for Gregorios, shared his remaining load, and acknowledged his work before the foreman.',
  forumConstantine:'You returned with the purse and Anna’s account, corrected your accusation publicly, and Menas returned to work.',
};
export function repairNotes(branch){
  const notes=[];
  for(const id of REPAIR_SITES){
    if(!canReturn(branch,id))continue;
    const r=branch.flags[`repair:${id}`];if(!r||r.stage==='unmet')continue;
    if(r.stage==='complete'){notes.push(REPAIR_SUMMARIES[id]);continue;}
    if(r.stage==='correcting'){notes.push('You have spoken the correction. Stay, or return to see how it is received.');continue;}
    if(id==='mosaicPeristyle')notes.push(r.stage==='heard'?'Melania says the border was her work.':!r.tileRepaired?'Your loose tile still needs attention.':'Kosmas has not yet heard who made the border.');
    if(id==='harbour')notes.push(r.stage==='carrying'?'Gregorios is walking with you toward the ship.':r.stage==='unloaded'?'The load is down. The foreman has not heard Gregorios’s part.':'Gregorios still has grain to carry on the quay.');
    if(id==='forumConstantine')notes.push(r.stage==='heard'?'Anna says the purse fell behind the stall.':r.stage==='found'?'The purse is intact. Menas waits beside the watchman.':'Leontios and the witnesses have not yet heard your correction.');
  }
  return notes;
}
export function repairedKeepsake(branch,item){
  const id=item.id?.replace(/^honor:/,'');
  return repairFinished(branch,id)?`${item.description} Later: ${REPAIR_SUMMARIES[id]}`:item.description;
}
