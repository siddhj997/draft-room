const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;global.crypto=require('node:crypto').webcrypto;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','mystery-hints','engine'])require('../docs/'+f);
const E=DraftEngine,H=DraftMysteryHints;
const app=fs.readFileSync(require.resolve('../docs/app.js'),'utf8');
const ctx=vm.createContext({window:global,DraftPools,DraftFinales,document:{getElementById:()=>null}});
vm.runInContext(app.slice(0,app.indexOf('(async()=>{try{cats=')),ctx);
const render=(fn,s)=>{ctx.s=s;return vm.runInContext(fn+'(s)',ctx);};
function advance(r){
 if(r.phase==='result')E.action(r,0,{action:'next',round:r.round+1});
 else if(r.phase==='auction'){
  const i=r.players.findIndex((p,i)=>!r.passed[i]&&r.leader!==i);
  assert(i>=0);E.action(r,i,{round:r.round+1,action:r.bid===0&&r.players[i].budget>0?'bid':'pass',amount:1});
 }
}
(async()=>{
 let tested=0,lotCount=0,bundleCount=0,mysteryCount=0;
 for(const x of DraftPools.scenic.items){const h=H.hint('scenic',x);assert(h.length>8);assert(!h.toLowerCase().includes(x[0].toLowerCase()));assert(!/starts with|words in the name/.test(h));}
 for(const [id,p] of Object.entries(DraftPools))for(const x of p.items){let clue=H.hint(id,x,DraftFinales.quota(id,5)?DraftFinales.rowRole(id,x):null);assert(clue.trim());assert(!/starts with|words in the name/.test(clue));}
 for(const id of ['scenic','vacation_all','mixed','movies','music2010','nba','marvel','anime','superpowers','f1'])for(const picks of [1,2,3,5])for(const n of [2,3])for(let rep=0;rep<3;rep++){
  const r=await E.create({category:id,name:'Host',picks,playerCount:n,cpuCount:n-1,credits:20,bundles:true,mystery:true});
  assert.equal(await E.hash(r.secret),r.commitment);
  E.action(r,0,{action:'start'});
  for(let l=0;r.phase!=='finished'&&l<300;l++){
   const s=E.view(r,0);
   if(r.phase==='auction'){
    const html=render('lotInfo',s);
    if(s.item.mystery){assert.equal(s.item.hints.length,s.lotSize);assert.equal(s.lotItems.length,0);assert(html.includes('clue-card'));for(let j=0;j<r.lotSize;j++)assert(!html.includes(r.deck[r.round+j][0]));}
    else if(s.lotSize===2){assert(html.includes('bundle-grid'));assert.equal(s.lotItems.length,2);}
   }advance(r);
  }
  assert.equal(r.phase,'finished');
  assert(r.players.every(p=>p.roster.length===picks&&p.budget>=0));
  const bs=r.history.filter(x=>x.size===2);
  if(picks>=2){assert(bs.length>0,id+' failed to schedule a bundle');assert(bs[0].round<=2);}
  else assert.equal(bs.length,0);
  lotCount+=r.history.length;bundleCount+=bs.length;mysteryCount+=r.history.filter(x=>x.mystery).length;
  let v=E.view(r,0);while(v.reveal){const html=render('revealShow',v);assert(html.includes('reveal-next'));assert.equal((html.match(/<details\b/g)||[]).length,(html.match(/<\/details>/g)||[]).length);E.action(r,0,{action:'reveal'});v=E.view(r,0);}
  const html=render('final',v);assert(html.includes('Final standings')&&html.includes('Give rating feedback')&&!html.includes('Deck verification')&&!html.includes('id="settings"'));assert.equal((html.match(/<details\b/g)||[]).length,(html.match(/<\/details>/g)||[]).length);
  assert.equal((html.match(/class="team-result final-team/g)||[]).length,n);
  E.rooms.delete(r.code);tested++;
 }
 console.log('PASS',tested,'full drafts, guaranteed early bundles, mystery visibility, all finale types and balanced HTML.',{lotCount,bundleCount,mysteryCount});
})().catch(e=>{console.error(e);process.exitCode=1});
