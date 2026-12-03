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
  const r={code:code(),players:[player(name)],category:pool.label,criteria:pool.criteria,secret,commitment,deck,round:0,phase:'lobby',leader:null,bid:0,passed:[false,false],history:[],last:Date.now(),version:0};
  rooms.set(r.code,r);return r;
}
function getRoom(b){const r=rooms.get(clean(b.code).toUpperCase());if(!r)fail('Room not found. It may have expired.',404);return r;}
function auth(r,b){const i=r.players.findIndex(p=>p.token===b.token);if(i<0)fail('Join the room first.',403);return i;}
function award(r,winner,price,reason){const p=r.players[winner];if(p.roster.length>=5||p.budget<price)throw new Error('Invalid award');p.budget-=price;p.roster.push({index:r.round,price});r.history.push({round:r.round+1,name:r.deck[r.round][0],winner,price,reason});r.phase='result';}
function reveal(r){r.bid=0;r.leader=null;r.passed=[false,false];const full=r.players.findIndex(p=>p.roster.length===5);if(full!==-1)award(r,1-full,0,'Automatic allocation');else r.phase='auction';}
function score(r,p){const totals=r.criteria.map((_,k)=>sum(p.roster.map(o=>r.deck[o.index][k+2])));return {totals,score:sum(totals),items:p.roster.map(o=>({name:r.deck[o.index][0],price:o.price,scores:r.deck[o.index].slice(2),total:sum(r.deck[o.index].slice(2))}))};}
function view(r,i){const s={code:r.code,me:i,phase:r.phase,version:r.version,round:r.round+1,category:r.category,criteria:r.criteria,commitment:r.commitment,players:r.players.map(p=>({name:p.name,budget:p.budget,roster:p.roster.map(o=>({name:r.deck[o.index][0],price:o.price}))})),leader:r.leader,bid:r.bid,passed:r.passed,history:r.history, item:r.phase==='auction'||r.phase==='result'?{name:r.deck[r.round][0],description:r.deck[r.round][1]}:null};if(r.phase==='finished'){s.results=r.players.map(p=>score(r,p));s.secret=r.secret;}return s;}
function action(r,i,b){
  if(b.action==='start'){if(i!==0||r.phase!=='lobby'||r.players.length!==2)fail('Both players must be ready; only the host can start.');reveal(r);}
  else if(b.action==='next'){if(r.phase!=='result'||b.round!==r.round+1)fail('This round has already advanced.');if(r.round===9)r.phase='finished';else{r.round++;reveal(r);}}
  else if(b.action==='bid'||b.action==='pass'){
    if(r.phase!=='auction'||b.round!==r.round+1)fail('This auction has ended.');if(r.passed[i])fail('You already passed.');if(r.leader===i)fail('You are already the highest bidder.');
    if(b.action==='bid'){const amount=b.amount;if(!Number.isInteger(amount)||amount<=r.bid||amount>r.players[i].budget)fail('Enter a whole-credit bid above the current bid, within your budget.');r.bid=amount;r.leader=i;const other=1-i;if(r.passed[other]||r.players[other].budget<=amount)award(r,i,amount,r.passed[other]?'Opponent passed':'Opponent cannot outbid');}
    else{r.passed[i]=true;if(r.leader!==null)award(r,r.leader,r.bid,'Opponent passed');else if(r.passed[1-i])award(r,randomInt(2),0,'Both passed · random coin flip');}
  }else fail('Unknown action.');r.version++;r.last=Date.now();
}

return {create,player,view,action,hash,fail,clean,rooms,categories:()=>Object.entries(pools).map(([id,p])=>({id,label:p.label,icon:p.icon,criteria:p.criteria,count:p.items.length}))};
})();
