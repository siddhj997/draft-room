const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;global.crypto=require('node:crypto').webcrypto;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','mystery-hints','engine'])require('../docs/'+f);
const E=DraftEngine,counts={mysteries:0,bundles:0,trades:0,finales:0},difficulty=['easy','medium','hard'];
const transport=fs.readFileSync(require.resolve('../docs/network.js'),'utf8');
const ctx=vm.createContext({window:global,E,Error,Map});vm.runInContext("const error=m=>Error(m);"+transport.slice(transport.indexOf('function guestTradeBids'),transport.indexOf('async function submitGuest')),ctx);
function wire(r,net,i,b){
 ctx.r=r;ctx.net=net;ctx.view=E.view(r,i);ctx.i=i;ctx.b=b;
 const requests=vm.runInContext('guestTradeBids(view,b)',ctx);
 const prefix=r.commitment.slice(0,8)+r.version.toString(16).padStart(8,'0')+'ab'.repeat(7);
 for(const [n,req] of requests.entries()){ctx.req={...req,id:prefix+n.toString(16).padStart(2,'0')};assert.equal(ctx.req.id.length,32);assert(['bid','pass'].includes(req.action));assert(req.round>=1&&req.round<=120&&req.amount>=0&&req.amount<=1000);vm.runInContext('receiveTradeBid(net,r,i,req)',ctx);}
}
(async()=>{
 const defaults=await E.create({category:'movies',name:'Host'});assert.deepEqual([defaults.settings.mystery,defaults.settings.trading,defaults.settings.bundles],[false,false,false]);assert.equal(defaults.settings.cpuDifficulty,'medium');
 for(let mask=0;mask<8;mask++)for(const diff of difficulty)for(const id of ['mixed','superpowers','movies']){
  const cfg={category:id,name:'Host',playerCount:4,cpuCount:1,picks:4,credits:30,cpuDifficulty:diff,mystery:!!(mask&1),trading:!!(mask&2),bundles:!!(mask&4)};
  const r=await E.create(cfg);E.join(r,'Guest A');E.join(r,'Guest B');
  if(id==='mixed'){assert(new Set(r.deckSources).size>=3);assert.equal(new Set(r.deck.map(x=>x[0])).size,r.deck.length);}
  assert.equal(await E.hash(r.secret),r.commitment);E.action(r,0,{action:'start'});
  for(let loops=0;!['finished','trade'].includes(r.phase)&&loops<300;loops++){
   if(r.phase==='result'){E.action(r,0,{action:'next',round:r.round+1});continue;}
   const s=E.view(r,2),available=r.players.map((p,i)=>i).filter(i=>!r.passed[i]&&r.leader!==i);
   if(r.mysteryLot){counts.mysteries++;assert.equal(s.lotItems.length,0);for(let j=0;j<r.lotSize;j++)assert(!JSON.stringify(s).includes(JSON.stringify(r.deck[r.round+j][0])));}
   if(r.lotSize===2){counts.bundles++;assert(r.bundles[r.round]);assert(available.every(i=>r.players[i].roster.length<=cfg.picks-2));}
   const cpu=E.cpuMove(r);if(cpu&&r.leader!==null){E.action(r,cpu.i,cpu);continue;}
   const i=available[0];assert(i!==undefined);const p=r.players[i];E.action(r,i,{action:r.leader===null&&p.budget?'bid':'pass',amount:1,round:r.round+1});
  }
  assert(r.players.every(p=>p.roster.length===4&&p.budget>=0));assert.equal(r.history.reduce((n,h)=>n+h.size,0),16);
  if(cfg.trading){
   assert.equal(r.phase,'trade');assert(!E.view(r,2).results);const net={},give=r.players[2].roster.slice(0,2).map(x=>x.index),want=r.players[3].roster.slice(0,2).map(x=>x.index),before=r.players.map(p=>p.budget);
   wire(r,net,2,{action:'tradeOffer',to:3,give,want});assert(r.tradeOffer);assert.throws(()=>E.action(r,0,{action:'tradeAccept',offerId:r.tradeOffer.id}));
   wire(r,net,3,{action:'tradeAccept',offerId:r.tradeOffer.id});assert(want.every(k=>r.players[2].roster.some(x=>x.index===k)));assert.deepEqual(r.players.map(p=>p.budget),before);
   wire(r,net,2,{action:'tradeOffer',to:3,give:want,want:give});wire(r,net,2,{action:'tradeCancel',offerId:r.tradeOffer.id});assert.equal(r.tradeOffer,null);
   assert.throws(()=>E.action(r,3,{action:'tradeFinish'}));E.action(r,0,{action:'tradeFinish'});counts.trades++;
  }
  assert.equal(r.phase,'finished');assert.equal(r.players.flatMap(p=>p.roster).length,new Set(r.players.flatMap(p=>p.roster).map(x=>x.index)).size);
  if(id==='superpowers'){assert.equal(r.finale.kind,'power');const f=r.finale;assert.deepEqual(f,DraftPowerFinale.run(r));assert.equal(f.matches.length,3);assert(f.matches.every(m=>m.scenes.length===3&&m.conclusion.includes(r.players[m.winner].name)));let v;while((v=E.view(r,2)).reveal){assert(!v.results&&!v.finale&&!v.secret);if(v.reveal.championship)assert(!('winner' in v.reveal.championship));E.action(r,0,{action:'reveal'});}assert.equal(E.view(r,0).finale.winner,f.ranking[0]);counts.finales++;}
  E.rooms.delete(r.code);
 }
 assert(counts.mysteries&&counts.bundles&&counts.trades&&counts.finales);
 console.log('PASS: all 8 rule combinations × all 3 CPU difficulties × three categories; guest trade proposals and consent, sealed mixed decks, full rosters and final reveals.',counts);
})().catch(e=>{console.error(e);process.exitCode=1});
