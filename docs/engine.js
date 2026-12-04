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
function player(name){return {name,token:randomHex(24),budget:20,roster:[]};}
function code(){let c;do{c=Array.from({length:6},()=> 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('')}while(rooms.has(c));return c;}
async function create(b){
  if(rooms.size>=500)fail('Too many active rooms. Try again later.',503);
  const name=clean(b.name);if(!name)fail('Enter a player name.');
  let pool=Object.hasOwn(pools,b.category)?pools[b.category]:null;
  if(b.category==='custom'){
    const label=clean(b.label,50),criteria=b.criteria;
    if(!label||!Array.isArray(criteria)||criteria.length!==5||criteria.some(x=>typeof x!=='string'||!clean(x,25)))fail('Provide a category and five criteria.');
    if(!Array.isArray(b.items)||b.items.length<10||b.items.length>50)fail('Provide 10–50 custom items.');
    const items=b.items.map(x=>{if(!Array.isArray(x)||x.length!==7||!clean(x[0],100)||x.slice(2).some(v=>!Number.isInteger(v)||v<0||v>100))fail('Each custom item needs five scores between 0 and 10.');return [clean(x[0],100),clean(x[1],300),...x.slice(2)];});
    pool={label,criteria:criteria.map(x=>clean(x,25)),items};
  }
  if(!pool||!Array.isArray(pool.items))fail('Choose a valid category.');
  const secret=JSON.stringify({salt:randomHex(24),category:pool.label,criteria:pool.criteria,items:shuffle(pool.items).slice(0,10)});
  const commitment=await hash(secret), deck=JSON.parse(secret).items;
  const r={code:code(),players:[player(name)],category:pool.label,categoryId:b.category,criteria:pool.criteria,secret,commitment,deck,round:0,phase:'lobby',leader:null,bid:0,passed:[false,false],history:[],last:Date.now(),version:0,series:[0,0],ties:0,game:1};
  rooms.set(r.code,r);return r;
}
function getRoom(b){const r=rooms.get(clean(b.code).toUpperCase());if(!r)fail('Room not found. It may have expired.',404);return r;}
function auth(r,b){const i=r.players.findIndex(p=>p.token===b.token);if(i<0)fail('Join the room first.',403);return i;}
function award(r,winner,price,reason){const p=r.players[winner];if(p.roster.length>=5||p.budget<price)throw new Error('Invalid award');p.budget-=price;p.roster.push({index:r.round,price});r.history.push({round:r.round+1,name:r.deck[r.round][0],winner,price,reason});r.phase='result';}
function reveal(r){r.bid=0;r.leader=null;r.passed=[false,false];const full=r.players.findIndex(p=>p.roster.length===5);if(full!==-1)award(r,1-full,0,'Automatic allocation');else r.phase='auction';}
function score(r,p){const totals=r.criteria.map((_,k)=>sum(p.roster.map(o=>r.deck[o.index][k+2])));return {totals,score:sum(totals),items:p.roster.map(o=>({name:r.deck[o.index][0],price:o.price,scores:r.deck[o.index].slice(2),total:sum(r.deck[o.index].slice(2))}))};}
function view(r,i){const s={code:r.code,me:i,phase:r.phase,version:r.version,round:r.round+1,category:r.category,categoryId:r.categoryId,game:r.game,series:r.series,ties:r.ties,criteria:r.criteria,commitment:r.commitment,players:r.players.map(p=>({name:p.name,budget:p.budget,roster:p.roster.map(o=>({name:r.deck[o.index][0],price:o.price}))})),leader:r.leader,bid:r.bid,passed:r.passed,history:r.history, item:r.phase==='auction'||r.phase==='result'?{name:r.deck[r.round][0],description:r.deck[r.round][1]}:null};if(r.phase==='finished'){s.results=r.players.map(p=>score(r,p));s.secret=r.secret;if(r.battle)s.battle=r.battle;}return s;}
function action(r,i,b){
  if(b.action==='start'){if(i!==0||r.phase!=='lobby'||r.players.length!==2)fail('Both players must be ready; only the host can start.');reveal(r);}
  else if(b.action==='next'){if(r.phase!=='result'||b.round!==r.round+1)fail('This round has already advanced.');if(r.round===9){r.phase='finished';finish(r);}else{r.round++;reveal(r);}}
  else if(b.action==='bid'||b.action==='pass'){
    if(r.phase!=='auction'||b.round!==r.round+1)fail('This auction has ended.');if(r.passed[i])fail('You already passed.');if(r.leader===i)fail('You are already the highest bidder.');
    if(b.action==='bid'){const amount=b.amount;if(!Number.isInteger(amount)||amount<=r.bid||amount>r.players[i].budget)fail('Enter a whole-credit bid above the current bid, within your budget.');r.bid=amount;r.leader=i;const other=1-i;if(r.passed[other]||r.players[other].budget<=amount)award(r,i,amount,r.passed[other]?'Opponent passed':'Opponent cannot outbid');}
    else{r.passed[i]=true;if(r.leader!==null)award(r,r.leader,r.bid,'Opponent passed');else if(r.passed[1-i])award(r,randomInt(2),0,'Both passed · random coin flip');}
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
 const events=[];let turn=0;
 while(alive(teams[0]).length&&alive(teams[1]).length&&turn<150){
   const a=alive(teams[turn%2]),b=alive(teams[1-turn%2]);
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
     events.push({turn,actor:attacker.name,target:defender.name,side:attacker.side,text:attacker.name+' '+verb+' '+defender.name+'; '+defender.name+' is eliminated.'});
   }
 }
 const survivors=teams.map(t=>alive(t).map(x=>x.name));
 const remaining=teams.map(t=>alive(t).reduce((s,x)=>s+x.stamina,0));
 const winner=remaining[0]===remaining[1]?null:remaining[0]>remaining[1]?0:1;
 const mvp=teams.flat().sort((a,b)=>b.eliminations-a.eliminations||b.stamina-a.stamina||b.power-a.power)[0];
 return {winner,events,survivors,mvp:mvp.name,mvpSide:mvp.side,turns:turn};
}
function finish(r){
 if(r.categoryId==='marvel')r.battle=simulateBattle(r);
 const totals=r.players.map(p=>score(r,p).score);
 const winner=r.battle?r.battle.winner:totals[0]===totals[1]?null:totals[0]>totals[1]?0:1;
 if(winner===null)r.ties++;else r.series[winner]++;
}
async function rematch(r,b){
 if(r.phase!=='finished'&&r.phase!=='lobby')fail('Finish the current draft before changing category.');
 const next=await create({...b,name:r.players[0].name});
 rooms.delete(next.code);
 next.code=r.code;
 next.players=r.players.map(p=>({...p,budget:20,roster:[]}));
 next.version=r.version+1;next.series=[...r.series];next.ties=r.ties;
 next.game=r.game+(r.phase==='finished'?1:0);
 return next;
}

return {create,rematch,player,view,action,hash,fail,clean,rooms,categories:()=>Object.entries(pools).map(([id,p])=>({id,label:p.label,icon:p.icon,criteria:p.criteria,count:p.items.length}))};
})();
