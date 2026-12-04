'use strict';
window.DraftEngine=(()=>{
const pools=window.DraftPools;
const rooms=new Map();
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
const randomInt=n=>{const a=new Uint32Array(1),limit=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%n;};
const randomHex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('');
const sum=a=>a.reduce((x,y)=>x+y,0);
const fail=(msg,status=400)=>{const e=new Error(msg);e.status=status;throw e};
const clean=(s,n=24)=>String(s??'').trim().slice(0,n);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
function player(name,credits=20,seat=randomHex(8)){return {name,seat,token:randomHex(24),budget:credits,roster:[]};}
function settings(b){const s={playerCount:Number(b.playerCount??2),picks:Number(b.picks??5),credits:Number(b.credits??20)};for(const [k,min,max] of [['playerCount',2,12],['picks',1,10],['credits',1,1000]])if(!Number.isInteger(s[k])||s[k]<min||s[k]>max)fail(k+' must be a whole number from '+min+' to '+max+'.');return s;}
function code(){let c;do{c=Array.from({length:6},()=> 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('')}while(rooms.has(c));return c;}
const itemKey=n=>n.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
async function create(b,used={}){
  const cfg=settings(b);cfg.finale=b.category==='marvel'?'battle':b.finale==='special'&&window.DraftFinales.title(b.category)?'special':'standard';
  if(rooms.size>=500)fail('Too many active rooms. Try again later.',503);
  const name=clean(b.name);if(!name)fail('Enter a player name.');
  let pool=Object.hasOwn(pools,b.category)?pools[b.category]:null;
  if(b.category==='custom'){
    const label=clean(b.label,50),criteria=b.criteria;
    if(!label||!Array.isArray(criteria)||criteria.length!==5||criteria.some(x=>typeof x!=='string'||!clean(x,25)))fail('Provide a category and five criteria.');
    if(!Array.isArray(b.items)||b.items.length<cfg.playerCount*cfg.picks||b.items.length>120)fail('Provide enough unique custom items for all players (maximum 120).');
    const items=b.items.map(x=>{if(!Array.isArray(x)||x.length!==7||!clean(x[0],100)||x.slice(2).some(v=>!Number.isInteger(v)||v<0||v>100))fail('Each custom item needs five scores between 0 and 10.');return [clean(x[0],100),clean(x[1],300),...x.slice(2)];});
    pool={label,criteria:criteria.map(x=>clean(x,25)),items};
  }
  if(!pool||!Array.isArray(pool.items))fail('Choose a valid category.');
  const id=b.category==='custom'?'custom:'+itemKey(pool.label):b.category;
  const all=[...new Map(pool.items.map(x=>[itemKey(x[0]),x])).values()],need=cfg.playerCount*cfg.picks;
  if(all.length<need)fail('This category has '+all.length+' unique items, but you need '+need+'. Reduce players or picks, or choose a larger category.');
  const seen=new Set(used[id]||[]),fresh=shuffle(all.filter(x=>!seen.has(itemKey(x[0]))));
  let deckItems=fresh.slice(0,need),recycled=false;
  if(fresh.length<need){recycled=true;deckItems=fresh.concat(shuffle(all.filter(x=>seen.has(itemKey(x[0])))).slice(0,need-fresh.length));}
  const secret=JSON.stringify({salt:randomHex(24),category:pool.label,criteria:pool.criteria,items:deckItems});
  const commitment=await hash(secret), deck=JSON.parse(secret).items;
  const r={code:code(),players:[player(name,cfg.credits)],settings:cfg,used:JSON.parse(JSON.stringify(used)),recycled,category:pool.label,categoryId:b.category,criteria:pool.criteria,secret,commitment,deck,round:0,phase:'lobby',leader:null,bid:0,passed:[false],history:[],last:Date.now(),version:0,series:[0],ties:0,game:1};
  rooms.set(r.code,r);return r;
}
function getRoom(b){const r=rooms.get(clean(b.code).toUpperCase());if(!r)fail('Room not found. It may have expired.',404);return r;}
function auth(r,b){const i=r.players.findIndex(p=>p.token===b.token);if(i<0)fail('Join the room first.',403);return i;}
function award(r,winner,price,reason){const p=r.players[winner];if(p.roster.length>=r.settings.picks||p.budget<price)throw new Error('Invalid award');p.budget-=price;p.roster.push({index:r.round,price});r.history.push({round:r.round+1,name:r.deck[r.round][0],winner,price,reason,bidCount:r.bidCount||0});r.phase='result';}
function eligible(r){return r.players.map((p,i)=>p.roster.length<r.settings.picks?i:-1).filter(i=>i>=0);}
function reveal(r){r.bidCount=0;r.bid=0;r.leader=null;r.passed=r.players.map(p=>p.roster.length>=r.settings.picks);const open=eligible(r);if(open.length===1)award(r,open[0],0,'Automatic allocation');else if(open.every(i=>r.players[i].budget===0))award(r,open[randomInt(open.length)],0,'No credits left · random allocation');else r.phase='auction';}
function settle(r){const open=eligible(r);if(r.leader!==null){if(!open.some(i=>i!==r.leader&&!r.passed[i]&&r.players[i].budget>r.bid))award(r,r.leader,r.bid,'No remaining higher bids');}else if(open.every(i=>r.passed[i]))award(r,open[randomInt(open.length)],0,'Everyone passed · random allocation');}
function score(r,p){const totals=r.criteria.map((_,k)=>sum(p.roster.map(o=>r.deck[o.index][k+2])));return {totals,score:sum(totals),items:p.roster.map(o=>({name:r.deck[o.index][0],price:o.price,scores:r.deck[o.index].slice(2),total:sum(r.deck[o.index].slice(2))}))};}

function revealPlan(r){
 if(r.battle){const ev=r.battle.events,cut=ev.findLastIndex(x=>x.type==='elimination'),before=ev.slice(0,Math.max(0,cut)),chunk=Math.max(4,Math.ceil(before.length/8));return {kind:'battle',total:Math.ceil(before.length/chunk)+1,before,chunk};}
 if(r.finale?.kind==='tournament')return {kind:'tournament',total:r.finale.matches.length+1};
 if(r.finale?.kind==='race')return {kind:'race',total:3};
 return null;
}
function revealView(r){
 const plan=revealPlan(r);if(!plan||r.revealStep===undefined||r.revealStep>=plan.total)return null;
 const step=r.revealStep,{kind,total}=plan;
 const base={kind,step,total,title:kind==='battle'?'Multiverse battle':r.finale.title};
 if(kind==='battle'){
  const events=plan.before.slice(0,step*plan.chunk),recent=events.slice(Math.max(0,(step-1)*plan.chunk)),eliminated=new Set(events.filter(x=>x.type==='elimination').map(x=>x.target));
  const teams=r.players.map((p,i)=>({i,name:p.name,remaining:p.roster.map(x=>r.deck[x.index][0]).filter(n=>!eliminated.has(n))}));
  const highlight=recent.some(x=>x.type==='alliance')?'An unexpected alliance':recent.some(x=>x.type==='rescue')?'A last-second save':recent.some(x=>x.type==='team-out')?'The field narrows':recent.some(x=>x.type==='arena')?'The multiverse shifts':'The contest intensifies';
  return {...base,heading:step===0?'The multiverse opens':highlight,events:recent,teams,previous:events.slice(0,Math.max(0,(step-1)*plan.chunk))};
 }
 if(kind==='tournament'){
  const f=r.finale,completed=f.matches.slice(0,Math.min(step,f.matches.length-1)),last=step===f.matches.length?f.matches.at(-1):null;
  return {...base,heading:step===0?'The tournament begins':last?'Championship showdown':'The bracket takes shape',completed,championship:last?{a:last.a,b:last.b,unit:last.unit,periods:last.periods.slice(0,Math.max(0,last.periods.length-1))}:null};
 }
 const f=r.finale,limit=step===1?Math.floor(f.entries[0].parts.length/2):step===2?f.entries[0].parts.length-1:0;
 const leaderboard=limit?f.entries.map(x=>({name:x.name,team:x.team,total:Math.round(sum(x.parts.slice(0,limit))*10)/10})).sort((a,b)=>a.total-b.total):[];
 return {...base,heading:step===0?'The field is set':step===1?'Midway through the competition':'The final stretch',unit:f.unit,limit,leaderboard};
}

function view(r,i){const s={code:r.code,me:i,phase:r.phase,version:r.version,round:r.round+1,category:r.category,categoryId:r.categoryId,recycled:!!r.recycled,usedCounts:Object.fromEntries(Object.entries(r.used).map(([k,v])=>[k,v.length])),settings:r.settings,totalRounds:r.deck.length,game:r.game,series:r.series,ties:r.ties,criteria:r.criteria,commitment:r.commitment,players:r.players.map(p=>({name:p.name,seat:p.seat,budget:p.budget,roster:p.roster.map(o=>({name:r.deck[o.index][0],price:o.price}))})),leader:r.leader,bid:r.bid,passed:r.passed,history:r.history, item:r.phase==='auction'||r.phase==='result'?{name:r.deck[r.round][0],description:r.deck[r.round][1]}:null};if(r.phase==='finished'){const reveal=revealView(r);if(reveal){s.reveal=reveal;const winner=r.battle?r.battle.winner:r.finale?.winner;s.series=r.series.slice();if(winner!==null&&winner!==undefined)s.series[winner]--;else s.ties=Math.max(0,s.ties-1);}else{s.results=r.players.map(p=>score(r,p));s.secret=r.secret;if(r.battle)s.battle=r.battle;if(r.finale)s.finale=r.finale;}}return s;}
function action(r,i,b){
  if(b.action==='reveal'){const plan=revealPlan(r);if(i!==0||r.phase!=='finished'||!plan||r.revealStep===undefined||r.revealStep>=plan.total)fail('Only the host can advance an active finale.');r.revealStep++;}
  else if(b.action==='start'){if(i!==0||r.phase!=='lobby'||r.players.length!==r.settings.playerCount)fail('All configured players must join; only the host can start.');reveal(r);}
  else if(b.action==='next'){if(r.phase!=='result'||b.round!==r.round+1)fail('This round has already advanced.');if(r.round===r.deck.length-1){r.phase='finished';finish(r);}else{r.round++;reveal(r);}}
  else if(b.action==='bid'||b.action==='pass'){
    if(!r.players[i]||r.players[i].roster.length>=r.settings.picks||r.phase!=='auction'||b.round!==r.round+1)fail('This auction has ended.');if(r.passed[i])fail('You already passed.');if(r.leader===i)fail('You are already the highest bidder.');
    if(b.action==='bid'){const amount=b.amount;if(!Number.isInteger(amount)||amount<=r.bid||amount>r.players[i].budget)fail('Enter a whole-credit bid above the current bid, within your budget.');r.bid=amount;r.leader=i;r.bidCount=(r.bidCount||0)+1;settle(r);}
    else{r.passed[i]=true;settle(r);}
  }else fail('Unknown action.');r.version++;r.last=Date.now();
}

function simulateBattle(r){
 // Fantasy arena contest. All abilities and events are abstract game modifiers.
 const kinds=window.DraftMarvelKinds||{},seed0=parseInt(r.commitment.slice(0,8),16)>>>0;
 let seed=seed0;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 const teams=r.players.map((p,i)=>p.roster.map(o=>{
  const [name,desc,power,versatility,durability,strategy,teamwork]=r.deck[o.index];
  return {name,side:i,kind:kinds[name]||'physical',power,versatility,durability,strategy,teamwork,energy:Math.round(45+durability*.85),eliminations:0,uses:0,rescued:false};
 }));
 const sumv=a=>a.reduce((s,x)=>s+x,0),avg=a=>sumv(a)/Math.max(1,a.length),alive=t=>t.filter(x=>x.energy>0);
 const active=()=>teams.map((t,i)=>alive(t).length?i:-1).filter(i=>i>=0),strength=teams.map(t=>avg(t.map(x=>x.power*.32+x.versatility*.24+x.durability*.18+x.strategy*.14+x.teamwork*.12))+Math.min(3,new Set(t.map(x=>x.kind)).size*.6));
 const sideName=i=>r.players[i].name,events=[],out=[],alliances=[],pairs=new Map(),rescueCount=teams.map(()=>0);
 const counters={magic:'cosmic',cosmic:'energy',energy:'physical',physical:'tech',tech:'psychic',psychic:'magic'};
 const arenas=[{name:'Mirror Dimension',kind:'magic'},{name:'Cosmic Convergence',kind:'cosmic'},{name:'Wakandan Hologram Arena',kind:'tech'},{name:'Astral Plane',kind:'psychic'},{name:'Storm Nexus',kind:'energy'},{name:'Grandmaster’s Arena',kind:'physical'}];
 const rivals=[['thor','loki'],['professor x','magneto'],['iron man','ultron'],['doctor strange','scarlet witch'],['spider-man','green goblin'],['wolverine','sabretooth'],['thanos','drax'],['captain america','red skull']];
 let turn=0,arena=arenas[Math.floor(rand()*arenas.length)],cursor=Math.floor(rand()*teams.length);
 const signatures=[['infinity ultron','the Infinity Stones','bends the arena’s cosmic rules'],['strange supreme','absorbed mystical power','creates an intricate magical barrier'],['dormammu','the Dark Dimension','fills the arena with otherworldly energy'],['watcher','cosmic awareness','reads the shifting possibilities'],['god of stories','the branching timelines','changes the flow of the contest'],['thanos — six stones','the Infinity Gauntlet','reshapes the arena'],['dark phoenix','Phoenix energy','lights up the cosmic arena'],['scarlet witch','chaos magic','rewrites the rules of the arena'],['hela','Asgardian power','summons an emerald display of energy'],['magneto','magnetic fields','redirects metallic obstacles in the arena'],['professor x','telepathy','anticipates the next move'],['cassandra nova','telepathy','creates a psychic illusion'],['silver surfer','the Power Cosmic','glides across the arena in a silver streak'],['ghost rider','supernatural energy','surrounds the arena with spectral fire'],['the spot','dimensional portals','opens portals across the arena'],['doctor strange','mystic portals','rearranges the contest space'],['thor','thunder','calls a surge of lightning'],['iron man','advanced armor','adapts his suit to the arena'],['spider-man','spider-sense','navigates the shifting arena'],['miles morales','invisibility and bioelectricity','vanishes into the shifting scenery'],['hulk','incredible strength','stands firm as the arena changes'],['captain marvel','cosmic energy','lights the arena with cosmic radiance'],['vision','density control','phases through an arena obstacle'],['shang-chi','the Ten Rings','creates a swirling ring of energy'],['ant-man','size-changing technology','changes scale in the arena'],['black panther','vibranium technology','adapts to the energy around the arena'],['storm','weather control','summons a dramatic storm'],['nightcrawler','teleportation','appears on the other side of the arena'],['quicksilver','super-speed','races through the shifting arena'],['venom','symbiote abilities','reshapes his symbiote form'],['green goblin','glider technology','soars above the arena'],['doctor octopus','mechanical arms','navigates the moving platforms'],['rocket','creative engineering','improvises a gadget for the arena'],['groot','living branches','creates a protective canopy'],['wolverine','regeneration','returns to the contest with renewed energy'],['deadpool','regeneration','makes an unlikely comeback'],['loki','illusion magic','creates a decoy in the arena'],['kang','advanced technology','projects a futuristic energy field'],['gamora','agility','moves effortlessly across the platforms'],['wong','portal magic','opens a glowing portal'],['rogue','power absorption','draws on the energy around her'],['gambit','kinetic energy','sends a burst of glowing energy across the arena'],['cyclops','optic energy','illuminates the arena with a red beam'],['mysterio','illusions','transforms the scenery into a dazzling illusion']];
 function signature(x){return signatures.find(z=>x.name.toLowerCase().includes(z[0]))||[null,x.kind+' abilities',({magic:'weaves a mystical effect',cosmic:'channels cosmic energy',energy:'creates a luminous energy display',physical:'shows remarkable agility and strength',tech:'adapts their technology',psychic:'reads the changing arena'})[x.kind]||'makes a remarkable move'];}
 const star=i=>alive(teams[i]).slice().sort((a,b)=>b.power-a.power)[0]?.name||sideName(i);
 const log=(type,text,extra={})=>events.push({turn,type,text,...extra});
 const weighted=(list,weight)=>{let n=rand()*sumv(list.map(weight));for(const x of list){n-=weight(x);if(n<0)return x;}return list.at(-1);};
 const key=(a,b)=>[a,b].sort().join(':');
 const rivalry=(a,b)=>rivals.some(([x,y])=>(a.name.toLowerCase().includes(x)&&b.name.toLowerCase().includes(y))||(a.name.toLowerCase().includes(y)&&b.name.toLowerCase().includes(x)));
 const partner=i=>alliances.find(z=>z.active&&(z.a===i||z.b===i));
 const threat=i=>sumv(alive(teams[i]).map(x=>x.energy*(.5+x.power/200)));
 function dissolve(z,reason){if(!z.active)return;z.active=false;log('alliance-end',sideName(z.a)+' and '+sideName(z.b)+' end their temporary alliance. '+reason,{side:z.a,targetSide:z.b});}
 function refreshAlliance(){
  const live=active();
  for(const z of alliances.filter(x=>x.active)){
   if(!live.includes(z.a)||!live.includes(z.b)||!live.includes(z.target)||live.length<3)dissolve(z,'The arena has changed.');
   else if(turn>=z.until)dissolve(z,'Their agreement expires.');
   else if(turn-z.start>=4&&rand()<.035)dissolve(z,'One team breaks away to pursue its own victory.');
  }
  if(live.length<3||alliances.some(z=>z.active))return;
  const target=[...live].sort((a,b)=>threat(b)-threat(a))[0],others=live.filter(i=>i!==target&&!partner(i));
  if(others.length<2)return;
  const [a,b]=others.sort((x,y)=>threat(y)-threat(x));
  const chemistry=avg([...alive(teams[a]),...alive(teams[b])].map(x=>x.teamwork)),rival=alive(teams[a]).some(x=>alive(teams[b]).some(y=>rivalry(x,y)));
  const gap=threat(target)/Math.max(1,(threat(a)+threat(b))/2),chance=Math.min(.9,.22+Math.max(0,gap-1)*.35+chemistry*.003-(rival?.28:0));
  if((turn===0&&gap>1.18)||rand()<chance){const z={a,b,target,start:turn,until:turn+8+Math.floor(rand()*12),active:true};alliances.push(z);log('alliance',star(a)+' ('+sideName(a)+') and '+star(b)+' ('+sideName(b)+') agree to a temporary alliance. Their shared challenge: '+star(target)+' and '+sideName(target)+'.',{side:a,targetSide:target,ally:b});}
 }
 log('arena','The opening arena is '+arena.name+'. '+arena.kind+' abilities receive a small bonus.');
 refreshAlliance();
 // Each turn changes fictional energy counters; the winner is not predetermined.
 while(active().length>1&&turn<3000){
  if(turn>0&&turn%12===0){arena=arenas[(arenas.indexOf(arena)+1+Math.floor(rand()*(arenas.length-1)))%arenas.length];log('arena','The arena shifts to '+arena.name+'. '+arena.kind+' abilities receive a small bonus.');}
  if(turn>0&&turn%4===0)refreshAlliance();
  const live=active();let side=cursor++%teams.length;while(!live.includes(side))side=cursor++%teams.length;
  const own=alive(teams[side]),z=partner(side),ally=z?(z.a===side?z.b:z.a):-1;
  let opponents=live.filter(i=>i!==side&&i!==ally);
  if(!opponents.length){if(z)dissolve(z,'Only the allied teams remain.');opponents=live.filter(i=>i!==side);}
  const targetSide=z?.active&&opponents.includes(z.target)?z.target:weighted(opponents,i=>Math.max(1,threat(i)));
  const other=alive(teams[targetSide]);
  const actor=weighted(own,x=>Math.max(1,x.power+x.strategy-x.uses*2)),target=weighted(other,x=>Math.max(1,x.power+(x.energy<45?15:0)));
  turn++;actor.uses++;
  if(actor.uses===1&&(actor.power>=87||z?.active)){const sig=signature(actor);log('signature',actor.name+' '+sig[2]+'. '+sideName(side)+' gains momentum.',{actor:actor.name,side});}
  const edge=counters[actor.kind]===target.kind?1.12:1,arenaBoost=actor.kind===arena.kind?1.12:1;
  const synergy=1+avg(own.map(x=>x.teamwork))/500+Math.min(.07,new Set(own.map(x=>x.kind)).size*.018);
  const fatigue=Math.max(.73,1-actor.uses*.015),coordination=z?.active&&z.target===targetSide?1.15:1;
  const points=Math.max(8,Math.round((actor.power*.55+actor.versatility*.25+actor.strategy*.2)*(.73+rand()*.24)*edge*arenaBoost*synergy*fatigue*coordination-target.durability*.43));
  if(rivalry(actor,target)&&!pairs.has(key(actor.name,target.name))){pairs.set(key(actor.name,target.name),true);log('rivalry',actor.name+' and '+target.name+' renew their rivalry in the arena.',{side,targetSide});}
  if(z?.active&&z.target===targetSide&&turn%5===0)log('teamwork',actor.name+' and '+star(ally)+' synchronize '+signature(actor)[1]+' with their ally’s abilities. '+sideName(targetSide)+' faces a difficult arena challenge.',{side,targetSide,ally});
  if(points>=target.energy){
   const helpers=other.filter(x=>x!==target&&!x.rescued&&x.teamwork>=70);
   const helper=helpers.sort((a,b)=>b.teamwork-a.teamwork)[0];
   if(helper&&rand()<helper.teamwork*.0025){helper.rescued=true;target.energy=12;rescueCount[targetSide]++;log('rescue','Just when '+target.name+' appears out of the contest, '+helper.name+' steps in with a teammate rescue. '+sideName(targetSide)+' stays in the running.',{side:targetSide,targetSide});continue;}
   target.energy=0;actor.eliminations++;
   const phrase={magic:'wins a magical contest against',cosmic:'overcomes',psychic:'outmatches',energy:'outperforms',physical:'outlasts',tech:'outmaneuvers'}[actor.kind]||'outmatches';
   log('elimination',actor.name+' uses '+signature(actor)[1]+' and '+phrase+' '+target.name+'. '+target.name+' is eliminated from the arena.',{actor:actor.name,target:target.name,side,targetSide});
   if(!alive(teams[targetSide]).length){out.push(targetSide);log('team-out',sideName(targetSide)+' is out of the contest.',{side:targetSide});for(const z of alliances.filter(x=>x.active&&(x.a===targetSide||x.b===targetSide||x.target===targetSide)))dissolve(z,'The arena has changed.');}
  }else target.energy-=points;
 }
 const survivors=teams.map(t=>alive(t).map(x=>x.name)),remaining=active().sort((a,b)=>threat(b)-threat(a)||strength[b]-strength[a]||a-b),ranking=remaining.concat(out.slice().reverse()),winner=ranking[0]??null;
 const mvp=teams.flat().sort((a,b)=>b.eliminations-a.eliminations||b.energy-a.energy||b.power-a.power)[0];
 log('result',sideName(winner)+' wins the multiverse contest.');
 return {winner,ranking,teamStrength:strength.map(x=>Math.round(x*100)/100),events,survivors,mvp:mvp.name,mvpSide:mvp.side,turns:turn,eliminations:teams.map(t=>t.map(x=>({name:x.name,count:x.eliminations}))),teamEliminations:teams.map(t=>sumv(t.map(x=>x.eliminations))),allianceCount:alliances.length,rescueCount,arenaCount:events.filter(x=>x.type==='arena').length};
}
function finish(r){
 const id=r.categoryId==='custom'?'custom:'+itemKey(r.category):r.categoryId;const prior=new Set(r.used[id]||[]),picked=r.deck.map(x=>itemKey(x[0]));r.used[id]=r.recycled?picked.filter(x=>prior.has(x)):[...new Set([...prior,...picked])];
 if(r.categoryId==='marvel')r.battle=simulateBattle(r);else if(r.settings.finale==='special')r.finale=window.DraftFinales.run(r);
 const totals=r.players.map(p=>score(r,p).score);
 const max=Math.max(...totals),top=totals.map((v,i)=>v===max?i:-1).filter(i=>i>=0);
 const winner=r.battle?r.battle.winner:r.finale?r.finale.winner:top.length===1?top[0]:null;
 if(winner===null)r.ties++;else r.series[winner]++;if(revealPlan(r))r.revealStep=0;
}
async function rematch(r,b){
 if(r.phase!=='finished'&&r.phase!=='lobby')fail('Finish the current draft before changing category.');if(revealView(r))fail('Reveal the finale before starting another draft.');
 const cfg=settings({...r.settings,...b});if(cfg.playerCount<r.players.length)fail('Player count cannot be below the number already in the room. Remove a player first.');
 const next=await create({...b,...cfg,finale:b.finale??r.settings.finale,name:r.players[0].name},r.used);
 rooms.delete(next.code);
 next.code=r.code;
 next.players=r.players.map(p=>({...p,budget:cfg.credits,roster:[]}));next.passed=next.players.map(()=>false);
 next.version=r.version+1;next.series=[...r.series];next.ties=r.ties;
 next.game=r.game+(r.phase==='finished'?1:0);
 return next;
}

function join(r,name,seat){if(r.phase!=='lobby'||r.players.length>=r.settings.playerCount)fail('Room is full or the game has started.');const n=clean(name);if(!n)fail('Enter a display name.');r.players.push(player(n,r.settings.credits,seat));r.series.push(0);r.passed.push(false);r.version++;}
function remove(r,i){if(i<=0||i>=r.players.length||!['lobby','finished'].includes(r.phase))fail('Players can only be removed between games.');r.players.splice(i,1);r.series.splice(i,1);r.passed.splice(i,1);r.version++;}
return {create,rematch,join,remove,player,view,action,hash,fail,clean,rooms,categories:()=>Object.entries(pools).map(([id,p])=>({id,label:p.label,icon:p.icon,criteria:p.criteria,count:p.items.length}))};
})();
