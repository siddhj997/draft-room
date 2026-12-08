'use strict';
// Fetches only the dedicated anonymized inbox, never room records.
const fs=require('node:fs'), crypto=require('node:crypto');
global.window=global;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool'])require('../docs/'+f);
const config=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../docs/network.js'),'utf8').match(/const config=(\{[^\n]+\});/)[1]);
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const catalog=new Map(Object.entries(DraftPools).flatMap(([category,p])=>p.items.map(x=>[hash(JSON.stringify([category,x[0]])),{category,name:x[0]}])));
const reasons=['Rating too high','Rating too low','Wrong criterion or matchup'];
function aggregate(raw){
 const groups=new Map();
 for(const [id,r] of Object.entries(raw||{})){
  if(!/^[a-f0-9]{64}$/.test(id)||!r||Object.keys(r).length!==8||!catalog.has(r.item)||![0,1].includes(r.model)||![1,2,3].includes(r.reason))continue;
  const scores=Array.from({length:5},(_,i)=>r['s'+i]);if(scores.some(x=>!Number.isInteger(x)||x<0||x>100))continue;
  const row={...catalog.get(r.item),model:r.model?'alpha':'original',scores,reason:reasons[r.reason-1]},key=JSON.stringify(row);
  if(!groups.has(key))groups.set(key,{...row,count:0});groups.get(key).count++;
 }
 return [...groups.values()].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
}
async function json(url,opts={}){const resp=await fetch(url,{...opts,signal:AbortSignal.timeout(20000)});if(!resp.ok)throw Error('Feedback service returned HTTP '+resp.status);return resp.json();}
async function collect(){
 const api='https://identitytoolkit.googleapis.com/v1/accounts:',key='?key='+encodeURIComponent(config.apiKey);
 const opts=x=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(x)});
 const auth=await json(api+'signUp'+key,opts({returnSecureToken:true}));
 try{
  const records=await json(config.databaseURL+'/ratingFeedbackV1.json?auth='+encodeURIComponent(auth.idToken));
  return aggregate(records);
 }finally{await json(api+'delete'+key,opts({idToken:auth.idToken})).catch(()=>{});}
}
if(require.main===module)(async()=>{const result=process.argv[2]?aggregate(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))):await collect();console.log(JSON.stringify(result,null,2));})().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={aggregate,collect,hash};
