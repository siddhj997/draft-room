'use strict';
// Recognizable picks should be competitive in a blind auction. Apply one
// monotonic scale per built-in category, retaining relative criterion strengths.
// Keep character power tiers and type matchups separate from these draft ratings.
(()=>{
 for(const pool of Object.values(window.DraftPools)){
  const values=pool.items.flatMap(x=>x.slice(2,7)),lo=Math.min(...values),hi=Math.max(...values);
  if(lo>=88&&hi<=99)continue;
  const scale=hi===lo?()=>94:v=>Math.round(88+(v-lo)*11/(hi-lo));
  for(const item of pool.items)item.splice(2,5,...item.slice(2,7).map(scale));
 }
})();
