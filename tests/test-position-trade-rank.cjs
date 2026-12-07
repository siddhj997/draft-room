const assert=require('node:assert/strict');global.window=global;global.crypto=require('node:crypto').webcrypto;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','rating-balance','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','engine'])require('../docs/'+f);
const E=DraftEngine,D=DraftFinales;
const count=(id,items)=>items.reduce((a,x)=>{const k=D.rowRole(id,x);a[k]=(a[k]||0)+1;return a;},{});
(async()=>{
const ids=['nba','nba_modern','wnba','nfl','soccer','mlb','nhl'];let games=0;
for(const id of ids)for(const n of [2,3,5])for(const picks of [2,3,5,6])for(const bundles of [false,true]){
 const quota=D.quota(id,picks),possible=Object.entries(quota).every(([k,v])=>count(id,DraftPools[id].items)[k]>=v*n);
 if(!possible){await assert.rejects(E.create({category:id,name:'Host',playerCount:n,picks,cpuCount:n-1}),/Position-balanced|unique items/);continue;}
 const r=await E.create({category:id,name:'Host',playerCount:n,picks,cpuCount:n-1,credits:20,bundles,mystery:true,trading:true});
 assert.deepEqual(count(id,r.deck),Object.fromEntries(Object.entries(quota).map(([k,v])=>[k,v*n])));
 if(id==='nba'&&n===3&&picks===5)assert.deepEqual(count(id,r.deck),{guard:6,forward:6,center:3});
 E.action(r,0,{action:'start'});
 for(let loops=0;r.phase!=='trade'&&loops<2000;loops++){
  if(r.phase==='result'){E.action(r,0,{action:'next',round:r.round+1});continue;}
  const open=r.players.map((p,i)=>i).filter(i=>!r.passed[i]&&r.leader!==i);assert(open.length);const i=open[0],p=r.players[i];E.action(r,i,{action:p.budget&&r.bid===0?'bid':'pass',round:r.round+1,amount:1});
 }
 assert.equal(r.phase,'trade');for(const p of r.players)assert.deepEqual(count(id,p.roster.map(o=>r.deck[o.index])),quota);
 const home=r.players[0].roster,away=r.players[1].roster,a=home[0],wrong=away.find(x=>D.rowRole(id,r.deck[x.index])!==D.rowRole(id,r.deck[a.index]));
 if(wrong)assert.throws(()=>E.action(r,0,{action:'tradeOffer',to:1,give:[a.index],want:[wrong.index]}),/position/);
 const valid=away.find(x=>D.rowRole(id,r.deck[x.index])===D.rowRole(id,r.deck[a.index]));
 const budgets=r.players.map(p=>p.budget);E.action(r,0,{action:'tradeOffer',to:1,give:[a.index],want:[valid.index]});assert.deepEqual(r.players.map(p=>p.budget),budgets);
 E.action(r,0,{action:'tradeFinish'});for(const p of r.players)assert.deepEqual(count(id,p.roster.map(o=>r.deck[o.index])),quota);
 games++;E.rooms.delete(r.code);
}
const lookup=(id,name)=>DraftPools[id].items.find(x=>x[0]===name),G=lookup('marvel','Galactus'),W=lookup('marvel','Scarlet Witch');
for(let seed=0;seed<100;seed++)for(const deck of [[G,W],[W,G]]){
 const r={deck,commitment:seed.toString(16).padStart(8,'0'),players:[{name:'A',roster:[{index:0,price:1}]},{name:'B',roster:[{index:1,price:1}]}]};
 const result=DraftMarvelStory.run(r);assert.equal(deck[result.winner][0],'Galactus');assert.equal(result.strongest,'Galactus');assert(result.decisive.text.includes('cosmic scale'));
}
const w=[.4,.25,.1,.2,.05],score=x=>x.slice(2).reduce((s,n,i)=>s+n*w[i],0);
for(const classic of ['The Godfather','The Shawshank Redemption','12 Angry Men','Hidden Figures','Casablanca','Oppenheimer'])for(const movie of ['The Super Mario Bros. Movie','Minions','Cars','The Polar Express'])assert(score(lookup('movies',classic))>score(lookup('movies',movie)));
assert(DraftPools.movies.items.every(x=>x.slice(2).every(n=>n>=88&&n<=99)));
console.log('PASS',games,'complete position-balanced drafts, blocked invalid swaps, 200 Galactus/Wanda duels + classic film ordering.');
})().catch(e=>{console.error(e);process.exitCode=1});
