const assert=require('node:assert/strict');global.window=global;global.crypto=require('node:crypto').webcrypto;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','mystery-hints','engine'])require('../docs/'+f);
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
 assert.equal(r.phase,'trade');for(const p of r.players)assert.equal(p.roster.length,picks);
 const home=r.players[0].roster,away=r.players[1].roster,a=home[0],wrong=away.find(x=>D.rowRole(id,r.deck[x.index])!==D.rowRole(id,r.deck[a.index]));
 const valid=wrong||away[0];
 const budgets=r.players.map(p=>p.budget);E.action(r,0,{action:'tradeOffer',to:1,give:[a.index],want:[valid.index]});assert.deepEqual(r.players.map(p=>p.budget),budgets);
 E.action(r,0,{action:'tradeFinish'});for(const p of r.players)assert.equal(p.roster.length,picks);
 games++;E.rooms.delete(r.code);
}
// Explicitly draft a third guard after filling both ideal guard slots.
const r=await E.create({category:'nba',name:'Host',playerCount:3,picks:5,credits:100,cpuCount:0,trading:true,finale:'standard'});
E.join(r,'Second');E.join(r,'Third');
// Sort the sealed test deck by role so the three guard auctions run consecutively.
r.deck.sort((a,b)=>Number(D.rowRole('nba',b)==='guard')-Number(D.rowRole('nba',a)==='guard'));
E.action(r,0,{action:'start'});
for(let k=0;k<3;k++){assert.equal(D.rowRole('nba',r.deck[r.round]),'guard');assert(!r.passed[0]);E.action(r,0,{action:'bid',round:r.round+1,amount:1});for(const i of [1,2])if(r.phase==='auction'&&!r.passed[i])E.action(r,i,{action:'pass',round:r.round+1});assert.equal(r.history.at(-1).winner,0);E.action(r,0,{action:'next',round:r.round+1});}
assert.equal(r.players[0].roster.length,3);
while(r.phase!=='trade'){if(r.phase==='result'){E.action(r,0,{action:'next',round:r.round+1});continue;}const i=r.players.findIndex((p,i)=>!r.passed[i]&&r.leader!==i);E.action(r,i,{action:'pass',round:r.round+1});}
const pre=r.players.map(p=>p.roster.map(x=>x.index)),give=r.players[0].roster.find(x=>D.rowRole('nba',r.deck[x.index])==='guard').index,want=r.players[1].roster.find(x=>D.rowRole('nba',r.deck[x.index])!=='guard')?.index??r.players[1].roster[0].index;
E.action(r,0,{action:'tradeOffer',to:1,give,want});E.action(r,1,{action:'tradeAccept',offerId:r.tradeOffer.id});assert(r.players[0].roster.some(x=>x.index===want));assert(r.players[1].roster.some(x=>x.index===give));E.action(r,0,{action:'tradeFinish'});
const state=E.view(r,0);for(let i=0;i<3;i++){const fit=D.lineupFit('nba',r.players[i].roster.map(x=>D.rowRole('nba',r.deck[x.index])));assert.equal(state.results[i].lineupPenalty,Math.round(fit.penalty*25));}
assert.equal(D.lineupFit('nba',['guard','guard','forward','forward','center']).penalty,0);
assert.equal(D.lineupFit('nba',['guard','guard','guard','forward','center']).penalty,1.25);
const lookup=(id,name)=>DraftPools[id].items.find(x=>x[0]===name),G=lookup('marvel','Galactus'),W=lookup('marvel','Scarlet Witch');
for(let seed=0;seed<100;seed++)for(const deck of [[G,W],[W,G]]){
 const r={deck,commitment:seed.toString(16).padStart(8,'0'),players:[{name:'A',roster:[{index:0,price:1}]},{name:'B',roster:[{index:1,price:1}]}]};
 const result=DraftMarvelStory.run(r);assert.equal(deck[result.winner][0],'Galactus');assert.equal(result.strongest,'Galactus');assert(result.decisive.text.includes('cosmic scale'));
}
const w=[.4,.25,.1,.2,.05],score=x=>x.slice(2).reduce((s,n,i)=>s+n*w[i],0);
for(const classic of ['The Godfather','The Shawshank Redemption','12 Angry Men','Hidden Figures','Casablanca','Oppenheimer'])for(const movie of ['The Super Mario Bros. Movie','Minions','Cars','The Polar Express'])assert(score(lookup('movies',classic))>score(lookup('movies',movie)));
assert(DraftPools.movies.items.every(x=>x.slice(2).every(n=>n>=88&&n<=99)));
const tracks=new Map();for(const [id,p] of Object.entries(DraftPools))if(id.startsWith('music'))for(const x of p.items){assert(x.slice(2).every(n=>n>=88&&n<=99));assert(DraftMusicNotes[x[0]]);if(tracks.has(x[0]))assert.deepEqual(x.slice(2),tracks.get(x[0]));tracks.set(x[0],x.slice(2));}
const names=["God's Plan — Drake","Someone Like You — Adele","Pink + White — Frank Ocean","Faded — Alan Walker"],music=names.map(n=>lookup('music2010',n));
const m=D.run({categoryId:'music2010',deck:music,commitment:'deadbeef',players:music.map((_,i)=>({name:'P'+i,roster:[{index:i,price:1}]}))});
assert.equal(m.entries.at(-1).name,names[3]);assert(m.entries.every(x=>x.note));assert.equal(m.entries.find(x=>x.name===names[0]).values[3],99);assert(m.entries[0].total-m.entries.at(-1).total<6);
console.log('PASS',tracks.size,'consistent song ratings and user example ordering; third guard bid, cross-position trades, lineup penalties.');
console.log('PASS',games,'complete balanced-pool drafts, unrestricted position swaps, 200 Galactus/Wanda duels + classic film ordering.');
})().catch(e=>{console.error(e);process.exitCode=1});
