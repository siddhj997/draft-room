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
  const pivotal=recent.find(x=>x.type==='alliance')||recent.find(x=>x.type==='team-out')||recent.find(x=>x.type==='rescue')||recent.find(x=>x.type==='elimination')||recent[0];const highlight=pivotal?.title||'The contest intensifies';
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
 const profiles=window.DraftMarvelProfiles||{},kinds=window.DraftMarvelKinds||{};
 let seed=parseInt(r.commitment.slice(0,8),16)>>>0;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const pick=a=>a[Math.floor(rand()*a.length)],sumv=a=>a.reduce((s,x)=>s+x,0),avg=a=>sumv(a)/Math.max(1,a.length);
 const teams=r.players.map((p,i)=>p.roster.map(o=>{const [name,desc,power,versatility,durability,strategy,teamwork]=r.deck[o.index],pr=profiles[name]||{tier:3,kind:kinds[name]||'strong',power:desc.split(' · ').at(-1),visual:'the arena shimmers with unfamiliar energy',defense:'their extraordinary abilities'};return {name,side:i,power,versatility,durability,strategy,teamwork,pr,energy:100+pr.tier*19+durability*.45,maxEnergy:100+pr.tier*19+durability*.45,eliminations:0,uses:0,saveUsed:false,returnUsed:false};}));
 const alive=t=>t.filter(x=>x.energy>0),active=()=>teams.map((t,i)=>alive(t).length?i:-1).filter(i=>i>=0),sideName=i=>r.players[i].name;
 const strength=teams.map(t=>avg(t.map(x=>x.power*.32+x.versatility*.24+x.durability*.18+x.strategy*.14+x.teamwork*.12))+Math.min(3,new Set(t.map(x=>x.pr.kind)).size*.6));
 const threat=i=>sumv(alive(teams[i]).map(x=>x.energy*(.55+x.pr.tier*.24)));
 const star=i=>alive(teams[i]).slice().sort((a,b)=>b.pr.tier-a.pr.tier||b.power-a.power)[0];
 const events=[],out=[],alliances=[],rescueCount=teams.map(()=>0),seenPairs=new Set(),noted=new Set(),recentAlliances=new Set(),usedLines=new Set();
 const weighted=(arr,f)=>{let k=rand()*sumv(arr.map(f));for(const a of arr){k-=f(a);if(k<0)return a;}return arr.at(-1);};
 const key=(a,b)=>[a,b].sort().join('|');
 const log=(type,title,text,chars=[],extra={})=>{if(usedLines.has(text))return;usedLines.add(text);events.push({turn,type,title,text,characters:[...new Set(chars.filter(Boolean).map(x=>typeof x==='string'?x:x.name))],...extra});};
 const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
 const arenas=[['Mirror Dimension','The skyline folds into impossible geometric patterns. Mystical and dimensional abilities flourish.',['portal','ward','reality','mystic']],['Cosmic Convergence','Stars and distant galaxies frame the arena; cosmic energies resonate with the shifting space.',['cosmic','realm','timeline','reality']],['Astral Plane','The familiar landscape fades into a realm of thought and imagination.',['mind','insight','illusion']],['Grandmaster’s Arena','A brilliant celestial coliseum emerges, rewarding agility and endurance.',['agile','strong','regen','leader']],['Storm Nexus','Vast clouds gather and multicolored lightning arcs through the dimension.',['weather','energy','magnetic']],['Wakandan Hologram Arena','The arena resolves into a vast lattice of luminous technology.',['tech','phase','size','ward']]];
 const rivalries=[['Thor','Loki'],['Professor X','Magneto'],['Iron Man','Ultron'],['Doctor Strange','Scarlet Witch'],['Spider-Man','Green Goblin'],['Thanos','Drax'],['Captain America','Red Skull'],['Venom','Carnage'],['Wolverine','Deadpool']];
 const rivals=(a,b)=>rivalries.some(([x,y])=>(a.name.includes(x)&&b.name.includes(y))||(a.name.includes(y)&&b.name.includes(x)));
 const bond=(a,b)=>{const x=a.name,y=b.name,groups=[['Captain America','Iron Man','Thor','Hulk','Black Widow','Hawkeye','Vision','Scarlet Witch','Falcon'],['Star-Lord','Gamora','Drax','Groot','Rocket Raccoon','Mantis','Nebula'],['Professor X','Magneto','Storm','Cyclops','Jean Grey','Rogue','Gambit','Wolverine','Nightcrawler'],['Doctor Strange','Wong','Ancient One','Strange Supreme'],['Spider-Man','Miles Morales','Spider-Gwen'],['Fantastic Four','Invisible Woman','Human Torch','The Thing']];return groups.some(g=>g.some(n=>x.includes(n))&&g.some(n=>y.includes(n)))?1:0;};
 const partner=i=>alliances.find(z=>z.active&&(z.a===i||z.b===i));
 let turn=0,arena=pick(arenas),cursor=Math.floor(rand()*teams.length),lastShift=0,lastAlliance=-99,changes=0;
 function dissolve(z,reason){if(!z.active)return;z.active=false;lastAlliance=turn;const a=star(z.a),b=star(z.b);log('alliance-end','The pact breaks',sideName(z.a)+' and '+sideName(z.b)+' part ways. '+reason,[a,b],{side:z.a,targetSide:z.b});}
 function maybeAlliance(force=false){
  const live=active();
  for(const z of alliances.filter(x=>x.active)){
   if(!live.includes(z.a)||!live.includes(z.b)||!live.includes(z.target)||live.length<3)dissolve(z,live.length===2?'Only two teams remain, and there can be only one champion.':'The circumstances that brought them together are gone.');
   else if(turn>=z.until)dissolve(z,'Their temporary agreement has run its course.');
   else if(turn-z.start>=6&&rand()<.12&&avg([...alive(teams[z.a]),...alive(teams[z.b])].map(x=>x.teamwork))<78)dissolve(z,'With victory within reach, their interests no longer align.');
  }
  if(live.length<3||alliances.some(z=>z.active)||alliances.length>=Math.min(5,teams.length)||(!force&&turn-lastAlliance<12))return;
  const target=[...live].sort((a,b)=>threat(b)-threat(a))[0],others=live.filter(i=>i!==target);
  const candidates=others.flatMap((a,j)=>others.slice(j+1).map(b=>({a,b,score:(threat(a)+threat(b))/Math.max(1,threat(target))+.4*bond(star(a),star(b))-.55*Number(rivals(star(a),star(b)))}))).filter(z=>!recentAlliances.has(key(z.a,z.b))).sort((a,b)=>b.score-a.score);
  if(!candidates.length)return;
  const gap=threat(target)/Math.max(1,avg(others.map(threat))),{a,b}=candidates[0];
  if((force&&gap>1.12)||rand()<Math.min(.65,.14+.22*Math.max(0,gap-1)+.1*bond(star(a),star(b)))){
   const z={a,b,target,start:turn,until:turn+18+Math.floor(rand()*12),active:true,highlighted:false};alliances.push(z);recentAlliances.add(key(a,b));lastAlliance=turn;
   const aa=star(a),bb=star(b),tt=star(target);
   log('alliance','An unlikely alliance',aa.name+' ('+sideName(a)+') and '+bb.name+' ('+sideName(b)+') recognize '+tt.name+' as the dominant presence. '+(bond(aa,bb)?'Their shared history makes cooperation feel natural. ':'For now, their separate ambitions can wait. ')+'For the moment, the balance of power has shifted.',[aa,bb,tt],{side:a,targetSide:target,ally:b});
  }
 }
 log('arena','The multiverse converges',arena[1],[]);
 maybeAlliance(true);
 function matchup(a,b){const A=a.pr.kind,B=b.pr.kind;if(A==='reality'&&B!=='reality'&&B!=='timeline'&&B!=='ward')return {f:1.12,line:'The very rules of the arena are unstable.'};if(A==='ward'&&['reality','realm','cosmic','mystic'].includes(B))return {f:1.1,line:'Mystical protection holds the dimension together.'};if(A==='timeline'&&['reality','realm','cosmic'].includes(B))return {f:1.1,line:'The branching timelines resist the cosmic disruption.'};if(A==='mind'&&['tech','strong','leader'].includes(B))return {f:1.07,line:'The contest becomes a struggle of awareness and resolve.'};if(A==='magnetic'&&B==='tech')return {f:1.1,line:'The metallic scenery resonates with the magnetic field.'};if(A==='absorb'&&['energy','mystic','ward','cosmic'].includes(B))return {f:1.12,line:'The borrowed energy changes the balance of the contest.'};if(B==='phase'||B==='portal'||B==='agile')return {f:.94,line:'The shifting geometry makes the contest unpredictable.'};return {f:1,line:''};}
 while(active().length>1&&turn<3000){
  const live=active();
  if(turn>0&&turn-lastShift>=Math.max(20,teams.length*3)&&changes<3&&live.length>2){arena=pick(arenas.filter(x=>x!==arena));lastShift=turn;changes++;log('arena','A new dimension',arena[1]);}
  if(turn>0&&turn%6===0)maybeAlliance();
  let side=cursor++%teams.length;while(!live.includes(side))side=cursor++%teams.length;
  const own=alive(teams[side]),z=partner(side),ally=z?(z.a===side?z.b:z.a):-1;
  let opponents=live.filter(i=>i!==side&&i!==ally);
  if(!opponents.length){if(z)dissolve(z,'The former allies are the last two contenders.');opponents=live.filter(i=>i!==side);}
  const targetSide=z?.active&&opponents.includes(z.target)?z.target:weighted(opponents,i=>Math.sqrt(threat(i))+12);
  const other=alive(teams[targetSide]);
  const actor=weighted(own,x=>Math.max(8,(x.pr.tier*17+x.power*.5+x.teamwork*.12)/(1+x.uses*.11))),target=weighted(other,x=>x.pr.tier*10+20);
  turn++;actor.uses++;
  const m=matchup(actor,target),a=actor.pr,b=target.pr,tierEdge=Math.pow(1.35,a.tier-b.tier),bonus=arena[2].includes(a.kind)?1.11:1,coord=z?.active&&z.target===targetSide?1.21:1;
  const chemistry=1+avg(own.map(x=>x.teamwork))/800+(own.some(x=>x!==actor&&bond(x,actor))?.055:0),fatigue=Math.max(.77,1-actor.uses*.009);
  const points=Math.max(7,Math.round((21+a.tier*8+actor.power*.19)*tierEdge*m.f*bonus*coord*chemistry*fatigue*(.84+rand()*.32)/(1+target.durability*.003)));
  const pair=key(actor.name,target.name),first=!seenPairs.has(pair);seenPairs.add(pair);
  if(first&&rivals(actor,target)){log('rivalry','History repeats itself',actor.name+' recognizes '+target.name+'. Their familiar rivalry takes on a new meaning in the multiverse. '+cap(a.visual)+'.',[actor,target],{side,targetSide});}
  if(z?.active&&!z.highlighted&&z.target===targetSide&&turn-z.start>=2){z.highlighted=true;const aa=star(ally);log('teamwork','Two powers, one purpose',cap(a.visual)+'. At the same time, '+aa.name+' brings '+aa.pr.power+' into the spectacle. '+target.name+' must contend with both extraordinary presences at once.',[actor,aa,target],{side,targetSide,ally});}
  const oldEnergy=target.energy;
  if(points>=oldEnergy){
   if(['regen','phase','portal'].includes(b.kind)&&!target.returnUsed&&rand()<.23){target.returnUsed=true;target.energy=Math.round(target.maxEnergy*.16);log('rescue','Not finished yet','For a moment, it looks as though '+target.name+' is out. Thanks to '+b.defense+', '+target.name+' returns for one last exchange.',[target,actor],{side:targetSide,targetSide});continue;}
   const helpers=other.filter(x=>x!==target&&!x.saveUsed&&x.teamwork>=75&&['ward','portal','timeline','leader','mind','tech'].includes(x.pr.kind)).sort((a,b)=>b.teamwork-a.teamwork);
   const helper=helpers[0];
   if(helper&&rand()<.26){helper.saveUsed=true;target.energy=Math.round(target.maxEnergy*.17);rescueCount[targetSide]++;log('rescue','A teammate refuses to give up',cap(helper.pr.visual)+'. '+helper.name+' keeps '+target.name+' in the contest through '+helper.pr.power+'. '+sideName(targetSide)+' earns another chance.',[helper,target,actor],{side:targetSide,targetSide});continue;}
   target.energy=0;actor.eliminations++;
   const isFinal=active().length===1,teamOut=!alive(teams[targetSide]).length;
   const title=isFinal?'The deciding moment':teamOut?'A team bows out':b.tier>=5?'A cosmic contender falls':a.tier<b.tier?'An extraordinary upset':pick(['A turning point','The balance shifts','A decisive exchange','One contender departs','The arena claims another contender']);
   const interactions={
    'magnetic:tech':()=>actor.name+"'s magnetic presence transforms the technological spectacle surrounding "+target.name+". The shifting metallic scenery gives the exchange an entirely different character.",
    'reality:strong':()=>target.name+" has tremendous physical power, but "+actor.name+" brings an entirely different scale of power to the dimension: "+a.power+". Strength alone cannot restore the familiar rules of the arena.",
    'reality:tech':()=>target.name+"'s familiar technology faces an impossible landscape. "+actor.name+" is changing the very rules of the dimension.",
    'mind:strong':()=>target.name+"'s physical endurance has kept them in the running. Now the spotlight shifts to the extraordinary mental abilities of "+actor.name+".",
    'ward:reality':()=>actor.name+" sustains the mystical protections even as "+target.name+" reshapes the dimension. The arena settles as the encounter concludes.",
    'timeline:cosmic':()=>actor.name+" preserves the branching timelines amid "+target.name+"'s cosmic spectacle. The dimensions stabilize as the exchange reaches its conclusion.",
    'absorb:energy':()=>actor.name+"'s unusual gift for absorbing power changes the significance of "+target.name+"'s brilliant energy display.",
    'absorb:ward':()=>actor.name+" draws on the mystical energy surrounding "+target.name+". The balance of power changes before the audience's eyes."
   };
   const interaction=interactions[a.kind+':'+b.kind];
   const starts=[
    ()=>cap(a.visual)+". Across the arena, "+target.name+" calls on "+b.power+".",
    ()=>target.name+" makes one final appearance amid the shifting dimension. "+cap(a.visual)+".",
    ()=>"All eyes turn to "+actor.name+". "+cap(a.visual)+". "+target.name+" remains in the spectacle until the very last moment.",
    ()=>"For "+sideName(targetSide)+", the focus is on "+target.name+". "+actor.name+" brings "+a.power+" to the deciding exchange.",
    ()=>"The spotlight falls on "+actor.name+" and "+target.name+": "+a.power+" against "+b.power+".",
    ()=>"The arena falls quiet as "+target.name+" draws on "+b.defense+". Then "+a.visual+".",
    ()=>"Two very different powers meet as "+target.name+" brings "+b.power+" to a dimension shaped by "+actor.name+"'s "+a.power+".",
    ()=>cap(a.visual)+". "+target.name+" has weathered the earlier challenges, but now their remaining energy is nearly gone."
   ];
   const ends=[target.name+" leaves the arena; "+actor.name+" moves on.",actor.name+" claims the exchange. "+target.name+" is eliminated.",target.name+"'s run comes to an end.", "The result is sealed: "+target.name+" is out, while "+actor.name+" stays in the running."];
   let text=(interaction?interaction():pick(starts)())+" "+pick(ends);
   if(a.tier<b.tier)text+=" An unlikely result, shaped by the earlier exchanges.";
   if(z?.active&&z.target===targetSide&&z.highlighted)text+=" The alliance's contribution is reflected in this outcome.";
   log('elimination',title,text,[actor,target],{actor:actor.name,target:target.name,side,targetSide});
   if(teamOut){out.push(targetSide);if(!isFinal)log('team-out','The end of a team’s journey',sideName(targetSide)+' has no contenders left. '+(active().length===2?'Two teams now remain. The final showdown is approaching.':active().length+' teams are still in contention.'),[target],{side:targetSide});for(const z of alliances.filter(x=>x.active&&(x.a===targetSide||x.b===targetSide||x.target===targetSide)))dissolve(z,'The shared challenge is over.');}
  }else{
   target.energy-=points;
   const crossed=oldEnergy>target.maxEnergy*.45&&target.energy<=target.maxEnergy*.45;
   if(first&&crossed&&!noted.has(target.name)&&events.length<teams.length*4+10){noted.add(target.name);log('moment',b.tier>=4?'Even the powerful have limits':'A contender under pressure',cap(a.visual)+'. '+target.name+' remains in the contest through '+b.defense+', although their energy is fading.',[actor,target],{side,targetSide});}
   else if(actor.uses===1&&a.tier>=4&&events.length<teams.length*3+8){log('signature','A familiar power returns',actor.name+' makes their presence known: '+a.visual+'.',[actor],{side});}
  }
 }
 const survivors=teams.map(t=>alive(t).map(x=>x.name)),remaining=active().sort((a,b)=>threat(b)-threat(a)||strength[b]-strength[a]||a-b),ranking=remaining.concat(out.slice().reverse()),winner=ranking[0]??null;
 const mvp=teams.flat().sort((a,b)=>b.eliminations-a.eliminations||b.energy-a.energy||b.power-a.power)[0],winning=alive(teams[winner]);
 log('result','The multiverse has its champion',sideName(winner)+' takes the title. '+(winning.length===1?winning[0].name+' stands as the last remaining contender.':winning.map(x=>x.name).join(', ')+' remain in the arena together.'),winning,{side:winner});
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
