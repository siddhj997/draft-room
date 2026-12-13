'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
global.window=global;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','blind-ranking-pools','blind-ranking-assessments','blind-ranking-engine'])require('../docs/'+f);
const E=BlindRankingEngine,first=()=>0;
for(const cat of ['music','movies']){
 const pool=E.catalog(cat);assert(pool.length>=60);assert.equal(new Set(pool.map(x=>x.name)).size,pool.length);
 assert(pool.every(x=>Number.isFinite(x.reference)&&x.reference>=0&&x.reference<=100&&x.criteria.length===5));
 for(const count of [3,10,20]){
  let g=E.start(cat,count),draws=0;
  const pick=n=>{draws++;return n-1;};
  g=E.draw(g,pick);assert.equal(draws,1);
  assert.equal(E.draw(g,pick),g);assert.equal(draws,1);
  assert.throws(()=>E.score(g));
  for(let i=0;i<count;i++){
   const idx=count-i-1,cur=g.current,prev=g;
   g=E.place(g,idx,pick);assert.equal(g.slots[idx],cur);assert.equal(prev.slots[idx],null);
   assert.throws(()=>E.place(g,idx,pick));assert.equal(draws,Math.min(i+2,count));
   assert.deepEqual(E.restore({game:g,history:{[cat]:g.seen}}).game,g);
  }
  assert.equal(g.current,null);assert.equal(g.seen.length,count);assert.equal(new Set(g.slots).size,count);
  const r=E.score(g);assert(r.score>=0&&r.score<=100);assert.equal(r.correct+r.wrong+r.tied,count*(count-1)/2);
  assert(Math.abs(r.rows.reduce((s,x)=>s+x.penalty,0)-(100-r.score))<1e-8);
  const ideal=r.ideal.map(x=>x.name);
  assert.equal(E.score({...g,slots:ideal}).score,100);
  if(r.tied!==count*(count-1)/2)assert(E.score({...g,slots:ideal.slice().reverse()}).score<100);
  const replay=E.draw(E.start(cat,count,g.seen),first);assert(!g.seen.includes(replay.current));
  assert(!Object.hasOwn(g,'deck')&&!Object.hasOwn(g,'seed')&&!Object.hasOwn(g,'future'));
 }
 // Exhaustion partway through a round, no premature reset or same-round repeats.
 const names=pool.map(x=>x.name),prior=names.slice(0,-2);
 let g=E.draw(E.start(cat,3,prior),first);
 assert.equal(g.current,names.at(-2));g=E.place(g,0,first);assert.equal(g.current,names.at(-1));assert.equal(g.cycleResets,0);
 g=E.place(g,1,first);assert.equal(g.cycleResets,1);assert(!g.slots.includes(g.current));g=E.place(g,2,first);assert.equal(new Set(g.slots).size,3);
 assert.throws(()=>E.start(cat,2));assert.throws(()=>E.start(cat,21));
}
const p=E.catalog('music'),w=p.find(x=>x.name==='Wonderwall — Oasis'),h=p.find(x=>x.name==='Hotel Room Service — Pitbull');
assert(w.reference>h.reference);
const third=p.find(x=>x.reference>w.reference);const g={...E.start('music',3),slots:[third.name,h.name,w.name]};
assert(E.score(g).score<100);assert(E.score(g).conflicts.some(x=>x.above===h.name&&x.below===w.name));
const html=fs.readFileSync('docs/blind-ranking.html','utf8');assert(!/firebase|network\.js|app\.js\?/.test(html));assert(html.includes('blind-ranking-engine.js?v=43')&&html.includes('aria-current="page">Blind rankings'));
console.log('PASS: both curated categories; 3/10/20 slots; locked ranks; one draw per placement; replay exclusions; exhaustion; refresh; perfect and reversed scoring; Wonderwall example; standalone page.');

const names=['What Makes You Beautiful','Viva la Vida','Pink + White','Someone Like You','My Heart Will Go On','Umbrella','Hey Ya!','Money Trees','Havana','Not Like Us'].map(t=>p.find(x=>x.name.startsWith(t+' — ')).name);
const review=E.score({...E.start('music',10),slots:names});
assert(review.score>75&&review.score<100);
assert(review.tied>0);
const close=p.find(x=>x.name.startsWith('Someone Like You')),viva=p.find(x=>x.name.startsWith('Viva la Vida'));
const reverseClose=E.score({...E.start('music',3),slots:[close.name,viva.name,h.name]});
assert.equal(reverseClose.score,100);
assert(E.score({...E.start('music',3),slots:[h.name,viva.name,w.name]}).score<60);
const films=E.catalog('movies'),movie=n=>films.find(x=>x.name===n);
assert(movie('Hidden Figures').reference>movie('The Super Mario Bros. Movie').reference+E.TOLERANCE);
assert(movie('The Godfather').reference>movie('Minions').reference+E.TOLERANCE);
assert(!html.includes('alpha-scores.js'));
console.log('PASS: independent evidence for both pools; reported 10-song round',review.score.toFixed(1),'close calls, major inversion, classic-vs-blockbuster sanity checks');
