'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;if(!global.crypto)global.crypto=require('node:crypto').webcrypto;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','mystery-hints','alpha-scores','engine'])require('../docs/'+f);
const E=DraftEngine;
function play(r){E.action(r,0,{action:'start'});for(let i=0;['auction','result'].includes(r.phase)&&i<1000;i++){if(r.phase==='result')E.action(r,0,{action:'next',round:r.round+1});else{const j=r.players.findIndex((_,j)=>!r.passed[j]&&r.leader!==j);E.action(r,j,{round:r.round+1,action:r.bid===0&&r.players[j].budget?'bid':'pass',amount:1});}}assert(!['auction','result'].includes(r.phase));}
(async()=>{
 for(const category of ['marvel','superpowers']){
  for(let n=0;n<25;n++){
   const r=await E.create(E.liveSettings({category,name:'Host',playerCount:3,cpuCount:1,picks:3,enhanced:true}));
   E.join(r,'Guest');play(r);assert.equal(r.phase,'tactics');assert.equal(r.settings.interactive,true);
   const previews=[];
   while(r.phase==='tactics'){
    const stage=r.tacticStage;
    E.action(r,0,{action:'tactic',round:r.round+1,amount:stage%4,stage});
    assert.throws(()=>E.action(r,0,{action:'tactic',round:r.round+1,amount:1,stage}));
    E.action(r,2,{action:'tactic',round:r.round+1,amount:(stage+1)%4,stage});
    if(r.phase==='tactics'){const v=E.view(r,2);assert(!v.results&&!v.secret&&!v.battle&&!v.finale);assert(v.tactics.stage>stage);previews.push(v.tactics.preview);assert.throws(()=>E.action(r,0,{action:'tactic',round:r.round+1,amount:0,stage}));}
   }
   assert.equal(r.tournamentLog.length,1);assert.equal(r.series.reduce((a,b)=>a+b,0),1);assert(previews.length>0);
   for(const p of previews){
    if(p.kind==='battle')assert.deepEqual(p.events,r.battle.events.slice(0,p.events.length));
    else {const m=r.finale.matches[0],x=m.scenes.find(x=>x.title===p.scene.title);assert.deepEqual(p.scene.text,x.text);assert.deepEqual(p.scene.powers,x.powers);}
   }
   assert.equal(r.tacticHistory.length,previews.length+1);
  }
  const base=await E.create(E.liveSettings({category,name:'Host',playerCount:2,cpuCount:1,picks:2,enhanced:false}));play(base);assert.equal(base.phase,'tactics');E.action(base,0,{action:'tactic',round:base.round+1,amount:1,stage:0});assert.equal(base.phase,'finished');
 }
 const r=await E.create(E.liveSettings({category:'movies',name:'Host',playerCount:3,cpuCount:1,picks:2,credits:20}));E.join(r,'Guest');
 const cpu=r.players[1],host=r.players[0],v=E.publicValue(r,cpu,'The Godfather','Classic crime drama');assert(v>E.publicValue(r,cpu,'Unknown movie','Drama'));
 const deck=r.deck.map(x=>x.slice());r.deck.forEach(x=>x.fill(0,2));assert.equal(E.publicValue(r,cpu,'The Godfather','Classic crime drama'),v);r.deck=deck;
 E.action(r,0,{action:'start'});E.action(r,1,{action:'bid',round:1,amount:1});E.action(r,0,{action:'bid',round:1,amount:2});E.action(r,1,{action:'pass',round:1});E.action(r,2,{action:'pass',round:1});assert(E.rivalryPressure(cpu,host)>0);
 const newRoom=await E.create(E.liveSettings({category:'movies',name:'Host',playerCount:3,cpuCount:1,picks:2}));E.join(newRoom,'Guest');newRoom.series=[2,1,3];const seats=newRoom.players.map(p=>p.seat),oldVersion=newRoom.version;E.reorderHost(newRoom,seats[2]);assert.deepEqual(newRoom.players.map(x=>x.seat),[seats[2],seats[0],seats[1]]);assert.deepEqual(newRoom.series,[3,2,1]);assert(newRoom.version>oldVersion);const rematch=await E.rematch(newRoom,E.liveSettings({},newRoom.categoryId));assert.equal(rematch.code,newRoom.code);assert.notEqual(rematch.commitment,newRoom.commitment);assert.deepEqual(rematch.series,newRoom.series);
 const app=fs.readFileSync(require.resolve('../docs/app.js'),'utf8'),root={innerHTML:''},ctx=vm.createContext({window:global,DraftPools,DraftFinales,document:{getElementById:id=>id==='app'?root:null,querySelectorAll:()=>[]},console});vm.runInContext(app.slice(0,app.indexOf('(async()=>{try{cats=')),ctx);ctx.list=E.categories();ctx.s=E.view(rematch,0);const html=vm.runInContext('cats=list;settings(s)',ctx);assert(html.includes('data-category-search'));assert(html.includes('name="enhanced"'));assert(!html.includes('name="interactive"'));assert(vm.runInContext('hostTransfer(s)',ctx).includes('Offer host role'));
 const rules=JSON.parse(fs.readFileSync(require.resolve('../firebase-rules.json'),'utf8')).rules;
 assert(rules.draftRoomsV5.$code.handoff.accepted['.write'].includes("child('target').val() === auth.uid"));
 assert(rules.draftRoomChatsV1.$code['.read'].includes("child('members').child(auth.uid)"));
 console.log('PASS: 50 staged combat drafts, immutable revealed checkpoints, one outcome per draft, permanent basic tactics, CPU recognition and rivalry, host seat reordering and resealing, category browser and rule schema');
})().catch(e=>{console.error(e);process.exitCode=1});
