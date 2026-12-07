const assert=require('node:assert/strict');global.window=global;global.crypto=require('node:crypto').webcrypto;
require('../docs/pools');require('../docs/new-pools');require('../docs/scenic-pools');require('../docs/bonus-pools');require('../docs/film-judging');require('../docs/rating-balance');require('../docs/finales');require('../docs/marvel-profiles');require('../docs/marvel-story');require('../docs/engine');
const E=DraftEngine;
const ids=['anime','dc','starwars','cars','tv','resorts','pokemon','foods','parks','scenic','flags','brands'];
(async()=>{
for(const id of ids){const p=DraftPools[id];assert(p.items.length>=50);assert.equal(new Set(p.items.map(x=>x[0])).size,p.items.length);assert(p.items.every(x=>x.length===7&&x.slice(2).every(v=>Number.isInteger(v)&&v>=0&&v<=100)));let r=await E.create({category:id,finale:'standard',name:'Tester',playerCount:4,cpuCount:3,picks:3,credits:20});assert.equal(r.players.length,4);assert(r.players.slice(1).every(x=>x.cpu));assert.throws(()=>E.join(r,'Extra'));
E.action(r,0,{action:'start'});for(let loop=0;r.phase!=='finished'&&loop<1000;loop++){if(r.phase==='auction'){
const m=E.cpuMove(r);if(m)E.action(r,m.i,m);else{assert(!r.passed[0]&&r.leader!==0);const p=r.players[0],a=r.bid<p.budget&&p.roster.length<3&&r.bid<3?{action:'bid',amount:r.bid+1}:{action:'pass'};E.action(r,0,{...a,round:r.round+1});}
}else E.action(r,0,{action:'next',round:r.round+1});}
assert.equal(r.phase,'finished',id);assert(r.players.every(p=>p.roster.length===3&&p.budget>=0));assert.equal(r.history.length,12);assert.equal(new Set(r.history.map(x=>x.name)).size,12);
const next=await E.rematch(r,{category:id,playerCount:4,cpuCount:2,picks:2,credits:20});assert.equal(next.players.length,3);assert.equal(next.players.filter(p=>p.cpu).length,2);assert.equal(next.series[0],r.series[0]);E.join(next,'Human friend','friend');assert.equal(next.players.length,4);assert.equal(next.players.at(-1).cpu,undefined);E.remove(next,1);assert.equal(next.settings.cpuCount,1);assert.equal(next.players.length,3);
}
let r=await E.create({category:'movies',name:'Host',playerCount:4,cpuCount:1,picks:2,credits:20});E.join(r,'Guest');assert.rejects(()=>E.rematch(r,{category:'movies',playerCount:3,cpuCount:2}));const n=await E.rematch(r,{category:'movies',playerCount:4,cpuCount:2});assert.equal(n.players.filter(x=>!x.cpu).length,2);assert.equal(n.players.length,4);
let varied={pass:0,1:0,2:0,3:0,other:0},cpuOpeners=0,humanOpeners=0;
for(let i=0;i<200;i++){let r=await E.create({category:'scenic',name:'Host',playerCount:2,cpuCount:1,picks:5,credits:20});E.action(r,0,{action:'start'});const m=E.cpuMove(r);assert(m);
if(r.openingCPU!=null){cpuOpeners++;assert.equal(E.view(r,0).openingCPU,m.i);assert.equal(m.action,'bid');const copy=()=>JSON.parse(JSON.stringify(r));const humanFirst=copy();E.action(humanFirst,0,{action:'bid',amount:1,round:1});assert.equal(humanFirst.leader,0);assert.equal(humanFirst.openingCPU,null);const humanPass=copy();E.action(humanPass,0,{action:'pass',round:1});assert(humanPass.passed[0]);assert.equal(humanPass.openingCPU,null);E.action(r,m.i,m);assert.equal(r.leader,m.i);assert.equal(r.openingCPU,null);}
else{humanOpeners++;E.action(r,0,{action:'bid',amount:1,round:1});assert.equal(r.leader,0);}
assert(m.action==='pass'||m.amount>=1&&m.amount<=16);const k=m.action==='pass'?'pass':m.amount;varied[k===1||k===2||k===3||k==='pass'?k:'other']++;}
assert(varied[2]+varied[3]+varied.other>20);assert(varied.pass>0);assert(cpuOpeners>45&&humanOpeners>45);console.log('Opening timing preferences:',{cpuOpeners,humanOpeners});
console.log('CPU opening distribution:',varied);
const vm=require('node:vm'),fs=require('node:fs'),app=fs.readFileSync(require.resolve('../docs/app.js'),'utf8'),root={innerHTML:''},nodes={app:root,leave:{},raise:{},custombid:{},pass:{},amount:{dataset:{},value:'1'}};
const ctx=vm.createContext({window:global,DraftPools,DraftFinales,DraftEngine,document:{getElementById:id=>nodes[id]||null,querySelectorAll:()=>[]},console});vm.runInContext(app.slice(0,app.lastIndexOf('(async()=>{try{cats=')),ctx);
const multi=await E.create({category:'movies',name:'Host',playerCount:3,cpuCount:1,picks:2,credits:20});E.join(multi,'Guest');E.action(multi,0,{action:'start'});multi.openingCPU=1;
for(const seat of [0,2]){ctx.testState=E.view(multi,seat);vm.runInContext('state=testState;render()',ctx);for(const id of ['raise','pass','custombid'])assert(!new RegExp('id="'+id+'"[^>]*disabled').test(root.innerHTML),'button locked: '+id);const copy=JSON.parse(JSON.stringify(multi));E.action(copy,seat,{action:'bid',amount:3,round:1});assert.equal(copy.leader,seat);assert.equal(copy.openingCPU,null);}
console.log('PASS: both host and guest can bid or pass during CPU opening preference.');
console.log('PASS: 12 categories, solo CPU auctions, budgets, unique draft picks, replay, human + CPU seats, removal, and series persistence');
})().catch(e=>{console.error(e);process.exitCode=1});

