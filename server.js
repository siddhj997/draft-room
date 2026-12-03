const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const pools=require('./pools');
const rooms=new Map();
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const sum=a=>a.reduce((x,y)=>x+y,0);
const fail=(msg,status=400)=>{const e=new Error(msg);e.status=status;throw e};
const clean=(s,n=24)=>String(s??'').trim().slice(0,n);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
function player(name){return {name,token:crypto.randomBytes(24).toString('hex'),budget:20,roster:[]};}
function code(){let c;do{c=Array.from({length:6},()=> 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[crypto.randomInt(32)]).join('')}while(rooms.has(c));return c;}
function create(b){
  if(rooms.size>=500)fail('Too many active rooms. Try again later.',503);
  const name=clean(b.name);if(!name)fail('Enter a player name.');
  let pool=pools[b.category];
  if(b.category==='custom'){
    const label=clean(b.label,50),criteria=b.criteria;
    if(!label||!Array.isArray(criteria)||criteria.length!==5||criteria.some(x=>typeof x!=='string'||!clean(x,25)))fail('Provide a category and five criteria.');
    if(!Array.isArray(b.items)||b.items.length<10||b.items.length>50)fail('Provide 10–50 custom items.');
    const items=b.items.map(x=>{if(!Array.isArray(x)||x.length!==7||!clean(x[0],100)||x.slice(2).some(v=>!Number.isInteger(v)||v<0||v>100))fail('Each custom item needs five scores between 0 and 10.');return [clean(x[0],100),clean(x[1],300),...x.slice(2)];});
    pool={label,criteria:criteria.map(x=>clean(x,25)),items};
  }
  if(!pool||!Array.isArray(pool.items))fail('Choose a valid category.');
  const secret=JSON.stringify({salt:crypto.randomBytes(24).toString('hex'),category:pool.label,criteria:pool.criteria,items:shuffle(pool.items).slice(0,10)});
  const commitment=hash(secret), deck=JSON.parse(secret).items;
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
    else{r.passed[i]=true;if(r.leader!==null)award(r,r.leader,r.bid,'Opponent passed');else if(r.passed[1-i])award(r,crypto.randomInt(2),0,'Both passed · random coin flip');}
  }else fail('Unknown action.');r.version++;r.last=Date.now();
}
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
async function body(req){let data='';for await(const chunk of req){data+=chunk;if(data.length>100000)fail('Request too large.',413);}try{return JSON.parse(data||'{}')}catch{fail('Invalid JSON.')}}
const files={'/':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8']};
const server=http.createServer(async(req,res)=>{try{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'");
  const u=new URL(req.url,'http://localhost');
  if(req.method==='GET'&&files[u.pathname]){const [f,t]=files[u.pathname];res.writeHead(200,{'Content-Type':t});return res.end(fs.readFileSync(path.join(__dirname,'public',f)));}
  if(req.method==='GET'&&u.pathname==='/api/categories')return json(res,200,Object.entries(pools).map(([id,p])=>({id,label:p.label,icon:p.icon,criteria:p.criteria,count:p.items.length})));
  if(req.method!=='POST'||!u.pathname.startsWith('/api/'))return json(res,404,{error:'Not found'});
  const b=await body(req);if(!b||typeof b!=='object')fail('Invalid request.');
  if(u.pathname==='/api/create'){const r=create(b);return json(res,201,{token:r.players[0].token,state:view(r,0)});}
  const r=getRoom(b);
  if(u.pathname==='/api/join'){if(r.phase!=='lobby'||r.players.length>=2)fail('This room is full or has started.');const name=clean(b.name);if(!name)fail('Enter a player name.');r.players.push(player(name));r.version++;r.last=Date.now();return json(res,200,{token:r.players[1].token,state:view(r,1)});}
  const i=auth(r,b);r.last=Date.now();
  if(u.pathname==='/api/state')return json(res,200,view(r,i));
  if(u.pathname==='/api/action'){action(r,i,b);return json(res,200,view(r,i));}
  return json(res,404,{error:'Not found'});
}catch(e){if(!e.status)console.error(e);if(!res.headersSent)json(res,e.status||500,{error:e.status?e.message:'Server error.'});else res.end();}});
setInterval(()=>{for(const [c,r] of rooms)if(Date.now()-r.last>6*3600*1000)rooms.delete(c)},60000).unref();
server.listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('Draft Room listening on port '+server.address().port));
