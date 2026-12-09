'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;if(!global.crypto)global.crypto=require('node:crypto').webcrypto;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','mystery-hints','alpha-scores','rating-notes','engine'])require('../docs/'+f);
const E=DraftEngine;
function play(r){E.action(r,0,{action:'start'});for(let i=0;['auction','result'].includes(r.phase)&&i<2000;i++){if(r.phase==='result')E.action(r,0,{action:'next',round:r.round+1});else{const j=r.players.findIndex((_,j)=>!r.passed[j]&&r.leader!==j);E.action(r,j,{round:r.round+1,action:r.bid===0&&r.players[j].budget?'bid':'pass',amount:1});}}assert(!['auction','result'].includes(r.phase));}
(async()=>{
 for(const [id,p] of Object.entries(DraftPools))for(const x of p.items)assert(DraftRatingNotes(id,x[0]),id+' '+x[0]);
 // Release 36: visible formation, legacy-room migration, and map only from revealed events.
 const app=fs.readFileSync(require.resolve('../docs/app.js'),'utf8');
 const ctx=vm.createContext({window:global,DraftPools,DraftFinales,document:{getElementById:()=>null},console});
 vm.runInContext(app.slice(0,app.indexOf('(async()=>{try{cats=')),ctx);
 const markup=(fn,s)=>{ctx.s=s;return vm.runInContext(fn+'(s)',ctx);};
 for(const category of ['marvel','superpowers']){
  const r=await E.create(E.liveSettings({category,name:'Host',playerCount:2,cpuCount:0,picks:3,enhanced:true}));
  E.join(r,'Guest');delete r.settings.formationEnabled;play(r);
  assert(r.formations,'older lobby must get formations');
  r.formations=null;const commitment=r.commitment;
  const initial=E.view(r,1),html=markup('tacticsScreen',initial);
  assert(initial.tactics.formationAvailable);assert.match(html,/<h3>Choose your formation<\/h3>/);
  assert.equal((html.match(/data-formation=/g)||[]).length,3);
  assert(!html.includes('<details class="panel formation-settings"'));
  if(category==='marvel'){assert.match(html,/Battlefield map/);assert.match(html,/6\/6 active/);}
  E.action(r,0,{action:'tactic',round:r.round+1,stage:0,amount:1,formation:[2,1,0]});
  assert.equal(E.view(r,1).tactics.formation,undefined,'public snapshot must not carry host selection');
  E.action(r,1,{action:'tactic',round:r.round+1,stage:0,amount:0,formation:[1,2,0]});
  assert.deepEqual(r.formations[1],[1,2,0]);assert.equal(r.commitment,commitment);
  if(category==='marvel'&&r.phase==='tactics'){
   const checkpoint=E.view(r,0),h=markup('tacticsScreen',checkpoint);
   assert.match(h,/Battlefield map/);assert(!h.includes('data-formation='));
   assert.equal((h.match(/class="map-fighter map-out"/g)||[]).length,checkpoint.tactics.preview.events.filter(e=>e.type==='elimination').length);
  }
  while(r.phase==='tactics'){const stage=r.tacticStage;for(let i=0;i<2;i++)E.action(r,i,{action:'tactic',round:r.round+1,stage,amount:0});}
  if(category==='marvel'){const h=markup('revealShow',E.view(r,0));assert.match(h,/Battlefield map/);}
 }
 const seen=new Set();
 for(let n=0;n<24;n++){
  const category=n%2?'superpowers':'marvel',r=await E.create(E.liveSettings({category,name:'Host',playerCount:2,cpuCount:1,picks:3,enhanced:true,alternateScenarios:true}));
  play(r);assert.equal(r.phase,'tactics');
  assert.throws(()=>E.action(r,0,{action:'tactic',round:r.round+1,amount:0,stage:0,formation:[0,0,1]}));
  const checkpoints=[];
  while(r.phase==='tactics'){const stage=r.tacticStage;E.action(r,0,{action:'tactic',round:r.round+1,amount:stage%4,stage,formation:[2,0,1]});if(r.phase==='tactics')checkpoints.push(r.tacticPreview);}
  assert.deepEqual(r.formations[0],[2,0,1]);
  if(category==='superpowers'){const m=r.finale.matches[0];seen.add(m.scenario);for(const p of checkpoints){const x=m.scenes.find(x=>x.title===p.scene.title);assert.deepEqual(x.text,p.scene.text);assert.equal(m.scenario,p.scenario);}}
  else{assert.deepEqual(r.battle.events.slice(0,checkpoints[0].events.length),checkpoints[0].events);assert(E.view(r,0).reveal.resumed);}
 }
 assert(seen.size>=2);
 for(const finale of ['standard','special']){
  const weights=[90,5,2,2,1],r=await E.create(E.liveSettings({category:'movies',name:'Host',playerCount:2,cpuCount:1,picks:3,finale,judgeWeights:weights}));
  assert.deepEqual(JSON.parse(r.secret).judgeWeights,weights);play(r);
  if(finale==='special')assert.deepEqual(r.finale.weights,weights);
  while(E.view(r,0).reveal)E.action(r,0,{action:'reveal'});
  const s=E.view(r,0);if(finale==='standard')for(const x of s.results)assert.equal(x.score,Math.round(5*x.totals.reduce((a,v,i)=>a+v*weights[i],0)/100));
  E.action(r,0,{action:'compareRating',round:1,amount:2});
  assert.equal(r.ratingFeedback.length,2);assert.equal(r.ratingFeedback[0].comparison.name,r.deck[1][0]);
  assert.throws(()=>E.action(r,0,{action:'compareRating',round:2,amount:1}));
  E.action(r,0,{action:'ratingFlag',round:1,amount:2});assert.equal(r.ratingFeedback.length,3);
 }
 const {aggregate,hash}=require('../tools/collect-feedback.cjs'),row=(name,reason)=>({item:hash(JSON.stringify(['movies',name])),model:1,reason,s0:95,s1:95,s2:95,s3:95,s4:95}),prefix='d'.repeat(48);
 const pair={[prefix+'c04fa912d0010001']:row('Inside Out',2),[prefix+'c04fa912d0010002']:row('Inside Out 2',1)};
 assert.equal(aggregate(pair)[0].comparedWith.name,'Inside Out 2');assert.equal(aggregate(pair)[0].count,1);delete pair[prefix+'c04fa912d0010002'];assert.deepEqual(aggregate(pair),[]);
 console.log('PASS: formation validation and preserved checkpoints, scenario rotation, custom weights, paired comparison aggregation, rating-note coverage.');
})().catch(e=>{console.error(e);process.exitCode=1});
