'use strict';
// Recognizable picks should be competitive in a blind auction. Apply one
// monotonic scale per built-in category, retaining relative criterion strengths.
// Keep character power tiers and type matchups separate from these draft ratings.
(()=>{
 for(const [id,pool] of Object.entries(window.DraftPools)){
  if(id.startsWith("music")&&window.DraftMusicNotes)continue;
  if(id==="movies"&&window.DraftFilmNotes){
   const w=[.40,.25,.10,.20,.05],raw=pool.items.map(x=>x.slice(2,7).reduce((a,v,i)=>a+v*w[i],0)),lo=Math.min(...raw),hi=Math.max(...raw);
   pool.items.forEach((x,j)=>{const center=91+6*(raw[j]-lo)/(hi-lo);const v=x.slice(2,7).map(n=>Math.max(88,Math.min(99,Math.round(center+(n-raw[j])*.10))));x.splice(2,5,...v);});continue;
  }
  const values=pool.items.flatMap(x=>x.slice(2,7)),lo=Math.min(...values),hi=Math.max(...values);
  if(lo>=88&&hi<=99)continue;
  const scale=hi===lo?()=>94:v=>Math.round(88+(v-lo)*11/(hi-lo));
  for(const item of pool.items)item.splice(2,5,...item.slice(2,7).map(scale));
 }
})();
