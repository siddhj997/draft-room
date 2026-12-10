'use strict';
// In-memory Firebase transport fixture; validates the client handoff and chat state machine.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),crypto=require('node:crypto').webcrypto;
const files=['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','mystery-hints','alpha-scores','engine','network'];
const scripts=files.map(f=>fs.readFileSync(require.resolve('../docs/'+f),'utf8'));
const data={},listeners=[];const copy=v=>v===undefined?null:JSON.parse(JSON.stringify(v));
function lookup(path,root=data){return path.split('/').filter(Boolean).reduce((o,k)=>o?.[k],root);}
function write(path,value){const parts=path.split('/').filter(Boolean),k=parts.pop();let obj=data;for(const p of parts)obj=obj[p]??={};if(value===null)delete obj[k];else obj[k]=copy(value);}
const snap=(v,key)=>({key,val:()=>copy(v)});
function dispatch(before){for(const l of listeners.slice()){const a=lookup(l.path,before),b=lookup(l.path);if(l.event==='value'&&JSON.stringify(a)!==JSON.stringify(b))queueMicrotask(()=>{if(listeners.includes(l))l.fn(snap(b,l.path.split('/').at(-1)));});if(l.event==='child_added')for(const [k,v] of Object.entries(b||{}))if(!a||!(k in a))queueMicrotask(()=>{if(listeners.includes(l))l.fn(snap(v,k));});}}
function ref(path,user){
 const read=()=>{if(path.startsWith('draftRoomsV5/')&&path.split('/').length===2){const r=lookup(path);if(r&&r.hostUid!==user)throw Error('Permission denied');}return lookup(path);};
 return {child:k=>ref(path+'/'+k,user),on(event,fn){const l={path,event,fn};listeners.push(l);queueMicrotask(()=>{if(!listeners.includes(l))return;if(event==='value')fn(snap(path==='.info/connected'?true:lookup(path),path.split('/').at(-1)));else for(const [k,v] of Object.entries(lookup(path)||{}))fn(snap(v,k));});},off(event,fn){const i=listeners.findIndex(l=>l.path===path&&l.event===event&&l.fn===fn);if(i>=0)listeners.splice(i,1);},async get(){return snap(read());},async once(){return snap(read());},async set(v){const before=copy(data);write(path,v);dispatch(before);},async update(v){const before=copy(data);for(const [k,val] of Object.entries(v))write(path+'/'+k,val);dispatch(before);},async remove(){return this.set(null);},async transaction(fn){const next=fn(copy(lookup(path)));if(next===undefined)return {committed:false};await this.set(next);return {committed:true};},onDisconnect(){return {cancel:async()=>{}};}};
}
function client(uid){
 const storage=new Map(),auth=()=>({onAuthStateChanged(fn){queueMicrotask(()=>fn({uid}));return ()=>{};},setPersistence:async()=>{}});auth.Auth={Persistence:{SESSION:'session'}};
 const ctx=vm.createContext({console,crypto,TextEncoder,TextDecoder,setTimeout,clearTimeout,queueMicrotask,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},firebase:{apps:[{}],auth,database:()=>({ref:path=>ref(path,uid)})}});ctx.window=ctx;
 for(const s of scripts)vm.runInContext(s,ctx);
 return ctx.DraftNetwork;
}
const delay=()=>new Promise(r=>setTimeout(r,10));
(async()=>{
 const H=client('host'),G=client('guest');
 const h=await H.api('create',{name:'Host',category:'movies',playerCount:2,picks:2,credits:20}),ha={code:h.state.code,token:h.token};
 const g=await G.api('join',{name:'Guest',code:h.state.code}),ga={code:g.state.code,token:g.token};await delay();
 const hostSeat=h.state.players[0].seat,guestSeat=g.state.players[g.state.me].seat;
 await H.api('chat',ha);await G.api('chat',ga);await delay();
 await H.api('sendChat',{...ha,text:'Hello from the host'});await G.api('sendChat',{...ga,text:'Hello from the guest'});await delay();
 assert.equal((await H.api('chat',ha)).messages.length,2);await G.api('chat',ga);await delay();assert.equal((await G.api('chat',ga)).messages.length,2);
 await assert.rejects(H.api('sendChat',{...ha,text:'spam'}),/Wait a moment/);
 const offered=await H.api('action',{...ha,action:'offerHost',seat:guestSeat});assert.equal(offered.hostOffer,guestSeat);await delay();
 await G.api('action',{...ga,action:'acceptHost'});await delay();
 const next=await G.api('state',ga);await delay();const former=await H.api('state',ha);
 assert.equal(next.me,0);assert.equal(former.me,1);assert.equal(next.players[0].seat,guestSeat);assert.equal(next.players[1].seat,hostSeat);assert.equal(next.game,h.state.game);assert.notEqual(next.commitment,h.state.commitment);
 assert.equal(lookup('draftRoomsV5/'+h.state.code).hostUid,'guest');
 const started=await G.api('action',{...ga,action:'start'});assert.equal(started.phase,'auction');
 const old=await H.api('state',ha);assert.equal(old.me,1);assert.equal(old.phase,'auction');
 await H.api('action',{...ha,action:'bid',round:old.round,amount:1});await delay();assert.equal((await G.api('state',ga)).leader,1);
 await G.api('chat',ga);await delay();assert.equal((await G.api('chat',ga)).messages.length,2);
 // Finish the auction, compare from the guest, then use a formation in a combat rematch.
 const complete=async()=>{for(let i=0;i<100;i++){const s=await G.api('state',ga);if(!['auction','result'].includes(s.phase))return s;if(s.phase==='result')await G.api('action',{...ga,action:'next',round:s.round});else{const j=s.players.findIndex((_,j)=>!s.passed[j]&&s.leader!==j),a=j===0?ga:ha,client=j===0?G:H;await client.api('action',{...a,action:s.bid===0&&s.players[j].budget?'bid':'pass',round:s.round,amount:1});}await delay();}throw Error('auction did not finish');};
 await complete();while((await G.api('state',ga)).reveal)await G.api('action',{...ga,action:'reveal'});await delay();
 await H.api('action',{...ha,action:'compareRating',round:1,amount:2});await delay();
 assert.equal((await G.api('state',ga)).feedback.length,2);
 await G.api('action',{...ga,action:'rematch',category:'marvel',playerCount:2,picks:2,credits:20,enhanced:true});await delay();
 await G.api('action',{...ga,action:'start'});const stage=await complete();assert.equal(stage.phase,'tactics');
 await H.api('action',{...ha,action:'tactic',round:stage.round,amount:3,stage:0,formation:[1,0,-1]});await delay();
 await G.api('action',{...ga,action:'tactic',round:stage.round,amount:0,stage:0,formation:[0,1,-1]});await delay();
 let v=await G.api('state',ga);while(v.phase==='tactics'){await H.api('action',{...ha,action:'tactic',round:v.round,amount:1,stage:v.tactics.stage});await delay();await G.api('action',{...ga,action:'tactic',round:v.round,amount:2,stage:v.tactics.stage});await delay();v=await G.api('state',ga);}
 while(v.reveal){v=await G.api('action',{...ga,action:'reveal'});}
 assert.deepEqual(copy(v.formations[1]),[1,0,-1]);
 await G.api('action',{...ga,action:'rematch',category:'marvel',enhanced:false,immersive:true,cinematic:false});await delay();await G.api('action',{...ga,action:'start'});v=await complete();assert(v.settings.immersive);
 while(v.phase==='tactics'){const stage=v.tactics.stage;await H.api('action',{...ha,action:'tactic',round:v.round,amount:1,stage,order:2,...(stage===0?{formation:[1,0,-1]}:{})});await delay();await G.api('action',{...ga,action:'tactic',round:v.round,amount:2,stage,order:3,...(stage===0?{formation:[0,1,-1]}:{})});await delay();v=await G.api('state',ga);}
 while(v.reveal)v=await G.api('action',{...ga,action:'reveal'});
 assert.deepEqual(copy(v.formations[1]),[1,0,-1]);assert(v.orderHistory.every(a=>a[0]===3&&a[1]===2));assert.equal(v.objectives.length,2);

 G.close();H.close();console.log('PASS: two independent browser clients, room-only chat transport, flood limit, consensual host transfer, re-sealed deck, preserved player seats, former host bidding as guest');
})().catch(e=>{console.error(e);process.exitCode=1});
