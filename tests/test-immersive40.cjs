'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;if(!global.crypto)global.crypto=require('node:crypto').webcrypto;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','mystery-hints','alpha-scores','rating-notes','engine'])require('../docs/'+f);
const E=DraftEngine,copy=o=>JSON.parse(JSON.stringify(o));
function play(r){E.action(r,0,{action:'start'});for(let j=0;j<2000&&['auction','result'].includes(r.phase);j++){if(r.phase==='result')E.action(r,0,{action:'next',round:r.round+1});else{const i=r.players.findIndex((_,i)=>!r.passed[i]&&r.leader!==i);E.action(r,i,{action:r.bid===0&&r.players[i].budget?'bid':'pass',round:r.round+1,amount:1});}}assert(!['auction','result'].includes(r.phase));}
const app=fs.readFileSync(require.resolve('../docs/app.js'),'utf8'),ctx=vm.createContext({window:global,DraftPools,DraftFinales,DraftEngine,document:{getElementById:()=>null},console});
vm.runInContext(app.slice(0,app.indexOf('(async()=>{try{cats=')),ctx);
const markup=(fn,s)=>{ctx.s=s;return vm.runInContext(fn+'(s)',ctx);};
(async()=>{
 let games=0,waves=0,shifts=0,adaptation=0;
 for(const category of ['marvel','superpowers','anime','dc','starwars','pokemon','movies','music1970','f1','golf','nba']){
  for(const immersive of [false,true])for(const cinematic of [false,true])for(let trial=0;trial<3;trial++){
   const players=trial===0?2:4;
   const r=await E.create(E.liveSettings({category,name:'Host',playerCount:players,cpuCount:players-1,picks:3,immersive,cinematic,finale:'special'}));
   assert.equal(r.settings.cinematic,cinematic);assert.equal(r.settings.immersive,immersive&&['marvel','superpowers','anime','dc','starwars','pokemon'].includes(category));play(r);
   const initial=copy(r);
   const checkpoints=[];
   while(r.phase==='tactics'){
    const stage=r.tacticStage||0,s=E.view(r,0);
    if(r.settings.immersive){const h=markup('tacticsScreen',s);assert(h.includes('conditional-order')&&h.includes('YOUR PERSONAL OBJECTIVE'));assert(!s.tactics.orders&&!s.tactics.objectives);const snapshot=copy(r);assert.throws(()=>E.action(r,0,{action:'tactic',round:s.round,stage,amount:1,order:4}));assert.deepEqual(copy(r),snapshot);}
    E.action(r,0,{action:'tactic',round:s.round,stage,amount:(trial+stage)%4,order:(trial+stage)%4,formation:[2,0,1]});
    if(r.phase==='tactics'){checkpoints.push(copy(r.tacticPreview));assert(!E.view(r,0).results);}
   }
   assert.equal(r.phase,'finished');assert.equal(r.tournamentLog.length,1);
   for(const p of checkpoints){
    if(p.kind==='battle')assert.deepEqual(p.events,r.battle.events.slice(0,p.events.length),'immutable battle checkpoint');
    else assert.deepEqual(p.scene.text,r.finale.matches[0].scenes.find(x=>x.title===p.scene.title).text,'immutable power checkpoint');
   }
   if(r.battle){
    const e=r.battle.events.filter(e=>e.type==='elimination');assert.equal(new Set(e.map(x=>x.target)).size,e.length);assert.equal(e.length+r.battle.survivors[r.battle.winner].length,r.deck.length);
    if(immersive){assert(e.every(x=>x.immersive&&x.immersive.after<=x.immersive.before));waves+=e.filter(x=>x.immersive.wave<x.turn).length;shifts+=e.filter(x=>x.immersive.shift).length;adaptation+=e.filter(x=>x.immersive.adaptation>0).length;
      for(const x of e.filter(x=>x.immersive.wave<x.turn)){const prior=e.find(y=>y.turn===x.immersive.wave);assert(!x.immersive.sides.some(n=>prior.immersive.sides.includes(n)));}
    }
    // Cinematic option alone changes only presentation, not the encounter sequence or the winner.
    const alt=copy(r);alt.settings.cinematic=!cinematic;const next=DraftMarvelStory.run(alt);assert.equal(next.winner,r.battle.winner);assert.deepEqual(next.events.filter(x=>x.type==='elimination').map(x=>[x.actor,x.target,x.assists]),e.map(x=>[x.actor,x.target,x.assists]));
   }else if(r.finale){
    const alt=copy(r);alt.settings.cinematic=!cinematic;assert.deepEqual(DraftFinales.run(alt),r.finale,'Cinematic switch must not modify non-Marvel results');
   }
   while(E.view(r,0).reveal){
    const s=E.view(r,0);assert(!s.secret&&!s.results&&!s.battle&&!s.finale&&!s.objectives&&!s.orders);
    if(cinematic&&s.reveal.kind==='race')assert(s.reveal.leaderboard.every(x=>!Object.hasOwn(x,'total')));
    if(cinematic&&s.reveal.kind==='collection'&&!s.reveal.compact)assert(s.reveal.awards.flat().every(x=>!Object.hasOwn(x,'value')&&!Object.hasOwn(x,'team')));
    const html=markup('revealShow',s);assert(html.includes('reveal-next'));if(cinematic)assert(html.includes('cinematic-reveal'));
    E.action(r,0,{action:'reveal'});
   }
   const v=E.view(r,0);
   if(r.settings.immersive){assert.equal(v.objectives.length,players);assert(v.objectives.every(x=>typeof x.achieved==='boolean'));}
   else assert(!v.objectives);
   assert(v.results);
   games++;
  }
 }
 assert(shifts>0);console.log('PASS: '+games+' complete drafts; independent options, checkpoint immutability, order validation, no premature reveals, no cinematic outcome change, '+waves+' parallel waves, '+shifts+' momentum shifts and '+adaptation+' adaptive counters.');
})().catch(e=>{console.error(e);process.exitCode=1});
