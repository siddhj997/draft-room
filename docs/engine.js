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
function settings(b){const s={playerCount:Number(b.playerCount??2),picks:Number(b.picks??5),credits:Number(b.credits??20),cpuCount:Number(b.cpuCount??0)};for(const [k,min,max] of [['playerCount',2,12],['picks',1,10],['credits',1,1000]])if(!Number.isInteger(s[k])||s[k]<min||s[k]>max)fail(k+' must be a whole number from '+min+' to '+max+'.');if(!Number.isInteger(s.cpuCount)||s.cpuCount<0||s.cpuCount>=s.playerCount)fail('CPU players must be between zero and one less than total players.');return s;}
function code(){let c;do{c=Array.from({length:6},()=> 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('')}while(rooms.has(c));return c;}
const itemKey=n=>n.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
async function create(b,used={}){
  const cfg=settings(b);cfg.finale=b.category==='marvel'?'battle':b.finale!=='standard'&&window.DraftFinales.title(b.category)?'special':'standard';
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
  fillCPU(r,cfg.cpuCount);rooms.set(r.code,r);return r;
}
const cpuNames=['Rook','Jules','Milo','Piper','Ace','Scout','Lennox','Remy','Sasha','Quinn','Rio'];
function fillCPU(r,count){
 const names=new Set(r.players.map(p=>p.name.toLowerCase()));
 while(r.players.filter(p=>p.cpu).length<count){
  const label=cpuNames.find(n=>!names.has((n+' (CPU)').toLowerCase()))||'CPU '+(r.players.length+1);
  const p=player(label+' (CPU)',r.settings.credits);p.cpu=true;p.temperament=randomInt(3);r.players.push(p);r.series.push(0);r.passed.push(false);names.add(p.name.toLowerCase());
 }
}
function cpuMove(r){
 if(r.phase!=='auction')return null;
 const choices=eligible(r).filter(i=>r.players[i].cpu&&i!==r.leader&&!r.passed[i]&&(r.openingCPU==null||i===r.openingCPU));if(!choices.length)return null;
 const i=choices[randomInt(choices.length)],p=r.players[i],left=r.settings.picks-p.roster.length;
 // CPU uses the visible name/description, available credits and auction pressure, never hidden item ratings.
 const [name,description]=r.deck[r.round];let hash=2166136261;for(const c of name+' '+description+' '+p.seat)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
 const appetite=.63+(hash%101)/100*1.1,style=[.86,1,1.18][p.temperament??1],progress=(r.round+1)/r.deck.length;
 const base=p.budget/Math.max(1,left),reserve=Math.min(p.budget,Math.max(0,left-1));
 const cap=Math.min(p.budget,Math.max(0,p.budget-reserve),Math.max(1,Math.floor(base*appetite*style*(.95+progress*.15))));
 const minimum=r.bid+1;
 if(p.budget<minimum||minimum>cap)return {i,action:'pass',round:r.round+1};
 // A reluctant bidder may sit out rather than instantly buy every opening lot.
 const remainingLots=r.deck.length-r.round;
 if(r.openingCPU!==i&&r.bid===0&&remainingLots>left+1&&hash%100<12+(p.temperament===0?12:0))return {i,action:'pass',round:r.round+1};
 const roll=randomInt(100),room=cap-minimum;
 // Opening offers scale to the available per-pick budget. Some CPUs still bid the minimum,
 // but assertive bidders frequently start higher or make a meaningful counteroffer.
 const opening=r.bid===0?Math.max(1,Math.round(Math.min(cap,base)*(.25+(hash%45)/100)*style)):minimum;
 const extra=r.bid===0?(roll<23?0:Math.max(0,opening-minimum)):roll<62?0:Math.min(room,Math.max(1,Math.round(base*(roll<90?.24:.48))));
 const amount=Math.min(cap,minimum+extra);
 return {i,action:'bid',round:r.round+1,amount};
}
function getRoom(b){const r=rooms.get(clean(b.code).toUpperCase());if(!r)fail('Room not found. It may have expired.',404);return r;}
function auth(r,b){const i=r.players.findIndex(p=>p.token===b.token);if(i<0)fail('Join the room first.',403);return i;}
function award(r,winner,price,reason){const p=r.players[winner];if(p.roster.length>=r.settings.picks||p.budget<price)throw new Error('Invalid award');p.budget-=price;p.roster.push({index:r.round,price});r.history.push({round:r.round+1,name:r.deck[r.round][0],winner,price,reason,bidCount:r.bidCount||0});r.phase='result';r.openingCPU=null;}
function eligible(r){return r.players.map((p,i)=>p.roster.length<r.settings.picks?i:-1).filter(i=>i>=0);}
function reveal(r){r.openingCPU=null;r.bidCount=0;r.bid=0;r.leader=null;r.passed=r.players.map(p=>p.roster.length>=r.settings.picks);const open=eligible(r);if(open.length===1)award(r,open[0],0,'Automatic allocation');else if(open.every(i=>r.players[i].budget===0))award(r,open[randomInt(open.length)],0,'No credits left · random allocation');else {r.phase='auction';
 const ready=open.filter(i=>r.players[i].budget>0),bots=ready.filter(i=>r.players[i].cpu&&r.players[i].budget>r.settings.picks-r.players[i].roster.length-1);
 // Reserve an opening turn for a CPU in a randomized share of lots.
 if(bots.length&&randomInt(100)<Math.min(65,Math.round(100*bots.length/ready.length)))r.openingCPU=bots[randomInt(bots.length)];
 }}
function settle(r){const open=eligible(r);if(r.leader!==null){if(!open.some(i=>i!==r.leader&&!r.passed[i]&&r.players[i].budget>r.bid))award(r,r.leader,r.bid,'No remaining higher bids');}else if(open.every(i=>r.passed[i]))award(r,open[randomInt(open.length)],0,'Everyone passed · random allocation');}
function score(r,p){const totals=r.criteria.map((_,k)=>sum(p.roster.map(o=>r.deck[o.index][k+2])));return {totals,score:sum(totals),items:p.roster.map(o=>({name:r.deck[o.index][0],price:o.price,scores:r.deck[o.index].slice(2),total:sum(r.deck[o.index].slice(2))}))};}

function revealPlan(r){
 if(r.battle?.storyVersion&&Array.isArray(r.battle.chapters))return {kind:'battle',total:r.battle.chapters.length+1,chapters:r.battle.chapters};
 if(r.battle){const ev=r.battle.events,cut=ev.findLastIndex(x=>x.type==='elimination'),before=ev.slice(0,Math.max(0,cut)),chunk=Math.max(4,Math.ceil(before.length/8));return {kind:'battle',total:Math.ceil(before.length/chunk)+1,before,chunk};}
 if(r.finale?.kind==='tournament')return {kind:'tournament',total:r.finale.matches.length+1};
 if(r.finale?.kind==='duel')return {kind:'duel',total:r.finale.matches.length+1};
 if(r.finale?.kind==='collection'&&r.finale.version===2)return {kind:'collection',total:3};
 if(r.finale?.kind==='race')return {kind:'race',total:3};
 return null;
}
function revealView(r){
 const plan=revealPlan(r);if(!plan||r.revealStep===undefined||r.revealStep>=plan.total)return null;
 const step=r.revealStep,{kind,total}=plan;
 const base={kind,step,total,title:kind==='battle'?'Multiverse battle':r.finale.title};
 if(kind==='battle'&&plan.chapters){
  const current=step?plan.chapters[step-1]:null,previous=plan.chapters.slice(0,Math.max(0,step-1)).flatMap(c=>c.events),events=current?.events||[],revealed=previous.concat(events);
  const eliminated=new Set(revealed.filter(e=>e.type==='elimination').map(e=>e.target));
  const teams=r.players.map((p,i)=>({i,name:p.name,remaining:p.roster.map(x=>r.deck[x.index][0]).filter(n=>!eliminated.has(n))}));
  return {...base,storyVersion:1,act:current?.act||'Prologue',heading:current?.title||'The multiverse assembles',summary:current?.summary||'',events,teams,previous,ledger:revealed.filter(e=>e.type==='elimination').map(e=>({actor:e.actor,target:e.target,assists:e.assists||[]}))};
 }
 if(kind==='battle'){
  const events=plan.before.slice(0,step*plan.chunk),recent=events.slice(Math.max(0,(step-1)*plan.chunk)),eliminated=new Set(events.filter(x=>x.type==='elimination').map(x=>x.target));
  const teams=r.players.map((p,i)=>({i,name:p.name,remaining:p.roster.map(x=>r.deck[x.index][0]).filter(n=>!eliminated.has(n))}));
  const pivotal=recent.find(x=>x.type==='alliance')||recent.find(x=>x.type==='team-out')||recent.find(x=>x.type==='rescue')||recent.find(x=>x.type==='elimination')||recent[0];const highlight=pivotal?.title||'The contest intensifies';
  return {...base,heading:step===0?'The multiverse opens':highlight,events:recent,teams,previous:events.slice(0,Math.max(0,(step-1)*plan.chunk))};
 }
 if(kind==='tournament'){
  const f=r.finale,completed=f.matches.slice(0,Math.min(step,f.matches.length-1)),last=step===f.matches.length?f.matches.at(-1):null;
  return {...base,heading:step===0?'The tournament begins':last?'Championship showdown':'The bracket takes shape',completed,championship:last?{a:last.a,b:last.b,unit:last.unit,periods:last.periods.slice(0,Math.max(0,last.periods.length-1))}:null};
 }
 if(kind==='duel'){
  const f=r.finale,completed=f.matches.slice(0,Math.min(step,f.matches.length-1)),last=step===f.matches.length?f.matches.at(-1):null;
  return {...base,heading:step===0?'The challengers assemble':last?'The championship showdown':'The bracket advances',model:f.model,completed,championship:last?{a:last.a,b:last.b,events:last.events.slice(0,-1)}:null};
 }
 if(kind==='collection'){
  const f=r.finale,count=step===0?0:step===1?2:5;
  return {...base,heading:step===0?'The judging begins':step===1?'The first awards':'The remaining awards',labels:f.labels,weights:f.weights,model:f.model,awards:f.awards.slice(0,count)};
 }
 const f=r.finale,limit=step===1?Math.floor(f.entries[0].parts.length/2):step===2?f.entries[0].parts.length-1:0;
 const leaderboard=limit?f.entries.map(x=>({name:x.name,team:x.team,total:Math.round(sum(x.parts.slice(0,limit))*10)/10})).sort((a,b)=>a.total-b.total):[];
 return {...base,heading:step===0?'The field is set':step===1?'Midway through the competition':'The final stretch',unit:f.unit,limit,leaderboard};
}

function view(r,i){const s={code:r.code,me:i,phase:r.phase,version:r.version,round:r.round+1,category:r.category,categoryId:r.categoryId,recycled:!!r.recycled,usedCounts:Object.fromEntries(Object.entries(r.used).map(([k,v])=>[k,v.length])),settings:r.settings,totalRounds:r.deck.length,game:r.game,series:r.series,ties:r.ties,criteria:r.criteria,commitment:r.commitment,players:r.players.map(p=>({name:p.name,seat:p.seat,cpu:!!p.cpu,budget:p.budget,roster:p.roster.map(o=>({name:r.deck[o.index][0],price:o.price}))})),leader:r.leader,bid:r.bid,openingCPU:r.openingCPU??null,passed:r.passed,history:r.history, item:r.phase==='auction'||r.phase==='result'?{name:r.deck[r.round][0],description:r.deck[r.round][1]}:null};if(r.phase==='finished'){const reveal=revealView(r);if(reveal){s.reveal=reveal;const winner=r.battle?r.battle.winner:r.finale?.winner;s.series=r.series.slice();if(winner!==null&&winner!==undefined)s.series[winner]--;else s.ties=Math.max(0,s.ties-1);}else{s.results=r.players.map(p=>score(r,p));s.secret=r.secret;if(r.battle)s.battle=r.battle;if(r.finale)s.finale=r.finale;}}return s;}
function action(r,i,b){
  if(b.action==='reveal'){const plan=revealPlan(r);if(i!==0||r.phase!=='finished'||!plan||r.revealStep===undefined||r.revealStep>=plan.total)fail('Only the host can advance an active finale.');r.revealStep++;}
  else if(b.action==='start'){if(i!==0||r.phase!=='lobby'||r.players.length!==r.settings.playerCount)fail('All configured players must join; only the host can start.');reveal(r);}
  else if(b.action==='next'){if(r.phase!=='result'||b.round!==r.round+1)fail('This round has already advanced.');if(r.round===r.deck.length-1){r.phase='finished';finish(r);}else{r.round++;reveal(r);}}
  else if(b.action==='bid'||b.action==='pass'){
    if(!r.players[i]||r.players[i].roster.length>=r.settings.picks||r.phase!=='auction'||b.round!==r.round+1)fail('This auction has ended.');if(r.openingCPU!=null&&i!==r.openingCPU)fail('The CPU is making the opening offer.');if(r.passed[i])fail('You already passed.');if(r.leader===i)fail('You are already the highest bidder.');
    if(b.action==='bid'){const amount=b.amount;if(!Number.isInteger(amount)||amount<=r.bid||amount>r.players[i].budget)fail('Enter a whole-credit bid above the current bid, within your budget.');r.openingCPU=null;r.bid=amount;r.leader=i;r.bidCount=(r.bidCount||0)+1;settle(r);}
    else{r.openingCPU=null;r.passed[i]=true;settle(r);}
  }else fail('Unknown action.');r.version++;r.last=Date.now();
}

function simulateBattle(r){return window.DraftMarvelStory.run(r);}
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
 const cfg=settings({...r.settings,...b});const humans=r.players.filter(p=>!p.cpu).length;if(cfg.playerCount-cfg.cpuCount<humans)fail('Reserve enough human seats for the players already in the room.');
 const next=await create({...b,...cfg,finale:b.finale??r.settings.finale,name:r.players[0].name},r.used);
 rooms.delete(next.code);
 next.code=r.code;
 const keep=[],wins=[];let bots=0;
 r.players.forEach((p,i)=>{if(!p.cpu||bots<cfg.cpuCount){keep.push({...p,budget:cfg.credits,roster:[]});wins.push(r.series[i]);if(p.cpu)bots++;}});
 next.players=keep;next.passed=keep.map(()=>false);next.series=wins;fillCPU(next,cfg.cpuCount);
 next.version=r.version+1;next.ties=r.ties;
 next.game=r.game+(r.phase==='finished'?1:0);
 return next;
}

function join(r,name,seat){if(r.phase!=='lobby'||r.players.length>=r.settings.playerCount)fail('Room is full or the game has started.');const n=clean(name);if(!n)fail('Enter a display name.');r.players.push(player(n,r.settings.credits,seat));r.series.push(0);r.passed.push(false);r.version++;}
function remove(r,i){if(i<=0||i>=r.players.length||!['lobby','finished'].includes(r.phase))fail('Players can only be removed between games.');if(r.players[i].cpu)r.settings.cpuCount=Math.max(0,(r.settings.cpuCount||0)-1);r.players.splice(i,1);r.series.splice(i,1);r.passed.splice(i,1);r.version++;}
return {create,rematch,join,remove,player,view,action,cpuMove,hash,fail,clean,rooms,categories:()=>Object.entries(pools).map(([id,p])=>({id,label:p.label,icon:p.icon,criteria:p.criteria,count:p.items.length}))};
})();

