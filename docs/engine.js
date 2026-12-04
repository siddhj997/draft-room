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
function view(r,i){const s={code:r.code,me:i,phase:r.phase,version:r.version,round:r.round+1,category:r.category,categoryId:r.categoryId,recycled:!!r.recycled,usedCounts:Object.fromEntries(Object.entries(r.used).map(([k,v])=>[k,v.length])),settings:r.settings,totalRounds:r.deck.length,game:r.game,series:r.series,ties:r.ties,criteria:r.criteria,commitment:r.commitment,players:r.players.map(p=>({name:p.name,seat:p.seat,budget:p.budget,roster:p.roster.map(o=>({name:r.deck[o.index][0],price:o.price}))})),leader:r.leader,bid:r.bid,passed:r.passed,history:r.history, item:r.phase==='auction'||r.phase==='result'?{name:r.deck[r.round][0],description:r.deck[r.round][1]}:null};if(r.phase==='finished'){s.results=r.players.map(p=>score(r,p));s.secret=r.secret;if(r.battle)s.battle=r.battle;if(r.finale)s.finale=r.finale;}return s;}
function action(r,i,b){
  if(b.action==='start'){if(i!==0||r.phase!=='lobby'||r.players.length!==r.settings.playerCount)fail('All configured players must join; only the host can start.');reveal(r);}
  else if(b.action==='next'){if(r.phase!=='result'||b.round!==r.round+1)fail('This round has already advanced.');if(r.round===r.deck.length-1){r.phase='finished';finish(r);}else{r.round++;reveal(r);}}
  else if(b.action==='bid'||b.action==='pass'){
    if(!r.players[i]||r.players[i].roster.length>=r.settings.picks||r.phase!=='auction'||b.round!==r.round+1)fail('This auction has ended.');if(r.passed[i])fail('You already passed.');if(r.leader===i)fail('You are already the highest bidder.');
    if(b.action==='bid'){const amount=b.amount;if(!Number.isInteger(amount)||amount<=r.bid||amount>r.players[i].budget)fail('Enter a whole-credit bid above the current bid, within your budget.');r.bid=amount;r.leader=i;r.bidCount=(r.bidCount||0)+1;settle(r);}
    else{r.passed[i]=true;settle(r);}
  }else fail('Unknown action.');r.version++;r.last=Date.now();
}

function simulateBattle(r){
 const kinds=window.DraftMarvelKinds||{};
 // Deterministic from committed shuffled deck and rosters; subjective game stats.
 let seed=parseInt(r.commitment.slice(0,8),16)>>>0;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 const teams=r.players.map((p,i)=>p.roster.map(o=>{
  const [name,desc,power,versatility,durability,strategy,teamwork]=r.deck[o.index];
  return {name,side:i,kind:kinds[name]||'physical',power,versatility,durability,strategy,teamwork,stamina:Math.round(45+durability*.85),eliminations:0};
 }));
 const alive=t=>t.filter(x=>x.stamina>0);
 const advantage={magic:'cosmic',cosmic:'energy',energy:'physical',physical:'tech',tech:'psychic',psychic:'magic'};
 const strength=teams.map(t=>sum(t.map(x=>x.power*.32+x.versatility*.24+x.durability*.18+x.strategy*.14+x.teamwork*.12))/t.length+Math.min(3,new Set(t.map(x=>x.kind)).size*.6));
 const order=teams.map((_,i)=>i).sort((a,b)=>strength[b]-strength[a]||Math.max(...teams[b].map(x=>x.power))-Math.max(...teams[a].map(x=>x.power))||teams[a].map(x=>x.name).sort().join('|').localeCompare(teams[b].map(x=>x.name).sort().join('|')));
 const events=[],out=[];let turn=0,cursor=Math.floor(rand()*teams.length);
 while(teams.filter(t=>alive(t).length).length>1&&turn<3000){
   const weakest=order.slice().reverse().find(i=>alive(teams[i]).length);
   let side=cursor++%teams.length;while(!alive(teams[side]).length||side===weakest&&!teams.some((t,i)=>i!==side&&alive(t).length>1))side=cursor++%teams.length;
   const a=alive(teams[side]),b=teams.flatMap((t,i)=>i===side||i!==weakest&&alive(t).length<=1?[]:alive(t));
   const pick=(list,weight)=>{let n=rand()*list.reduce((s,x)=>s+weight(x),0);for(const x of list){n-=weight(x);if(n<0)return x;}return list[list.length-1];};
   const attacker=pick(a,x=>x.power+x.strategy),defender=pick(b,x=>110-x.durability+20);
   const synergy=a.reduce((s,x)=>s+x.teamwork,0)/a.length;
   const edge=advantage[attacker.kind]===defender.kind?1.18:1;
   const force=(attacker.power*.55+attacker.versatility*.25+attacker.strategy*.2)*(0.62+rand()*.32)*edge*(.88+synergy/500);
   const pressure=Math.max(9,Math.round(force-defender.durability*.43));
   defender.stamina=Math.max(0,defender.stamina-pressure);turn++;
   if(!defender.stamina){
     attacker.eliminations++;
     const verb={magic:'contains',cosmic:'overwhelms',psychic:'outmatches',energy:'overpowers',physical:'outlasts',tech:'outmaneuvers'}[attacker.kind]||'defeats';
     events.push({turn,actor:attacker.name,target:defender.name,side:attacker.side,targetSide:defender.side,text:attacker.name+' '+verb+' '+defender.name+'; '+defender.name+' is eliminated.'});if(!alive(teams[defender.side]).length)out.push(defender.side);
   }
 }
 const survivors=teams.map(t=>alive(t).map(x=>x.name));
 const remaining=teams.map(t=>alive(t).reduce((s,x)=>s+x.stamina,0));
 const ranking=order.slice();
 const winner=ranking[0]??null;
 const mvp=teams.flat().sort((a,b)=>b.eliminations-a.eliminations||b.stamina-a.stamina||b.power-a.power)[0];
 return {winner,ranking,teamStrength:strength.map(x=>Math.round(x*100)/100),events,survivors,mvp:mvp.name,mvpSide:mvp.side,turns:turn,eliminations:teams.map(t=>t.map(x=>({name:x.name,count:x.eliminations}))),teamEliminations:teams.map(t=>sum(t.map(x=>x.eliminations)))};
}
function finish(r){
 const id=r.categoryId==='custom'?'custom:'+itemKey(r.category):r.categoryId;const prior=new Set(r.used[id]||[]),picked=r.deck.map(x=>itemKey(x[0]));r.used[id]=r.recycled?picked.filter(x=>prior.has(x)):[...new Set([...prior,...picked])];
 if(r.categoryId==='marvel')r.battle=simulateBattle(r);else if(r.settings.finale==='special')r.finale=window.DraftFinales.run(r);
 const totals=r.players.map(p=>score(r,p).score);
 const max=Math.max(...totals),top=totals.map((v,i)=>v===max?i:-1).filter(i=>i>=0);
 const winner=r.battle?r.battle.winner:r.finale?r.finale.winner:top.length===1?top[0]:null;
 if(winner===null)r.ties++;else r.series[winner]++;
}
async function rematch(r,b){
 if(r.phase!=='finished'&&r.phase!=='lobby')fail('Finish the current draft before changing category.');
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
