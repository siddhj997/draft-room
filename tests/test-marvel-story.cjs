const assert=require('node:assert/strict');global.window=global;
require('../docs/pools.js');require('../docs/rating-balance.js');require('../docs/marvel-profiles.js');require('../docs/marvel-story.js');
const pool=DraftPools.marvel.items;
assert.equal(Object.keys(DraftMarvelStory.moves).length,pool.length);
for(const x of pool)assert(DraftMarvelStory.moves[x[0]],x[0]);
const make=(names,n,seed)=>{const deck=names.map(x=>pool.find(p=>p[0]===x));assert(deck.every(Boolean));return {commitment:seed.toString(16).padStart(8,'0')+'abc',deck,players:Array.from({length:n},(_,i)=>({name:'Team '+(i+1),roster:deck.map((_,index)=>({index,price:1+index%8})).filter(x=>x.index%n===i)}))};}
const roster=[
'Magneto','Infinity Ultron','Ghost Rider','Loki — God of Stories','Hela','Strange Supreme','Apocalypse',
'Dormammu','Thor','The Spot','Deadpool','Dark Phoenix','Doctor Strange','Professor X',
'Captain Marvel','Nightcrawler','Cassandra Nova','Thanos — six Stones','The Watcher','Scarlet Witch','Silver Surfer'];
const r=make(roster,7,42),b=DraftMarvelStory.run(r);
console.log('SAMPLE 21-CHARACTER BATTLE');
for(const c of b.chapters){console.log('\n'+c.act+' — '+c.title);for(const e of c.events)console.log(e.type+': '+e.text);}
console.log('FINAL:',b.decisive.text,'\nWinner:',b.winner,'MVP:',b.mvp,'Strongest:',b.strongest);
function validate(room,out){
 const active=new Set(room.deck.map(x=>x[0])),side=new Map(room.players.flatMap((p,i)=>p.roster.map(x=>[room.deck[x.index][0],i]))),ledger=out.events.filter(x=>x.type==='elimination');
 assert.equal(out.ranking.length,room.players.length);assert.equal(new Set(out.ranking).size,room.players.length);
 assert.equal(out.ranking[0],out.winner);
 for(const e of ledger){assert(active.has(e.actor), 'eliminated actor');assert(active.has(e.target),'duplicate target');assert(side.get(e.actor)!==side.get(e.target));for(const a of e.assists){assert(active.has(a),'inactive helper');assert(side.get(a)!==side.get(e.target));}if(!e.assists.length)assert(DraftMarvelProfiles[e.actor].tier>=DraftMarvelProfiles[e.target].tier,'solo tier upset');active.delete(e.target);}
 assert.equal(active.size,out.survivors[out.winner].length);assert([...active].every(x=>side.get(x)===out.winner));
 assert.equal(ledger.length,room.deck.length-active.size);assert.equal(out.chapters.at(-1).events.at(-1).type,'showdown');
 assert(!out.chapters.flatMap(c=>c.events).some(e=>e.type==='result'||e.target===out.decisive.target&&e.type==='elimination'));
 assert.equal(out.eliminations.flat().reduce((x,y)=>x+y.count,0),ledger.length);
 assert.equal(out.eliminations.flat().reduce((x,y)=>x+y.assists,0),ledger.reduce((x,y)=>x+y.assists.length,0));
}
validate(r,b);
let tested=0;
for(const [n,picks] of [[2,1],[2,5],[3,4],[7,3],[12,5],[10,10]]){
 for(let i=0;i<(n===10?5:30);i++){
  const order=pool.slice();let z=i+1;
  for(let j=order.length-1;j>0;j--){z=(Math.imul(z,1664525)+1013904223)>>>0;const k=z%(j+1);[order[j],order[k]]=[order[k],order[j]]}
  const room=make(order.slice(0,n*picks).map(x=>x[0]),n,i+1),out=DraftMarvelStory.run(room);validate(room,out);tested++;
 }
}
console.log('PASS',tested,'battles, 106 authored move profiles');
;(async()=>{
global.crypto=require('node:crypto').webcrypto;require('../docs/engine.js');
const E=DraftEngine,room=await E.create({category:'marvel',playerCount:2,picks:1,credits:20,name:'Host'});
E.join(room,'Guest','guest');E.action(room,0,{action:'start'});E.action(room,0,{action:'bid',round:1,amount:1});E.action(room,1,{action:'pass',round:1});
E.action(room,0,{action:'next',round:1});E.action(room,0,{action:'next',round:2});
assert.equal(room.phase,'finished');
let v=E.view(room,0);assert.equal(v.reveal.step,0);assert(!v.battle&&!v.results&&!v.secret);assert.deepEqual(v.series,[0,0]);
assert.throws(()=>E.action(room,1,{action:'reveal'}));
while(v.reveal){assert(!v.battle&&!v.results&&!v.secret);assert.deepEqual(v.series,[0,0]);E.action(room,0,{action:'reveal'});v=E.view(room,0);}
assert(v.battle&&v.secret&&v.results);assert.equal(v.series[v.battle.winner],1);assert.deepEqual(E.view(room,1).battle,v.battle);
console.log('PASS host-only chapter reveals, concealed winner, final series update');
})().catch(e=>{console.error(e);process.exitCode=1;});

