'use strict';
window.DraftNetwork=(()=>{
const config={"apiKey":"AIzaSyBy7NEAGbeNsrSFM-OraOA2GWQnnmiJgII","authDomain":"draft-room-5da80.firebaseapp.com","databaseURL":"https://draft-room-5da80-default-rtdb.firebaseio.com","projectId":"draft-room-5da80","storageBucket":"draft-room-5da80.firebasestorage.app","messagingSenderId":"743860260649","appId":"1:743860260649:web:8e2eed9263f307e43af138"};

const E=window.DraftEngine;
let db,uid,ready,online=false,current=null;
const error=(message,status=503)=>Object.assign(new Error(message),{status});
function explain(e){if(e.status)return e;const code=String(e.code||'').toLowerCase(),message=String(e.message||'');if(code.includes('operation-not-allowed'))return error('Enable Anonymous sign-in in Firebase Authentication.');if(code.includes('permission')||message.includes('PERMISSION_DENIED'))return error('Firebase denied access. Check the room code and published Realtime Database rules.',403);return error(message||'Firebase connection failed.');}
function deadline(p,ms=20000){let t;return Promise.race([p,new Promise((_,reject)=>{t=setTimeout(()=>reject(error('Firebase connection timed out. Refresh and try again.')),ms)})]).finally(()=>clearTimeout(t));}
async function init(){
 if(!ready)ready=(async()=>{
   if(!window.firebase)throw error('Firebase SDK did not load. Refresh this page.');
   if(!firebase.apps.length)firebase.initializeApp(config);
   const a=firebase.auth();
   await a.setPersistence(firebase.auth.Auth.Persistence.NONE);
   const result=await a.signInAnonymously();
   uid=result.user.uid;db=firebase.database();
   db.ref('.info/connected').on('value',s=>{online=s.val()===true;});
 })().catch(e=>{ready=null;throw explain(e);});
 return deadline(ready);
}
function stateOf(s,i){const v=JSON.parse(s);v.me=i;return v;}
function listen(ctx,ref,fn){const handler=s=>{if(current===ctx)fn(s.val());};ref.on('value',handler,e=>{if(current===ctx)ctx.problem=explain(e);});ctx.unsub.push(()=>ref.off('value',handler));}
function enqueue(ctx,fn){const result=ctx.queue.then(()=>{if(current!==ctx)throw error('Room closed.',404);return fn();});ctx.queue=result.catch(e=>{console.warn('Room update:',e.message);});return result;}
async function publish(ctx,next,extra={}){await deadline(ctx.ref.update({state:JSON.stringify(E.view(next,0)),...extra}));ctx.room=next;}
function copyRoom(r){return JSON.parse(JSON.stringify(r));}
function close(){const c=current;current=null;if(!c)return;c.unsub.forEach(f=>f());if(c.room)E.rooms.delete(c.room.code);if(c.role==='host'){c.ref.remove().then(()=>c.ref.onDisconnect().cancel()).catch(()=>{});}}
function context(role,code){const ctx={role,code,ref:db.ref('draftRoomsV3/'+code),unsub:[],queue:Promise.resolve(),problem:null};current=ctx;return ctx;}
function waitValue(ctx,ref,predicate,ms=25000){return new Promise((resolve,reject)=>{let done=false,t;const finish=(e,v)=>{if(done)return;done=true;clearTimeout(t);ref.off('value',handler);e?reject(e):resolve(v);};const handler=s=>{if(current!==ctx)return finish(error('Room closed.',404));const v=s.val();if(predicate(v))finish(null,v);};t=setTimeout(()=>finish(error('Host did not respond. Keep the host tab open and try a fresh room.')),ms);ref.on('value',handler,e=>finish(explain(e)));});}
function attachHost(ctx){
 listen(ctx,ctx.ref.child('guest'),g=>{
   if(!g||ctx.room.players.length!==1)return;
   enqueue(ctx,async()=>{if(ctx.room.players.length!==1)return;const next=copyRoom(ctx.room);next.players.push(E.player(E.clean(g.name)));next.version++;await publish(ctx,next);}).catch(()=>{});
 });
 listen(ctx,ctx.ref.child('request'),req=>{
   if(!req||typeof req.id!=='string')return;
   enqueue(ctx,async()=>{
     const next=copyRoom(ctx.room);
     // Duplicate events cannot apply an action twice.
     if(ctx.lastRequest===req.id)return;
     let message=null;
     try{if(req.id.slice(0,8)!==next.commitment.slice(0,8))throw error('This request belongs to an earlier draft.',400);E.action(next,1,{action:req.action,round:req.round,amount:req.amount});}catch(e){message=e.message;}
     const result=message?ctx.room:next;
     await publish(ctx,result,{request:null,reply:{id:req.id,error:message||''}});
     ctx.lastRequest=req.id;
   }).catch(()=>{});
 });
}
async function api(endpoint,b){
 if(endpoint==='categories')return E.categories();
 try{
   if(endpoint==='create'||endpoint==='join'){
     close();await init();
     if(endpoint==='create'){
       const room=await E.create(b),ctx=context('host',room.code);ctx.room=room;
       try{
         await deadline(ctx.ref.set({hostUid:uid,expires:Date.now()+21600000,state:JSON.stringify(E.view(room,0))}));
         await deadline(ctx.ref.onDisconnect().remove());
         attachHost(ctx);
         return {token:room.players[0].token,state:E.view(room,0)};
       }catch(e){current=null;E.rooms.delete(room.code);throw e;}
     }
     const code=E.clean(b.code).toUpperCase(),name=E.clean(b.name);
     if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code)||!name)throw error('Enter a valid room code and display name.',400);
     const ctx=context('guest',code);
     try{await deadline(ctx.ref.child('guest').set({uid,name}));}
     catch(e){close();if(String(e.code||e.message).toLowerCase().includes('permission'))throw error('Room not found, already full, or Firebase rules have not been published. Create a fresh room.',403);throw e;}
     try{
       const raw=await waitValue(ctx,ctx.ref.child('state'),v=>typeof v==='string'&&JSON.parse(v).players.length===2);
       ctx.state=stateOf(raw,1);
       listen(ctx,ctx.ref.child('state'),v=>{if(v===null){ctx.problem=error('Host closed the room.',404);return;}ctx.state=stateOf(v,1);});
       return {token:uid,state:ctx.state};
     }catch(e){close();throw e;}
   }
   const ctx=current;if(!ctx||ctx.code!==b.code)throw error('Room closed. Create a new room.',404);
   if(ctx.problem)throw ctx.problem;
   if(!online)throw error('Firebase is reconnecting. Check your internet connection.');
   if(ctx.role==='host'){
     if(b.token!==ctx.room.players[0].token)throw error('Invalid session.',403);
     if(endpoint==='state')return E.view(ctx.room,0);
     if(endpoint==='action')return enqueue(ctx,async()=>{let next=copyRoom(ctx.room);if(b.action==='rematch'){next=await E.rematch(next,b);await publish(ctx,next,{expires:Date.now()+21600000});}else{E.action(next,0,b);await publish(ctx,next);}return E.view(next,0);});
   }else{
     if(b.token!==uid)throw error('Invalid session.',403);
     if(endpoint==='state')return ctx.state;
     if(endpoint==='action'){
       const id=ctx.state.commitment.slice(0,8)+Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('');
       await deadline(ctx.ref.child('request').set({id,action:b.action,round:b.round,amount:b.amount??0}));
       const reply=await waitValue(ctx,ctx.ref.child('reply'),v=>v?.id===id);
       if(reply.error)throw error(reply.error,400);
       // Read the committed state after the host has acknowledged the action.
       const snapshot=await deadline(ctx.ref.child('state').once('value'));ctx.state=stateOf(snapshot.val(),1);return ctx.state;
     }
   }
   throw error('Unknown action.',400);
 }catch(e){throw explain(e);}
}
return {api,close};
})();
