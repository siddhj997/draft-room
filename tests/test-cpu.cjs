const assert=require('node:assert/strict');global.window=global;global.crypto=require('node:crypto').webcrypto;
require('../docs/pools');require('../docs/new-pools');require('../docs/finales');require('../docs/marvel-profiles');require('../docs/marvel-story');require('../docs/engine');
const E=DraftEngine;
const ids=['anime','dc','starwars','cars','tv','resorts','pokemon','foods','parks'];
(async()=>{
for(const id of ids){const p=DraftPools[id];assert(p.items.length>=50);assert.equal(new Set(p.items.map(x=>x[0])).size,p.items.length);assert(p.items.every(x=>x.length===7&&x.slice(2).every(v=>Number.isInteger(v)&&v>=0&&v<=100)));let r=await E.create({category:id,name:'Tester',playerCount:4,cpuCount:3,picks:3,credits:20});assert.equal(r.players.length,4);assert(r.players.slice(1).every(x=>x.cpu));assert.throws(()=>E.join(r,'Extra'));
E.action(r,0,{action:'start'});for(let loop=0;r.phase!=='finished'&&loop<1000;loop++){if(r.phase==='auction'){
const m=E.cpuMove(r);if(m)E.action(r,m.i,m);else{assert(!r.passed[0]&&r.leader!==0);const p=r.players[0],a=r.bid<p.budget&&p.roster.length<3&&r.bid<3?{action:'bid',amount:r.bid+1}:{action:'pass'};E.action(r,0,{...a,round:r.round+1});}
}else E.action(r,0,{action:'next',round:r.round+1});}
assert.equal(r.phase,'finished',id);assert(r.players.every(p=>p.roster.length===3&&p.budget>=0));assert.equal(r.history.length,12);assert.equal(new Set(r.history.map(x=>x.name)).size,12);
const next=await E.rematch(r,{category:id,playerCount:4,cpuCount:2,picks:2,credits:20});assert.equal(next.players.length,3);assert.equal(next.players.filter(p=>p.cpu).length,2);assert.equal(next.series[0],r.series[0]);E.join(next,'Human friend','friend');assert.equal(next.players.length,4);assert.equal(next.players.at(-1).cpu,undefined);E.remove(next,1);assert.equal(next.settings.cpuCount,1);assert.equal(next.players.length,3);
}
let r=await E.create({category:'movies',name:'Host',playerCount:4,cpuCount:1,picks:2,credits:20});E.join(r,'Guest');assert.rejects(()=>E.rematch(r,{category:'movies',playerCount:3,cpuCount:2}));const n=await E.rematch(r,{category:'movies',playerCount:4,cpuCount:2});assert.equal(n.players.filter(x=>!x.cpu).length,2);assert.equal(n.players.length,4);
console.log('PASS: 9 categories, solo CPU auctions, budgets, unique draft picks, replay, human + CPU seats, removal, and series persistence');
})().catch(e=>{console.error(e);process.exitCode=1});
