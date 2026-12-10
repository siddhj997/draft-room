'use strict';
window.DraftPowerFinale=(()=>{
const P=window.DraftPowerProfiles;
const title='The ultimate superpower showdown';
const arenas=[
 {name:'Skyline at dusk',desc:'Glass towers, rooftop gaps and narrow streets create a vertical battlefield. The contest ends when one hero secures the final beacon.',edges:{air:3,spatial:3,kinetic:2,metal:2,stealth:1}},
 {name:'The drowned city',desc:'Flooded avenues and elevated ruins make ordinary ground movement difficult. Both heroes can reach the beacon by different routes.',edges:{water:3,ice:2,electric:2,air:2,spatial:2}},
 {name:'The shattered observatory',desc:'A deserted mountain installation is full of uneven stone, machinery and exposed platforms. The beacon pulses from its central tower.',edges:{earth:3,tech:3,gravity:2,metal:2,sense:1}},
 {name:'Midnight forest',desc:'Mist, dense trees and uneven paths make detection and maneuvering as important as raw force.',edges:{stealth:3,earth:3,sense:3,biology:2,light:2}},
 {name:'The orbital training ring',desc:'An artificial arena with open platforms, changing gravity and movable barriers makes positioning decisive.',edges:{gravity:3,spatial:3,air:2,energy:2,mental:1}},
 {name:'The crystal canyon',desc:'Reflective rock faces, narrow passes and deep ravines make every approach visible from some angles and hidden from others.',edges:{sonic:3,light:3,earth:2,spatial:2,kinetic:1}},
 {name:'The desert labyrinth',desc:'Hot sand and broken stone walls limit easy routes. The beacon sits behind a maze of ancient gates.',edges:{earth:3,fire:2,air:2,stealth:2,sense:2}},
 {name:'The storm station',desc:'A deserted weather station sits beneath heavy rain and gusting winds. Conductive walkways and moving clouds change the contest.',edges:{electric:3,air:3,water:2,ice:1,energy:1}}
];
const phases=[
 {name:'I · First contact',goal:'find the safe route to the central arena',w:{mobility:1,utility:.85,control:.65,offense:.45,defense:.45}},
 {name:'II · The counterattack',goal:'break the opposing defensive position',w:{offense:1,control:.9,defense:.9,mobility:.55,utility:.65}},
 {name:'III · The final beacon',goal:'reach and hold the beacon through one last exchange',w:{control:1,defense:.95,offense:.8,mobility:.85,utility:.9}}
];
const counters=[
 ['null','gravity',3,'an active gravity field can be interrupted briefly'],['null','energy',3,'one active barrier or beam can be interrupted'],['null','temporal',3,'sustained time manipulation needs uninterrupted focus'],['null','copy',3,'suppression interrupts a copied ability'],['null','physical',1,'active enhancement is vulnerable, but natural momentum remains'],['absorb','energy',4,'energy absorption can catch and redirect a beam'],['absorb','electric',4,'electrical attacks feed the absorber within its capacity'],['absorb','fire',2,'some incoming heat can be converted into a useful reserve'],['ice','water',4,'controlled water can be frozen before it reaches its target'],['fire','ice',4,'heat can weaken ice restraints and open a route'],['water','fire',4,'water limits the spread of flames'],['electric','water',2,'conductive water creates a difficult approach'],['earth','electric',3,'grounding and stone barriers interrupt electrical routes'],['spatial','physical',3,'phasing or relocation bypasses ordinary physical obstacles'],['spatial','earth',3,'relocation avoids rather than breaks the obstruction'],['gravity','kinetic',4,'increased gravity limits an opponent’s acceleration'],['gravity','air',4,'a gravity well restricts flight and aerial mobility'],['mental','stealth',3,'mental awareness can expose an apparent decoy'],['sense','stealth',4,'sound and heat traces reveal concealed movement'],['light','stealth',3,'illumination reduces the value of dark cover'],['sonic','mental',3,'resonance disrupts sustained concentration'],['sonic','stealth',2,'sound can probe a hidden approach'],['temporal','kinetic',3,'local time distortion narrows the speed advantage'],['metal','tech',3,'magnetism interferes with nearby metal machinery'],['matter','earth',3,'reshaping matter changes the defender’s obstacles'],['air','fire',2,'air pressure redirects a flame front'],['physical','mental',1,'rapid physical pressure leaves less time to concentrate'],['numbers','null',2,'multiple attackers stretch a single-target suppression effect'],['copy','energy',2,'temporary mimicry gives a way to answer an energy attack'],['chance','temporal',1,'a plausible deviation complicates a prediction'],['sense','numbers',2,'tracking several signatures reduces the value of decoys']
];
const combinations=[
 ['Teleportation','Super strength','Blink behind a guard and apply close-range force before the opponent can turn.',4],
 ['Portal creation','Energy projection','Redirect beams through portals to create unexpected attack angles.',5],
 ['Portal creation','Super strength','Move physical force through a portal to bypass a blocked approach.',4],
 ['Time manipulation','Super speed','Combine accelerated reactions with a brief local slowdown to control timing.',5],
 ['Precognition','Teleportation','Use an early warning to relocate before the threatened exchange.',4],
 ['Invisibility','Enhanced senses','Track an opponent without revealing the approach.',4],
 ['Flight','Energy projection','Use high ground and ranged pressure without committing to ground contact.',4],
 ['Gravity manipulation','Telekinesis','Control both the weight and direction of moving objects.',5],
 ['Water manipulation','Lightning manipulation','Turn a controlled stream into a risky conductive zone for the opponent.',5],
 ['Water manipulation','Ice manipulation','Create ice barriers without relying on ambient moisture.',5],
 ['Energy absorption','Energy projection','Convert incoming energy into an offensive counterpulse.',5],
 ['Force fields','Regeneration','Create a protected moment to restore stamina.',4],
 ['Intangibility','Teleportation','Alternate brief phasing and spatial jumps to escape containment.',4],
 ['Duplication','Illusion creation','Blend tangible copies with decoys to split attention.',5],
 ['Telepathy','Telekinesis','Sense immediate intentions and move obstacles before an attack begins.',4],
 ['Super intelligence','Technopathy','Use rapid analysis to repurpose surrounding systems.',4],
 ['Shadow manipulation','Invisibility','Use concealment and darkness for repeated unnoticed repositioning.',4],
 ['Earth manipulation','Plant manipulation','Layer stone barriers with roots to close off the approach.',4],
 ['Wind manipulation','Fire manipulation','Shape air currents to steer a contained heat front.',4],
 ['Force fields','Energy projection','Attack from a mobile protected position.',4],
 ['Healing','Invulnerability','Reduce the cost of holding position through repeated pressure.',4],
 ['Power nullification','Super speed','Reach suppression range quickly before the opponent maintains an effect.',5],
 ['Power mimicry','Super intelligence','Identify which limited copied technique is tactically useful.',4],
 ['Light manipulation','Illusion creation','Use light patterns to make decoys harder to distinguish.',4]
];
const sum=a=>a.reduce((x,y)=>x+y,0),avg=a=>sum(a)/Math.max(1,a.length),round=n=>Math.round(n*10)/10;
function combo(kit){
 const named=combinations.filter(([a,b])=>kit.some(x=>x.name===a)&&kit.some(x=>x.name===b)).map(([a,b,text,value])=>({powers:[a,b],text,value}));
 if(!named.length&&kit.length>1){
  const a=kit.find(x=>x.role==='mobility'),b=kit.find(x=>x.role==='offense'||x.role==='control');
  if(a&&b)named.push({powers:[a.name,b.name],text:'Use mobility to create an angle for '+b.short+' instead of attacking head-on.',value:2.5});
  else {const x=kit.find(x=>x.role==='defense'),y=kit.find(x=>x.role==='utility'||x.role==='offense');if(x&&y)named.push({powers:[x.name,y.name],text:'Use '+x.short+' to protect the setup for '+y.short+'.',value:2.5});}
 }
 return named.sort((a,b)=>b.value-a.value);
}
function build(r,p,i){
 const kit=p.roster.map((o,slot)=>{const row=r.deck[o.index],profile=P[row[0]];if(!profile)throw Error('Missing power: '+row[0]);return {name:row[0],...profile,formation:r.formations?.[i]?.indexOf(slot)??-1,rating:avg(row.slice(2,7))};});
 const roles=[...new Set(kit.map(x=>x.role))],combos=combo(kit);
 return {i,name:p.name,kit,roles,combos,tactic:r.tactics?.[i]??0,tacticStages:(r.settings?.enhanced||r.settings?.immersive)?r.tacticHistory?.map(x=>x[i]):null,enhanced:!!(r.settings?.enhanced||r.settings?.immersive),immersive:!!r.settings?.immersive,orders:r.orderHistory?.map(x=>x[i])||[],order:r.orders?.[i]??0,base:round(avg(kit.map(x=>x.rating))),balance:round(roles.length/Math.min(5,kit.length)*100)};
}
function seedRandom(seed){let z=parseInt(seed.slice(0,8),16)>>>0;return ()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296;};}
function edges(a,b){
 const out=[];
 for(const x of a.kit)for(const y of b.kit){
  const c=counters.find(([u,v])=>u===x.element&&v===y.element);
  if(c)out.push({a:x.name,b:y.name,value:c[2],reason:c[3]});
 }
 return out.sort((x,y)=>y.value-x.value||x.a.localeCompare(y.a)||x.b.localeCompare(y.b));
}
const sentence=s=>s[0].toLowerCase()+s.slice(1);
const incidents={
 'Skyline at dusk':['A service bridge retracts between the two roofs. The east stairwell is still open.','The beacon drops below the glass canopy. Reflections make the real platform hard to track.','A maintenance lift rises past the last ledge. Whoever claims the lift has one clean shot at the beacon.'],
 'The drowned city':['Water fills the lower passage. Only the tops of the tram cars still mark a path.','A floodgate opens between the competitors. For three seconds the central courtyard is a moving channel.','The beacon surfaces on the roof of a half-submerged ferry. Its deck is already tilting away.'],
 'The shattered observatory':['The telescope dome rotates across the entrance. Its shadow briefly conceals the upper catwalk.','A counterweight slips. A wall of loose panels slides over the route both competitors were using.','The observatory slit lines up with the summit platform. The beacon is visible through it for one turn.'],
 'Midnight forest':['Two sets of footprints diverge at the creek. Only one leads to the signal.','The lights on the trail cut out. Something moves behind the old watchtower.','Mist parts around the clearing. The beacon hangs beneath a swaying branch, just beyond the stream.'],
 'The orbital training ring':['Gravity cuts out over the central span. Every push now changes the next landing.','The ring rotates a quarter turn. Yesterday’s floor becomes a wall between the two heroes.','The docking clamp disengages. The beacon platform starts to drift from its moorings.'],
 'The crystal canyon':['A dozen glints appear along the canyon wall. Only one comes from the beacon.','A vibration runs through the crystal shelf and the central ledge breaks into separated slabs.','The light reaches the canyon floor. For an instant the true beacon casts a single, unmistakable shadow.'],
 'The desert labyrinth':['From the entrance, both gates look identical. One throws a much longer shadow.','Sand spills through a stone arch and buries the route both heroes mapped on the way in.','The last gate rotates toward its socket. A narrow opening remains between the stone and the beacon.'],
 'The storm station':['The mast flashes twice. The next pulse will travel along the exposed walkway.','A crosswind swings a hanging relay across the main approach. The sheltered path is longer.','The storm breaks over the receiver. One handhold near the beacon sits just beyond the flooded deck.']
};
function sceneText(stage,arena,sides,plays,lead,previousLead){
 const [left,right]=plays,incident=incidents[arena.name][stage];
 const act=(i)=>sentence(plays[i].main.action);
 const name=i=>sides[i].name;
 const beats=[incident];
 if(stage===0){
  beats.push(name(0)+' opens with '+left.main.name+' to '+act(0)+'. Across the arena, '+name(1)+' chooses '+right.main.name+' to '+act(1)+'.');
 }else if(stage===1){
  const i=previousLead===1?0:1,k=1-i;
  beats.push(name(i)+' changes the terms of the chase. With '+plays[i].main.name+', the plan is to '+act(i)+'. '+name(k)+' answers with '+plays[k].main.name+' to '+act(k)+'.');
 }else{
  beats.push(name(0)+' commits '+left.main.name+' to the final approach: '+act(0)+'. '+name(1)+' still has one answer, '+right.main.name+', and uses it to '+act(1)+'.');
 }
 const order=lead<0?[0,1]:[lead,1-lead];let interaction=false;
 for(const i of order){
  const p=plays[i],counter=p.counter;
  if(counter&&counter.a===p.main.name){beats.push(name(i)+' finds a specific opening. '+counter.a+' contests '+counter.b+' because '+counter.reason+'.');interaction=true;break;}
 }
 const linked=order.find(i=>plays[i].synergy);
 if(linked!==undefined){const c=plays[linked].synergy;beats.push(name(linked)+' links '+c.powers.join(' with ')+'. '+c.text);}
 else if(!interaction&&lead>=0&&plays[lead].assist)beats.push(name(lead)+' keeps '+plays[lead].assist.name+' in reserve to '+sentence(plays[lead].assist.action)+'.');
 if(lead<0)beats.push('Both reach the checkpoint together. Neither has room to pull away.');
 else if(stage===0)beats.push(name(lead)+' reaches the first checkpoint with room to turn and face the pursuit.');
 else if(stage===1)beats.push(lead===previousLead?name(lead)+' retains the inside route. One last exchange will decide whether that position holds.':name(lead)+' takes the inside route. The advantage has changed hands with one exchange left.');
 else beats.push(name(lead)+' wins the last exchange at the beacon. The judges combine all three phases for the verdict.');
 return beats;
}

const scenarios=[
 {name:'Dimension evacuation',objective:'the evacuation gate',goals:['locate the evacuation route','clear the blocked escape route','stabilize the exit and escape'],weights:[{mobility:1,utility:1,control:.7,offense:.4,defense:.7},{mobility:.8,utility:.85,control:1,offense:.7,defense:.9},{mobility:1,utility:1,control:.85,offense:.5,defense:.85}],incidents:['A dimensional fracture closes the direct route. Both heroes must find a safe passage.','A collapsing barrier splits the route into two unstable corridors.','The escape gate flickers; the last safe window is about to close.']},
 {name:'City defense',objective:'the protected district',goals:['reach the threatened district','contain the spreading hazard','hold the district through the final surge'],weights:[{mobility:.9,utility:1,control:.8,offense:.5,defense:.8},{mobility:.55,utility:.9,control:1,offense:.75,defense:1},{mobility:.6,utility:1,control:1,offense:.65,defense:1}],incidents:['A simulated hazard spreads across an empty city district. Each hero must reach the control zone.','The hazard divides around two narrow passages; containment and defense matter most.','A final surge tests whether each hero can keep the district protected.']},
 {name:'Direct duel',objective:'the final position',goals:['establish an advantageous position','counter the rival’s attack','secure the decisive position'],weights:[{mobility:1,utility:.7,control:.8,offense:.8,defense:.7},{mobility:.75,utility:.6,control:.9,offense:1,defense:1},{mobility:.85,utility:.6,control:1,offense:1,defense:1}],incidents:['The two heroes enter a neutral training arena from opposite sides.','The arena contracts, reducing opportunities to evade a direct counter.','The final zone narrows to one position. Both heroes have one last exchange.']}
];
function match(a,b,arena,scenario=null){
 const tactics=['Balanced','Press the advantage','Guard & conserve','Coordinate & counter'];
 const sides=[a,b],immersive=!!a.immersive,allEdges=[edges(a,b),edges(b,a)],used=[new Set(),new Set()],fatigue=immersive?[a.carry||0,b.carry||0]:[0,0],details=[],totals=[0,0],momentum=[0,0],memory=[{},{}],lastMain=[null,null],wear=[{},{}];
 for(let j=0;j<phases.length;j++){
  const phase=scenario?{...phases[j],name:['I · Opening objective','II · Turning point','III · Deciding objective'][j],goal:scenario.goals[j],w:scenario.weights[j]}:phases[j],power=[],breakdown=[];
  for(let side=0;side<2;side++){
   const t=sides[side],e=allEdges[side];
   const rank=t.kit.map(x=>({x,value:phase.w[x.role]*6+(arena.edges[x.element]||0)*.6+(e.find(z=>z.a===x.name)?.value||0)*.65+(x.rating-90)*.15-(used[side].has(x.name)?2.3:0)-(immersive?(wear[side][x.name]||0)*.6+(memory[1-side][x.element]||0)*.22:0)+(x.formation===0&&j===0||x.formation===1&&j===1||x.formation===2&&j===2?1.2:0)})).sort((x,y)=>y.value-x.value||x.x.name.localeCompare(y.x.name));
   const main=rank[0].x,assist=rank.find(v=>v.x.name!==main.name)?.x;
   const counter=e.find(z=>z.a===main.name)||(!immersive?e[0]:null),synergy=t.combos.find(z=>z.powers.includes(main.name)&&(!immersive||z.powers.includes(assist?.name)))||null;
   const tactic=t.tacticStages?.[j]??t.tactic,signature=t.enhanced&&synergy&&assist&&synergy.powers.includes(assist.name);
   const base=t.base,role=avg(t.kit.map(x=>phase.w[x.role]))*5,coverage=t.balance*.025,terrain=avg(t.kit.map(x=>arena.edges[x.element]||0))*.9,
    advantage=(counter?.value||0)*.7,cooperation=(synergy?.value||0)*(.55+(signature?.12:0)),drain=fatigue[side];
   // Tactical approaches reward complementary kit choices, never a random modifier.
   const suitable=t.kit.filter(x=>(tactic===1?['offense','mobility']:tactic===2?['defense','utility']:tactic===3?['control','utility']:[]).includes(x.role)).length/t.kit.length;
   const timing=tactic===1?[1,.85,.35][j]:tactic===2?[.35,.85,1][j]:tactic===3?[.55,1,.75][j]:0;
   const formationBonus=(main.formation===0&&j===0||assist?.formation===1&&j===1||main.formation===2&&j===2)?0.35:0;
   const tactical=formationBonus+(tactic?timing*(suitable*2-.45)+(tactic===3&&synergy?.value ? .35 : 0):0);
   const order=t.orders?.[j]??t.order??0,cap=t.kit.find(x=>x.formation===0),leadership=immersive&&cap?.role==='utility'?.25:0;
   const adaptive=immersive?Math.min(.55,(memory[1-side][main.element]||0)*.18):0;
   const conditional=immersive?(order===1&&fatigue[side]>.7&&main.role==='defense'?.45:order===2&&fatigue[side]>.7&&(main.role==='utility'||main.role==='defense')?.45:order===3&&(counter?.value||0)>0?.35:0):0;
   const continuity=immersive?momentum[side]*.18-adaptive-(wear[side][main.name]||0)*.18+leadership+conditional:0;
   const value=base+role+coverage+terrain+advantage+cooperation-drain+tactical+continuity;
   power.push({main,assist,counter,synergy,value,order,cap,adaptive,conditional,continuity,leadership});breakdown.push({base,role:round(role),coverage:round(coverage),terrain:round(terrain),counter:round(advantage),synergy:round(cooperation),fatigue:round(drain),tactic:round(tactical),...(immersive?{continuity:round(continuity)}:{}),total:round(value)});
   used[side].add(main.name);totals[side]+=value*(j===2?1.25:1);
  }
  const lead=power[0].value===power[1].value?-1:power[0].value>power[1].value?0:1,other=1-lead;
  const previous=details.length?sides.findIndex(t=>t.i===details.at(-1).lead):-1;
  details.push({title:phase.name,goal:phase.goal,text:[...sceneText(j,arena,sides,power,lead,previous).map((t,k)=>scenario?(k===0?scenario.incidents[j]:t.replace(/(?:the )?(?:final )?beacon/gi,scenario.objective)):t),...(sides.some(t=>t.tacticStages?.[j]??t.tactic)?sides.map((t,k)=>t.name+' uses '+tactics[t.tacticStages?.[j]??t.tactic??0]+': '+(breakdown[k].tactic>=0?'+':'')+breakdown[k].tactic+' phase points from kit suitability.'):[])],...(immersive?{immersive:power.map((p,k)=>({main:p.main.name,prior:lastMain[k],fatigue:round(fatigue[k]),momentum:momentum[k],wear:wear[k][p.main.name]||0,adaptation:round(p.adaptive),order:p.order,conditional:round(p.conditional),captain:p.cap?.name||null,leadership:round(p.leadership),combination:p.synergy?.text||''}))}:{}),powers:power.flatMap(p=>[p.main.name,...(p.assist?[p.assist.name]:[])]),breakdown,lead:lead<0?null:sides[lead].i});
  if(immersive){
   const d=details.at(-1);
   for(let k=0;k<2;k++){
    const p=power[k],prior=lastMain[k],recover=p.order===2&&fatigue[k]>.7;
    d.text.push(sides[k].name+' uses '+p.main.name+(prior?' after earlier relying on '+prior:' in the opening')+'. '+(p.adaptive>0?'The rival has seen this element before and adjusts its defense. ':'')+(p.cap&&p.leadership?'The utility-focused lead '+p.cap.name+' improves coordination. ':'')+(p.conditional?'The conditional order activates. ':'')+(p.synergy?p.synergy.text+' ':'')+'Accumulated fatigue: '+round(fatigue[k])+'; continuity adjustment: '+round(p.continuity)+' points.');
    lastMain[k]=p.main.name;wear[k][p.main.name]=(wear[k][p.main.name]||0)+1;memory[k][p.main.element]=(memory[k][p.main.element]||0)+1;
    if(lead>=0)momentum[k]=Math.max(-2,Math.min(2,momentum[k]+(lead===k?1:-1)));
    if(recover)fatigue[k]=Math.max(0,fatigue[k]-.35);
   }
  }
  for(let k=0;k<2;k++){const recover=sides[k].kit.some(x=>x.name==='Regeneration'||x.name==='Healing'||x.name==='Energy absorption');fatigue[k]+=Math.max(.3,(lead===k?.8:1.35)-(recover?.55:0));}
 }
 // No random winner: decisive objective is weighted, followed by unrounded score and raw balanced rating.
 const winner=totals[0]===totals[1]?(a.base===b.base?(a.kit.map(x=>x.name).sort().join('|').localeCompare(b.kit.map(x=>x.name).sort().join('|'))<=0?a.i:b.i):a.base>b.base?a.i:b.i):totals[0]>totals[1]?a.i:b.i;
 const wi=winner===a.i?0:1,li=1-wi,w=sides[wi],lose=sides[li],delta=Math.abs(totals[0]-totals[1])/3.25;
 const axes=['base','role','coverage','terrain','counter','synergy','fatigue','tactic',...(immersive?['continuity']:[])],labels={base:'individual power quality',role:'phase suitability',coverage:'role diversity',terrain:'arena fit',counter:'direct ability counters',synergy:'power combinations',fatigue:'remaining endurance',tactic:'chosen tactical approach',continuity:'momentum, adaptation and earlier exertion'};
 const why=axes.map(k=>({k,d:sum(details.map((d,j)=>((d.breakdown[wi][k]||0)-(d.breakdown[li][k]||0))*(k==='fatigue'?-1:1)*(j===2?1.25:1)))/3.25})).sort((x,y)=>y.d-x.d).filter(x=>x.d>0);
 const key=why.slice(0,3).map(x=>labels[x.k]+' (+'+round(x.d)+')').join(', ');
 const conclusion=w.name+' completes '+(scenario?scenario.objective:'the beacon objective')+' and advances. '+(totals[0]===totals[1]?'The builds finished on equal points. The published tie-break uses base quality, then the sorted power names.':'The margin is '+round(delta)+' modeled points. '+(key?'The biggest advantages were '+key+'.':''))+' '+(allEdges[wi][0]?allEdges[wi][0].a+' was especially useful against '+allEdges[wi][0].b+'. ':'')+(w.combos[0]?w.combos[0].text:'')+(lose.combos[0]?' '+lose.name+' remained dangerous through '+lose.combos[0].powers.join(' + ')+', but the combined matchup did not overcome the winner’s advantages.':'');
 return {a:a.i,b:b.i,arena,...(scenario?{scenario:scenario.name}:{}),winner,scenes:details,score:totals.map(x=>round(x/3.25)),conclusion};
}
function run(r){
 const rng=seedRandom(r.commitment),builds=r.players.map((p,i)=>build(r,p,i)),seed=builds.slice().sort((a,b)=>(b.base+b.balance*.025+(b.combos[0]?.value||0)*.55)-(a.base+a.balance*.025+(a.combos[0]?.value||0)*.55)||a.i-b.i).map(x=>x.i);
 let active=seed.slice(),size=2**Math.ceil(Math.log2(active.length)),roundNumber=0;
 const matches=[],stages=[],out=[],venue=arenas.slice(),carry=builds.map(()=>0);
 while(active.length>1){
  const byes=active.slice(0,Math.max(0,size-active.length)),pair=active.slice(byes.length),next=byes.slice(),stage={name:active.length===2?'Championship':'Round '+(++roundNumber),matches:[],byes};
  while(pair.length){const a=pair.shift(),b=pair.pop();if(b===undefined){next.push(a);break;}
   if(!venue.length)venue.push(...arenas);const arena=venue.splice(Math.floor(rng()*venue.length),1)[0],scenario=r.settings?.alternateScenarios?scenarios[(parseInt(r.commitment.slice(8,16),16)+matches.length)%scenarios.length]:null,m=match({...builds[a],carry:carry[a]},{...builds[b],carry:carry[b]},scenario?{...arena,desc:arena.desc.replace(/(?:the )?(?:final )?beacon/gi,scenario.objective)}:arena,scenario);
   if(r.settings?.immersive)carry[m.winner]=Math.min(2,carry[m.winner]+.65);stage.matches.push(matches.length);matches.push(m);next.push(m.winner);out.push(m.winner===a?b:a);
  }
  stages.push(stage);active=next.sort((a,b)=>seed.indexOf(a)-seed.indexOf(b));size/=2;
 }
 const winner=active[0],last=matches.at(-1),champ=builds[winner];
 return {kind:'power',title,winner,ranking:[winner,...out.reverse()],builds,matches,stages,reason:last.conclusion,mvp:champ.combos[0]?.powers.join(' + ')||champ.kit[0].name,model:'Every roster becomes one hero. Three phases weigh balanced power ratings, tactical roles, terrain, explicit counters, compatible combinations and fatigue. The final objective has 25% more weight than either earlier phase. The arena and the powers selected in each exchange vary with the sealed draft; no random upset or hidden dice roll determines the result. Abilities have stated limits; all confrontations are fictional, non-graphic contests.'};
}
return {title,run,build,match,arenas,combinations};
})();
