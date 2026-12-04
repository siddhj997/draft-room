'use strict';
window.DraftFinales=(()=>{
const titles={nba:'Basketball tournament',nba_modern:'Basketball tournament',wnba:'Basketball tournament',nfl:'Football tournament',soccer:'Soccer tournament',mlb:'Baseball tournament',nhl:'Hockey tournament',tennis:'Tennis championship',f1:'Grand Prix',golf:'Golf championship',movies:'Film awards',games:'Gaming library awards',destinations:'Dream trip competition',activities:'Vacation experience awards',properties:'Dream property portfolio',marvel:'Multiverse battle'};
const title=id=>id.startsWith('music')?'Playlist championship':titles[id]||'';
const sport=id=>['nba','nba_modern','wnba','nfl','soccer','mlb','nhl','tennis','f1','golf'].includes(id);
const sum=a=>a.reduce((s,v)=>s+v,0),avg=a=>a.length?sum(a)/a.length:0,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),round=x=>Math.round(x*10)/10;
function seeded(seed){let s=parseInt(seed.slice(0,8),16)>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function teams(r){return r.players.map((p,i)=>({i,name:p.name,items:p.roster.map(o=>{const x=r.deck[o.index];return {name:x[0],desc:x[1],v:x.slice(2),rating:avg(x.slice(2))};})}));}
function role(id,x){
 const d=x.desc.split(' · ')[0].toLowerCase(),n=x.name.toLowerCase();
 if(['nba','nba_modern','wnba'].includes(id)){
  if(/^(pg|sg|g)(\/|$)/.test(d))return 'guard';if(/^(sf|pf|f)(\/|$)/.test(d))return 'forward';if(/^c(\/|$)/.test(d))return 'center';
  if(/derrick rose|gary payton|trae young|de'aaron fox|jamal murray|lamelo ball|rajon rondo|jrue holiday|chauncey billups|kyle lowry|caitlin clark|teresa weatherspoon|tim hardaway|mark price/.test(n))return 'guard';
  if(/yao ming|marc gasol|domantas sabonis|nate thurmond|artis gilmore|willis reed|wes unseld|dave cowens|chet holmgren|alperen/.test(n))return 'center';
  if(/jaylen brown|chris webber|shawn kemp|zach randolph|kevin love|pascal siakam|zion williamson|paolo banchero|scottie barnes|khris middleton|shawn marion/.test(n))return 'forward';
 }else if(id==='nfl'){if(d==='qb')return 'quarterback';if(/^(wr|rb|te)$/.test(d))return 'skill';if(/^(ot|g|c|og|ol)$/.test(d))return 'line';if(/^(de|dt|lb|cb|s|dl|db)/.test(d))return 'defense';}
 else if(id==='soccer'){if(d.includes('goalkeeper'))return 'keeper';if(/defender|back/.test(d))return 'defense';if(d.includes('midfielder'))return 'midfield';if(/forward|striker|winger/.test(d))return 'attack';}
 else if(id==='mlb'){if(/^(p|rp|dh\/p)$/.test(d))return 'pitcher';if(d==='c')return 'catcher';if(/of|cf|lf|rf/.test(d))return 'outfield';if(/1b|2b|3b|ss/.test(d))return 'infield';if(d==='dh')return 'hitter';}
 else if(id==='nhl'){if(d==='g')return 'goalie';if(d==='d')return 'defense';if(/^(c|rw|lw)$/.test(d))return 'forward';}
 return 'flex';
}
function profile(id,t){const v=Array.from({length:5},(_,i)=>avg(t.items.map(x=>x.v[i]))),roles=t.items.map(x=>role(id,x)),known=roles.filter(x=>x!=='flex'),div=new Set(known).size,desired=Math.min(t.items.length,({nfl:4,soccer:4,mlb:4,nhl:3}[id]||3)),balance=desired<=1?100:known.length<2?80:clamp(70+30*Math.min(1,div/desired)-Math.max(0,Math.max(...known.map(k=>known.filter(z=>z===k).length))/known.length-.65)*35,60,100);
 return {v,roles,balance:round(balance),rating:Math.round((avg(v)*.86+balance*.14)*100)/100,strength:avg(v)*.86+balance*.14,coverage:known.length};
}
function pick(items,weights,rng){let x=rng()*sum(weights);for(let i=0;i<items.length;i++){x-=weights[i];if(x<0)return i;}return items.length-1;}
function summary(a,b,sa,sb,periods,names){const win=sa>sb?a:b,margin=Math.abs(sa-sb);let text=win.name+' prevailed by '+margin+'.';if(periods.length>1){const h=periods[0],lead=h[0]===h[1]?null:h[0]>h[1]?a:b;if(lead&&lead.i!==win.i)text+=' '+win.name+' recovered from an early deficit.';}return text;}
function match(id,a,b,rng){
 const pa=profile(id,a),pb=profile(id,b),p=[pa,pb],t=[a,b],score=[0,0],periods=[],logs=[],box=t.map(x=>x.items.map(z=>({name:z.name,points:0,assists:0,rebounds:0,shots:0,goals:0,saves:0,hits:0,runs:0,strikeouts:0,td:0,fg:0,sets:0,wins:0})));
 const choose=(s,k=0)=>pick(t[s].items,t[s].items.map(x=>Math.max(1,x.v[k]-45)),rng);
 const strength=(s,k)=>p[s].v[k]+(p[s].balance-80)*.13;
 const add=(s,n)=>{score[s]+=n;};
 const segment=(before)=>periods.push([score[0]-before[0],score[1]-before[1]]);
 let unit='',columns=[],recap='';
 if(['nba','nba_modern','wnba'].includes(id)){
  unit='Quarter';columns=[['points','PTS'],['rebounds','REB'],['assists','AST']];
  function quarter(n){const before=[...score];for(let q=0;q<n;q++)for(let s=0;s<2;s++){const j=choose(s),x=t[s].items[j],op=1-s,three=rng()<clamp(.23+(x.v[0]-85)*.005-(p[s].roles[j]==='center'?.13:0),.12,.42),prob=clamp((three?.35:.51)+(x.v[0]-90)*.003+(strength(s,1)-strength(op,2))*.003,.21,.73);if(rng()<prob){const pts=three?3:2;add(s,pts);box[s][j].points+=pts;if(t[s].items.length>1&&rng()<.60){const candidates=t[s].items.map((_,i)=>i).filter(i=>i!==j);box[s][candidates[pick(candidates,candidates.map(i=>t[s].items[i].v[1]),rng)]].assists++;}}else{const side=rng()<.75?op:s;box[side][choose(side,2)].rebounds++;}if(rng()<.13){const ft=Number(rng()<.78)+Number(rng()<.78);add(s,ft);box[s][j].points+=ft;}}segment(before);}
  for(let q=0;q<4;q++)quarter(24);let overtime=0;while(score[0]===score[1]&&overtime++<8)quarter(6);
  if(score[0]===score[1]){const s=rng()<.5?0:1,before=[...score];add(s,1);box[s][choose(s)].points++;segment(before);}
 }else if(id==='nfl'){
  unit='Quarter';columns=[['td','TD'],['fg','FG']];
  function drives(n){const before=[...score];for(let q=0;q<n;q++)for(let s=0;s<2;s++){const x=rng(),edge=(strength(s,0)+strength(s,3)-strength(1-s,2)-strength(1-s,3))*.003,td=clamp(.23+edge,.10,.42),j=choose(s);if(x<td){add(s,7);box[s][j].td++;}else if(x<td+.24){add(s,3);box[s][j].fg++;}}segment(before);}
  for(let q=0;q<4;q++)drives(3);for(let q=0;score[0]===score[1]&&q<8;q++)drives(1);if(score[0]===score[1]){const s=rng()<.5?0:1,before=[...score];add(s,3);box[s][choose(s)].fg++;segment(before);}
 }else if(id==='soccer'||id==='nhl'){
  const hockey=id==='nhl';unit=hockey?'Period':'Half';columns=[['goals','G'],['assists','A'],['shots','SH'],['saves','SV']];
  function period(n){const before=[...score];for(let q=0;q<n;q++)for(let s=0;s<2;s++){if(rng()<(hockey?.75:.29)){const j=choose(s),opp=1-s;box[s][j].shots++;const chance=clamp((hockey?.105:.13)+(strength(s,0)+strength(s,2)-strength(opp,2)-strength(opp,3))*.002,.04,.28);if(rng()<chance){add(s,1);box[s][j].goals++;if(t[s].items.length>1&&rng()<.75){const candidates=t[s].items.map((_,i)=>i).filter(i=>i!==j);box[s][candidates[pick(candidates,candidates.map(i=>t[s].items[i].v[2]),rng)]].assists++;}}else{const keep=p[opp].roles.findIndex(x=>x==='keeper'||x==='goalie');box[opp][keep>=0?keep:choose(opp,2)].saves++;}}}segment(before);}
  for(let q=0;q<(hockey?3:2);q++)period(hockey?14:24);if(score[0]===score[1]){period(hockey?5:12);if(score[0]===score[1]){const s=rng()<clamp(.5+(pa.rating-pb.rating)*.02,.25,.75)?0:1;recap=hockey?'Decided by shootout.':'Decided on penalties.';const before=[...score];add(s,1);segment(before);}}
 }else if(id==='mlb'){
  unit='Inning';columns=[['hits','H'],['runs','R'],['strikeouts','K']];
  const cursor=[0,0];
  function inning(){const before=[...score];for(let s=0;s<2;s++){let outs=0,bases=[-1,-1,-1],appear=0;const opp=1-s,pitch=p[opp].roles.indexOf('pitcher');while(outs<3&&appear++<30){const j=cursor[s]++%t[s].items.length,hit=rng()<clamp(.27+(t[s].items[j].v[0]-90)*.003-(strength(opp,0)-90)*.002,.12,.43);if(!hit){outs++;if(rng()<.29)box[opp][pitch>=0?pitch:choose(opp,0)].strikeouts++;continue;}box[s][j].hits++;const distance=rng()<.12?4:rng()<.27?2:1;for(let k=2;k>=0;k--)if(bases[k]>=0){const runner=bases[k];bases[k]=-1;if(k+distance>=3){add(s,1);box[s][runner].runs++;}else bases[k+distance]=runner;}if(distance===4){add(s,1);box[s][j].runs++;}else bases[distance-1]=j;}}segment(before);}
  for(let q=0;q<9;q++)inning();for(let q=0;score[0]===score[1]&&q<12;q++)inning();if(score[0]===score[1]){const s=rng()<.5?0:1,before=[...score];add(s,1);box[s][choose(s)].runs++;segment(before);}
 }else if(id==='tennis'){
  unit='Singles match';columns=[['wins','Matches'],['sets','Sets'],['points','Points']];
  const aa=a.items.map((_,i)=>i).sort((x,y)=>a.items[y].rating-a.items[x].rating),bb=b.items.map((_,i)=>i).sort((x,y)=>b.items[y].rating-b.items[x].rating);
  function singles(i,j){let sets=[0,0],points=[0,0],gamesTotal=[0,0],prob=clamp(.5+(a.items[i].rating-b.items[j].rating)*.013,.32,.68);while(Math.max(...sets)<2){const games=[0,0];while(Math.max(...games)<6||Math.abs(games[0]-games[1])<2){let g=[0,0];const tb=games[0]===6&&games[1]===6;while((Math.max(...g)<(tb?7:4)||Math.abs(g[0]-g[1])<2)&&sum(g)<50){const s=rng()<prob?0:1;g[s]++;points[s]++;}games[g[0]===g[1]?(rng()<.5?0:1):g[0]>g[1]?0:1]++;if(tb)break;}sets[games[0]>games[1]?0:1]++;gamesTotal[0]+=games[0];gamesTotal[1]+=games[1];}const winner=sets[0]>sets[1]?0:1;box[0][i].sets+=sets[0];box[1][j].sets+=sets[1];box[0][i].points+=points[0];box[1][j].points+=points[1];box[winner][winner===0?i:j].wins++;add(winner,1);periods.push(sets);}
  for(let k=0;k<aa.length;k++)singles(aa[k],bb[k]);if(score[0]===score[1])singles(aa[0],bb[0]);
 }
 const winner=score[0]>score[1]?a.i:b.i;
 const perf=x=>x.points+x.rebounds*.8+x.assists*1.2+x.goals*8+x.saves*.4+x.hits*2+x.runs*4+x.strikeouts*.5+x.td*7+x.fg*3+x.wins*10+x.sets;
 const stars=box[score[0]>score[1]?0:1];const mvp=[...stars].sort((x,y)=>perf(y)-perf(x))[0].name;
 return {a:a.i,b:b.i,score,periods,unit,columns,box,winner,mvp,recap:summary(a,b,...score,periods)+(recap?' '+recap:'')};
}
function fixedMatch(id,a,b,rng){
 // a is the higher-rated roster. Seeded event simulations vary the margin, not the result.
 for(let tries=0;tries<64;tries++){const m=match(id,a,b,rng);if(m.winner===a.i)return m;}
 // Bounded fallback: construct a consistent illustrative scoreboard, without rerolling indefinitely.
 const m=match(id,a,b,rng),basketball=['nba','nba_modern','wnba'].includes(id);
 if(m.winner===a.i)return m;
 if(id==='tennis'){m.score=[a.items.length,0];m.periods=a.items.map(()=>[2,0]);for(let i=0;i<a.items.length;i++){Object.assign(m.box[0][i],{wins:1,sets:2,points:48});Object.assign(m.box[1][i],{wins:0,sets:0,points:28});}}
 else{const gap=m.score[1]-m.score[0]+1,step=id==='nfl'?3:1,n=Math.ceil(gap/step),added=n*step;m.score[0]+=added;m.periods[m.periods.length-1][0]+=added;for(let i=0;i<n;i++){const x=m.box[0][i%m.box[0].length];if(basketball)x.points+=step;else if(id==='nfl')x.fg++;else if(id==='mlb'){x.runs++;x.hits++;}else{x.goals++;x.shots++;}}}
 m.winner=a.i;m.mvp=[...a.items].sort((x,y)=>y.rating-x.rating)[0].name;m.recap=a.name+' wins the calibrated matchup on its higher roster rating.';return m;
}
function tournament(id,ts,rng){const profiles=ts.map(t=>profile(id,t)),seed=ts.map(t=>t.i).sort((a,b)=>profiles[b].strength-profiles[a].strength||Math.max(...ts[b].items.map(x=>x.rating))-Math.max(...ts[a].items.map(x=>x.rating))||ts[a].items.map(x=>x.name).sort().join('|').localeCompare(ts[b].items.map(x=>x.name).sort().join('|'))),matches=[],out=[],stages=[];let active=[...seed],size=2**Math.ceil(Math.log2(active.length)),round=1;
 while(active.length>1){const bye=Math.max(0,size-active.length),next=active.slice(0,bye),pair=active.slice(bye),stage={name:active.length===2?'Final':active.length<=4?'Semifinals':'Round '+round,byes:next.slice(),matches:[]};while(pair.length){const a=pair.shift(),b=pair.pop();if(b===undefined){next.push(a);break;}const m=fixedMatch(id,ts[a],ts[b],rng);stage.matches.push(matches.length);matches.push(m);next.push(m.winner);out.push({i:m.winner===a?b:a,stage:round,margin:Math.abs(m.score[0]-m.score[1])});}stages.push(stage);active=next.sort((a,b)=>seed.indexOf(a)-seed.indexOf(b));size/=2;round++;}
 const ranking=seed.slice();
 return {kind:'tournament',title:title(id),winner:active[0],ranking,matches,stages,profiles,metric:'Match wins',mvp:matches.at(-1).mvp};
}
function race(id,ts,rng){
 const entries=ts.flatMap(t=>t.items.map(x=>({team:t.i,name:x.name,skill:x.rating,parts:[],total:0}))),golf=id==='golf',segments=golf?18:50;
 // Fixed performance totals derive exclusively from skill; vary the distribution across segments.
 for(const x of entries){
  if(golf){const target=clamp(Math.round((92-x.skill)*1.8),-18,18);let parts=Array(18).fill(0),order=Array.from({length:18},(_,i)=>i);
   for(let i=17;i>0;i--){const j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]];}for(let i=0;i<Math.abs(target);i++)parts[order[i]]=Math.sign(target);
   for(let k=0;k<9;k++){const a=order[k*2],b=order[k*2+1];if(rng()<.45&&parts[a]<2&&parts[b]>-2){parts[a]++;parts[b]--;}}
   x.parts=parts;x.total=sum(parts);
  }else{const target=Math.round((91-(x.skill-85)*.12)*segments*10),base=Math.floor(target/segments),parts=Array.from({length:segments},(_,i)=>base+Number(i<target-base*segments));for(let k=0;k<segments*2;k++){const a=Math.floor(rng()*segments),b=Math.floor(rng()*segments),delta=Math.floor(rng()*12);parts[a]+=delta;parts[b]-=delta;}x.parts=parts.map(v=>v/10);x.total=target/10;}
 }
 entries.sort((a,b)=>a.total-b.total||b.skill-a.skill||a.name.localeCompare(b.name));
 const standings=ts.map(t=>({i:t.i,value:golf?sum(entries.filter(x=>x.team===t.i).map(x=>x.total)):sum(entries.map((x,i)=>x.team===t.i?entries.length-i:0))})).sort((a,b)=>golf?a.value-b.value:b.value-a.value);
 const winner=standings[0].value===standings[1].value?null:standings[0].i;
 return {kind:'race',title:title(id),winner,ranking:standings.map(x=>x.i),standings,entries,metric:golf?'Strokes relative to par':'Finishing-position points',unit:golf?'Hole':'Lap',mvp:entries[0].name};
}
const movieTags={action:'avengers,iron man,black panther,guardians,top gun,mad max,rocky,creed,gladiator,batman,spider-man,terminator,jurassic,raiders',animation:'toy story,wall-e,ratatouille,inside out,coco,spirited away,princess mononoke,your name,suzume,howl,spider-verse,finding nemo,incredibles,iron giant,fantastic mr,encanto,zootopia,lego,klaus,wild robot,soul,up',sciencefiction:'inception,interstellar,arrival,blade runner,matrix,star wars,dune,2001,martian,alien,back to the future',drama:'godfather,12 angry men,parasite,whiplash,good will hunting,truman show,social network,oppenheimer,king,speech,imitation game,moneyball,beautiful mind,hidden figures,little women,casablanca',comedy:'grand budapest,princess bride,knives out,paddington,some like it hot,roman holiday,modern times,city lights,apartment',musical:'la la land,sound of music,singin',thriller:'memento,prestige,dunkirk,sixth sense,rear window,vertigo,north by northwest,jaws'};
const gameTags={roleplaying:'witcher,skyrim,oblivion,fallout,mass effect,final fantasy,persona,baldur,divinity,chrono,dragon quest,elden ring,dark souls,bloodborne',platform:'mario,celeste,ori,cuphead,sonic,donkey kong,metroid,hollow knight',strategy:'civilization,age of empires,starcraft,slay the spire,cities',sports:'rocket league,gran turismo,forza,wii sports,mario kart',adventure:'zelda,uncharted,horizon,ghost of tsushima,outer wilds,journey,spider-man,batman,last of us,red dead',multiplayer:'fortnite,apex,overwatch,counter-strike,valorant,league of legends,dota,smash,splatoon',simulation:'minecraft,terraria,stardew,sims,animal crossing,no man,s subnautica'};
function tags(id,x){const d=x.desc.toLowerCase(),n=x.name.toLowerCase();if(id.startsWith('music')){const v=d.split('·')[1];return v?v.split('/').map(s=>s.trim()).filter(Boolean):[];}if(id==='movies'||id==='games')return Object.entries(id==='movies'?movieTags:gameTags).filter(([,str])=>str.split(',').some(k=>n.includes(k))).map(([k])=>k);if(id==='properties')return ['villa','apartment','estate','mansion','penthouse','cabin','house','loft'].filter(k=>n.includes(k));if(id==='activities')return ['tour','concert','class','festival','museum','cruise','walk','stay','game','tasting','workshop','park'].filter(k=>n.includes(k));if(id==='destinations'){const parts=x.name.split(',');return parts.length>1?[parts.at(-1).trim().toLowerCase()]:[];}return [];}
function collection(id,ts,rng){
 const music=id.startsWith('music'),movie=id==='movies',game=id==='games',labels=music?['Song quality','Cohesion','Variety','Replayability','Impact']:movie?['Film quality','Genre variety','Story','Entertainment','Impact']:game?['Game quality','Genre variety','Gameplay','Replayability','Innovation']:id==='destinations'?['Destination quality','Geographic variety','Scenery','Culture','Activities']:id==='activities'?['Experience quality','Activity variety','Fun','Memorability','Uniqueness']:['Property quality','Property variety','Design','Livability','Amenities'];
 const weights=music?[40,20,15,15,10]:[50,15,15,10,10];
 const rows=ts.map(t=>{const v=Array.from({length:5},(_,i)=>avg(t.items.map(x=>x.v[i]))),tag=t.items.map(x=>tags(id,x)),known=tag.filter(x=>x.length),unique=new Set(known.flat()),n=t.items.length,artist=music?new Set(t.items.map(x=>x.name.split(' — ').at(-1).toLowerCase())).size:0;
 const diversity=n===1?90:known.length<2?85:clamp(72+25*Math.min(1,unique.size/Math.min(n,4)),0,100);
 let pairs=0,shared=0;for(let i=0;i<tag.length;i++)for(let j=i+1;j<tag.length;j++)if(tag[i].length&&tag[j].length){pairs++;if(tag[i].some(x=>tag[j].includes(x)))shared++;}
 const cohesion=pairs?80+17*shared/pairs:85;
 const f=music?[avg(v),cohesion,round(.6*diversity+.4*(72+25*artist/n)),v[2],v[3]]:movie?[avg(v),diversity,v[0],v[2],v[3]]:game?[avg(v),diversity,v[0],v[1],v[2]]:id==='destinations'?[avg(v),diversity,v[0],v[2],v[1]]:id==='activities'?[avg(v),diversity,v[0],v[2],v[1]]:[avg(v),diversity,v[0],v[3],v[1]];
 const total=round(sum(f.map((x,i)=>x*weights[i]/100)));return {i:t.i,values:f.map(round),total,coverage:known.length};}).sort((a,b)=>b.total-a.total||a.i-b.i);
 const awards=Array.from({length:5},(_,k)=>{const best=ts.flatMap(t=>t.items.map(x=>({team:t.i,name:x.name,value:x.v[k]}))).sort((a,b)=>b.value-a.value)[0];return best;});
 return {kind:'collection',title:title(id),winner:rows[0].total===rows[1].total?null:rows[0].i,ranking:rows.map(x=>x.i),rows,labels,weights,awards,metric:'Weighted score / 100'};
}
function run(r){const id=r.categoryId,ts=teams(r),rng=seeded(r.commitment);if(id==='f1'||id==='golf')return race(id,ts,rng);if(sport(id))return tournament(id,ts,rng);if(title(id)&&id!=='marvel')return collection(id,ts,rng);return null;}
return {title,run,profile};
})();