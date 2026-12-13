'use strict';
(() => {
  const MIN=3, MAX=20, DEFAULT=10, VERSION=1;
  const weights={music:[25,25,25,15,10],movies:[20,25,25,20,10]};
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
    // Evaluate the shape of the submitted list, not an ideal permutation.
    // Each item contributes once against a broad, draw-relative section.
    // No pairwise comparisons, sorted reference, or cascading losses.
    const n=items.length, mean=items.reduce((sum,item)=>sum+item.reference,0)/n;
    // A tight draw needs a tighter judging scale than a wide draw, but
    // retain an absolute floor so nearly equal choices remain interchangeable.
    const spread=Math.sqrt(items.reduce((sum,item)=>sum+(item.reference-mean)**2,0)/n);
    const scale=Math.max(spread,1.5), tolerance=Math.max(.65,.5*scale);
    const sections=[
      {id:'top',label:'Top of the list',count:0,loss:0,issues:[]},
      {id:'middle',label:'Middle of the list',count:0,loss:0,issues:[]},
      {id:'bottom',label:'Bottom of the list',count:0,loss:0,issues:[]}
    ];
    const rows=items.map((item,i)=>{
      const position=(i+.5)/n, delta=item.reference-mean;
      const section=sections[position<1/3?0:position>2/3?2:1];
      // A smooth overall quality curve rewards a convincing progression
      // through the list. There is no item-to-item comparison or ideal order.
      const target=1.5*(1-2*position)*spread;
      const deviation=delta-target;
      const gap=Math.max(0,Math.abs(deviation)-tolerance);
      const kind=deviation<0?'high':'low';
      const loss=clamp(gap/(3*scale),0,1)*100/n;
      section.count++;section.loss+=loss;
      if(loss>0) section.issues.push({name:item.name,rank:i+1,loss,kind});
      return {name:item.name,rank:i+1};
    });
    const totalLoss=sections.reduce((sum,s)=>sum+s.loss,0);
    // Only consistently backwards lists incur the whole-list deduction.
    // This is a single covariance calculation, never a comparison of pairs.
    // The fit gate protects otherwise strong lists with one misplaced item.
    const positionSpread=Math.sqrt((n*n-1)/(12*n*n));
    const trend=clamp(items.reduce((sum,item,i)=>sum+(item.reference-mean)*(.5-(i+.5)/n),0)/(n*scale*positionSpread),-1,1);
    const trendLoss=36*Math.pow(clamp((-trend-.1)/.9,0,1),1.3)*clamp((totalLoss-20)/10,0,1);
    const overall=trendLoss>=8?'The list is consistently backwards: many of the strongest choices sit near the bottom, while weaker choices occupy the top.':trendLoss>=2?'The overall order is uneven, with too much strength concentrated lower down.':'';
    const feedback=sections.map(s=>{
      const issue=s.issues.reduce((worst,x)=>!worst||x.loss>worst.loss?x:worst,null);
      const avgLoss=s.loss*n/(100*Math.max(1,s.count));
      const level=avgLoss<=.08&&(!issue||issue.loss<100/n*.2)?'strong':avgLoss<=.25?'reasonable':'mixed';
      const good=s.id==='top'?'Your strongest spots generally went to convincing headliners.':s.id==='middle'?'The middle makes sense for a set of comparable choices.':'The lower spots generally fit relative to the rest of this draw.';
      const concern=issue?(issue.name+' at #'+issue.rank+(issue.kind==='high'?' is a less convincing choice that high in this particular set.':' has a strong case for a higher spot in this particular set.')):'';
      return {id:s.id,label:s.label,level,text:issue&&issue.loss>=100/n*.08?concern:good};
    });
    return {score:clamp(100-totalLoss-trendLoss,0,100),rows,feedback,overall};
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
  window.BlindRankingEngine={MIN,MAX,DEFAULT,key,catalog,start,draw,place,score,restore};
})();
