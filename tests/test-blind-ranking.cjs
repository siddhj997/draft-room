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
  const r=E.score(g);assert(r.score>=0&&r.score<=100);
  assert.equal(r.rows.length,count);assert.deepEqual(r.rows.map(x=>x.name),g.slots);
  assert.deepEqual(r.feedback.map(x=>x.id),['top','middle','bottom']);
  assert(!('ideal' in r)&&!('conflicts' in r)&&!('penalty' in r.rows[0]));
  const sorted=g.slots.slice().sort((a,b)=>pool.find(x=>x.name===b).reference-pool.find(x=>x.name===a).reference);
  assert(E.score({...g,slots:sorted}).score>=E.score({...g,slots:sorted.slice().reverse()}).score);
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
const third=p.find(x=>x.reference>w.reference);
const rate=names=>E.score({...E.start('music',names.length),slots:names});
assert(rate([third.name,w.name,h.name]).score>rate([h.name,third.name,w.name]).score);
const html=fs.readFileSync('docs/blind-ranking.html','utf8');assert(!/firebase|network\.js|app\.js\?/.test(html));assert(html.includes('blind-ranking-engine.js?v=46')&&html.includes('aria-current="page">Blind rankings'));
const ui=fs.readFileSync('docs/blind-ranking.js','utf8');
assert(!/Reference order|result\.ideal|result\.conflicts|r\.penalty/.test(ui));
const namesFor=titles=>titles.map(t=>p.find(x=>x.name.startsWith(t+' — ')).name);
const review=rate(namesFor(['What Makes You Beautiful','Viva la Vida','Pink + White','Someone Like You','My Heart Will Go On','Umbrella','Hey Ya!','Money Trees','Havana','Not Like Us']));
const reported=namesFor(['Timber','Perfect','Riptide','Blinding Lights','No Role Modelz','Shake It Off','Bohemian Rhapsody','Take Me to Church','Give Me Everything','Radioactive']);
const result=rate(reported);
const sorted=reported.slice().sort((a,b)=>p.find(x=>x.name===b).reference-p.find(x=>x.name===a).reference);
const oneMistake=[reported[0],...sorted.filter(n=>n!==reported[0])];
assert(result.score>=70&&result.score<85);
assert(rate(oneMistake).score>=85&&rate(oneMistake).score<95);
assert(rate(sorted.slice().reverse()).score<40);
const deliberatelyBad=rate(namesFor(['Hotel Room Service','Timber','Party Rock Anthem','Faded','Give Me Everything','Perfect','Someone Like You','Bohemian Rhapsody','Billie Jean','Blinding Lights']));
assert(deliberatelyBad.score>=20&&deliberatelyBad.score<=35);
assert(deliberatelyBad.overall.includes('backwards'));
console.log('Deliberately bad ranking:',deliberatelyBad.score.toFixed(1));
assert(result.feedback[0].text.includes('Timber'));
assert(review.score>=75&&review.score<95);
const close=p.filter(x=>x.reference>=95&&x.reference<=96).slice(0,3);
assert(close.length===3);assert.equal(rate(close.map(x=>x.name)).score,100);assert.equal(rate(close.slice().reverse().map(x=>x.name)).score,100);
const films=E.catalog('movies'),movie=n=>films.find(x=>x.name===n);
assert(movie('Hidden Figures').reference>movie('The Super Mario Bros. Movie').reference+2);
assert(movie('The Godfather').reference>movie('Minions').reference+2);
assert(!html.includes('alpha-scores.js'));
console.log('PASS: standalone game; whole-list score; no reference order or pairwise deductions; both screenshot rounds',review.score.toFixed(1),result.score.toFixed(1),'single displaced Timber',rate(oneMistake).score.toFixed(1),'reverse',rate(sorted.slice().reverse()).score.toFixed(1));

// Deterministic calibration: random orders should seldom earn 95+, while
// consistently good orders remain capable of near-perfect scores.
let seed=31415;
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){seed=(1664525*seed+1013904223)>>>0;const j=Math.floor(seed/4294967296*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
for(const cat of ['music','movies']){
 const pool=E.catalog(cat), refs=new Map(pool.map(x=>[x.name,x.reference]));
 const rateDraw=slots=>E.score({...E.start(cat,slots.length),slots}).score;
 for(const count of [3,10,20]){
  let randomSum=0,goodSum=0,high=0,reverseSum=0,reverseLow=0;
  const rounds=300;
  for(let t=0;t<rounds;t++){
   const draw=shuffle(pool.map(x=>x.name)).slice(0,count);
   const score=rateDraw(draw);randomSum+=score;if(score>=95)high++;
   const ordered=draw.slice().sort((a,b)=>refs.get(b)-refs.get(a));
   goodSum+=rateDraw(ordered);
   const reverseScore=rateDraw(ordered.slice().reverse());reverseSum+=reverseScore;if(reverseScore<40)reverseLow++;
  }
  const avg=randomSum/rounds, good=goodSum/rounds;
  assert(avg>=60&&avg<=88,cat+' '+count+' random mean '+avg);
  assert(good>=93&&good>avg+8,cat+' '+count+' strong mean '+good);
  if(count>=10){assert(high/rounds<.05,cat+' inflated high scores '+high);assert(reverseLow/rounds>.65,cat+' reversed lists not punished '+reverseLow);}
  console.log(cat,count,'random mean',avg.toFixed(1),'ordered mean',good.toFixed(1),'random 95+',high+'/'+rounds,'reverse mean',(reverseSum/rounds).toFixed(1),'reverse <40',reverseLow+'/'+rounds);
 }
}
