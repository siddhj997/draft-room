'use strict';
window.DraftNetwork=(()=>{
const config={"apiKey":"AIzaSyBy7NEAGbeNsrSFM-OraOA2GWQnnmiJgII","authDomain":"draft-room-5da80.firebaseapp.com","databaseURL":"https://draft-room-5da80-default-rtdb.firebaseio.com","projectId":"draft-room-5da80","storageBucket":"draft-room-5da80.firebasestorage.app","messagingSenderId":"743860260649","appId":"1:743860260649:web:8e2eed9263f307e43af138"};

const E=window.DraftEngine;
let db,uid,ready,online=false,current=null,serverOffset=0;
const error=(message,status=503)=>Object.assign(new Error(message),{status});
function explain(e){if(e.status)return e;const code=String(e.code||'').toLowerCase(),message=String(e.message||'');if(code.includes('operation-not-allowed'))return error('Enable Anonymous sign-in in Firebase Authentication.');if(code.includes('permission')||message.includes('PERMISSION_DENIED'))return error('Firebase denied access. Check the room code and published Realtime Database rules.',403);return error(message||'Firebase connection failed.');}
function deadline(p,ms=20000){let t;return Promise.race([p,new Promise((_,reject)=>{t=setTimeout(()=>reject(error('Firebase connection timed out. Refresh and try again.')),ms)})]).finally(()=>clearTimeout(t));}
async function init(){
 if(!ready)ready=(async()=>{
   if(!window.firebase)throw error('Firebase SDK did not load. Refresh this page.');
   if(!firebase.apps.length)firebase.initializeApp(config);
   const a=firebase.auth();
   const previous=await new Promise((resolve,reject)=>{let off;off=a.onAuthStateChanged(u=>{resolve(u);queueMicrotask(()=>off?.());},reject);});
   await a.setPersistence(firebase.auth.Auth.Persistence.SESSION);
   const info=saved();if(info&&(!previous||previous.uid!==info.uid))throw error('The saved Firebase sign-in has not been restored. Try restoring again without closing this tab.',409);
   const user=previous||(await a.signInAnonymously()).user;
   uid=user.uid;db=firebase.database();window.DraftFeedback?.init(db);
   db.ref('.info/serverTimeOffset').on('value',s=>{serverOffset=Number(s.val())||0;});
   db.ref('.info/connected').on('value',s=>{online=s.val()===true;});
 })().catch(e=>{ready=null;throw explain(e);});
 return deadline(ready);
}

const STORE='draft-room-v7-session';
function saved(){try{return JSON.parse(sessionStorage.getItem(STORE)||'null');}catch{return null;}}
function store(value){try{sessionStorage.setItem(STORE,JSON.stringify(value));}catch{throw error('Room recovery requires browser session storage. Enable it and try again.');}}
function forget(){try{sessionStorage.removeItem(STORE);}catch{}}
function read(ref){return deadline(typeof ref.get==='function'?ref.get():ref.once('value'));}
function detach(ctx){clearTimeout(ctx?.cpuTimer);ctx?.unsub.forEach(f=>f());if(current===ctx)current=null;}
function watchGuest(ctx){listen(ctx,ctx.ref.child('state'),'value',s=>{const v=s.val();if(typeof v!=='string')return;try{ctx.state=stateOf(v,ctx.member);}catch(e){ctx.problem=e;}});listen(ctx,ctx.ref.child('members/'+uid),'value',s=>{const m=s.val();if(m?.status==='rejected')ctx.problem=error(m.reason||'You were removed from the room.',404);});}
function stateOf(raw,seat){const v=JSON.parse(raw);v.me=v.players.findIndex(p=>p.seat===seat);if(v.me<0)throw error('You are no longer in this room.',404);return v;}
function listen(ctx,ref,event,fn){const handler=s=>{if(current===ctx)fn(s);};ref.on(event,handler,e=>{if(current===ctx)ctx.problem=Object.assign(explain(e),{status:503});});ctx.unsub.push(()=>ref.off(event,handler));}
function enqueue(ctx,fn){const result=ctx.queue.then(()=>{if(current!==ctx)throw error('Room closed.',404);return fn();});ctx.queue=result.catch(e=>{console.warn('Room update:',e.message);});return result;}
async function publish(ctx,next,extra={}){store({role:'host',code:ctx.code,uid,room:ctx.room,pending:next});await deadline(ctx.ref.update({state:JSON.stringify(E.view(next,0)),accepting:next.phase==='lobby'&&next.players.length<next.settings.playerCount,...extra}));ctx.room=next;store({role:'host',code:ctx.code,uid,room:next});await window.DraftFeedback?.archive(next.ratingFeedback).catch(()=>{});scheduleCPU(ctx);}
function scheduleCPU(ctx){
 clearTimeout(ctx.cpuTimer);
 if(current!==ctx||ctx.role!=='host'||!E.cpuMove(ctx.room))return;
 const version=ctx.room.version,opening=ctx.room.openingCPU!=null;
 ctx.cpuTimer=setTimeout(()=>enqueue(ctx,async()=>{
  if(ctx.room.version!==version)return;
  if(!online){scheduleCPU(ctx);return;}
  const next=copyRoom(ctx.room),move=E.cpuMove(next);if(!move)return;
  E.action(next,move.i,move);await publish(ctx,next);
 }).catch(()=>{if(current===ctx)scheduleCPU(ctx);}),opening?750+Math.floor(Math.random()*950):(ctx.room.bid===0?1300:1500)+Math.floor(Math.random()*2300));
}
function copyRoom(r){return JSON.parse(JSON.stringify(r));}
function close(){forget();const c=current;current=null;if(!c)return;clearTimeout(c.cpuTimer);c.unsub.forEach(f=>f());if(c.room)E.rooms.delete(c.room.code);if(c.role==='host'){chatRef(c).remove().catch(()=>{}).then(()=>c.ref.remove()).then(()=>c.ref.onDisconnect().cancel()).catch(()=>{});}else if(c.member){c.ref.child('departures/'+uid).set(true).catch(()=>{});}}
function chatRef(ctx){return db.ref('draftRoomChatsV1/'+ctx.code);}
function chatStart(ctx){
 if(ctx.chatStarted||Date.now()<(ctx.chatRetry||0))return;ctx.chatStarted=true;
 const ref=chatRef(ctx),handler=s=>{if(current!==ctx)return;ctx.chatAvailable=true;ctx.chatMessages=Object.values(s.val()||{}).flatMap(x=>Object.values(x.messages||{})).sort((a,b)=>a.time-b.time).slice(-80);};
 ref.on('value',handler,()=>{ctx.chatAvailable=false;ctx.chatStarted=false;ctx.chatRetry=Date.now()+10000;});ctx.unsub.push(()=>ref.off('value',handler));
}
function chatState(ctx){chatStart(ctx);return {available:ctx.chatAvailable===true,messages:ctx.chatMessages||[]};}
async function sendChat(ctx,b){
 const message=String(b.text??'').trim().slice(0,240);if(!message)throw error('Enter a message.',400);
 const seat=ctx.role==='host'?ctx.room.players[0].seat:ctx.member;
 if(!seat)throw error('Join a room first.',403);
 const ref=chatRef(ctx).child(uid),time=Date.now()+serverOffset,token=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(16).padStart(2,'0')).join('');
 const result=await deadline(ref.transaction(old=>{
  if(old?.last&&time-old.last<1500)return;
  const messages={...(old?.messages||{})},slot=String(((old?.slot??-1)+1)%20);messages[slot]={id:token,seat,text:message,time};
  return {last:time,slot:Number(slot),messages};
 }));
 if(!result.committed)throw error('Wait a moment before sending another message.',400);
 return chatState(ctx);
}
async function offerHost(ctx,seat){
 if(ctx.room.phase!=='lobby')throw error('Transfer hosting in the lobby.',400);
 const target=[...ctx.members].find(([k,v])=>v===seat)?.[0];
 if(!target||!ctx.room.players.some(p=>p.seat===seat&&!p.cpu))throw error('Choose a connected human player.',400);
 const next=copyRoom(ctx.room);next.hostOffer=seat;next.version++;
 await publish(ctx,next,{handoff:{target,seat,accepted:false}});
}
async function cancelHost(ctx){
 const next=copyRoom(ctx.room);delete next.hostOffer;next.version++;
 await publish(ctx,next,{handoff:null});
}
async function completeHost(ctx,h){
 if(ctx.room.phase!=='lobby'||ctx.room.hostOffer!==h.seat||ctx.members.get(h.target)!==h.seat||!h.accepted)return;
 const next=E.reorderHost(copyRoom(ctx.room),h.seat);delete next.hostOffer;
 const oldSeat=ctx.room.players[0].seat,oldToken=ctx.room.players[0].token,code=ctx.code;
 // Only the new host reads this snapshot after the atomic ownership update.
 const snapshot=JSON.stringify(next);
 await deadline(ctx.ref.update({hostUid:h.target,state:JSON.stringify(E.view(next,0)),accepting:false,handoff:{target:h.target,seat:h.seat,accepted:true,snapshot},['members/'+uid]:{status:'accepted',seat:oldSeat}}));
 detach(ctx);const guest=context('guest',code);guest.member=oldSeat;guest.legacyToken=oldToken;guest.state=stateOf(JSON.stringify(E.view(next,0)),oldSeat);
 store({role:'guest',code,uid,seat:oldSeat});watchGuest(guest);
}
async function promote(ctx){
 // The target is still a member and can detect the public seat change. Only the new DB owner can read the snapshot.
 const remote=(await read(ctx.ref)).val();if(!remote||remote.hostUid!==uid||!remote.handoff?.snapshot)throw error('Waiting for host handoff. Retry in a moment.',409);
 const room=JSON.parse(remote.handoff.snapshot),code=ctx.code;if(room.players[0].seat!==ctx.member||room.phase!=='lobby')throw error('Invalid host handoff.',409);
 // Persist takeover before writing; retry/reload can recover the handoff if the network drops.
 store({role:'host',code,uid,room});detach(ctx);const host=context('host',code);host.room=room;
 for(const [key,m] of Object.entries(remote.members||{}))if(key!==uid&&m.status==='accepted'&&room.players.some(p=>p.seat===m.seat))host.members.set(key,m.seat);
 for(const [key,r] of Object.entries(remote.replies||{}))if(r.id)host.lastRequests.set(key,r.id);
 try{const next=await E.rematch(room,E.liveSettings({},room.categoryId));await publish(host,next,{handoff:null});attachHost(host);return E.view(next,0);}catch(e){host.problem=error('Host transfer needs recovery. Refresh to restore the new host session.',409);throw host.problem;}
}
function context(role,code){const ctx={role,code,ref:db.ref('draftRoomsV5/'+code),unsub:[],queue:Promise.resolve(),problem:null,members:new Map(),lastRequests:new Map()};current=ctx;return ctx;}
function waitValue(ctx,ref,predicate,ms=25000){return new Promise((resolve,reject)=>{let done=false,t;const finish=(e,v)=>{if(done)return;done=true;clearTimeout(t);ref.off('value',handler);e?reject(e):resolve(v);};const handler=s=>{if(current!==ctx)return finish(error('Room closed.',404));const v=s.val();try{if(predicate(v))finish(null,v);}catch(e){finish(e);}};t=setTimeout(()=>finish(error('Host did not respond. Keep the host tab open and check room capacity.')),ms);ref.on('value',handler,e=>finish(explain(e)));});}
async function removeMember(ctx,seat){
 const i=ctx.room.players.findIndex(p=>p.seat===seat);
 if(i<=0)throw error('Player not found.',400);
 if(ctx.room.phase!=='lobby')throw error('Remove players in the lobby before the next game.',400);
 const key=[...ctx.members].find(([k,v])=>v===seat)?.[0];
 const next=copyRoom(ctx.room);E.remove(next,i);
 if(ctx.room.players[i].cpu){await publish(ctx,next);return;}
 if(!key)throw error('Player not found.',400);
 await publish(ctx,next,{['members/'+key]:{status:'rejected',reason:'You left or were removed from the room.'},['requests/'+key]:null,['replies/'+key]:null,['departures/'+key]:null,['joins/'+key]:null});
 ctx.members.delete(key);ctx.lastRequests.delete(key);chatRef(ctx).child(key).remove().catch(()=>{});
}
// Trades use authenticated request legs with a shared nonce and revision.
// Equal-count swaps are atomic: neither roster changes until both players consent.
function guestTradeBids(state,b){
 if(b.action==='tradeOffer'){
  const give=Array.isArray(b.give)?b.give:[b.give],want=Array.isArray(b.want)?b.want:[b.want];
  if(give.length!==want.length||give.length<1||give.length>2)throw error('Choose equal numbers of picks.',400);
  return [...give,...want].map(index=>({action:'bid',round:index+1,amount:give.length}));
 }
 const offer=state.tradeOffer;
 if(!offer||b.offerId!==offer.id)throw error('That offer is no longer active.',400);
 return [{action:b.action==='tradeAccept'?'bid':'pass',round:offer.give[0]+1,amount:0}];
}
function receiveTradeBid(ctx,room,i,req){
 const revision=parseInt(req.id.slice(8,16),16);
 if(revision!==room.version)throw error('Trading changed. Review the current offer.',400);
 const index=req.round-1;
 if(!Number.isInteger(index)||index<0||index>=room.deck.length||!Number.isInteger(req.amount)||req.amount<0||req.amount>2)throw error('Invalid trade request.',400);
 const offer=room.tradeOffer;
 if(offer){
  if(index!==offer.give[0]||req.amount!==0)throw error('That offer changed.',400);
  if(req.action!=='pass'&&req.action!=='bid')throw error('Invalid trade response.',400);
  E.action(room,i,{action:req.action==='bid'?'tradeAccept':i===offer.from?'tradeCancel':'tradeDecline',offerId:offer.id});return;
 }
 if(req.action!=='bid'||req.amount===0)throw error('There is no active offer.',400);
 const owner=room.players.findIndex(p=>p.roster.some(x=>x.index===index)),n=parseInt(req.id.slice(30,32),16),count=req.amount,key=req.id.slice(16,30);
 if(owner<0||n>=count*2||(n<count?owner!==i:owner===i))throw error('Choose a drafted pick from the correct roster.',400);
 ctx.tradeListings ||= new Map();
 if(n===0)ctx.tradeListings.set(i,{key,version:revision,count,indices:[],to:null});
 const listing=ctx.tradeListings.get(i);
 if(!listing||listing.key!==key||listing.version!==revision||listing.count!==count||listing.indices.length!==n||listing.indices.includes(index))throw error('Submit the complete offer again.',400);
 if(n>=count){if(listing.to!==null&&listing.to!==owner)throw error('Choose one trading partner.',400);listing.to=owner;}
 listing.indices.push(index);
 if(listing.indices.length===count*2){ctx.tradeListings.delete(i);E.action(room,i,{action:'tradeOffer',give:listing.indices.slice(0,count),to:listing.to,want:listing.indices.slice(count)});}
}
async function submitGuest(ctx,request,id){
 await deadline(ctx.ref.child('requests/'+uid).set({id,...request}));
 const reply=await waitValue(ctx,ctx.ref.child('replies/'+uid),v=>v?.id===id);
 if(reply.error)throw error(reply.error,400);
}

function attachHost(ctx){
 listen(ctx,ctx.ref.child('handoff'),'value',snap=>{const h=snap.val();if(h?.accepted&&h.target!==uid)enqueue(ctx,()=>completeHost(ctx,h)).catch(()=>{});});

 listen(ctx,ctx.ref.child('joins'),'child_added',snap=>{
   const key=snap.key,g=snap.val();
   enqueue(ctx,async()=>{
     if(ctx.room.hostOffer){await deadline(ctx.ref.update({['members/'+key]:{status:'rejected',reason:'Host transfer in progress. Try joining again shortly.'},['joins/'+key]:null}));return;}
     if(ctx.members.has(key)){await ctx.ref.child('joins/'+key).remove();return;}
     const next=copyRoom(ctx.room);
     try{E.join(next,g.name);const seat=next.players.at(-1).seat;
       await publish(ctx,next,{['members/'+key]:{status:'accepted',seat},['joins/'+key]:null,['departures/'+key]:null});ctx.members.set(key,seat);
     }catch(e){await deadline(ctx.ref.update({['members/'+key]:{status:'rejected',reason:e.message.slice(0,250)},['joins/'+key]:null}));}
   }).catch(()=>{});
 });
 listen(ctx,ctx.ref.child('requests'),'child_added',snap=>{
   const key=snap.key,req=snap.val();
   enqueue(ctx,async()=>{
     const seat=ctx.members.get(key),i=ctx.room.players.findIndex(p=>p.seat===seat);
     if(i<=0){await ctx.ref.child('requests/'+key).remove();return;}
     if(ctx.lastRequests.get(key)===req.id){await ctx.ref.child('requests/'+key).remove();return;}
     const next=copyRoom(ctx.room);let message='';
     try{if(req.id.slice(0,8)!==next.commitment.slice(0,8))throw error('This request belongs to an earlier draft.',400);if(req.id.slice(8,16)==='facade01'&&req.action==='bid')E.action(next,i,{action:'tactic',round:req.round,amount:(req.amount-1)%4,stage:Math.floor((req.amount-1)/4)});else if(req.id.slice(8,16)==='facade05'&&req.action==='bid')E.action(next,i,{action:'tactic',round:req.round,amount:(req.amount-1)%4,stage:Math.floor((req.amount-1)/4),formation:req.id.slice(16,19)==='fff'?undefined:Array.from(req.id.slice(16,19),x=>parseInt(x,16)-1),order:parseInt(req.id[19],16)});else if(req.id.slice(8,16)==='facade03'&&req.action==='bid')E.action(next,i,{action:'tactic',round:req.round,amount:(req.amount-1)%4,stage:Math.floor((req.amount-1)/4),formation:Array.from(req.id.slice(16,19),x=>parseInt(x,16)-1)});else if(req.id.slice(8,16)==='facade04'&&req.action==='bid')E.action(next,i,{action:'compareRating',round:req.round,amount:req.amount});else if(req.id.slice(8,16)==='facade02'&&req.action==='bid')E.action(next,i,{action:'ratingFlag',round:req.round,amount:req.amount});else if(next.phase==='trade')receiveTradeBid(ctx,next,i,req);else E.action(next,i,{action:req.action,round:req.round,amount:req.amount});}catch(e){message=e.message;}
     await publish(ctx,message?ctx.room:next,{['requests/'+key]:null,['replies/'+key]:{id:req.id,error:message.slice(0,500)}});
     ctx.lastRequests.set(key,req.id);
   }).catch(()=>{});
 });
 listen(ctx,ctx.ref.child('departures'),'child_added',snap=>{
   const key=snap.key;enqueue(ctx,async()=>{
     if(ctx.room.phase==='lobby'&&ctx.members.has(key)){if(ctx.room.hostOffer)await cancelHost(ctx);await removeMember(ctx,ctx.members.get(key));}
     else await ctx.ref.child('departures/'+key).remove();
   }).catch(()=>{});
 });
}
async function resume(){
 let info=saved();if(!info)return null;
 await init();if(info.uid!==uid)throw error('Saved sign-in does not match. Retry restoring the room.',409);
 detach(current);let ctx=context(info.role,info.code);
 if(info.role==='host'){
  try{await read(ctx.ref);}catch(e){const member=(await read(ctx.ref.child('members/'+uid))).val();if(member?.status!=='accepted')throw e;info={role:'guest',code:info.code,uid,seat:member.seat};detach(ctx);ctx=context('guest',info.code);store(info);}
 }
 try{
  if(info.role==='host'){
   const remote=(await read(ctx.ref)).val();
   if(!remote||remote.hostUid!==uid||remote.expires<=Date.now())throw error('Room expired or was closed.',404);
   const state=JSON.parse(remote.state),same=r=>r&&r.version===state.version&&r.commitment===state.commitment;
   const room=same(info.pending)?info.pending:same(info.room)?info.room:null;
   if(!room)throw error('Saved host state does not match the room. Do not start a new game until you have checked the room.',409);
   ctx.room=room;E.rooms.set(room.code,room);
   for(const [key,m] of Object.entries(remote.members||{}))if(key!==uid&&m.status==='accepted'&&room.players.some(p=>p.seat===m.seat))ctx.members.set(key,m.seat);
   for(const [key,r] of Object.entries(remote.replies||{}))if(r.id)ctx.lastRequests.set(key,r.id);
   store({role:'host',code:ctx.code,uid,room});if(remote.handoff?.snapshot&&remote.handoff.target===uid){ctx.member=room.players[0].seat;return {token:uid,state:await promote(ctx)};}attachHost(ctx);await window.DraftFeedback?.archive(room.ratingFeedback).catch(()=>{});scheduleCPU(ctx);
   return {token:uid,state:E.view(room,0)};
  }
  const member=(await read(ctx.ref.child('members/'+uid))).val();
  if(member?.status==='rejected')throw error(member.reason||'You were removed from the room.',404);
  if(member?.status!=='accepted')throw error('Waiting for the host to restore your seat. Retry restoring.',503);
  ctx.member=member.seat;
  const raw=(await read(ctx.ref.child('state'))).val();
  if(typeof raw!=='string')throw error('Room state is not available yet. Retry restoring.',503);
  ctx.state=stateOf(raw,ctx.member);if(ctx.state.me===0)return {token:uid,state:await promote(ctx)};watchGuest(ctx);
  store({role:'guest',code:ctx.code,uid,seat:ctx.member});
  return {token:uid,state:ctx.state};
 }catch(e){detach(ctx);throw explain(e);}
}
async function api(endpoint,b){
 if(endpoint==='categories')return E.categories();
 try{
   if(endpoint==='create'||endpoint==='join'){
     close();await init();
     if(endpoint==='create'){
       const room=await E.create(E.liveSettings(b)),ctx=context('host',room.code);ctx.room=room;
       try{
         store({role:'host',code:ctx.code,uid,room});
         await deadline(ctx.ref.set({hostUid:uid,expires:Date.now()+21600000,accepting:room.players.length<room.settings.playerCount,state:JSON.stringify(E.view(room,0))}));
         await chatRef(ctx).remove().catch(()=>{});attachHost(ctx);return {token:uid,state:E.view(room,0)};
       }catch(e){current=null;E.rooms.delete(room.code);forget();throw e;}
     }
     const code=E.clean(b.code).toUpperCase(),name=E.clean(b.name);
     if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code)||!name)throw error('Enter a valid room code and display name.',400);
     const ctx=context('guest',code);
     store({role:'guest',code,uid});
     try{await deadline(ctx.ref.child('joins/'+uid).set({name}));}
     catch(e){close();if(String(e.code||e.message).toLowerCase().includes('permission'))throw error('Room not found, closed, full, or the new Firebase rules are not published.',403);throw e;}
     try{
       const member=await waitValue(ctx,ctx.ref.child('members/'+uid),v=>v?.status==='accepted'||v?.status==='rejected');
       if(member.status!=='accepted')throw error(member.reason||'Room is full.',400);
       ctx.member=member.seat;
       const raw=await waitValue(ctx,ctx.ref.child('state'),v=>typeof v==='string'&&JSON.parse(v).players.some(p=>p.seat===ctx.member));
       ctx.state=stateOf(raw,ctx.member);
       store({role:'guest',code:ctx.code,uid,seat:ctx.member});watchGuest(ctx);
       return {token:uid,state:ctx.state};
     }catch(e){close();throw e;}
   }
   const ctx=current;if(!ctx||ctx.code!==b.code)throw error('Room closed. Create a new room.',404);
   if(ctx.problem)throw ctx.problem;
   if(!online)throw error('Firebase is reconnecting. Check your internet connection.');
   if(endpoint==='chat'||endpoint==='sendChat'){if(b.token!==uid&&b.token!==ctx.room?.players[0]?.token&&b.token!==ctx.legacyToken)throw error('Invalid session.',403);return endpoint==='chat'?chatState(ctx):await sendChat(ctx,b);}
   if(ctx.role==='host'){
     if(b.token!==uid&&b.token!==ctx.room.players[0].token)throw error('Invalid session.',403);
     if(endpoint==='state'){window.DraftFeedback?.flush();return E.view(ctx.room,0);}
     if(endpoint==='action')return enqueue(ctx,async()=>{let next=copyRoom(ctx.room);if(b.action==='offerHost'){await offerHost(ctx,b.seat);return E.view(ctx.room,0);}if(b.action==='cancelHost'){await cancelHost(ctx);return E.view(ctx.room,0);}if(next.hostOffer)throw error('Finish or cancel the host transfer first.',400);if(b.action==='rematch'||b.action==='playAgain'){if(b.action==='playAgain'&&next.phase!=='finished')throw error('Finish the current draft first.',400);next=await E.rematch(next,E.liveSettings(b.action==='playAgain'?{replay:true}:b,next.categoryId));await publish(ctx,next,{expires:Date.now()+21600000});}else if(b.action==='remove'){await removeMember(ctx,b.seat);next=ctx.room;}else{if(b.action==='start'&&next.phase==='lobby'&&(next.hostRefresh||!next.settings.interactive&&['marvel','superpowers'].includes(next.categoryId)&&next.settings.finale!=='standard'||next.categoryId!=='custom'&&!next.settings.alpha))next=await E.rematch(next,E.liveSettings({},next.categoryId));E.action(next,0,b);await publish(ctx,next);}return E.view(next,0);});
   }else{
     if(b.token!==uid&&b.token!==ctx.legacyToken)throw error('Invalid session.',403);
     if(ctx.state?.me===0)return await promote(ctx);
     if(endpoint==='state')return ctx.state;
     if(endpoint==='action'){
       if(b.action==='acceptHost'){if(ctx.state.hostOffer!==ctx.member)throw error('No host transfer offer.',400);await deadline(ctx.ref.child('handoff/accepted').set(true));return ctx.state;}
       if(['tactic','ratingFlag','compareRating'].includes(b.action)){
        const formation=b.action==='tactic'&&Array.isArray(b.formation)&&b.formation.length===3&&b.formation.every(x=>Number.isInteger(x)&&x>=-1&&x<=9)?b.formation.map(x=>(x+1).toString(16)).join(''):'';
        const immersive=b.action==='tactic'&&Number.isInteger(b.order)&&b.order>=0&&b.order<=3;const packed=immersive?(formation||'fff')+b.order.toString(16):formation;const prefix=b.action==='tactic'?(immersive?'facade05':formation?'facade03':'facade01'):b.action==='compareRating'?'facade04':'facade02';
        const id=ctx.state.commitment.slice(0,8)+prefix+packed+Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('').slice(packed.length);
        await submitGuest(ctx,{action:'bid',round:b.round,amount:b.action==='tactic'?b.amount+1+4*(b.stage||0):b.amount},id);
       }else if(ctx.state.phase==='trade'){
        const requests=guestTradeBids(ctx.state,b),nonce=Array.from(crypto.getRandomValues(new Uint8Array(7)),v=>v.toString(16).padStart(2,'0')).join('');
        const prefix=ctx.state.commitment.slice(0,8)+ctx.state.version.toString(16).padStart(8,'0')+nonce;
        for(let n=0;n<requests.length;n++)await submitGuest(ctx,requests[n],prefix+n.toString(16).padStart(2,'0'));
       }else{
        const id=ctx.state.commitment.slice(0,8)+Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('');
        await submitGuest(ctx,{action:b.action,round:b.round,amount:b.amount??0},id);
       }
       const snapshot=await deadline(ctx.ref.child('state').once('value'));ctx.state=stateOf(snapshot.val(),ctx.member);return ctx.state;
     }
   }
   throw error('Unknown action.',400);
 }catch(e){throw explain(e);}
}
return {api,close,resume,hasSaved:()=>!!saved(),savedCode:()=>saved()?.code||'',forget};
})();


