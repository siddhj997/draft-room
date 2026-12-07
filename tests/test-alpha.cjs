const assert=require('node:assert/strict');global.window=global;global.crypto=require('node:crypto').webcrypto;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','mystery-hints','alpha-scores','engine'])require('../docs/'+f);
const E=DraftEngine,legacy=JSON.stringify(DraftPools);
const row=(id,n)=>DraftPools[id].items.find(x=>x[0]===n);
const sum=v=>v.reduce((a,b)=>a+b,0);
const weighted=(id,n,w)=>sum(DraftAlpha.row(id,row(id,n)).slice(2,7).map((v,i)=>v*w[i]));
const song=[.2,.15,.25,.25,.15],film=[.4,.25,.1,.2,.05];
assert(weighted('movies','Hidden Figures',film)>weighted('movies','The Super Mario Bros. Movie',film));
for(const n of ["God's Plan — Drake","Pink + White — Frank Ocean","Someone Like You — Adele"])assert(weighted('music',n,song)>weighted('music','Faded — Alan Walker',song));
assert(DraftMarvelPower(DraftAlpha.row('marvel',row('marvel','Galactus')))>DraftMarvelPower(DraftAlpha.row('marvel',row('marvel','Scarlet Witch'))));
for(const [id,p] of Object.entries(DraftPools))for(const x of p.items){const a=DraftAlpha.row(id,x);assert.deepEqual(a.slice(0,2),x.slice(0,2));assert(a.slice(2).every(v=>Number.isInteger(v)&&v>=88&&v<=99));}
(async()=>{
 let tested=0;for(const id of [...Object.keys(DraftPools),'mixed'])for(const alpha of [false,true]){
 const r=await E.create({category:id,name:'Host',playerCount:2,picks:2,cpuCount:1,credits:20,alpha,bundles:true,mystery:true,trading:true});
 assert.equal(r.settings.alpha,alpha);const secret=JSON.parse(r.secret);assert.equal(secret.ratingModel,alpha?'alpha-v1':undefined);assert.equal(await E.hash(r.secret),r.commitment);
 for(let i=0;i<r.deck.length;i++){const actualId=id==='mixed'?r.deckSources[i]:id,original=row(actualId,r.deck[i][0]);assert.deepEqual(r.deck[i],alpha?DraftAlpha.row(actualId,original):original);}
 E.action(r,0,{action:'start'});
 for(let j=0;j<100&&r.phase!=='finished';j++){
  if(r.phase==='result')E.action(r,0,{action:'next',round:r.round+1});
  else if(r.phase==='trade')E.action(r,0,{action:'tradeFinish'});
  else{const i=r.players.findIndex((p,i)=>!r.passed[i]&&r.leader!==i);assert(i>=0);E.action(r,i,{action:r.bid===0&&r.players[i].budget?'bid':'pass',amount:1,round:r.round+1});}
 }
 assert.equal(r.phase,'finished');assert(r.players.every(p=>p.roster.length===2));assert.equal(JSON.stringify(DraftPools),legacy);E.rooms.delete(r.code);tested++;
 }
 let r=await E.create({category:'movies',name:'Host',playerCount:2,picks:1,cpuCount:1,alpha:true});
 let next=await E.rematch(r,{category:'movies',alpha:false});assert.equal(next.settings.alpha,false);
 assert(next.deck.every(x=>JSON.stringify(x)===JSON.stringify(row('movies',x[0]))));
 console.log(tested+' completed Alpha/legacy drafts across all categories; rollback and score audits passed');
})().catch(e=>{console.error(e);process.exit(1)});
