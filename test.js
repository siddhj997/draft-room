const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const crypto=require('node:crypto');
const port=Number(process.env.TEST_PORT)||31997;
const child=spawn(process.execPath,['server.js'],{cwd:__dirname,env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','inherit']});
const base='http://127.0.0.1:'+port;
async function api(p,b,status=200){const res=await fetch(base+'/api/'+p,b===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});const d=await res.json();assert.equal(res.status,status,JSON.stringify(d));return d;}
(async()=>{try{
 await new Promise((resolve,reject)=>{let t=setTimeout(()=>reject(Error('Server startup timeout')),5000);child.stdout.once('data',()=>{clearTimeout(t);resolve()});child.once('error',reject)});
 const categories=await api('categories');assert.equal(categories.length,6);
 const a=await api('create',{name:'Player A',category:'movies'},201);const code=a.state.code;
 const b=await api('join',{name:'Player B',code});const A={code,token:a.token},B={code,token:b.token};
 const act=(p,action,round,extra={},status=200)=>api('action',{...p,action,round,...extra},status);
 await api('join',{name:'Third',code},400);await api('state',{code,token:'bad'},403);await act(B,'start',1,{},400);
 let s=await act(A,'start',1);assert.equal(s.phase,'auction');assert.equal(s.secret,undefined);assert.equal(s.results,undefined);assert.equal(s.item.scores,undefined);
 await act(A,'bid',1,{amount:21},400);s=await act(A,'bid',1,{amount:3});assert.equal(s.leader,0);s=await act(B,'bid',1,{amount:4});assert.equal(s.leader,1);await act(A,'bid',1,{amount:4},400);s=await act(A,'pass',1);assert.equal(s.players[1].budget,16);assert.equal(s.players[0].budget,20);
 s=await act(B,'next',1);assert.equal(s.round,2);await act(A,'next',1,{},400);await act(A,'pass',2);s=await act(B,'pass',2);assert.equal(s.phase,'result');assert.equal(s.history[1].price,0);
 while(s.round<10){s=await act(A,'next',s.round);if(s.phase==='auction'){s=await act(A,'bid',s.round,{amount:1});if(s.phase==='auction')s=await act(B,'pass',s.round);}assert.equal(s.phase,'result');assert.equal(s.secret,undefined);}
 s=await act(B,'next',10);assert.equal(s.phase,'finished');assert.equal(s.players[0].roster.length,5);assert.equal(s.players[1].roster.length,5);assert.equal(s.history.length,10);assert.ok(s.history.some(x=>x.reason==='Automatic allocation'));assert.equal(new Set(s.history.map(x=>x.name)).size,10);
 assert.equal(crypto.createHash('sha256').update(s.secret).digest('hex'),a.state.commitment);
 for(let i=0;i<2;i++){const r=s.results[i];assert.equal(r.totals.reduce((a,b)=>a+b,0),r.score);assert.equal(r.items.reduce((a,b)=>a+b.total,0),r.score);assert.equal(20-s.players[i].budget,r.items.reduce((a,b)=>a+b.price,0));}
 const c=await api('create',{name:'Custom Host',category:'custom',label:'Test',criteria:['A','B','C','D','E'],items:Array.from({length:10},(_,i)=>['Item '+i,'Description',80,90,100,70,60])},201);assert.equal(c.state.category,'Test');
 await api('create',{name:'Bad custom',category:'custom',label:'Test',criteria:['A','B','C','D','E'],items:[]},400);
 assert.equal((await fetch(base+'/')).status,200);assert.equal((await fetch(base+'/pools.js')).status,404);console.log('PASS: full two-player draft, secret ratings, budget validation, coin flip, auto-allocation, totals, hash, custom pool and static routes.');
 }catch(e){console.error(e);process.exitCode=1;}finally{child.kill();}})();
