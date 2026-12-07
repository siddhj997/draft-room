'use strict';
// Preserve each existing pick's identity and image source; put the two pools on common judging columns.
(()=>{
 const P=window.DraftPools,source={},items=[],keys=new Set();
 const key=n=>n.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 for(const id of ['destinations','scenic'])for(const row of P[id].items){
  if(keys.has(key(row[0])))continue;keys.add(key(row[0]));source[row[0]]=id;
  // Destination culture and scenic uniqueness both represent distinctiveness; scenic experience swaps into column 2.
  items.push(id==='scenic'?[row[0],row[1],row[2],row[4],row[3],row[5],row[6]]:row.slice());
 }
 P.vacation_all={label:'All vacation destinations',icon:'✈',criteria:['Scenery','Experiences','Distinctiveness','Atmosphere','Overall appeal'],items};
 window.DraftVacationSources=source;
 // The combined pool must not overweight travel in category roulette.
 const original=window.DraftMixedSources||(()=>Object.keys(P));window.DraftMixedSources=()=>original().filter(id=>id!=='vacation_all');
})();
