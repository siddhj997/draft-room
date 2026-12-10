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
// Live rooms always use Alpha; explicit historical engine fixtures remain replayable.
function liveSettings(b,category=b.category){return {...b,alpha:(b.category??category)!=='custom',interactive:true};}
function settings(b){const s={playerCount:Number(b.playerCount??2),picks:Number(b.picks??5),credits:Number(b.credits??20),cpuCount:Number(b.cpuCount??0),cpuDifficulty:['easy','medium','hard'].includes(b.cpuDifficulty)?b.cpuDifficulty:'medium',mystery:b.mystery===true||b.mystery==='on',bundles:b.bundles===true||b.bundles==='on',trading:b.trading===true||b.trading==='on',alpha:b.alpha===true||b.alpha==='on',interactive:b.interactive===true||b.interactive==='on',enhanced:b.enhanced===true||b.enhanced==='on',immersive:b.immersive===true||b.immersive==='on',cinematic:b.cinematic===true||b.cinematic==='on',alternateScenarios:b.alternateScenarios===true||b.alternateScenarios==='on',judgeWeights:Array.isArray(b.judgeWeights)&&b.judgeWeights.length===5&&b.judgeWeights.every(w=>Number.isInteger(w)&&w>=1&&w<=100)?b.judgeWeights.slice():null,tournament:[0,3,5,7,10].includes(Number(b.tournament))?Number(b.tournament):0,mixCategories:Array.isArray(b.mixCategories)?[...new Set(b.mixCategories)].filter(id=>typeof id==='string'&&Object.hasOwn(pools,id)):[]};for(const [k,min,max] of [['playerCount',2,12],['picks',1,10],['credits',1,1000]])if(!Number.isInteger(s[k])||s[k]<min||s[k]>max)fail(k+' must be a whole number from '+min+' to '+max+'.');if(!Number.isInteger(s.cpuCount)||s.cpuCount<0||s.cpuCount>=s.playerCount)fail('CPU players must be between zero and one less than total players.');return s;}
function code(){let c;do{c=Array.from({length:6},()=> 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('')}while(rooms.has(c));return c;}
const itemKey=n=>n.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
// Select related pairs before sealing the deck. Both names remain covered by its commitment.
function prepareBundles(deck,getSource,picks){
 const scheduled={};
 const words=detail=>new Set(detail.toLowerCase().match(/[\p{L}]{4,}/gu)?.filter(w=>!['with','from','known','about','into','their','classic','powerful','featuring','popular','draft','character','series','iconic'].includes(w))||[]);
 function relation(a,b){
  if(getSource(a)!==getSource(b))return 0;
  const pa=window.DraftPowerProfiles?.[a[0]],pb=window.DraftPowerProfiles?.[b[0]];
  if(pa&&pb)return 2+Number(pa.role===pb.role)*3+Number(pa.element===pb.element)*4;
  const left=words(a[1]),right=words(b[1]);return 1+[...left].filter(w=>right.has(w)).length*2+(a[1]===b[1]?3:0);
 }
 // The first bundle must happen while at least two players have space.
 // Every item remains in the original selected pool, even in category roulette.
 const first=picks===2?0:randomInt(2);
 for(let i=first;i+1<deck.length;i++){
  if(i!==first&&randomInt(100)>=45)continue;
  let best=i+1,score=relation(deck[i],deck[best]);
  for(let j=i+2;j<deck.length;j++){const value=relation(deck[i],deck[j]);if(value>score){best=j;score=value;}}
  [deck[i+1],deck[best]]=[deck[best],deck[i+1]];scheduled[i]=true;i++;
 }
 return scheduled;
}

async function create(b,used={}){
  const cfg=settings(b);if(b.category==='custom')cfg.alpha=false;cfg.finale=b.category==='marvel'?'battle':b.finale!=='standard'&&window.DraftFinales.title(b.category)?'special':'standard';
  if((!['marvel','superpowers'].includes(b.category)&&!(cfg.immersive&&window.DraftCharacterFinales?.title(b.category)))||cfg.finale==='standard')cfg.interactive=false;
  if(cfg.finale==='standard'||(!['marvel','superpowers'].includes(b.category)&&!window.DraftCharacterFinales?.title(b.category)))cfg.immersive=false;
  if(b.category!=='mixed')cfg.mixCategories=[];
  if(b.category!=='superpowers'||cfg.finale!=='special')cfg.alternateScenarios=false;
  if(!window.DraftFinales?.canCustomize?.(b.category,cfg.finale))cfg.judgeWeights=null;
  cfg.formationEnabled=true;
  if(rooms.size>=500)fail('Too many active rooms. Try again later.',503);
  const name=clean(b.name);if(!name)fail('Enter a player name.');
  let pool=Object.hasOwn(pools,b.category)?pools[b.category]:null;
  const mixed=b.category==='mixed',sourceByName=new Map();
  if(mixed){
   const sourceIds=cfg.mixCategories.length?cfg.mixCategories:window.DraftMixedSources(),seenNames=new Set(),items=[];
   // Cycle through shuffled category families rather than letting the largest pool dominate.
   const families=new Map();
   for(const id of sourceIds){
    const family=cfg.mixCategories.length?id:id.startsWith('music')?'music':id==='nba_modern'?'nba':id;
    if(!families.has(family))families.set(family,new Map());
    const entries=families.get(family);
    for(const row of pools[id].items)if(!entries.has(itemKey(row[0])))entries.set(itemKey(row[0]),{row,id});
   }
   const buckets=shuffle([...families.values()].map(entries=>shuffle([...entries.values()])));
   while(buckets.some(b=>b.length))for(const bucket of buckets){while(bucket.length){const {row,id}=bucket.pop(),k=itemKey(row[0]);if(seenNames.has(k))continue;seenNames.add(k);items.push(row);sourceByName.set(k,id);break;}}
   pool={label:cfg.mixCategories.length?'Custom mix · '+cfg.mixCategories.map(id=>pools[id].label).join(' + '):'Anything goes · category roulette',criteria:['Source rating 1','Source rating 2','Source rating 3','Source rating 4','Source rating 5'],items};
  }
  if(b.category==='custom'){
    const label=clean(b.label,50),criteria=b.criteria;
    if(!label||!Array.isArray(criteria)||criteria.length!==5||criteria.some(x=>typeof x!=='string'||!clean(x,25)))fail('Provide a category and five criteria.');
    if(!Array.isArray(b.items)||b.items.length<cfg.playerCount*cfg.picks||b.items.length>120)fail('Provide enough unique custom items for all players (maximum 120).');
    const items=b.items.map(x=>{if(!Array.isArray(x)||x.length!==7||!clean(x[0],100)||x.slice(2).some(v=>!Number.isInteger(v)||v<0||v>100))fail('Each custom item needs five scores between 0 and 10.');return [clean(x[0],100),clean(x[1],300),...x.slice(2)];});
    pool={label,criteria:criteria.map(x=>clean(x,25)),items};
  }
  if(!pool||!Array.isArray(pool.items))fail('Choose a valid category.');
  const id=b.category==='custom'?'custom:'+itemKey(pool.label):mixed&&cfg.mixCategories.length?'mixed:'+cfg.mixCategories.slice().sort().join(','):b.category;
  const all=[...new Map(pool.items.map(x=>[itemKey(x[0]),x])).values()],need=cfg.playerCount*cfg.picks;
  if(all.length<need)fail('This category has '+all.length+' unique items, but you need '+need+'. Reduce players or picks, or choose a larger category.');
  const seen=new Set(used[id]||[]),fresh=mixed?all.filter(x=>!seen.has(itemKey(x[0]))):shuffle(all.filter(x=>!seen.has(itemKey(x[0]))));
  let deckItems=fresh.slice(0,need),recycled=false;
  if(fresh.length<need){recycled=true;deckItems=fresh.concat(shuffle(all.filter(x=>seen.has(itemKey(x[0])))).slice(0,need-fresh.length));}
  const quota=window.DraftFinales?.quota?.(b.category,cfg.picks)||null,recycledRoles=[];
  if(quota){
   const picked=[];
   for(const [role,count] of Object.entries(quota)){
    const group=all.filter(x=>window.DraftFinales.rowRole(b.category,x)===role),target=count*cfg.playerCount;
    if(group.length<target)fail('Position-balanced draft needs '+target+' '+role+' picks but only '+group.length+' are available. Reduce players or picks.');
    const unused=shuffle(group.filter(x=>!seen.has(itemKey(x[0]))));
    if(unused.length<target){recycled=true;recycledRoles.push(role);}
    picked.push(...unused.concat(shuffle(group.filter(x=>seen.has(itemKey(x[0]))))).slice(0,target));
   }
   deckItems=shuffle(picked);recycled=recycledRoles.length>0;
  }
  const bundles=cfg.bundles&&cfg.picks>=2?prepareBundles(deckItems,x=>mixed?sourceByName.get(itemKey(x[0])):b.category,cfg.picks):{};
  const deckSources=mixed?deckItems.map(x=>sourceByName.get(itemKey(x[0]))):null;
  if(cfg.alpha&&b.category!=='custom'){if(!window.DraftAlpha)fail('Alpha scoring is unavailable. Refresh and try again.');deckItems=deckItems.map((x,i)=>window.DraftAlpha.row(mixed?deckSources[i]:b.category,x));}
  const secret=JSON.stringify({...(cfg.alpha&&b.category!=='custom'?{ratingModel:'alpha-v1'}:{}),salt:randomHex(24),category:pool.label,criteria:pool.criteria,items:deckItems,...(cfg.bundles?{bundles}:{}),...(mixed?{sources:deckSources}:{}),...(cfg.judgeWeights?{judgeWeights:cfg.judgeWeights}:{}),...(cfg.alternateScenarios?{alternateScenarios:true}:{})});
  const commitment=await hash(secret), deck=JSON.parse(secret).items;
  const r={code:code(),players:[player(name,cfg.credits)],settings:cfg,used:JSON.parse(JSON.stringify(used)),recycled,category:pool.label,categoryId:b.category,poolKey:id,criteria:pool.criteria,secret,commitment,deck,deckSources,bundles,quota,recycledRoles,lotSize:1,mysteryLot:false,tradeLog:[],tradeOffer:null,round:0,phase:'lobby',leader:null,bid:0,passed:[false],history:[],last:Date.now(),version:0,series:[0],ties:0,game:1,tournamentLog:[],ratingFeedback:[],tactics:null};
  if(b.category==='custom')r.customPool={label:pool.label,criteria:pool.criteria,items:all};
  fillCPU(r,cfg.cpuCount);rooms.set(r.code,r);return r;
}
const personalities=[
 {name:'Aggressive',scale:1.26,pass:5,open:.72,favorite:'offense'},
 {name:'Bargain hunter',scale:.80,pass:24,open:.28,favorite:'utility'},
 {name:'Strategic blocker',scale:1.06,pass:12,open:.45,favorite:'control'},
 {name:'Category specialist',scale:1.03,pass:9,open:.48,favorite:'defense'}
];
function personality(p){return personalities[p.personality??(p.temperament??1)%4]||personalities[1];}
function publicInterest(r,p,name,description){
 const id=source(r,r.round),style=personality(p),d=description.toLowerCase(),role=window.DraftPowerProfiles?.[name]?.role;
 const type=window.DraftMarvelProfiles?.[name]?.kind,roster=p.roster.map(o=>r.deck[o.index]);
 let interest=1;
 if(!r.mysteryLot){
  if(r.categoryId==='superpowers')interest+=role===style.favorite?.30:roster.some(x=>window.DraftPowerProfiles?.[x[0]]?.role===role)?-.14:.18;
  else if(id==='marvel')interest+=['cosmic','reality','realm','magic'].includes(type)?.22:.0;
  else if(id.startsWith('music'))interest+=/rap|hip.hop|pop|r&b/.test(d)?.12:0;
  else if(/iconic|legendary|world.famous|champion|classic|peak-career/.test(d))interest+=.10;
  if(style.name==='Category specialist'&&roster.some(x=>x[1].split(' · ')[0]===description.split(' · ')[0]))interest+=.18;
 }
 return interest;
}
const cpuNames=['Rook','Jules','Milo','Piper','Ace','Scout','Lennox','Remy','Sasha','Quinn','Rio'];
function fillCPU(r,count){
 const names=new Set(r.players.map(p=>p.name.toLowerCase()));
 r.cpuPersonalityOffset??=randomInt(personalities.length);
 while(r.players.filter(p=>p.cpu).length<count){
  const label=cpuNames.find(n=>!names.has((n+' (CPU)').toLowerCase()))||'CPU '+(r.players.length+1);
  const p=player(label+' (CPU)',r.settings.credits);p.cpu=true;p.temperament=randomInt(3);p.personality=(r.cpuPersonalityOffset+r.players.filter(x=>x.cpu).length)%personalities.length;r.players.push(p);r.series.push(0);r.passed.push(false);names.add(p.name.toLowerCase());
 }
}
// Public recognition and compatibility only: never use rating columns, future identities or the sealed deck.
const recognizable=/^(?:god.s plan|pink \+ white|someone like you|blinding lights|bohemian rhapsody|thriller|billie jean|star wars|the godfather|the dark knight|interstellar|the shawshank redemption|hidden figures|the lord of the rings|titanic|avatar|spirited away|inception|forrest gump|the matrix|minecraft|grand theft auto|fortnite|lebron james|michael jordan|kobe bryant|stephen curry|lionel messi|cristiano ronaldo|tom brady|serena williams|roger federer|goku|naruto|saitama|superman|galactus|infinity ultron|strange supreme|dormammu)(?:$|\s| —|:)/i;
function publicValue(r,p,name,description,index=r.round){
 const id=source(r,index),profile=window.DraftPowerProfiles?.[name],marvel=window.DraftMarvelProfiles?.[name],d=description.toLowerCase();
 let value=1+(recognizable.test(name)? .18:0)+(/acclaimed|award.winning|record.breaking|all.time|hall of fame|iconic|legendary|classic|champion|world.famous|cult favorite/.test(d)?.13:0);
 const own=p.roster.map(o=>r.deck[o.index][0]);
 if(id==='marvel'&&marvel){value+=Math.min(.30,(marvel.tier-1)*.055);if(!own.some(n=>window.DraftMarvelProfiles?.[n]?.kind===marvel.kind))value+=.12;}
 if(id==='superpowers'&&profile){if(!own.some(n=>window.DraftPowerProfiles?.[n]?.role===profile.role))value+=.17;const combo=window.DraftPowerFinale?.combinations?.some(c=>c.slice(0,2).includes(name)&&c.slice(0,2).some(n=>n!==name&&own.includes(n)));if(combo)value+=.19;}
 const fighter=window.DraftCharacterFinales?.profiles?.[id]?.[name];
 if(fighter){value+=Math.min(.24,fighter.tier*.025);if(!own.some(n=>window.DraftCharacterFinales?.profiles?.[id]?.[n]?.style===fighter.style))value+=.10;}
 const pokemon=id==='pokemon'?window.DraftPokemonProfiles?.[name]:null;
 if(pokemon){const knownTypes=new Set(own.flatMap(n=>window.DraftPokemonProfiles?.[n]?.[0]||[]));value+=Math.max(0,Math.min(.23,(sum(pokemon.slice(1))-350)/1200));if(pokemon[0].some(t=>!knownTypes.has(t)))value+=.10;}
 if(id.startsWith('music')&&own.length){const genre=description.split(' · ')[0];if(genre&&!p.roster.some(o=>r.deck[o.index][1].split(' · ')[0]===genre))value+=.06;}
 return Math.min(1.55,value);
}
function rivalryPressure(p,leader){return leader?Math.min(.16,(p.rivals?.[leader.seat]||0)*.035):0;}
function recordRivalries(r,winner){
 const victor=r.players[winner];if(!victor||!r.bidParticipants)return;
 for(const i of Object.keys(r.bidParticipants).map(Number)){const p=r.players[i];if(i===winner||!p?.cpu)continue;p.rivals||={};p.rivals[victor.seat]=Math.min(5,(p.rivals[victor.seat]||0)+1);}
}
function cpuMove(r){
 if(r.phase!=='auction')return null;
 const choices=lotEligible(r).filter(i=>r.players[i].cpu&&i!==r.leader&&!r.passed[i]&&(r.openingCPU==null||i===r.openingCPU));if(!choices.length)return null;
 const i=choices[randomInt(choices.length)],p=r.players[i],left=r.settings.picks-p.roster.length;
 // CPU uses the visible name/description, available credits and auction pressure, never hidden item ratings.
 const [name,description]=r.mysteryLot?['Mystery lot',visibleHint(r)]:r.deck[r.round];
 const style=personality(p),interest=publicInterest(r,p,name,description),rollInterest=.92+randomInt(17)/100;
 const size=r.lotSize||1,difficulty=r.settings.cpuDifficulty||'medium',hard=difficulty==='hard',easy=difficulty==='easy';
 const needed=roleNeed(r,p.roster,Array.from({length:size},(_,j)=>r.round+j)),needFactor=r.quota?(needed===1?1.18:needed===0?(.48+(hard?.12:0)):.83):1;
 const quality=r.mysteryLot?1:publicValue(r,p,name,description),appetite=(r.mysteryLot?.95:interest*rollInterest*(1+(quality-1)*(hard?1:easy?.25:.65)))*needFactor,progress=(r.round+1)/r.deck.length;
 const base=p.budget/Math.max(1,left)*size,reserve=Math.min(p.budget,Math.max(0,left-size));
 // Hard opponents budget around remaining opportunities and opponents' resources, avoiding unnecessary overpayment.
 const open=lotEligible(r).filter(j=>j!==i&&!r.passed[j]),rival=Math.max(0,...open.map(j=>r.players[j].budget)),scarce=left/Math.max(1,r.deck.length-r.round);
 const rivalLeader=r.leader===null?null:r.players[r.leader],blocking=style.name==='Strategic blocker'&&rivalLeader&&rivalLeader.roster.length<r.settings.picks&&rivalLeader.budget>r.bid+1&&r.bid<base;
 const rivalry=rivalryPressure(p,rivalLeader)*(hard?1:easy?.25:.65),history=r.history.filter(x=>x.winner===r.leader&&x.price>0),rivalSpend=history.length?history.reduce((v,x)=>v+x.price,0)/history.length:0;
 const willingness=(easy?.76:hard?(1.01+scarce*.42+progress*.12):1)*(blocking?1.10:1)*(1+rivalry)*(hard&&rivalSpend>base&&quality>1.12?1.07:1);
 const cap=Math.min(p.budget,Math.max(0,p.budget-reserve),Math.max(1,Math.floor(base*appetite*style.scale*(.95+progress*.15)*willingness)),hard?Math.max(1,rival+1):p.budget);
 const minimum=r.bid+1;
 if(p.budget<minimum||minimum>cap)return {i,action:'pass',round:r.round+1};
 // A reluctant bidder may sit out rather than instantly buy every opening lot.
 const remainingLots=r.deck.length-r.round;
 if(r.openingCPU!==i&&r.bid===0&&remainingLots>left+1&&randomInt(100)<(easy?Math.min(55,style.pass+18):hard?Math.max(2,style.pass-8):style.pass))return {i,action:'pass',round:r.round+1};
 const roll=randomInt(100),room=cap-minimum;
 // Opening offers scale to the available per-pick budget. Some CPUs still bid the minimum,
 // but assertive bidders frequently start higher or make a meaningful counteroffer.
 const opening=r.bid===0?Math.max(1,Math.round(Math.min(cap,base)*style.open)):minimum;
 const extra=r.bid===0?(roll<23?0:Math.max(0,opening-minimum)):roll<62?0:Math.min(room,Math.max(1,Math.round(base*(roll<90?.24:.48))));
 const amount=Math.min(cap,minimum+(easy?Math.min(extra,1):hard&&r.bid>0?Math.min(extra,Math.max(0,rival-minimum+1)):extra));
 return {i,action:'bid',round:r.round+1,amount};
}
function getRoom(b){const r=rooms.get(clean(b.code).toUpperCase());if(!r)fail('Room not found. It may have expired.',404);return r;}
function auth(r,b){const i=r.players.findIndex(p=>p.token===b.token);if(i<0)fail('Join the room first.',403);return i;}
function source(r,index){return r.deckSources?.[index]||r.categoryId;}
function visibleHints(r){
 return Array.from({length:r.lotSize||1},(_,j)=>{
  const index=r.round+j,id=source(r,index),row=r.deck[index];
  return {category:pools[id]?.label||r.category,clue:window.DraftMysteryHints?.hint(id,row,rowRole(r,index))||'A pick from this category.'};
 });
}
function visibleHint(r){return visibleHints(r).map(x=>x.category+' · '+x.clue).join(' / ');}
const rowRole=(r,index)=>r.quota?window.DraftFinales.rowRole(r.categoryId,r.deck[index]):null;
function fits(r,roster,indices=[]){return roster.length+indices.length<=r.settings.picks;}
// A role target is a suggested lineup, never a bidding or trading restriction.
function roleNeed(r,roster,indices){
 if(!r.quota)return 1;
 const before=Object.fromEntries(Object.keys(r.quota).map(k=>[k,roster.filter(x=>rowRole(r,x.index)===k).length]));
 let useful=0;for(const i of indices){const k=rowRole(r,i);if((before[k]||0)<(r.quota[k]||0))useful++;before[k]=(before[k]||0)+1;}
 return useful/Math.max(1,indices.length);
}
function lotEligible(r,size=r.lotSize||1){const indices=Array.from({length:size},(_,j)=>r.round+j);return eligible(r).filter(i=>fits(r,r.players[i].roster,indices));}
function award(r,winner,price,reason){
 const p=r.players[winner],size=r.lotSize||1;
 if(!lotEligible(r).includes(winner)||p.budget<price)throw new Error('Invalid award');
 recordRivalries(r,winner);p.budget-=price;
 const names=[];for(let j=0;j<size;j++){const index=r.round+j;p.roster.push({index,price:Math.floor(price/size)+Number(j<price%size)});names.push(r.deck[index][0]);}
 r.history.push({round:r.round+1,name:names.join(' + '),names,winner,price,reason,bidCount:r.bidCount||0,mystery:!!r.mysteryLot,size});
 r.phase='result';r.openingCPU=null;
}
function eligible(r){return r.players.map((p,i)=>p.roster.length<r.settings.picks?i:-1).filter(i=>i>=0);}
function reveal(r){
 r.openingCPU=null;r.bidParticipants={};r.bidCount=0;r.bid=0;r.leader=null;r.lotSize=1;r.mysteryLot=false;
 const canBundle=r.round+1<r.deck.length?lotEligible(r,2):[];
 // Two-slot lots are only used if at least two participants can fit both picks.
 if(r.settings.bundles&&r.round+1<r.deck.length&&canBundle.length>=2&&r.bundles?.[r.round])r.lotSize=2;
 const active=lotEligible(r);if(!active.length)throw Error('No eligible roster for this position');r.passed=r.players.map((_,i)=>!active.includes(i));
 if(r.settings.mystery&&active.length>1&&(randomInt(100)<22||!r.history.some(x=>x.mystery)&&(r.round>=Math.floor(r.deck.length/3)||r.deck.length<=4)))r.mysteryLot=true;
 if(active.length===1)award(r,active[0],0,'Automatic allocation');else if(active.every(i=>r.players[i].budget===0))award(r,active[randomInt(active.length)],0,'No credits left · random allocation');else{
 r.phase='auction';
 const ready=active.filter(i=>r.players[i].budget>0),bots=ready.filter(i=>r.players[i].cpu&&r.players[i].budget>r.settings.picks-r.players[i].roster.length-(r.lotSize||1));
 if(bots.length&&randomInt(100)<Math.min(65,Math.round(100*bots.length/ready.length)))r.openingCPU=bots[randomInt(bots.length)];
 }
}
function settle(r){const open=lotEligible(r);if(r.leader!==null){if(!open.some(i=>i!==r.leader&&!r.passed[i]&&r.players[i].budget>r.bid))award(r,r.leader,r.bid,'No remaining higher bids');}else if(open.every(i=>r.passed[i]))award(r,open[randomInt(open.length)],0,'Everyone passed · random allocation');}
function swapRoster(roster,remove,add){return roster.filter(x=>!remove.includes(x.index)).concat(add);}
function trade(r,i,b){
 if(r.phase!=='trade'||!r.settings.trading||!r.players[i]||r.players[i].cpu)fail('Trading is not open.');
 if(b.action==='tradeOffer'){
  if(r.tradeOffer)fail('Resolve the current offer first.');
  const to=b.to,give=Array.isArray(b.give)?b.give:[b.give],want=Array.isArray(b.want)?b.want:[b.want];
  if(!Number.isInteger(to)||to===i||!r.players[to]||give.length<1||give.length>2||give.length!==want.length||new Set(give).size!==give.length||new Set(want).size!==want.length||give.some(x=>!Number.isInteger(x)||!r.players[i].roster.some(y=>y.index===x))||want.some(x=>!Number.isInteger(x)||!r.players[to].roster.some(y=>y.index===x)))fail('Select one or two picks from each roster, in equal numbers.');
  const a=r.players[i],bot=r.players[to],incoming=a.roster.filter(x=>give.includes(x.index)),outgoing=bot.roster.filter(x=>want.includes(x.index)),newA=swapRoster(a.roster,give,outgoing),newB=swapRoster(bot.roster,want,incoming);
  if(!fits(r,newA)||!fits(r,newB))fail('Trades must preserve roster size.');
  r.tradeOffer={from:i,to,give,want,id:r.version+1};
  if(bot.cpu){
   // Public information only: market prices, roster composition and individual preferences.
   const preference=x=>{let h=2166136261;for(const c of r.deck[x][0]+bot.seat)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return (h%101)/100;};
   const diversity=rs=>new Set(rs.map(x=>{const row=r.deck[x.index];return r.categoryId==='superpowers'?(window.DraftPowerProfiles?.[row[0]]?.role||row[1]):r.categoryId==='marvel'?(window.DraftMarvelProfiles?.[row[0]]?.kind||row[1]):row[1].split(' · ')[0];})).size;
   const market=rs=>sum(rs.map(x=>Math.min(x.price,r.settings.credits/r.settings.picks*2)*.3+preference(x.index)*2));
   const fit=rs=>r.quota?window.DraftFinales.lineupFit(r.categoryId,rs.map(x=>rowRole(r,x.index))).penalty:0;
   const margin=market(incoming)-market(outgoing)+(diversity(newB)-diversity(bot.roster))*.6+(fit(bot.roster)-fit(newB))*2;
   resolveTrade(r,margin>=(r.settings.cpuDifficulty==='hard'?.65:r.settings.cpuDifficulty==='easy'?-.8:-.15)?'accepted':'declined');
  }
 }else if(b.action==='tradeAccept'||b.action==='tradeDecline'||b.action==='tradeCancel'){
  const o=r.tradeOffer;if(!o||b.offerId!==o.id)fail('That offer is no longer active.');
  if(b.action==='tradeCancel'?i!==o.from:i!==o.to)fail('Only the appropriate trader can respond.');
  resolveTrade(r,b.action==='tradeAccept'?'accepted':b.action==='tradeCancel'?'cancelled':'declined');
 }else if(b.action==='tradeFinish'){
  if(i!==0)fail('Only the host can end trading.');
  if(r.tradeOffer)resolveTrade(r,'cancelled');
  endDraft(r);
 }
}
function tradeNames(r,o){return {...o,giveName:o.give.map(k=>r.deck[k][0]).join(' + '),wantName:o.want.map(k=>r.deck[k][0]).join(' + ')};}
function resolveTrade(r,status){
 const o=r.tradeOffer,a=r.players[o.from],b=r.players[o.to];
 if(status==='accepted'){
  const incoming=a.roster.filter(x=>o.give.includes(x.index)),outgoing=b.roster.filter(x=>o.want.includes(x.index)),newA=swapRoster(a.roster,o.give,outgoing),newB=swapRoster(b.roster,o.want,incoming);
  if(incoming.length!==o.give.length||outgoing.length!==o.want.length||!fits(r,newA)||!fits(r,newB))fail('The offer is no longer valid.');
  a.roster=newA;b.roster=newB;
 }
 r.tradeLog.push({...tradeNames(r,o),status});if(r.tradeLog.length>40)r.tradeLog.shift();r.tradeOffer=null;
}
function score(r,p){const totals=r.criteria.map((_,k)=>sum(p.roster.map(o=>r.deck[o.index][k+2])));const fit=r.quota?window.DraftFinales.lineupFit(r.categoryId,p.roster.map(o=>rowRole(r,o.index))):null,rawScore=r.settings.judgeWeights&&r.settings.finale==='standard'?Math.round(5*sum(totals.map((v,k)=>v*r.settings.judgeWeights[k]))/sum(r.settings.judgeWeights)):sum(totals),deduction=fit?Math.round(fit.penalty*p.roster.length*r.criteria.length):0;return {totals,rawScore,score:rawScore-deduction,lineupPenalty:deduction,missingRoles:fit?.missing||[],items:p.roster.map(o=>({name:r.deck[o.index][0],price:o.price,scores:r.deck[o.index].slice(2),total:sum(r.deck[o.index].slice(2))}))};}

const objectiveLabels=['Stand together','Take the initiative','Finish strong'];
function objectiveFor(commitment,seat){let n=0;for(const c of commitment+seat)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;return {id:n%3,label:objectiveLabels[n%3]};}
function sideObjectives(r){
 if(!r.settings.immersive)return [];
 const b=r.battle,f=r.finale;if(!b&&!['power','duel'].includes(f?.kind))return [];
 return r.players.map((p,i)=>{
  const o=objectiveFor(r.commitment,p.seat);let achieved=false,condition='';
  if(b){const own=b.events.filter(e=>e.type==='elimination'&&e.side===i);condition=['Record a coordinated elimination','Record an elimination in the opening third','Keep at least one fighter active through the final third'][o.id];achieved=o.id===0?own.some(e=>e.assists?.length):o.id===1?own.some(e=>e.turn<=Math.max(1,Math.ceil(b.turns/3))):!b.events.some(e=>e.type==='elimination'&&e.targetSide===i&&e.teamOut&&e.turn<Math.ceil(b.turns*2/3));}
  else if(f.kind==='power'){const matches=f.matches.filter(m=>m.a===i||m.b===i);condition=['Execute a power combination in a phase','Lead an opening phase','Lead a deciding phase'][o.id];achieved=matches.some(m=>o.id===0?m.scenes.some(d=>d.breakdown[m.a===i?0:1].synergy>0):m.scenes[o.id===1?0:2].lead===i);}
  else{const matches=f.matches.filter(m=>m.a===i||m.b===i);condition=['Win with more than one fighter left','Win an opening duel','Win a final duel'][o.id];achieved=matches.some(m=>o.id===0?m.winner===i&&m.remaining.length>1:o.id===1?m.events[0]?.side===i:m.events.at(-1)?.side===i);}
  return {i,label:o.label,condition,achieved};
 });
}
function revealPlan(r){
 if(r.battle?.storyVersion&&Array.isArray(r.battle.chapters))return {kind:'battle',total:r.battle.chapters.length+1,chapters:r.battle.chapters};
 if(r.battle){const ev=r.battle.events,cut=ev.findLastIndex(x=>x.type==='elimination'),before=ev.slice(0,Math.max(0,cut)),chunk=Math.max(4,Math.ceil(before.length/8));return {kind:'battle',total:Math.ceil(before.length/chunk)+1,before,chunk};}
 if(r.finale?.kind==='tournament')return {kind:'tournament',total:r.finale.matches.length+1};
 if(r.finale?.kind==='power')return {kind:'power',total:r.finale.matches.length+2};
 if(r.finale?.kind==='duel')return {kind:'duel',total:r.finale.matches.length+1};
 if(r.finale?.kind==='collection'&&r.finale.version===2){const compact=r.categoryId==='movies'||r.categoryId.startsWith('music');return {kind:'collection',total:compact?2:3,compact};}
 if(r.finale?.kind==='race')return {kind:'race',total:3};
 return null;
}
function revealView(r){
 const plan=revealPlan(r);if(!plan||r.revealStep===undefined||r.revealStep>=plan.total)return null;
 const step=r.revealStep,{kind,total}=plan;
 const base={kind,step,total,title:kind==='battle'?'Multiverse battle':r.finale.title};
 if(kind==='battle'&&plan.chapters){
  const current=step?plan.chapters[step-1]:null;
  const checkpoint=r.tacticPreview?.kind==='battle'?r.tacticPreview.events.length:0;
  const earlier=plan.chapters.slice(0,Math.max(0,step-1)).flatMap(c=>c.events);
  const resumed=checkpoint>0,alreadySeen=Math.max(0,checkpoint-earlier.length);
  const previous=resumed?r.battle.events.slice(0,Math.max(checkpoint,earlier.length)):earlier;
  const events=(current?.events||[]).slice(alreadySeen),revealed=previous.concat(events);
  const eliminated=new Set(revealed.filter(e=>e.type==='elimination').map(e=>e.target));
  const teams=r.players.map((p,i)=>({i,name:p.name,remaining:p.roster.map(x=>r.deck[x.index][0]).filter(n=>!eliminated.has(n))}));
  return {...base,storyVersion:1,act:current?.act||'Prologue',heading:resumed&&alreadySeen?'The battle continues':current?.title||'The multiverse assembles',summary:resumed&&alreadySeen?'The teams adapt their tactics. The earlier encounters remain part of the battle.':current?.summary||'',resumed,events,teams,previous,ledger:revealed.filter(e=>e.type==='elimination').map(e=>({actor:e.actor,target:e.target,assists:e.assists||[]}))};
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
 if(kind==='power'){
  const f=r.finale,seen=r.tacticPreview?.kind==='power'?(r.tacticStage||0):0;
  const completed=f.matches.slice(0,Math.min(step,f.matches.length-1)).map((m,i)=>seen&&i===0?{...m,scenes:m.scenes.slice(seen)}:m),last=step>=f.matches.length?f.matches.at(-1):null;
  return {...base,resumed:seen>0,heading:step===0?'Build your hero':last?'The final beacon':seen&&step===1?'The contest continues':'The arena opens',model:f.model,builds:step===0?f.builds.map(b=>({i:b.i,name:b.name,kit:b.kit.map(x=>({name:x.name,role:x.role,short:x.short})),roles:b.roles,combos:b.combos.map(c=>({powers:c.powers,text:c.text}))})):[],completed,championship:last?{a:last.a,b:last.b,arena:last.arena,scenario:last.scenario||null,scenes:last.scenes.slice(f.matches.length===1?seen:0,step===f.matches.length?1:2).map(({title,goal,text,powers})=>({title,goal,text,powers}))}:null};
 }
 if(kind==='duel'){
  const f=r.finale,completed=f.matches.slice(0,Math.min(step,f.matches.length-1)),last=step===f.matches.length?f.matches.at(-1):null;
  return {...base,heading:step===0?'The challengers assemble':last?'The championship showdown':'The bracket advances',model:f.model,completed,championship:last?{a:last.a,b:last.b,events:last.events.slice(0,-1)}:null};
 }
 if(kind==='collection'){
  const f=r.finale,count=step===0?0:step===1?2:5;
  if(plan.compact){
   // Choose up to four criterion awards with different winners where possible.
   // Existing criterion ties are resolved by weighted individual total, then name.
   const awards=[],seen=new Set(),indices=f.awards.map((_,i)=>i).sort((a,b)=>f.weights[b]-f.weights[a]||a-b);
   for(const i of indices){const pick=f.awards[i][0];if(!pick||seen.has(pick.name))continue;awards.push({label:f.labels[i],name:pick.name});seen.add(pick.name);if(awards.length===4)break;}
   // Avoid revealing numeric scores, notes, owners, or cumulative team results.
   return {...base,heading:step===0?'The judging begins':'Individual honors',labels:f.labels,weights:f.weights,model:f.model,compact:true,awards:step===0?[]:awards};
  }
  return {...base,heading:step===0?'The judging begins':step===1?'The first awards':'The remaining awards',labels:f.labels,weights:f.weights,model:f.model,awards:r.settings.cinematic?f.awards.slice(0,count).map(a=>a.slice(0,1).map(x=>({name:x.name}))):f.awards.slice(0,count)};
 }
 const f=r.finale,limit=step===1?Math.floor(f.entries[0].parts.length/2):step===2?f.entries[0].parts.length-1:0;
 const leaderboard=limit?f.entries.map(x=>({name:x.name,team:x.team,total:Math.round(sum(x.parts.slice(0,limit))*10)/10})).sort((a,b)=>a.total-b.total):[];
 return {...base,heading:step===0?'The field is set':step===1?'Midway through the competition':'The final stretch',unit:f.unit,limit,leaderboard:r.settings.cinematic?leaderboard.map(({name,team})=>({name,team})).sort((a,b)=>a.name.localeCompare(b.name)):leaderboard};
}

const tacticNames=['Balanced','Press the advantage','Guard & conserve','Coordinate & counter'];
const feedbackReasons=['Rating too high','Rating too low','Wrong criterion or matchup'];
function tacticsSupported(r){return r.settings.interactive&&(['marvel','superpowers'].includes(r.categoryId)||r.settings.immersive&&window.DraftCharacterFinales?.title(r.categoryId))&&r.settings.finale!=='standard';}
function endDraft(r){
 if(!tacticsSupported(r)){r.phase='finished';finish(r);return;}
 r.phase='tactics';r.tacticStage=0;r.formations=r.players.map(p=>p.cpu?autoFormation(p):null);r.tacticHistory=[];r.orderHistory=[];r.orders=r.players.map(p=>p.cpu?0:null);r.tacticPreview=null;r.tactics=r.players.map(p=>p.cpu?chooseTactic(r,p):null);
}
function formationAvailable(r){return !!r.formations||((r.tacticStage||0)===0&&tacticsSupported(r)&&r.players.every((p,i)=>p.cpu||r.tactics[i]===null));}
function autoFormation(p){return [0,p.roster.length>1?1:-1,p.roster.length>2?2:-1];}
function chooseTactic(r,p){
 const kit=p.roster.map(o=>r.deck[o.index][0]);
 const roles=kit.map(n=>window.DraftPowerProfiles?.[n]?.role||window.DraftMarvelProfiles?.[n]?.kind);
 if(roles.filter(x=>['offense','cosmic','energy','strong'].includes(x)).length>roles.length/2)return 1;
 if(roles.filter(x=>['defense','ward','regen','absorb'].includes(x)).length>roles.length/2)return 2;
 return new Set(roles).size>=3?3:0;
}
function tactic(r,i,b){
 if(r.phase!=='tactics'||!r.players[i]||r.players[i].cpu)fail('Tactics are not open.');
 if(!Number.isInteger(b.amount)||b.amount<0||b.amount>=tacticNames.length||b.round!==r.round+1)fail('Choose a valid tactic.');
 if(b.stage!==undefined&&b.stage!==(r.tacticStage||0))fail('This tactical phase has already advanced.');if(r.tactics[i]!==null)fail('Your tactic is already locked.');
 if(r.settings.immersive&&(!Number.isInteger(b.order??0)||(b.order??0)<0||(b.order??0)>3))fail('Choose a valid conditional order.');
 if((r.tacticStage||0)===0&&formationAvailable(r)){
  const f=b.formation??autoFormation(r.players[i]),n=r.players[i].roster.length;
  if(!Array.isArray(f)||f.length!==3||f.some(x=>!Number.isInteger(x)||x< -1||x>=n)||new Set(f.filter(x=>x>=0)).size!==f.filter(x=>x>=0).length)fail('Choose different picks for each formation role.');
  if(!r.formations)r.formations=r.players.map(p=>p.cpu?autoFormation(p):null);
  r.formations[i]=f.slice();
 }
 if(r.settings.immersive){
  const order=b.order??0;
  r.orders||=r.players.map(p=>p.cpu?0:null);r.orders[i]=order;
 }
 r.tactics[i]=b.amount;
 if(r.tactics.every(x=>x!==null)){
  if(r.settings.enhanced||r.settings.immersive){
   r.tacticHistory.push(r.tactics.slice());if(r.settings.immersive)(r.orderHistory||=[]).push(r.orders.slice());
   const stage=r.tacticStage||0;
   if(r.categoryId==='marvel'&&stage===0){
    const battle=simulateBattle(r),cut=Math.max(1,Math.floor(r.deck.length/3));
    if(battle.turns>cut){r.tacticPreview={kind:'battle',events:battle.events.filter(e=>e.turn<=cut),remaining:r.players.map(p=>p.roster.map(o=>r.deck[o.index][0]).filter(n=>!battle.events.some(e=>e.turn<=cut&&e.type==='elimination'&&e.target===n)))};r.tacticStage=1;}
   }else if(r.categoryId==='superpowers'&&stage<2){
    const f=window.DraftFinales.run(r),m=f.matches[0],scene=m.scenes[stage];r.tacticPreview={kind:'power',a:m.a,b:m.b,arena:m.arena,scenario:m.scenario||null,scene:{title:scene.title,goal:scene.goal,text:scene.text,powers:scene.powers}};r.tacticStage=stage+1;
   }
   if(r.tacticStage>stage){r.tactics=r.players.map(p=>p.cpu?chooseTactic(r,p):null);r.orders=r.players.map(p=>p.cpu?chooseTactic(r,p):null);return;}
  }
  r.phase='finished';finish(r);
 }
}
function flagRating(r,i,b){
 if(r.phase!=='finished'||revealView(r)||!r.players[i]||r.players[i].cpu)fail('Feedback opens after the final reveal.');
 const index=b.round-1,reason=b.amount-1;
 if(!Number.isInteger(index)||index<0||index>=r.deck.length||!Number.isInteger(reason)||reason<0||reason>=feedbackReasons.length)fail('Choose a pick and feedback reason.');
 r.ratingFeedback||=[];
 if(r.ratingFeedback.some(x=>x.commitment===r.commitment&&x.index===index&&x.seat===r.players[i].seat&&!x.comparison))fail('You already flagged this pick.');
 if(r.ratingFeedback.length>=500)fail('Feedback list is full; export it before creating a new room.');
 const x=r.deck[index];r.ratingFeedback.push({commitment:r.commitment,index,seat:r.players[i].seat,category:source(r,index),name:x[0],model:r.settings.alpha?'alpha':'original',scores:x.slice(2,7),reason:feedbackReasons[reason],game:r.game});
}
function compareRating(r,i,b){
 if(r.phase!=='finished'||revealView(r)||!r.players[i]||r.players[i].cpu)fail('Feedback opens after the final reveal.');
 const a=b.round-1,c=b.amount-1;
 if(!Number.isInteger(a)||!Number.isInteger(c)||a<0||c<0||a>=r.deck.length||c>=r.deck.length||a===c||source(r,a)!==source(r,c)||source(r,a)==='custom')fail('Choose two different built-in picks from the same category.');
 r.ratingFeedback||=[];const seat=r.players[i].seat;
 if(r.ratingFeedback.some(x=>x.commitment===r.commitment&&x.seat===seat&&x.comparison&&[x.index,x.comparison.index].includes(a)&&[x.index,x.comparison.index].includes(c)))fail('You already compared this pair.');
 if(r.ratingFeedback.length>=499)fail('Feedback list is full.');
 const report=(index,other,reason)=>({commitment:r.commitment,index,seat,category:source(r,index),name:r.deck[index][0],model:r.settings.alpha?'alpha':'original',scores:r.deck[index].slice(2,7),reason,game:r.game,comparison:{index:other,name:r.deck[other][0],scores:r.deck[other].slice(2,7)}});
 r.ratingFeedback.push(report(a,c,'Rating too low'),report(c,a,'Rating too high'));
}
function tournamentView(r,hideCurrent=false){
 const games=(r.tournamentLog||[]).filter(x=>!hideCurrent||x.commitment!==r.commitment),bySeat=new Map();
 for(const p of r.players)bySeat.set(p.seat,{seat:p.seat,name:p.name,played:0,wins:0,ties:0,points:0});
 for(const g of games)for(const x of g.players){
  const row=bySeat.get(x.seat)||{seat:x.seat,name:x.name,played:0,wins:0,ties:0,points:0,departed:true};
  row.played++;row.wins+=Number(x.won);row.ties+=Number(x.tied);row.points+=x.won?3:x.tied?1:0;bySeat.set(x.seat,row);
 }
 const standings=[...bySeat.values()].sort((a,b)=>b.points-a.points||b.wins-a.wins||a.name.localeCompare(b.name));
 const target=r.settings.tournament||0,complete=target>0&&games.length>=target;
 return {target,complete,games,standings,champions:complete?standings.filter(x=>x.points===standings[0].points&&x.wins===standings[0].wins).map(x=>x.name):[]};
}
function view(r,i){const s={code:r.code,me:i,phase:r.phase,version:r.version,round:r.round+1,category:r.category,categoryId:r.categoryId,recycled:!!r.recycled,usedCounts:Object.fromEntries(Object.entries(r.used).map(([k,v])=>[k,v.length])),settings:r.settings,quota:r.quota||null,lotRoles:r.quota&&['auction','result'].includes(r.phase)?Array.from({length:r.lotSize||1},(_,j)=>rowRole(r,r.round+j)):[],totalRounds:r.deck.length,game:r.game,series:r.series,ties:r.ties,criteria:r.criteria,commitment:r.commitment,players:r.players.map(p=>({name:p.name,seat:p.seat,cpu:!!p.cpu,personality:p.cpu?personality(p).name:null,budget:p.budget,roster:p.roster.map(o=>({name:r.deck[o.index][0],price:o.price,index:o.index,category:source(r,o.index),role:rowRole(r,o.index)}))})),leader:r.leader,bid:r.bid,openingCPU:r.openingCPU??null,passed:r.passed,history:r.history, lotSize:r.lotSize||1,mysteryLot:!!r.mysteryLot,tradeOffer:r.tradeOffer?tradeNames(r,r.tradeOffer):null,tradeLog:r.tradeLog||[],item:r.phase==='auction'||r.phase==='result'?(r.mysteryLot&&r.phase==='auction'?{name:'Mystery '+((r.lotSize||1)>1?'bundle':'lot'),description:visibleHint(r),hints:visibleHints(r),mystery:true}:{name:r.deck[r.round][0],description:r.deck[r.round][1],category:source(r,r.round)}):null,lotItems:r.phase==='auction'||r.phase==='result'?(r.mysteryLot&&r.phase==='auction'?[]:Array.from({length:r.lotSize||1},(_,j)=>({name:r.deck[r.round+j][0],description:r.deck[r.round+j][1],category:source(r,r.round+j)}))):[]};s.hostOffer=r.hostOffer||null;s.tournament=tournamentView(r,r.phase==='finished'&&!!revealView(r));s.feedbackCount=(r.ratingFeedback||[]).length;if(r.phase==='tactics')s.tactics={locked:r.tactics.map(x=>x!==null),options:tacticNames,stage:r.tacticStage||0,formationAvailable:formationAvailable(r),preview:r.tacticPreview||null};if(r.phase==='finished'){const reveal=revealView(r);if(reveal){s.reveal=reveal;const winner=r.battle?r.battle.winner:r.finale?.winner;s.series=r.series.slice();if(winner!==null&&winner!==undefined)s.series[winner]--;else s.ties=Math.max(0,s.ties-1);}else{s.feedback=(r.ratingFeedback||[]).map(x=>({...x}));s.feedbackFlags=(r.ratingFeedback||[]).filter(x=>x.commitment===r.commitment&&x.seat===r.players[i].seat).map(x=>x.index);s.formations=r.formations||null;s.tacticChoices=r.tactics?.map(x=>tacticNames[x])||null;s.tacticHistory=r.tacticHistory?.map(a=>a.map(x=>tacticNames[x]))||[];if(r.settings.immersive){s.objectives=sideObjectives(r);s.orderHistory=r.orderHistory||[];s.orders=r.orders||[];}s.results=r.players.map(p=>score(r,p));s.secret=r.secret;if(r.battle)s.battle=r.battle;if(r.finale)s.finale=r.finale;}}return s;}
function action(r,i,b){
  if(b.action==='tactic')tactic(r,i,b);
  else if(b.action==='ratingFlag')flagRating(r,i,b);else if(b.action==='compareRating')compareRating(r,i,b);
  else if(['tradeOffer','tradeAccept','tradeDecline','tradeCancel','tradeFinish'].includes(b.action))trade(r,i,b);
  else if(b.action==='reveal'){const plan=revealPlan(r);if(i!==0||r.phase!=='finished'||!plan||r.revealStep===undefined||r.revealStep>=plan.total)fail('Only the host can advance an active finale.');r.revealStep++;}
  else if(b.action==='start'){if(i!==0||r.phase!=='lobby'||r.players.length!==r.settings.playerCount)fail('All configured players must join; only the host can start.');if(r.settings.tournament&&(r.tournamentLog||[]).length>=r.settings.tournament)fail('Start a new tournament in room settings first.');reveal(r);}
  else if(b.action==='next'){if(r.phase!=='result'||b.round!==r.round+1)fail('This round has already advanced.');if(r.round+(r.lotSize||1)===r.deck.length){if(r.settings.trading&&r.players.length>1)r.phase='trade';else{endDraft(r);}}else{r.round+=r.lotSize||1;reveal(r);}}
  else if(b.action==='bid'||b.action==='pass'){
    if(!r.players[i]||!lotEligible(r).includes(i)||r.phase!=='auction'||b.round!==r.round+1)fail('This auction has ended.');if(r.passed[i])fail('You already passed.');if(r.leader===i)fail('You are already the highest bidder.');
    if(b.action==='bid'){const amount=b.amount;if(!Number.isInteger(amount)||amount<=r.bid||amount>r.players[i].budget)fail('Enter a whole-credit bid above the current bid, within your budget.');r.openingCPU=null;r.bid=amount;r.leader=i;r.bidCount=(r.bidCount||0)+1;(r.bidParticipants||={})[i]=true;settle(r);}
    else{r.openingCPU=null;r.passed[i]=true;settle(r);}
  }else fail('Unknown action.');r.version++;r.last=Date.now();
}

function simulateBattle(r){return window.DraftMarvelStory.run(r);}
function finish(r){
 const id=r.poolKey||(r.categoryId==='custom'?'custom:'+itemKey(r.category):r.categoryId);const prior=new Set(r.used[id]||[]),picked=r.deck.map(x=>itemKey(x[0]));if(r.quota){
 const reset=new Set(r.recycledRoles||[]),roles=new Map(pools[r.categoryId].items.map(x=>[itemKey(x[0]),window.DraftFinales.rowRole(r.categoryId,x)]));
 r.used[id]=[...new Set([...Array.from(prior).filter(k=>!reset.has(roles.get(k))),...picked.filter(k=>!reset.has(roles.get(k))||prior.has(k))])];
 }else r.used[id]=r.recycled?picked.filter(x=>prior.has(x)):[...new Set([...prior,...picked])];
 if(r.categoryId==='marvel')r.battle=simulateBattle(r);else if(r.settings.finale==='special')r.finale=window.DraftFinales.run(r);
 const totals=r.players.map(p=>score(r,p).score);
 const max=Math.max(...totals),top=totals.map((v,i)=>v===max?i:-1).filter(i=>i>=0);
 const winner=r.battle?r.battle.winner:r.finale?r.finale.winner:top.length===1?top[0]:null;
 if(winner===null)r.ties++;else r.series[winner]++;r.tournamentLog||=[];r.tournamentLog.push({commitment:r.commitment,game:r.game,category:r.category,players:r.players.map((p,i)=>({seat:p.seat,name:p.name,won:i===winner,tied:winner===null&&(r.finale?.rows? r.finale.rows.find(x=>x.i===i)?.total===r.finale.rows[0].total:r.finale?.standings?r.finale.standings.find(x=>x.i===i)?.value===r.finale.standings[0].value:top.includes(i))}))});const plan=revealPlan(r);if(plan){
  r.revealStep=0;
  // Tactical checkpoints have already been shown. Resume at the first
  // unseen chapter rather than sending everyone through the prologue again.
  if(plan.kind==='battle'&&plan.chapters&&r.tacticPreview?.kind==='battle'){
   const seen=r.tacticPreview.events.length;let count=0;
   const next=plan.chapters.findIndex(c=>(count+=c.events.length)>seen);
   r.revealStep=next<0?Math.max(0,plan.chapters.length):next+1;
  }else if(plan.kind==='power'&&r.tacticPreview?.kind==='power'){
   r.revealStep=r.finale.matches.length===1?r.finale.matches.length+1:1;
  }
 }
}
async function rematch(r,b){
 if(r.phase!=='finished'&&r.phase!=='lobby')fail('Finish the current draft before changing category.');if(revealView(r))fail('Reveal the finale before starting another draft.');
 const cfg=settings({...r.settings,...b});const reset=b.newTournament===true||b.newTournament==='on',priorGames=r.tournamentLog||[];if(priorGames.length&&!reset)cfg.tournament=r.settings.tournament||0;if(r.phase==='finished'&&cfg.tournament&&priorGames.length>=cfg.tournament&&!reset&&!b.replay)fail('Tournament complete. Start a new tournament in the room settings.');const humans=r.players.filter(p=>!p.cpu).length;if(cfg.playerCount-cfg.cpuCount<humans)fail('Reserve enough human seats for the players already in the room.');
 const category=b.category??r.categoryId;if(category!==r.categoryId&&!Object.hasOwn(b,'judgeWeights'))cfg.judgeWeights=null;
 const custom=category==='custom'&&!Array.isArray(b.items)?(r.categoryId==='custom'?(r.customPool||{label:r.category,criteria:r.criteria,items:r.deck}):{}):{};
 const next=await create({...custom,...b,...cfg,category,finale:b.finale??r.settings.finale,name:r.players[0].name},r.used);
 rooms.delete(next.code);
 next.code=r.code;
 const keep=[],wins=[];let bots=0;
 r.players.forEach((p,i)=>{if(!p.cpu||bots<cfg.cpuCount){keep.push({...p,...(p.cpu&&p.rivals&&r.phase==='finished'?{rivals:Object.fromEntries(Object.entries(p.rivals).map(([k,v])=>[k,v*.7]))}:{}),budget:cfg.credits,roster:[]});wins.push(r.series[i]);if(p.cpu)bots++;}});
 next.cpuPersonalityOffset=r.cpuPersonalityOffset??next.cpuPersonalityOffset;next.players=keep;next.passed=keep.map(()=>false);next.series=wins;fillCPU(next,cfg.cpuCount);
 next.version=r.version+1;next.ties=r.ties;
 next.game=r.game+(r.phase==='finished'?1:0);next.tournamentLog=reset?[]:priorGames;next.ratingFeedback=r.ratingFeedback||[];
 return next;
}

function reorderHost(r,seat){
 if(r.phase!=='lobby')fail('Transfer hosting between drafts.');
 const i=r.players.findIndex(p=>p.seat===seat&&!p.cpu);if(i<1)fail('Choose another human player.');
 for(const a of [r.players,r.series,r.passed]){const x=a.splice(i,1)[0];a.unshift(x);}
 r.version++;r.hostRefresh=true;return r;
}
function join(r,name,seat){if(r.phase!=='lobby'||r.players.length>=r.settings.playerCount)fail('Room is full or the game has started.');const n=clean(name);if(!n)fail('Enter a display name.');r.players.push(player(n,r.settings.credits,seat));r.series.push(0);r.passed.push(false);r.version++;}
function remove(r,i){if(i<=0||i>=r.players.length||!['lobby','finished'].includes(r.phase))fail('Players can only be removed between games.');if(r.players[i].cpu)r.settings.cpuCount=Math.max(0,(r.settings.cpuCount||0)-1);r.players.splice(i,1);r.series.splice(i,1);r.passed.splice(i,1);r.version++;}
return {objectiveFor,create,rematch,liveSettings,reorderHost,publicValue,rivalryPressure,join,remove,player,view,action,cpuMove,hash,fail,clean,rooms,categories:()=>Object.entries(pools).map(([id,p])=>({id,label:p.label,icon:p.icon,criteria:p.criteria,count:p.items.length})).concat(window.DraftMixedSources?[{id:'mixed',label:'Anything goes · category roulette',icon:'🎲',criteria:[],count:new Set(window.DraftMixedSources().flatMap(id=>pools[id].items.map(x=>itemKey(x[0])))).size}]:[])};
})();

