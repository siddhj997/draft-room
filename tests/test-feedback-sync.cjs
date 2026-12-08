'use strict';
const assert=require('node:assert/strict');
const {aggregate,hash}=require('../tools/collect-feedback.cjs');
global.DraftEngine={hash:async s=>hash(s)};
const storage=new Map();global.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
require('../docs/feedback-sync.js');
const item=DraftPools.movies.items[0][0],row={category:'movies',name:item,model:'alpha',scores:[98,97,96,95,94],reason:'Rating too low',commitment:'secret-draft',seat:'secret-seat',index:2};
let writes={},network=true;
const db={ref:path=>({set:async value=>{if(!network)throw Error('offline');const id=path.split('/').at(-1);if(writes[id])throw Error('immutable');writes[id]=value;},once:async()=>({val:()=>writes[path.split('/').at(-1)]})})};
const wait=()=>new Promise(r=>setTimeout(r,10));
(async()=>{
 DraftFeedback.init(db);await DraftFeedback.archive([row,row,{...row,category:'custom',name:'private custom name'}]);await wait();
 assert.equal(Object.keys(writes).length,1);assert.equal(Object.values(writes)[0].item,hash(JSON.stringify(['movies',item])));assert(!JSON.stringify(writes).includes('secret'));assert.equal(aggregate(writes)[0].name,item);assert.equal(aggregate(writes)[0].model,'alpha');
 await DraftFeedback.archive([{...row,seat:'other-seat'}]);await wait();assert.equal(aggregate(writes)[0].count,2);
 network=false;await DraftFeedback.archive([{...row,index:3}]);await wait();assert.match(DraftFeedback.status(),/waiting/);assert(!JSON.stringify([...storage]).includes('secret'));
 network=true;await DraftFeedback.flush(true);assert.equal(aggregate(writes)[0].count,3);assert.match(DraftFeedback.status(),/No feedback/);
 const invalid={...Object.values(writes)[0],name:'Injected text'};assert.deepEqual(aggregate({['a'.repeat(64)]:invalid}),[]);
 console.log('Feedback: anonymous archive, dedupe, custom exclusion, offline retry and aggregation passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
