'use strict';
// Review signals only. Never rewrites criteria or the live pool.
global.window=global;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','alpha-scores','marvel-profiles'])require('../docs/'+f);
const duplicates=new Map(),categories=[],outOfRange=[];
for(const [id,p] of Object.entries(DraftPools)){
 const bands=new Map(),vectors=new Map();
 for(const row of p.items){
  const a=DraftAlpha.row(id,row).slice(2,7);
  if(a.some(v=>!Number.isInteger(v)||v<88||v>99))outOfRange.push({category:id,name:row[0],scores:a});
  const key=a.join(','),total=a.reduce((a,b)=>a+b,0);
  (bands.get(total)||bands.set(total,[]).get(total)).push(row[0]);
  (vectors.get(key)||vectors.set(key,[]).get(key)).push(row[0]);
  const family=id.startsWith('music')?'music':id==='nba'||id==='nba_modern'?'nba':id==='vacation_all'||id==='scenic'||id==='destinations'?'travel':null;
  if(family){const normalized=id==='scenic'?[a[0],a[2],a[1],a[3],a[4]]:a;const k=family+'|'+row[0];(duplicates.get(k)||duplicates.set(k,[]).get(k)).push({category:id,scores:normalized});}
 }
 const largest=[...vectors.entries()].sort((a,b)=>b[1].length-a[1].length)[0];
 categories.push({category:id,items:p.items.length,distinctVectors:vectors.size,distinctTotals:bands.size,largestTie:{scores:largest[0],count:largest[1].length,examples:largest[1].slice(0,6)},reviewSignal:largest[1].length/p.items.length>=.2?'Large identical-score group; review representative items':null});
}
const overlapMismatches=[...duplicates.entries()].filter(([,v])=>v.length>1&&new Set(v.map(x=>x.scores.join(','))).size>1).map(([item,entries])=>({item,entries}));
const anchors=[['movies','Hidden Figures','The Super Mario Bros. Movie',[40,25,10,20,5]],['music',"God's Plan — Drake",'Faded — Alan Walker',[20,15,25,25,15]],['music','Pink + White — Frank Ocean','Faded — Alan Walker',[20,15,25,25,15]],['music','Someone Like You — Adele','Faded — Alan Walker',[20,15,25,25,15]],['marvel','Galactus','Scarlet Witch',null]];
const anchorChecks=anchors.map(([category,higher,lower,weights])=>{const score=name=>{const x=DraftPools[category].items.find(r=>r[0]===name);if(!x)return null;const a=DraftAlpha.row(category,x);return weights?Math.round(a.slice(2,7).reduce((s,v,i)=>s+v*weights[i],0))/100:Math.round(DraftMarvelPower(a)*100)/100;};const a=score(higher),b=score(lower);return {category,higher,lower,higherScore:a,lowerScore:b,metric:weights?'weighted rating':'battle base power',reviewSignal:a===null||b===null||a<=b?'Prior reviewed ordering no longer holds':null};});
console.log(JSON.stringify({model:'alpha-v1',note:'Equal scores are not inherently an error. Review sources, category definitions and specific ranking concerns before changing scores.',outOfRange,overlapMismatches,anchorChecks,categories},null,2));
if(outOfRange.length)process.exitCode=1;
