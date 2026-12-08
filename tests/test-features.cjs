const assert=require('node:assert/strict');
global.window=global;global.crypto=require('node:crypto').webcrypto;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','alpha-scores','mystery-hints','engine'])require('../docs/'+f);
const E=DraftEngine;
function play(r){
 E.action(r,0,{action:'start'});
 for(let n=0;n<500&&['auction','result'].includes(r.phase);n++){
  if(r.phase==='result'){E.action(r,0,{action:'next',round:r.round+1});continue;}
  const i=r.players.findIndex((p,i)=>!r.passed[i]&&i!==r.leader&&p.roster.length+(r.lotSize||1)<=r.settings.picks);
  assert(i>=0);const p=r.players[i];E.action(r,i,{action:r.leader===null&&p.budget?'bid':'pass',amount:1,round:r.round+1});
 }
 assert(r.players.every(p=>p.roster.length===r.settings.picks));return r;
}
function reveal(r){
 while(E.view(r,0).reveal){const v=E.view(r,0);assert(!v.results&&!v.tacticChoices&&!v.feedback);assert(!v.tournament.games.some(g=>g.commitment===r.commitment));E.action(r,0,{action:'reveal'});}
 return E.view(r,0);
}
(async()=>{
 const config={category:'mixed',mixCategories:['movies','nba','movies','bogus'],name:'Host',playerCount:2,picks:4,tournament:3,alpha:true};
 let r=await E.create(config);E.join(r,'Guest');
 assert.deepEqual(r.settings.mixCategories,['movies','nba']);assert.deepEqual(new Set(r.deckSources),new Set(['movies','nba']));assert.equal(r.deckSources.filter(x=>x==='movies').length,4);
 assert.equal(r.settings.interactive,false);assert.throws(()=>E.action(r,1,{action:'ratingFlag',round:1,amount:1}));
 let seen=new Set();
 for(let n=0;n<3;n++){
  assert(r.deck.every(x=>!seen.has(x[0])));r.deck.forEach(x=>seen.add(x[0]));play(r);const result=reveal(r);
  assert.equal(result.tournament.games.length,n+1);assert.equal(result.tournament.complete,n===2);assert.equal(result.tournament.standings.reduce((n,p)=>n+p.played,0),2*(n+1));
  if(n===0){const scores=JSON.stringify(result.results);E.action(r,1,{action:'ratingFlag',round:1,amount:2});assert.throws(()=>E.action(r,1,{action:'ratingFlag',round:1,amount:1}));const v=E.view(r,0);assert.equal(v.feedback[0].model,'alpha');assert.equal(v.feedback[0].name,r.deck[0][0]);assert.equal(JSON.stringify(v.results),scores);}
  if(n!==2){r=await E.rematch(r,config);assert.equal(r.ratingFeedback.length,1);}
 }
 assert(E.view(r,1).tournament.champions.length);await assert.rejects(E.rematch(r,config));r=await E.rematch(r,{...config,newTournament:true,tournament:5});assert.equal(r.tournamentLog.length,0);assert.equal(r.settings.tournament,5);assert.equal(r.ratingFeedback.length,1);
 for(const category of ['superpowers','marvel']){
  r=await E.create({category,name:'Host',playerCount:3,cpuCount:1,picks:3,interactive:true,trading:true});E.join(r,'Guest');play(r);assert.equal(r.phase,'trade');E.action(r,0,{action:'tradeFinish'});assert.equal(r.phase,'tactics');
  assert.deepEqual(E.view(r,0).tactics.locked,[false,true,false]);
  assert.throws(()=>E.action(r,0,{action:'tactic',round:r.round+1,amount:4}));
  E.action(r,0,{action:'tactic',round:r.round+1,amount:1});assert(!E.view(r,2).tacticChoices);
  assert.throws(()=>E.action(r,0,{action:'tactic',round:r.round+1,amount:2}));
  E.action(r,2,{action:'tactic',round:r.round+1,amount:3});assert.equal(r.phase,'finished');assert.throws(()=>E.action(r,2,{action:'ratingFlag',round:1,amount:1}));
  const v=reveal(r);assert.deepEqual(v.tacticChoices.filter((_,i)=>i!==1),['Press the advantage','Coordinate & counter']);
  if(category==='superpowers')assert(v.finale.matches.some(m=>JSON.stringify(m).includes('"tactic":')));
  else assert(JSON.stringify(v.battle).includes('"cinematic":'));
 }
 const cpu=await E.create({category:'movies',name:'Host',playerCount:5,cpuCount:4,picks:2});assert.equal(new Set(E.view(cpu,0).players.slice(1).map(p=>p.personality)).size,4);
 const off=await E.create({category:'superpowers',name:'Host',playerCount:2,cpuCount:1,picks:2});play(off);assert.equal(off.phase,'finished');assert.equal(off.tactics,null);
 console.log('PASS: customized mixed Alpha decks, repeat protection, tournament standings and reset, feedback validation, private interactive tactics, cinematic events and four CPU personalities.');
})().catch(e=>{console.error(e);process.exitCode=1});
