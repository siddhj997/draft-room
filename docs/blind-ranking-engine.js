'use strict';
(() => {
  const MIN=3, MAX=20, DEFAULT=10, VERSION=1;
  const weights={music:[25,25,25,15,10],movies:[20,25,25,20,10]};
  const TOLERANCE=2;
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const rounded=v=>Math.round(v*10)/10;
  function assess(id,name){
    const a=window.BlindRankingAssessments[id]?.[name];
    if(!a)throw Error("Missing independent ranking assessment: "+name);
    const [legacy,youth,craft,peak]=a.editorial;
    let criteria;
    if(id==="music"){
      const [streams,daily]=a.evidence;
      // Log scale: older pre-streaming hits are not punished linearly by raw plays.
      const longevity=clamp(80+10*Math.log2(streams/1000),60,100);
      const current=clamp(80+10*Math.log2(daily/400),60,100);
      criteria=[rounded(.8*legacy+.2*longevity),legacy,rounded(.9*youth+.1*current),craft,peak];
    }else{
      const [critics,audience]=a.evidence;
      criteria=[rounded(.75*craft+.25*critics),legacy,rounded(.8*youth+.2*audience),rounded(.6*craft+.4*audience),peak];
    }
    return {reference:rounded(criteria.reduce((s,v,i)=>s+v*weights[id][i]/100,0)),criteria,note:a.note};
  }
  const key='draft-room-blind-ranking-v1';
  const validCount=n=>Number.isInteger(n)&&n>=MIN&&n<=MAX;
  function randomIndex(n){
    if(!Number.isInteger(n)||n<1)throw Error('Empty draw pool');
    const limit=Math.floor(0x100000000/n)*n, buf=new Uint32Array(1);
    do {globalThis.crypto.getRandomValues(buf);} while(buf[0]>=limit);
    return buf[0]%n;
  }
  function catalog(id){
    const pool=window.DraftPools[id], names=window.BlindRankingPools[id];
    if(!pool||!names||!weights[id])throw Error('Unknown category');
    const byName=new Map(pool.items.map(x=>[x[0],x]));
    return names.map(name=>{
      const existing=byName.get(name),row=existing||window.BlindRankingExtraItems?.[name];if(!row)throw Error('Missing ranking item: '+name);
      return {name,description:row[1],...assess(id,name)};
    });
  }
  function cleanHistory(raw, ids){
    const valid=new Set(ids);
    return [...new Set(Array.isArray(raw)?raw.filter(x=>valid.has(x)):[])];
  }
  function start(category,count,previous=[]){
    if(!validCount(count))throw Error('Choose between 3 and 20 ranks.');
    const ids=catalog(category).map(x=>x.name);
    if(count>ids.length)throw Error('Not enough items');
    return {version:VERSION,category,count,slots:Array(count).fill(null),current:null,seen:cleanHistory(previous,ids),cycleResets:0};
  }
  // No future order, seed, or deck exists. A fresh independent draw is made only
  // on the initial reveal or after a legal, irreversible placement.
  function draw(state,pick=randomIndex){
    if(state.current!==null || state.slots.every(Boolean))return state;
    const all=catalog(state.category).map(x=>x.name), used=new Set(state.slots.filter(Boolean));
    let seen=cleanHistory(state.seen,all);
    let choices=all.filter(n=>!seen.includes(n)&&!used.has(n)),cycleResets=state.cycleResets;
    if(!choices.length){
      // Previously revealed items in this round still cannot repeat; the next
      // cycle only starts once the prior cycle has actually been exhausted.
      seen=[...used]; choices=all.filter(n=>!used.has(n));cycleResets++;
    }
    const index=pick(choices.length);
    if(!Number.isInteger(index)||index<0||index>=choices.length)throw Error('Invalid random draw');
    const current=choices[index];
    return {...state,current,seen:[...seen,current],cycleResets};
  }
  function place(state,index,pick=randomIndex){
    if(!state.current || !Number.isInteger(index)||index<0||index>=state.count||state.slots[index]!==null)throw Error('That rank is unavailable.');
    const slots=state.slots.slice();slots[index]=state.current;
    return draw({...state,slots,current:null},pick);
  }
  function score(state){
    if(state.current!==null||state.slots.some(x=>!x))throw Error('Finish the list before scoring.');
    const map=new Map(catalog(state.category).map(x=>[x.name,x]));
    const items=state.slots.map(name=>map.get(name));
    if(items.some(x=>!x)||new Set(state.slots).size!==state.count)throw Error('Invalid ranking');
    const ideal=items.slice().sort((a,b)=>b.reference-a.reference||a.name.localeCompare(b.name));
    const idealRanks=new Map(ideal.map((x,i)=>[x.name,ideal.findIndex(v=>v.reference===x.reference)+1]));
    const rows=items.map((x,i)=>({name:x.name,rank:i+1,idealRank:idealRanks.get(x.name),lost:0,conflicts:0}));
    let total=0,lost=0,correct=0,wrong=0,tied=0;const conflicts=[];
    for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
      const diff=items[i].reference-items[j].reference;
      const gap=Math.abs(diff);
      // No penalty for preferences within two points. Only meaningful
      // differences count, and squaring the excess emphasizes clear misses.
      if(gap<=TOLERANCE+1e-8){tied++;continue;}
      const top=Math.min(rows[i].idealRank,rows[j].idealRank);
      const weight=Math.pow(gap-TOLERANCE,1.5)*(1+0.35*(items.length-top)/(items.length-1));
      total+=weight;
      if(diff>0){correct++;continue;}
      wrong++;lost+=weight;rows[i].lost+=weight/2;rows[j].lost+=weight/2;rows[i].conflicts++;rows[j].conflicts++;
      conflicts.push({above:items[i].name,below:items[j].name,aboveRank:i+1,belowRank:j+1,weight});
    }
    // Absolute difficulty floor avoids turning a single debatable comparison
    // in a close pool into a massive loss. A fully reversed wide pool still suffers.
    total=Math.max(total,(items.length*(items.length-1)/2)*Math.pow(2.5,1.5));
    for(const row of rows)row.penalty=total?100*row.lost/total:0;
    return {score:total?Math.max(0,Math.min(100,100*(1-lost/total))):100,correct,wrong,tied,rows,ideal:ideal.map(x=>({name:x.name,rank:idealRanks.get(x.name)})),conflicts:conflicts.sort((a,b)=>b.weight-a.weight).map(c=>({...c,penalty:total?100*c.weight/total:0}))};
  }
  function restore(raw){
    const blank={history:{music:[],movies:[]},game:null,category:'music',count:DEFAULT};
    if(!raw||typeof raw!=='object')return blank;
    for(const id of Object.keys(weights))blank.history[id]=cleanHistory(raw.history?.[id],catalog(id).map(x=>x.name));
    if(weights[raw.category])blank.category=raw.category;
    if(validCount(raw.count))blank.count=raw.count;
    const g=raw.game;
    if(!g||g.version!==VERSION||!weights[g.category]||!validCount(g.count)||!Array.isArray(g.slots)||g.slots.length!==g.count)return blank;
    const ids=catalog(g.category).map(x=>x.name), valid=new Set(ids), filled=g.slots.filter(x=>x!==null);
    if(filled.some(x=>!valid.has(x))||new Set(filled).size!==filled.length)return blank;
    if(g.current!==null&&(!valid.has(g.current)||filled.includes(g.current)))return blank;
    if((filled.length===g.count)!==(g.current===null))return blank;
    const seen=cleanHistory(g.seen,ids);
    for(const n of [...filled,g.current].filter(Boolean))if(!seen.includes(n))seen.push(n);
    blank.game={version:VERSION,category:g.category,count:g.count,slots:g.slots.slice(),current:g.current,seen,cycleResets:Number.isInteger(g.cycleResets)&&g.cycleResets>=0?g.cycleResets:0};
    blank.history[g.category]=seen;
    return blank;
  }
  window.BlindRankingEngine={MIN,MAX,DEFAULT,TOLERANCE,key,catalog,start,draw,place,score,restore};
})();
