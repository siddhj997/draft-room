'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;if(!global.crypto)global.crypto=require('node:crypto').webcrypto;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','mystery-hints','alpha-scores','engine'])require('../docs/'+f);
const E=DraftEngine,app=fs.readFileSync(require.resolve('../docs/app.js'),'utf8'),root={innerHTML:''},nodes={app:root,leave:{},'play-again':{}};
const ctx=vm.createContext({window:global,DraftPools,DraftFinales,document:{getElementById:id=>nodes[id]||null,querySelectorAll:()=>[]},console});
vm.runInContext(app.slice(0,app.indexOf('(async()=>{try{cats=')),ctx);
const render=(fn,s)=>{ctx.s=s;return vm.runInContext(fn+'(s)',ctx);};
function play(r){E.action(r,0,{action:'start'});for(let i=0;r.phase!=='finished'&&i<300;i++){if(r.phase==='result')E.action(r,0,{action:'next',round:r.round+1});else if(r.phase==='auction'){const j=r.players.findIndex((_,j)=>!r.passed[j]&&r.leader!==j);E.action(r,j,{round:r.round+1,action:r.bid===0&&r.players[j].budget?'bid':'pass',amount:1});}}assert.equal(r.phase,'finished');}
function reveal(r){while(E.view(r,0).reveal)E.action(r,0,{action:'reveal'});}
(async()=>{
 for(const category of ['movies','music','music2010','scenic']){
  const r=await E.create({category,name:'Host',playerCount:3,picks:3,cpuCount:1,alpha:true,credits:20,finale:'special'});
  E.join(r,'Guest');play(r);
  const intro=E.view(r,0);assert.equal(intro.reveal.heading,'The judging begins');assert.equal(intro.reveal.awards.length,0);
  assert.match(render('revealShow',intro),/Judging criterion/);await assert.rejects(E.rematch(r,{replay:true}));
  E.action(r,0,{action:'reveal'});let v=E.view(r,1);
  if(category==='scenic'){assert.equal(v.reveal.total,3);reveal(r);}
  else{
   assert.equal(v.reveal.total,2);assert(v.reveal.awards.length>=1&&v.reveal.awards.length<=4);
   assert.equal(new Set(v.reveal.awards.map(x=>x.name)).size,v.reveal.awards.length);
   for(const a of v.reveal.awards){assert.deepEqual(Object.keys(a).sort(),['label','name']);assert(r.finale.awards[r.finale.labels.indexOf(a.label)].some(x=>x.name===a.name));}
   assert(!v.results&&!v.finale&&!v.secret);assert(!render('revealShow',v).includes('/10'));E.action(r,0,{action:'reveal'});assert(!E.view(r,0).reveal);
  }
  v=E.view(r,0);ctx.s=v;vm.runInContext('state=s;render()',ctx);
  assert(root.innerHTML.includes('Final standings')&&root.innerHTML.includes('rating-feedback-callout')&&root.innerHTML.includes('Original ratings'));
  assert(!root.innerHTML.includes('Individual awards'));assert(!root.innerHTML.includes('experimental scoring'));assert(!root.innerHTML.includes('Deck verification')&&!root.innerHTML.includes('id="settings"'));
  assert(root.innerHTML.lastIndexOf('id="play-again"')>root.innerHTML.lastIndexOf('</details>'));assert.equal((root.innerHTML.match(/id="play-again"/g)||[]).length,1);
  const next=await E.rematch(r,{replay:true});assert.equal(next.phase,'lobby');assert.equal(next.code,r.code);assert.equal(next.game,r.game+1);assert.deepEqual(next.players.map(p=>p.seat),r.players.map(p=>p.seat));assert.deepEqual(next.series,r.series);
  assert.equal(next.categoryId,category);assert.equal(next.settings.alpha,true);assert(next.players.every(p=>!p.roster.length));assert(next.deck.every(x=>!r.deck.some(y=>x[0]===y[0])));
  const cfg=await E.rematch(next,E.liveSettings({category:'movies',picks:2,credits:30,alpha:false},next.categoryId));assert.equal(cfg.game,next.game);assert.deepEqual(cfg.players.map(p=>p.seat),next.players.map(p=>p.seat));assert.equal(cfg.settings.credits,30);assert.equal(cfg.settings.picks,2);assert.equal(cfg.settings.alpha,true);assert(!render('settings',E.view(cfg,0)).includes('Save settings'));assert(!render('settings',E.view(cfg,0)).includes('name="alpha"'));
  E.action(r,0,{action:'ratingFlag',round:1,amount:1});assert.equal(r.ratingFeedback[0].model,'alpha');assert.deepEqual(r.ratingFeedback[0].scores,r.deck[0].slice(2,7));
 }
 assert.equal(E.liveSettings({category:'custom',alpha:true}).alpha,false);assert.equal(E.liveSettings({category:'movies',alpha:false}).alpha,true);assert.equal(E.liveSettings({category:'mixed'}).alpha,true);
 const custom=await E.create({category:'custom',name:'Host',playerCount:2,picks:1,cpuCount:1,label:'Custom test',criteria:['A','B','C','D','E'],items:Array.from({length:8},(_,i)=>['Item '+i,'Description',90,91,92,93,94])});
 play(custom);const again=await E.rematch(custom,{replay:true});assert.equal(again.customPool.items.length,8);assert(again.deck.every(x=>!custom.deck.some(y=>x[0]===y[0])));
 const r=await E.create({category:'movies',name:'Host',playerCount:2,picks:1,cpuCount:1,tournament:3});r.tournamentLog=Array.from({length:3},()=>({players:[]}));playTournamentPlaceholder(r);
 function playTournamentPlaceholder(r){r.phase='finished';r.revealStep=99;}
 const lobby=await E.rematch(r,{replay:true});assert.throws(()=>E.action(lobby,0,{action:'start'}),/new tournament/);
 const markup=render('settings',E.view(lobby,0));assert.match(markup,/<button type="button" class="secondary" id="new-tournament">/);assert(!markup.includes('name="newTournament"'));
 const fresh=await E.rematch(lobby,{newTournament:true,tournament:5});assert.equal(fresh.tournamentLog.length,0);E.action(fresh,0,{action:'start'});
 const changed=(a,b)=>{ctx.a=a;ctx.b=b;return vm.runInContext('screenChanged(a,b)',ctx);};
 const auction={game:1,round:1,phase:'auction'};
 assert(!changed(auction,{...auction,bid:3}));assert(!changed(auction,{...auction,phase:'result'}));
 assert(changed({...auction,phase:'result'},{...auction,round:2}));
 assert(changed({...auction,phase:'finished',reveal:{step:0}},{...auction,phase:'finished',reveal:{step:1}}));
 assert(changed({...auction,phase:'finished',reveal:{step:1}},{...auction,phase:'finished'}));
 assert(!changed({...auction,phase:'lobby'},{...auction,phase:'lobby',version:3}));
 assert(changed({...auction,phase:'finished'},{...auction,phase:'lobby',game:2}));
 console.log('PASS: compact reveals, unchanged standings placement, feedback callout, bottom replay, lobby settings, custom replay and completed tournament restart');
})().catch(e=>{console.error(e);process.exitCode=1});
