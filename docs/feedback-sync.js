'use strict';
// Only catalog fingerprints, rating snapshots and fixed choices leave the room.
// No name, UID, room code, seat, free text, or draft commitment is stored.
window.DraftFeedback=(()=>{
 const storageKey='draft-rating-outbox-v1', seen=new Set();
 let db, busy=false, failed=false, pending=new Map(), lastFlush=0;
 const reasons=['Rating too high','Rating too low','Wrong criterion or matchup'];
 const valid=f=>Object.hasOwn(window.DraftPools,f.category)&&window.DraftPools[f.category].items.some(x=>x[0]===f.name)&&['original','alpha'].includes(f.model)&&reasons.includes(f.reason)&&Array.isArray(f.scores)&&f.scores.length===5&&f.scores.every(x=>Number.isInteger(x)&&x>=0&&x<=100);
 const hash=s=>window.DraftEngine.hash(s);
 function save(){try{localStorage.setItem(storageKey,JSON.stringify([...pending]));}catch{failed=true;}}
 function init(database){
  db=database;
  try{for(const [id,row] of JSON.parse(localStorage.getItem(storageKey)||'[]'))if(/^[a-f0-9]{64}$/.test(id))pending.set(id,row);}catch{}
  flush(true);
 }
 async function archive(flags){
  for(const f of flags||[]){
   if(!valid(f))continue;
   const identity=JSON.stringify([f.commitment,f.seat,f.index,...(f.comparison?[f.comparison.index]:[])]);
   if(seen.has(identity))continue;
   const pair=f.comparison?await hash('draft-comparison-v1:'+JSON.stringify([f.commitment,f.seat,...[f.index,f.comparison.index].sort((a,b)=>a-b)])):null;
   const id=pair?pair.slice(0,48)+(f.reason==='Rating too low'?'c04fa912d0010001':'c04fa912d0010002'):await hash('draft-feedback-v1:'+identity),item=await hash(JSON.stringify([f.category,f.name]));
   // Separate random draft/seat fingerprints are never retained in the record.
   pending.set(id,{item,model:f.model==='alpha'?1:0,reason:reasons.indexOf(f.reason)+1,s0:f.scores[0],s1:f.scores[1],s2:f.scores[2],s3:f.scores[3],s4:f.scores[4]});
   seen.add(identity);save();
  }
  flush(true);
 }
 async function flush(force=false){
  if(!db||busy||!pending.size||(!force&&Date.now()-lastFlush<30000))return;
  busy=true;lastFlush=Date.now();failed=false;
  try{
   for(const [id,row] of [...pending]){
    const ref=db.ref('ratingFeedbackV1/'+id);
    try{await ref.set(row);}
    catch(e){
     // Immutable retries are harmless, including after an interrupted acknowledgement.
     try{const existing=(await ref.once('value')).val();if(!existing||Object.keys(row).some(k=>existing[k]!==row[k]))throw e;}
     catch{failed=true;break;}
    }
    pending.delete(id);save();
   }
  }finally{busy=false;}
 }
 function status(){return pending.size?(failed?'Feedback waiting for sync (host can export a backup).':'Feedback waiting to sync…'):'No feedback waiting to sync.';}
 return {init,archive,flush,status};
})();
