const assert=require('node:assert/strict');global.window=global;global.crypto=require('node:crypto').webcrypto;
for(const name of ['pools','new-pools','scenic-pools','bonus-pools','film-judging','music-judging','rating-balance','vacation-pool','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','mystery-hints','engine'])require('../docs/'+name);
const E=DraftEngine,D=DraftFinales,C=DraftCharacterFinales;
const vm=require('node:vm'),fs=require('node:fs');const app=fs.readFileSync(require.resolve('../docs/app.js'),'utf8');
const ctx=vm.createContext({window:global,DraftPools,DraftFinales,DraftEngine,document:{getElementById:()=>null},console});vm.runInContext(app.slice(0,app.lastIndexOf('(async()=>{try{cats=')),ctx);
const render=(fn,state)=>{ctx.testState=state;return vm.runInContext(fn+'(testState)',ctx);};

const poolItem=(id,n)=>DraftPools[id].items.find(x=>x[0]===n);
const make=(id,groups)=>{const deck=groups.flat().map(n=>poolItem(id,n));return {categoryId:id,commitment:'deadbeef',deck,players:groups.map((ns,i)=>({name:'Team '+(i+1),roster:ns.map((_,j)=>({index:groups.slice(0,i).reduce((n,x)=>n+x.length,0)+j,price:2}))}))};};
const film=D.run(make('movies',[['Hidden Figures'],['The Super Mario Bros. Movie']]));
assert.equal(film.winner,0);assert.equal(film.entries[0].name,'Hidden Figures');assert.ok(film.entries[0].total-film.entries[1].total>0&&film.entries[0].total-film.entries[1].total<=6);assert.ok(film.reason.includes('Story'));assert.equal(Object.keys(DraftFilmNotes).length,DraftPools.movies.items.length);
for(const [id,pool] of Object.entries(DraftPools)){
 for(const item of pool.items)assert(item.slice(2,7).every(v=>Number.isInteger(v)&&v>=88&&v<=99),id+' '+item[0]);
}
console.log('PASS: every built-in criterion is between 8.8 and 9.9.');
console.log('Film example:',film.entries.map(x=>[x.name,x.total]));
for(const [id,a,b] of [['anime','Beerus','Light Yagami'],['anime','Goku','Tanjiro Kamado'],['anime','Ryomen Sukuna','Satoru Gojo'],['dc','Superman','The Joker'],['starwars','Yoda','Han Solo'],['pokemon','Gyarados','Charizard']]){
 const m=C.matchup(id,C.fighter(id,poolItem(id,a)),C.fighter(id,poolItem(id,b)));assert.equal(m.winner,0,id+' '+a+' versus '+b);assert(m.why.includes(a));console.log(id,a,'over',b,m.scores,m.why);
}
for(const id of ['anime','dc','starwars','pokemon']){
 for(const x of DraftPools[id].items)assert.ok(C.fighter(id,x).kit);
 for(let n=2;n<=12;n++){
 const items=DraftPools[id].items.slice(0,n*3).map(x=>x[0]),groups=Array.from({length:n},(_,i)=>items.slice(i*3,i*3+3));
 const room=make(id,groups),f=D.run(room);
 assert.equal(f.matches.length,n-1);assert.equal(new Set(f.ranking).size,n);assert.equal(f.ranking[0],f.winner);assert.deepEqual(f,D.run(room));
 for(const m of f.matches){assert(m.events.length>=3&&m.events.length<=5);assert.equal(m.events.at(-1).side,m.winner);assert(m.events.every(x=>x.text&&x.details.length===2));assert(m.remaining.length>=1);}
 }
}
(async()=>{
for(const [id,pool] of Object.entries(DraftPools)){
 if(!D.title(id)||id==='marvel')continue;
 const r=await E.create({category:id,name:'Host',playerCount:2,picks:2,credits:20,cpuCount:1});assert.equal(r.settings.finale,'special',id);
 E.action(r,0,{action:'start'});
 for(let i=0;r.phase!=='finished'&&i<100;i++){
  if(r.phase==='result'){E.action(r,0,{action:'next',round:r.round+1});continue;}
  const m=E.cpuMove(r);if(m)E.action(r,m.i,m);else E.action(r,0,{action:'pass',round:r.round+1});
 }
 assert.equal(r.phase,'finished',id);assert(r.finale,id);
 let steps=0;while(E.view(r,0).reveal){
  const s=E.view(r,0);assert.equal(s.results,undefined);assert.equal(s.secret,undefined);assert.equal(s.finale,undefined);assert.equal(s.reveal.winner,undefined);const html=render('revealShow',s);assert(html.includes(s.reveal.heading));assert(!html.includes('NaN'));assert.equal(s.series.reduce((a,b)=>a+b,0),0);assert.throws(()=>E.action(r,1,{action:'reveal'}));
  if(s.reveal.kind==='duel'&&s.reveal.championship)assert.equal(s.reveal.championship.winner,undefined);
  E.action(r,0,{action:'reveal'});assert(++steps<30);
 }
 const final=E.view(r,0);const html=render('final',final);assert(!html.includes('NaN'),id+' final UI contains NaN');assert(!html.includes('undefined'),id+' final UI contains undefined');assert(final.results&&final.finale&&final.secret);assert.equal(final.series.reduce((a,b)=>a+b,0)+final.ties,1);
 if(final.finale.kind==='collection'){assert.equal(final.finale.entries.length,4);assert.equal(final.finale.weights.reduce((a,b)=>a+b),100);}
 E.rooms.delete(r.code);
}
console.log('PASS: all built-in specialized finales, film score coverage, character matchup coverage, 2–12 team brackets, suspense, series and sealed deck.');
})().catch(e=>{console.error(e);process.exitCode=1});
