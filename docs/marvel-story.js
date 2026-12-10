'use strict';
// A scene-based, deterministic fictional chronicle. Every move is written for the screen incarnation.
window.DraftMarvelStory=(()=>{
const moves={
"Infinity Ultron":["turns the Space and Reality Stones on @, cutting off every escape route","layers an Infinity Stone barrier over his vibranium armor"],
"Strange Supreme":["unleashes the absorbed creatures and traps @ inside a collapsing spell circle","raises nested mystical shields and draws on the entities he absorbed"],
"Dormammu":["folds the Dark Dimension around @, trapping them outside ordinary space","draws the battlefield deeper into the Dark Dimension"],
"The Watcher":["steps between realities and intercepts @ with a cosmic energy wave","moves between dimensions to avoid being pinned down"],
"Loki — God of Stories":["threads the living timelines around @, isolating that branch from the fight","anchors himself to the branching timelines rather than meeting force with force"],
"Thanos — six Stones":["uses the Space Stone to hold @ in place and brings the other Stones to bear","reshapes the surroundings with the Reality Stone"],
"Dark Phoenix":["seizes @ with Phoenix-powered telekinesis and tears away their escape routes","forms a psychic barrier with the Phoenix Force"],
"Hela":["surrounds @ with a rain of conjured blades that closes off the ground","conjures a wall of blades and draws on her Asgardian strength"],
"Magneto":["pulls surrounding metal into a moving cage around @","raises a magnetic barrier from nearby metal"],
"Professor X":["reaches into @'s mind to interrupt their concentration","retreats into a carefully guarded mental defense"],
"Cassandra Nova":["uses telekinesis to hold @ still while pressing into their thoughts","projects a telekinetic barrier and shields her mind"],
"Apocalypse":["reshapes the terrain around @ and brings his augmented mutant strength to bear","uses his mutant abilities to reinforce his armor"],
"Silver Surfer":["sweeps past @ and releases a concentrated beam of the Power Cosmic","rides his board out of the path of the attack"],
"Ghost Rider":["sends his enchanted chain spiraling toward @ through a wall of hellfire","surrounds himself with supernatural flames"],
"The Spot":["opens a portal beneath @ and redirects their escape through another dimension","slips into a portal whenever his opponent closes in"],
"Deadpool":["dives past @'s guard, improvising with his paired swords and equipment","keeps moving and relies on his healing to get back up"],
"Wolverine":["closes the distance with his adamantium claws, cutting through obstacles around @","uses his adamantium skeleton and healing to endure the exchange"],
"Storm":["whips up a violent crosswind around @ before calling down a bolt of lightning","rides a current of air above the danger"],
"Captain Marvel":["rockets toward @ in a blaze of photon energy, releasing a concentrated burst","draws on her photon-charged endurance"],
"Ego":["extends Celestial tendrils through the ground beneath @","reforms his Celestial manifestation around the source of his power"],
"Nightcrawler":["teleports behind @ in a flash of blue smoke, then tries to unsettle their footing","vanishes in a cloud of smoke and reappears out of reach"],
"Spider-Man 2099":["uses his talons and futuristic suit to pursue @ across the terrain","uses his enhanced reflexes and suit to take an evasive route"],
"Scarlet Witch":["casts a chaos-magic hex that distorts the space around @","holds a crimson magical barrier in place"],
"Thor":["swings Stormbreaker and sends a burst of lightning toward @","raises Stormbreaker to meet the attack"],
"Hulk":["uses his immense strength to tear a path toward @ and force them back","braces with his gamma-enhanced strength"],
"Iron Man":["reconfigures his Mark 85 nanotech into a focused repulsor barrage aimed at @","rebuilds the nanotech armor into a shield"],
"Doctor Strange":["opens golden portals around @ and draws a binding spell across them","casts a protective spell and opens an escape portal"],
"Vision":["phases through obstacles to reposition and aims a Mind Stone energy beam at @","turns intangible to evade a direct hit"],
"Shang-Chi":["sends the Ten Rings looping around @ before releasing their stored momentum","circles the Ten Rings into a protective formation"],
"Spider-Man":["uses his webs to anchor @'s movements and swings around their defense","follows his spider-sense and swings clear"],
"Captain America":["ricochets his vibranium shield past @'s guard and moves to control the exit","braces behind his shield"],
"Black Panther":["uses his vibranium suit to close on @ and release stored kinetic energy","absorbs impacts through his vibranium armor"],
"Ant-Man":["shrinks below @'s line of sight before growing at close range","changes size to slip out of reach"],
"Quicksilver":["circles @ faster than the eye can follow, trying to take away their footing","accelerates out of the path of danger"],
"Mystique":["changes her appearance to draw @ into a close-range feint","shifts her appearance and tries to disappear among the confusion"],
"Rogue":["rushes @ and reaches for contact to borrow their abilities","uses her absorbed strength and flight to evade the attack"],
"Gambit":["charges a handful of playing cards and sends them toward @ from several angles","uses his charged staff to vault away"],
"Cyclops":["opens his visor in a controlled arc, sweeping an optic blast toward @","adjusts his visor and uses cover"],
"Juggernaut":["builds unstoppable momentum and barrels through the terrain toward @","plants his feet and relies on his massive durability"],
"Cable":["uses his futuristic equipment to target @'s escape route","uses his cybernetic systems and tactical training to find cover"],
"Venom":["extends symbiote tendrils toward @ and tries to pull them off balance","reforms his symbiote around himself"],
"Carnage":["sends crimson symbiote tendrils across the ground toward @","changes the shape of his symbiote to avoid being held"],
"Green Goblin":["sweeps past @ on his glider and releases a distracting volley of pumpkin bombs","banks his glider away from the approaching threat"],
"Doctor Octopus":["anchors his mechanical arms to the ground and reaches toward @ from different angles","uses his four mechanical arms to brace and retreat"],
"Electro":["channels electricity through the surrounding structures toward @","disperses into electrical energy to escape"],
"Sandman":["raises a moving wall of sand around @ and tries to bury their escape route","breaks into loose sand and attempts to reform"],
"Lizard":["uses his reptilian speed to close on @ from an unexpected angle","uses his enhanced reflexes and regenerative abilities"],
"Miles Morales":["vanishes into camouflage and sends a bioelectric venom blast toward @","turns invisible and moves with his spider-sense"],
"Spider-Gwen":["spins a web line around @ from above and changes direction in midair","swings away with acrobatic precision"],
"Moon Knight":["casts his crescent darts toward @ while closing the distance in Khonshu's armor","uses Khonshu's supernatural armor to endure the exchange"],
"Agatha Harkness":["casts a binding spell on @ and attempts to absorb any magic they release","draws on centuries of spellcraft to protect herself"],
"Wong":["opens a portal in @'s path and seals it behind a defensive spell","creates a ring of golden wards"],
"Ancient One":["folds space into Mirror Dimension geometry around @","shifts into a protected mystical space"],
"Odin":["channels ancient Asgardian magic toward @","draws on his vast Asgardian power"],
"Gorr":["calls living shadows around @ and advances with the Necrosword","slips into the shadows to avoid a direct confrontation"],
"Daredevil":["uses his heightened hearing to locate @ and strikes at their exposed equipment with his batons","listens for the incoming movement and takes cover"],
"Kingpin":["uses his imposing strength to block @'s route and close the distance","braces himself and tries to force a way through"],
"Blade":["uses his hybrid reflexes to outmaneuver @ and closes with his sword","relies on enhanced senses and fast reflexes"],
"Fantastic Four — Mister Fantastic":["stretches around the terrain to restrain @ and redirect their momentum","stretches away from the direct attack"],
"Invisible Woman":["creates a force-field enclosure around @ and compresses the available space","raises an invisible shield around herself"],
"Human Torch":["takes flight and sends a concentrated wave of fire toward @","flies into the air to escape the attack"],
"The Thing":["uses his rocky strength to toss obstacles aside and close on @","braces his stone-like frame against the force"],
"Doctor Doom":["channels electricity through his armor and toward @ while advancing behind it","uses his metallic body and engineering to shield himself"],
"Galactus":["engulfs the surrounding region in cosmic energy, leaving @ no safe route","draws on his vast cosmic existence"],
"Drax":["charges @ through the chaos and tries to overpower them at close range","uses his physical endurance to keep his footing"],
"Gamora":["outmaneuvers @ with precise footwork and a sword feint","uses her training to evade the incoming attack"],
"Groot":["grows a cage of interlocking branches around @","weaves protective living branches around himself"],
"Valkyrie":["uses her Asgardian strength and swordsmanship to drive @ back","braces behind her weapon and Asgardian endurance"],
"Winter Soldier":["uses his cybernetic arm to block @'s path and press into close range","raises his metal arm to shield himself"],
"Black Widow":["uses an electrified Widow's Bite and a precisely timed feint against @","moves behind cover and looks for an opening"],
"Hawkeye":["fires a trick arrow at the ground near @ to control their movement","uses a grappling arrow to reposition"],
"Kate Bishop":["uses a cable arrow to cut off @'s escape route before changing position","fires a grappling arrow to reach higher ground"],
"Yelena Belova":["uses her training and wrist-mounted equipment to surprise @","takes cover and searches for a way to retreat"],
"She-Hulk":["uses her gamma strength to block @'s advance and force them away","braces with her gamma-enhanced endurance"],
"Red Hulk":["raises a wave of heat as he charges @ with gamma-powered strength","uses his heat and strength to resist the pressure"],
"Namor":["accelerates from above and dives toward @ with his enhanced strength","maneuvers through the air on his ankle wings"],
"Red Skull":["tries to outmaneuver @ with a calculated diversion and enhanced strength","tries to find cover and an escape route"],
"Star-Lord":["activates his jet boots and redirects a burst from his blasters toward @","uses his jet boots to evade the attack"],
"Nebula":["uses her cybernetic enhancements to flank @ and close with her equipment","uses her cybernetic resilience to escape the first exchange"],
"Rocket Raccoon":["deploys an improvised device that disrupts @'s movement","scrambles behind cover while recalibrating his equipment"],
"War Machine":["locks his powered armor onto @ and releases a coordinated repulsor barrage","uses his reinforced armor and flight systems"],
"Falcon":["sweeps low on his mechanical wings and redirects his momentum toward @","banks away on his wings"],
"White Vision":["uses density control to bypass obstacles and sends an energy beam toward @","turns intangible to avoid the attack"],
"Vulture":["dives toward @ on his mechanical wings and tries to box them in","folds his wings to maneuver through a narrow escape route"],
"Mysterio":["projects misleading holograms to draw @ away from the real drones","hides his true location among holographic doubles"],
"Shuri":["reconfigures her vibranium technology into a targeted energy pulse aimed at @","uses her suit and technical readings to anticipate the attack"],
"Killmonger":["charges toward @ in vibranium armor, releasing stored kinetic energy","absorbs impacts through his suit"],
"Ultron":["coordinates his robotic systems and sends an energy barrage toward @","reinforces his synthetic body"],
"Jane Foster — Mighty Thor":["hurls the reforged Mjolnir and sends its fragments around @ in a lightning-charged arc","recalls Mjolnir and braces behind its power"],
"Ms. Marvel":["builds a hard-light barrier around @ and leaps across crystalline platforms","forms a hard-light shield"],
"Mantis":["tries to reach @ and use her empathic abilities to interrupt their focus","keeps clear of the attack while searching for a chance to make contact"],
"Adam Warlock":["takes flight and releases a surge of golden cosmic energy toward @","draws on his enhanced cosmic endurance"],
"Captain America — Mjolnir":["combines Mjolnir's lightning with a shield ricochet toward @","raises his shield and calls Mjolnir back"],
"Spider-Man — Tobey Maguire":["sprays organic webs around @ and swings into a new position","relies on his spider-sense and organic webs to evade"],
"Spider-Man — Andrew Garfield":["fires rapid webs from several angles toward @ before vaulting overhead","uses his heightened reflexes to dodge"],
"Thor — Ragnarok":["channels lightning through his fists and drives the storm toward @","summons lightning and braces with Asgardian resilience"],
"Hulk — Avengers":["leaps across the battlefield and brings immense gamma strength against @","uses his massive strength and durability to hold his ground"],
"Iron Man — Hulkbuster":["locks his reinforced Hulkbuster arms into position and tries to contain @","uses the reinforced armor to brace against the attack"],
"Thanos — no Stones":["uses his Titan strength and double-edged weapon to drive @ out of position","braces against the incoming force with his Titan endurance"],
"Loki — Avengers":["creates several illusions of himself to distract @ before redirecting a blast of magic","uses illusion magic to obscure his real location"],
"Jean Grey":["reaches toward @ with telekinesis while applying psychic pressure","creates a telekinetic shield and guards her mind"],
"Magneto — X-Men '97":["draws metal from the surrounding structures into a precise magnetic trap around @","forms a carefully controlled magnetic field"],
"Spider-Man — Iron Spider":["uses his mechanical spider limbs to anchor himself and web @ from several angles","uses the Iron Spider suit to block the approach and swing away"],
"Wolverine — Deadpool & Wolverine":["uses the adamantium claws to carve through the obstacles around @ and close in","relies on his adamantium and regeneration to keep going"],
"Black Panther — Shuri":["channels stored energy through her Black Panther suit and closes on @","absorbs impacts and uses her suit's technology"],
"Captain Marvel — Endgame":["accelerates into a photon-charged rush toward @ and follows with a cosmic burst","holds her position with photon-enhanced endurance"]
};
const total=a=>a.reduce((s,v)=>s+v,0);
const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
const replace=(str,n)=>str.split('@').join(n);
const affinity=(a,b)=>{
 const A=a.kind,B=b.kind;
 if(A==='magnetic'&&['tech','phase'].includes(B))return 1.32;
 if(A==='portal'&&['strong','regen','agile','size'].includes(B))return 1.28;
 if(A==='mind'&&['strong','leader','tech','illusion'].includes(B))return 1.16;
 if(A==='absorb'&&['energy','mystic','ward','weather'].includes(B))return 1.24;
 if(A==='timeline'&&['reality','realm'].includes(B))return 1.22;
 if(A==='ward'&&['reality','realm','cosmic','mystic'].includes(B))return 1.18;
 if(A==='reality'&&['strong','energy','tech','agile','regen'].includes(B))return 1.25;
 if(A==='weather'&&['regen','phase','tech'].includes(B))return 1.14;
 if(A==='energy'&&B==='regen')return 1.11;
 if(A==='mystic'&&B==='regen')return 1.18;
 if(B==='phase'&&['strong','leader','agile'].includes(A))return .75;
 if(B==='portal'&&['strong','agile','leader'].includes(A))return .80;
 if(B==='mind'&&A==='illusion')return .82;
 return 1;
};
const rivalryPairs=[['Professor X','Magneto'],['Professor X','Cassandra Nova'],['Iron Man','Ultron'],['Thor','Loki'],['Thanos','Drax'],['Doctor Strange','Scarlet Witch'],['Spider-Man','Green Goblin'],['Spider-Man','Doctor Octopus'],['Venom','Carnage'],['Wolverine','Deadpool'],['Captain America','Red Skull'],['Magneto','Apocalypse'],['Black Panther','Killmonger'],['Scarlet Witch','Agatha Harkness']];
const rival=(a,b)=>rivalryPairs.some(([x,y])=>(a.name.includes(x)&&b.name.includes(y))||(a.name.includes(y)&&b.name.includes(x)));
function run(r){
 const immersive=!!r.settings?.immersive,cinematic=!!r.settings?.cinematic;
 let seed=parseInt(r.commitment.slice(0,8),16)>>>0;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const teams=r.players.map((p,side)=>p.roster.map((o,slot)=>{
  const row=r.deck[o.index],name=row[0],profile=window.DraftMarvelProfiles[name],move=moves[name];
  if(!profile||!move)throw Error('Missing screen-character story profile: '+name);
  const [power,versatility,durability,strategy,teamwork]=row.slice(2);
  const rating=power*.34+versatility*.22+durability*.20+strategy*.14+teamwork*.10;
  return {name,side,formation:r.formations?.[side]?.indexOf(slot)??-1,tier:profile.tier,kind:profile.kind,power,versatility,durability,strategy,teamwork,rating,base:window.DraftMarvelPower(row),move,price:o.price,active:true,stamina:1,uses:0,elims:0,assists:0,impact:0,history:[],adapted:{},guardWear:0};
 }));
 const people=teams.flat(),initial=people.length,live=()=>people.filter(x=>x.active),liveSides=()=>teams.map((t,i)=>t.some(x=>x.active)?i:-1).filter(x=>x>=0);
 const teamName=x=>r.players[x.side].name,events=[],out=[],rescueCount=teams.map(()=>0);let allianceCount=0,scene=0,lastPact=-99,previousActor=null;
 let inEncounter=false;
 const cutoff=Math.max(1,Math.floor(r.deck.length/3));
 const tactic=x=>((r.settings?.enhanced||immersive)?r.tacticHistory?.[(scene-(inEncounter?1:0))<cutoff?0:1]?.[x.side]:null)??r.tactics?.[x.side]??0;
 const namedPairs=[
  ['Doctor Strange','Wong','Intersecting portals redirect the attack around the defense.'],
  ['Thor','Iron Man','Thor charges the armored fighter’s energy systems for a combined strike.'],
  ['Captain America','Iron Man','The shield redirects repulsor energy into a new angle.'],
  ['Storm','Magneto','Lightning and magnetism constrain the battlefield from separate directions.'],
  ['Professor X','Jean Grey','Their complementary psychic abilities overwhelm a single defensive focus.'],
  ['Scarlet Witch','Vision','Chaos magic occupies the defense while density control opens another route.'],
  ['Rocket Raccoon','Groot','Groot creates mobile cover for the ranged attack.'],
  ['Spider-Man','Doctor Strange','Portals redirect web-assisted movement into unexpected angles.'],
  ['Loki — God of Stories','Strange Supreme','Anchored timelines create an opening for layered dimensional magic.']
 ];
 const pairFor=(a,h)=>(r.settings?.enhanced||immersive)&&namedPairs.find(([x,y])=>(a.name===x&&h.name===y)||(a.name===y&&h.name===x));

 const stage=()=>((scene-(inEncounter?1:0))<cutoff?0:1);
 const order=x=>immersive?(r.orderHistory?.[stage()]?.[x.side]??r.orders?.[x.side]??0):0;
 const activeTeam=x=>teams[x.side].filter(y=>y.active);
 const captain=x=>activeTeam(x).find(y=>y.formation===0);
 const captainEffect=x=>{const c=captain(x);return c?Math.max(0,(c.strategy+c.teamwork-170)/1000)+(c.kind==='leader'?.018:0):0;};
 const strongestOnTeam=x=>activeTeam(x).every(y=>y.base<=x.base);
 const arenas=[
  {name:'Metal wreckage',kinds:['magnetic','tech','phase'],note:'metal structures offer material or cover'},
  {name:'Open skyline',kinds:['energy','cosmic','weather'],note:'open air provides room for ranged and aerial abilities'},
  {name:'Fractured corridors',kinds:['portal','agile','illusion'],note:'tight routes reward repositioning and concealment'},
  {name:'Unstable dimensional threshold',kinds:['realm','timeline','ward'],note:'dimensional instability rewards anchoring and containment'}
 ];
 const venue=()=>arenas[(parseInt(r.commitment.slice(8,16),16)%arenas.length+Math.floor((scene-(inEncounter?1:0))/Math.max(1,Math.ceil(initial/4))))%arenas.length];
 const momentum=teams.map(()=>0),teamMemory=teams.map(()=>({}));
 const attackMod=(a,b)=>{if(!immersive)return 1;const learn=Math.min(.045,(teamMemory[b.side][a.kind]||0)*.012);return (1+(venue().kinds.includes(a.kind)?.035:0)+momentum[a.side]*.007+captainEffect(a)-learn+(order(a)===3&&activeTeam(b).length===1?.025:0)-(order(a)===2&&a.stamina<.8?.025:0));};
 const guardMod=b=>immersive?1+(order(b)===1&&strongestOnTeam(b)?.035:0)+captainEffect(b)*.5-b.guardWear:1;
 const strength=x=>x.base*x.stamina,attack=(a,b)=>strength(a)*affinity(a,b)*(1+a.strategy/1000)*(a.formation===0?1.025:1)*(tactic(a)===1?1.035:tactic(a)===2?.98:tactic(a)===3&&affinity(a,b)>1?1.025:1)*attackMod(a,b),defend=b=>strength(b)*(1+b.durability/1200)*(b.formation===2?1.025:1)*(tactic(b)===2?1.04:tactic(b)===1?.985:1)*guardMod(b);;
 const alternate={
 "Infinity Ultron":"projects a beam from the Mind Stone while the Space Stone strips away @'s escape route",
 "Strange Supreme":"surrounds @ with a web of summoned mystical creatures and closes a protective spell around himself",
 "Dormammu":"draws @ into a pocket of the Dark Dimension where ordinary distance no longer offers protection",
 "The Watcher":"follows @ between realities and meets the escape with a barrier of cosmic force",
 "Loki — God of Stories":"gathers the branching timelines into a glowing knot around @'s reality, cutting it off from the wider battle",
 "Thanos — six Stones":"uses the Power Stone to amplify his attack while the Space Stone restricts @'s movement",
 "Dark Phoenix":"lifts the surrounding debris telekinetically and closes a ring of Phoenix energy around @",
 "Silver Surfer":"circles @ on his board and directs a wave of cosmic force from above",
 "Scarlet Witch":"turns the space around @ into a shifting red hex, disrupting the route they were trying to take",
 "Galactus":"draws energy into a vast cosmic field centered on @",
 "Odin":"uses Asgardian magic to bind @ and calls down a surge of divine force",
 "Hela":"conjures blades from several directions, leaving @ no clear avenue of retreat",
 "Ego":"extends Celestial energy across the terrain and cuts off @'s path",
 "Apocalypse":"uses his enhanced mutant abilities to collapse the cover surrounding @ and close the distance",
 "Magneto":"tears metallic debris from the ground and surrounds @ with a rotating magnetic formation",
 "Magneto — X-Men '97":"redirects the metal around @ into a dense, controlled barrier",
 "Cassandra Nova":"presses into @'s thoughts while using telekinesis to block their movement",
 "The Spot":"redirects the attack through a series of interconnected portals, turning the geometry against @",
 "Ghost Rider":"sweeps his supernatural chain across the escape route and closes in on @ through the flames",
 "Storm":"creates a high-pressure updraft around @, then focuses lightning into the exposed position",
 "Thor":"throws Stormbreaker through the approaching attack and calls lightning toward @",
 "Thor — Ragnarok":"leaps into the air and unleashes a concentrated surge of awakened thunder at @",
 "Captain Marvel":"changes direction at full speed and sends a wave of photon energy toward @",
 "Captain Marvel — Endgame":"rises above the fighting and drives a photon-powered attack down toward @",
 "Hulk":"drives the terrain aside with a gamma-powered strike, denying @ room to maneuver",
 "Hulk — Avengers":"launches himself through the obstacles and uses his enormous strength to overwhelm @",
 "Doctor Strange":"rotates the Mirror Dimension around @ and sends a binding spell through a golden portal",
 "Vision":"changes density to pass the defense and focuses the Mind Stone toward @",
 "White Vision":"phases around @'s cover and reappears on the other side with a focused energy attack",
 "Rogue":"uses her absorbed strength to close the gap with @ and tries to disrupt their abilities through contact",
 "Agatha Harkness":"draws purple magic into a trap around @, seeking to drain the power sustaining it",
 "Ancient One":"redirects the surroundings through a sequence of mystical folds to isolate @",
 "Gorr":"moves through the shadows behind @ and uses the Necrosword to close off their position",
 "Invisible Woman":"extends her force field into a smaller enclosure that cuts @ off from the rest of the fight",
 "She-Hulk":"blocks the retreat with sheer strength and forces @ away from the remaining fighters",
 "Red Hulk":"builds a wave of gamma heat and closes on @ with overwhelming momentum",
 "Namor":"changes direction in midflight and dives into @'s flank",
 "Jane Foster — Mighty Thor":"splits Mjolnir into lightning-charged fragments and recalls them around @",
 "Adam Warlock":"surges forward through the air with a focused burst of golden energy toward @",
 "Captain America — Mjolnir":"calls down lightning as his shield arcs toward @ from a different angle",
 "Thanos — no Stones":"uses his double-edged blade and Titan strength to interrupt @'s counterattack",
 "Jean Grey":"moves the surrounding debris telekinetically to break @'s line of attack"
 };
 const face=(x,n)=>replace(x.uses%2===0&&alternate[x.name]?alternate[x.name]:x.move[0],n);
 const log=(type,title,text,chars=[],extra={})=>events.push({turn:scene,type,title,text,characters:[...new Set(chars.map(x=>typeof x==='string'?x:x.name))],...extra});
 const list=a=>a.length<2?a[0]||'':a.length===2?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a.at(-1);
 const nameList=a=>list(a.map(x=>x.name));
 const pressure=x=>{x.uses++;x.stamina=Math.max(.63,x.stamina*(tactic(x)===2||immersive&&order(x)===2&&x.stamina<.8?.94:tactic(x)===1?.895:.91));if(immersive)x.guardWear=Math.min(.055,x.guardWear+.008);};
 const matchupTitle=(a,b)=>a.name+' vs. '+b.name;
 // Only a viable power advantage (including explicit combined power) can cause an elimination.
 const solo=(a,b)=>a.tier>=b.tier&&attack(a,b)>=defend(b)*.999;
 function synergyFor(a,h){if(!immersive)return null;
  const pair=[a.kind,h.kind],has=k=>pair.includes(k);
  if(has('portal')&&['energy','cosmic','mystic','tech'].some(has))return 'A portal redirects the ranged attack around the defensive angle.';
  if(has('ward')&&['energy','tech','mystic','mind'].some(has))return 'A protective barrier holds the position while the other fighter concentrates.';
  if(has('mind')&&['strong','agile','tech'].some(has))return 'Psychic pressure divides the opponent’s attention while the partner closes the distance.';
  if(has('magnetic')&&has('weather'))return 'Magnetic restraints and focused weather pressure cut off separate escape paths.';
  return null;
 }
 function group(a,b,allies){
  const eligible=allies.filter(x=>x!==a&&x!==b&&x.active&&x.tier>=Math.max(1,b.tier-1));
  const sorted=eligible.sort((x,y)=>attack(y,b)-attack(x,b)||x.uses-y.uses);
  let force=attack(a,b),helpers=[];
  for(const h of sorted.slice(0,3)){
   if(force>=defend(b)*1.04&&helpers.length)break;
   const diversity=h.kind===a.kind?.72:.92;
   force+=attack(h,b)*diversity*(h.formation===1?1.04:1)*(tactic(a)===3?1.06:1)*(pairFor(a,h)?1.08:synergyFor(a,h)?1.045:1);helpers.push(h);
  }
  return helpers.length&&a.tier>=b.tier-1&&helpers.every(h=>h.tier<=a.tier&&!solo(h,b))&&force>=defend(b)*1.04?{a,b,helpers,force}:null;
 }
 function possibleCoalition(){
  if(liveSides().length<3||allianceCount>=Math.min(2,Math.floor((teams.length-1)/2))||scene-lastPact<5||scene<Math.min(8,Math.floor(initial*.38))||live().length<5)return null;
  const threat=live().slice().sort((a,b)=>strength(b)-strength(a)||b.tier-a.tier)[0];
  if(threat.tier<4)return null;
  const opponents=live().filter(x=>x.side!==threat.side&&x.tier>=threat.tier-1);
  const candidates=[];
  for(const a of opponents){
   for(const partner of opponents.filter(x=>x.side!==a.side)){
    // Cross-team allies must actually contribute. Add more only when a two-person attack is insufficient.
    let helpers=[partner],force=attack(a,threat)+attack(partner,threat)*(partner.kind===a.kind?.72:.92)*(synergyFor(a,partner)?1.045:1);
    const extra=opponents.filter(x=>x!==a&&x!==partner).sort((x,y)=>attack(y,threat)-attack(x,threat));
    for(const h of extra.slice(0,2)){if(force>=defend(threat)*1.08)break;force+=attack(h,threat)*.85;helpers.push(h);}
    if(force>=defend(threat)*1.08)candidates.push({a,b:threat,helpers,force,coalition:true});
   }
  }
  // A meaningful pact favors complementary powers rather than simply dogpiling with the biggest roster.
  candidates.sort((x,y)=>(y.a.tier-x.a.tier)*5+(affinity(y.a,threat)-affinity(x.a,threat))*20+(new Set([y.a,...y.helpers].map(z=>z.kind)).size-new Set([x.a,...x.helpers].map(z=>z.kind)).size)*3+(x.helpers.length-y.helpers.length)*2+(y.force-x.force)*.025);
  return candidates[0]||null;
 }
 function choose(){
  const contenders=live(),candidates=[],progress=scene/Math.max(1,initial-1);
  const pact=possibleCoalition();if(pact)return pact;
  const apex=contenders.reduce((x,y)=>strength(y)>strength(x)?y:x);
  for(const b of contenders)for(const a of contenders){
   if(a.side===b.side)continue;
   const ok=solo(a,b),allies=teams[a.side].filter(x=>x.active),g=ok?null:group(a,b,allies);
   if(!ok&&!g)continue;
   const close=6-Math.abs(a.tier-b.tier),edge=affinity(a,b),difficulty=Math.min(2,Math.abs(Math.log((ok?attack(a,b):g.force)/defend(b))));
   // In a large battle, opening encounters favor comparable fighters. Heavier powers enter later.
   const early=progress<.40?(6-b.tier)*3.3:progress<.78?(6-b.tier)*2.1:(6-b.tier)*1.4;
   const freshness=Math.max(0,3-a.uses*.8);
   const spotlight=initial>=8&&scene>=2&&scene<Math.max(4,initial*.36)&&a===apex&&a.tier>=4&&!a.elims&&b.tier>=3?10:0;
   const value=early+close*1.9+freshness+spotlight+(rival(a,b)?6:0)+(edge-1)*9-difficulty*.6-(a===previousActor?2:0)+(g?1.2:0)+rng()*.65;
   candidates.push({a,b,helpers:g?.helpers||[],force:ok?attack(a,b):g.force,score:value});
  }
  // Equal rated fighters cannot deadlock; numerical tie-break only within the highest available tier.
  if(!candidates.length){
   const top=contenders.slice().sort((a,b)=>b.tier-a.tier||strength(b)-strength(a)||b.strategy-a.strategy)[0];
   const b=contenders.filter(x=>x.side!==top.side).sort((a,b)=>strength(a)-strength(b))[0];
   candidates.push({a:top,b,helpers:[],force:attack(top,b),tieBreak:true,score:0});
  }
  return candidates.sort((a,b)=>b.score-a.score)[0];
 }
 const resolutions={
  portal:b=>b.name+' is cast through a sealed portal beyond the battlefield. No route back remains.',
  realm:b=>b.name+' is isolated beyond the battlefield as the dimensional gateway closes.',
  timeline:b=>b.name+' is confined to an isolated branch of the multiverse, outside the battle.',
  reality:b=>b.name+' is removed from the battlefield by the altered reality; the contest moves on without them.',
  mind:b=>b.name+' can no longer maintain control or continue the duel and is eliminated.',
  magnetic:b=>b.name+' is trapped by the magnetic enclosure, unable to rejoin the fight.',
  ward:b=>b.name+' is sealed behind the barrier and can no longer participate in the battle.',
  illusion:b=>b.name+' falls for the diversion and is forced out of contention.',
  absorb:b=>b.name+' loses the ability to sustain the fight and is eliminated.',
  tech:b=>b.name+' is overwhelmed and forced out of the battlefield.',
  strong:b=>b.name+' is overpowered and cannot continue.',
  weather:b=>b.name+' is driven out of contention by the sustained storm.',
  energy:b=>b.name+' cannot withstand the concentrated attack and is eliminated.',
  mystic:b=>b.name+' is overwhelmed by the supernatural attack and removed from the contest.',
  cosmic:b=>b.name+' is driven out of the battlefield by the cosmic impact.',
  agile:b=>b.name+' is outmaneuvered and forced to concede the encounter.',
  regen:b=>b.name+' is overcome and removed from the battlefield before they can recover.',
  size:b=>b.name+' is immobilized and unable to continue.',
  phase:b=>b.name+' is caught off guard by the unexpected attack and forced out.',
  leader:b=>b.name+' is caught in the maneuver and cannot continue the fight.',
  insight:b=>b.name+' is intercepted across dimensions and removed from the contest.'
 };
 function special(a,b,helpers){
  if(helpers.length){
   const all=[a,...helpers],strange=all.find(x=>x.name==='Strange Supreme'),loki=all.find(x=>x.name==='Loki — God of Stories');
   if(b.name==='Infinity Ultron'&&strange&&loki)return 'Ultron tries to rewrite the battlefield with the six Stones, but Loki anchors the branching timelines around him. Strange Supreme layers spell after spell around the exposed opening. '+all.filter(x=>x!==strange&&x!==loki).map(x=>x.name+' '+face(x,b.name)+'. ').join('')+'The combined effort cuts Ultron off from the active battleground. With his escape route sealed, Infinity Ultron is eliminated.';
   return null;
  }
  if(a.name==='Cassandra Nova'&&b.name==='Professor X')return 'Charles Xavier tries to protect his mind, but Cassandra knows exactly how to breach his defenses. She holds him in place with telekinesis and overwhelms his concentration. Professor X is eliminated.';
  if(a.name==='The Spot'&&b.name==='Nightcrawler')return 'Nightcrawler disappears in a puff of smoke, but the Spot opens a portal where he is about to reappear. A second portal leads out of the battleground entirely. Nightcrawler is stranded beyond the fight.';
  if(a.name==='Infinity Ultron'&&b.name==='Thanos — six Stones')return 'Thanos raises the Gauntlet, but Ultron strikes before he can coordinate its power. Space folds around the Titan and the competing Infinity energies clash. Ultron forces Thanos out of the battle.';
  if(a.name==='Infinity Ultron'&&b.name==='Thanos — no Stones')return 'Thanos advances with his double-edged weapon, but this time he has no Gauntlet. Ultron uses the Space Stone to deny him a direct approach, then deploys the Power Stone. The Titan cannot match six Infinity Stones without his own and is removed from the fight.';
  if(a.name==='Hela'&&b.name.startsWith('Thor'))return b.name+' calls down lightning, but Hela conjures blade after blade and forces him away from his footing. The sustained pressure makes it impossible for Thor to hold his position. He is forced out of contention.';
  if(a.name==='Galactus'&&b.name==='Scarlet Witch')return 'Wanda bends reality in a crimson hex, but Galactus operates at an entirely different cosmic scale. His overwhelming energy breaks the local distortion and forces Wanda outside the arena. Her magic is formidable; it is not unlimited.';
  if(a.name==='Scarlet Witch'&&b.name==='Doctor Strange')return 'Strange attempts to close a golden portal before Wanda can reach him. Her chaos magic bends the space around the spell, denying him the exit he was counting on. The sorcerer is sealed outside the fight.';
  if(a.name==='Scarlet Witch'&&b.name==='Agatha Harkness')return 'Agatha reaches for Wanda’s magic, hoping to absorb it. Wanda changes the space around her with a hex instead of allowing an uninterrupted energy exchange; the witch loses her opening and is forced out.';
  if(a.name==='Dark Phoenix'&&b.name.startsWith('Captain Marvel'))return 'Carol charges straight at Jean in a burst of photon energy. The Phoenix catches her in a telekinetic field, stopping her momentum before her photon burst can break through. Captain Marvel is forced out.';
  if(a.kind==='magnetic'&&b.name.includes('Iron Man'))return a.name+' lets '+b.name+' fire first, then twists the armor itself away from the line of attack. The suit cannot outmaneuver a field acting on its own metal. '+b.name+' is immobilized and eliminated.';
  if(a.name==='Nightcrawler'&&b.kind==='regen')return b.name+' can recover from direct attacks, so Nightcrawler changes tactics. He grabs hold during a close exchange and teleports them outside the battlefield, returning alone before the other fighter can rejoin. '+b.name+' is eliminated by battlefield removal.';
  if(a.kind==='portal'&&a.name!=='Nightcrawler'&&b.kind==='regen')return b.name+' can recover from ordinary attacks, so '+a.name+' refuses to fight a battle of endurance. '+a.name+' opens a dimensional escape route beneath '+b.name+' and seals it once the opponent is outside the contest.';
  if(a.kind==='weather'&&b.kind==='regen')return b.name+' keeps trying to recover from each exchange, but '+a.name+' keeps the storm focused on the escape route. Forced out of the battlefield, '+b.name+' has no opportunity to rejoin before the encounter is decided.';
  return null;
 }
 function narration(a,b,helpers){
  const bespoke=special(a,b,helpers);if(bespoke)return bespoke;
  const counter=b.name+' '+b.move[1]+'.';
  let assault=a.name+' '+face(a,b.name)+'.';
  if(helpers.length){
   const lead=helpers[0],other=helpers.slice(1).map(h=>h.name+' '+face(h,b.name)+'.').join(' ');
   const assist=lead.name+' '+face(lead,b.name)+'.';
   const rest=other?' '+other:'';
   const end=[
    'The attack comes from more than one direction. '+b.name+' cannot hold the defense against both and is forced out.',
    'The combination works where a single attack would not. '+b.name+' is eliminated.',
    'There is no time to recover between the two attacks. '+b.name+' is driven beyond the battlefield.',
    'With the escape route cut off and the defense occupied, '+b.name+' can no longer stay in the contest.',
    'The fighters exploit the opening together and '+b.name+' is taken out of the battle.'
   ][scene%5];
   return scene%2?counter+' '+assist+rest+' '+assault+' '+end:assist+rest+' '+counter+' '+assault+' '+end;
  }
  const finish=a.name==='Nightcrawler'?b.name+' is outmaneuvered at close range and forced to concede.':a.name==='Hela'?b.name+' is hemmed in by the conjured blades and forced out.':a.name==='Apocalypse'?b.name+' cannot escape the altered terrain and is overpowered.':a.name==='Odin'?b.name+' is overcome by the Asgardian magic and forced out.':a.name==='Ego'?b.name+' is overwhelmed by the Celestial manifestation.':a.name==='Mantis'?b.name+' loses focus once Mantis reaches them and can no longer continue.':(resolutions[a.kind]||resolutions.energy)(b);
  // The wording follows the actual match: a major mismatch is brief; a close contest has a credible counter.
  if(a.tier-b.tier>=2)return assault+' '+b.name+' has no answer at this scale. '+finish;
  const prior=b.stamina<.8?' After the earlier exchanges, '+b.name+' has less reserve to sustain the defense.':'';
  return scene%3===0?counter+' '+assault+prior+' '+finish:scene%3===1?assault+' '+counter+prior+' The defense gives way. '+finish:counter+prior+' '+assault+' '+finish;
 }
 const dialogue={
  'Iron Man':['That opening is going to cost you.','I need a different angle.'],
  'Captain America':['We hold the line.','Stay together. No one faces this alone.'],
  'Spider-Man':['Okay, that is definitely not the plan.','I can work with that.'],
  'Thor':['Let the storm answer.','Then I shall meet you head-on.'],
  'Doctor Strange':['There is a way through this.','Distance is not your defense.'],
  'Scarlet Witch':['The rules here can change.','You have not seen what this field can do.'],
  'Thanos':['You mistake strength for control.','This contest ends on my terms.'],
  'Galactus':['Your world is but a fragment of this field.','You cannot contain a force of this scale.'],
  'Loki':['An interesting little diversion.','You have left a rather useful opening.'],
  'Deadpool':['Can we get a replay of that?','Well, this is an awkward matchup.'],
  'Wolverine':['I can keep going.','Not backing down.']
 };
 const lines={cosmic:['Your reach ends here.','This field is mine to command.'],realm:['Your way back is closing.','This is not your dimension.'],magnetic:['Your own equipment gives me an opening.','The field is already shifting.'],tech:['I have another approach.','Let us see whether that defense holds.'],mind:['Focus. That is your weakness.','I can sense the opening.'],leader:['Hold your position.','We move together.'],energy:['I will take the next opening.','Keep your distance.'],regen:['I am still in this.','I can keep going.']};
 function quote(x,other){const pool=dialogue[x.name]||dialogue[Object.keys(dialogue).find(k=>x.name.startsWith(k+' —'))]||lines[x.kind]||['The next move is mine.','I will not give up this ground.'];return x.name+': “'+pool[(scene+x.uses)%pool.length]+'”';}
 const locations=['the suspended skybridge','the fractured plaza','a field of floating debris','the ruined transit concourse','the shifting edge of the arena'];
 function encounterContext(a,b,helpers,coalition,final){
  const af=affinity(a,b),relative=a.tier-b.tier,force=attack(a,b),guard=defend(b);
  const opening=final?'Only the final objective remains.':helpers.length?'At '+locations[(scene+helpers.length)%locations.length]+', the supporting fighters split the opponent’s attention.':'The encounter shifts to '+locations[scene%locations.length]+'.';
  const formationNote=(a.formation===0?' Lead formation adds a small attack advantage.':'')+(b.formation===2?' Defensive formation strengthens the target’s guard.':'')+(helpers.some(h=>h.formation===1)?' A designated support fighter improves the combined strike.':'');
  const mechanics=helpers.length?'The advantage is collective: '+a.name+' brings '+window.DraftMarvelProfiles[a.name].power+', while '+nameList(helpers)+' supports the approach.':relative>=2?'The gap in modeled power tiers is decisive ('+a.tier+' vs '+b.tier+').':af>1?'The ability matchup favors '+a.name+' (×'+af.toFixed(2)+'); '+b.name+' must defend against a specific counter.':force>=guard?'The attack has enough modeled force to break the defense at the current stamina.':'The encounter is resolved using the established tier and strength tie-break.';
  const stamina=b.stamina<.85?b.name+' enters with less reserve after prior exchanges.':'';
  return {opening,mechanics:mechanics+formationNote+(stamina?' '+stamina:''),dialogue:[quote(b,a),quote(a,b)]};
 }
 // One dramatic scene per elimination. No arbitrary energy ticks, disconnected fights, or resurrected eliminated characters.
 while(liveSides().length>1){
  const {a,b,helpers,coalition,force,tieBreak}=choose();scene++;inEncounter=true;
  const groupMembers=[a,...helpers],sides=[...new Set(groupMembers.map(x=>x.side))],final=liveSides().length===2&&teams[b.side].filter(x=>x.active).length===1;
  if(coalition){
   allianceCount++;lastPact=scene;
   const threat= b.name;
   log('alliance','The alliance against '+threat, nameList(groupMembers)+' set aside their competing objectives. '+threat+' is too dangerous to challenge casually, so the fighters from '+list(sides.map(i=>r.players[i].name))+' agree to combine their powers instead of challenging the threat one at a time.',[...groupMembers,b],{side:a.side,targetSide:b.side});
  }
  if(final)log('showdown','The last stand',teamName(a)+' and '+teamName(b)+' are the final two teams. '+nameList(groupMembers)+(groupMembers.length===1?' faces ':' face ')+b.name+' in the last confrontation. Neither side can retreat without giving up the crown.',[...groupMembers,b],{side:a.side,targetSide:b.side});
  const named=rival(a,b),title=coalition?'The combined strike':helpers.length?'A coordinated takedown':named?'Old rivals, new battlefield':matchupTitle(a,b);
  if(!final&&named)log('rivalry',matchupTitle(a,b),a.name+' and '+b.name+' recognize a familiar rival across the battlefield. This is a fight neither can afford to ignore.',[a,b],{side:a.side,targetSide:b.side});
  // Credit assists only to characters who actually appear in the narrated combination.
  const cinematic=encounterContext(a,b,helpers,coalition,final),combo=helpers.map(h=>pairFor(a,h)).find(Boolean);if(combo&&!coalition)cinematic.mechanics+=' Signature combination: '+combo[0]+' + '+combo[1]+'. '+combo[2]+' Supporting force ×1.08 for that pair.';const detail=immersive?{venue:venue().name,terrain:venue().kinds.includes(a.kind)?venue().note:'No special terrain advantage for the attacking ability',before:Math.round(a.stamina*100),targetReserve:Math.round(b.stamina*100),captain:captain(a)?.name||null,leadership:Math.round(captainEffect(a)*1000)/10,order:order(a),counterOrder:order(b),adaptation:Math.min(.045,(teamMemory[b.side][a.kind]||0)*.012),combo:helpers.map(h=>synergyFor(a,h)).filter(Boolean),prior:a.history.at(-1)||null,momentumBefore:momentum[a.side],force:Math.round(force*10)/10,tieBreak:!!tieBreak,guard:Math.round(defend(b)*10)/10}:null;
  if(detail){const prev=events.findLast(e=>e.type==='elimination'),priorSides=prev?.immersive?.sides||[],involved=[...new Set([...sides,b.side])];detail.sides=involved;detail.wave=scene;
   if(prev?.immersive&&prev.turn===scene-1&&scene!==cutoff+1&&!coalition&&!prev.immersive.coalition&&prev.immersive.wave===prev.turn&&prev.immersive.venue===detail.venue&&involved.every(x=>!priorSides.includes(x)))detail.wave=prev.immersive.wave;
   detail.coalition=!!coalition;detail.signature=(named||combo||a.uses===0&&a.tier>=4)?window.DraftMarvelProfiles[a.name].power:null;detail.targetPrior=b.history.at(-1)||null;
  }
  if(immersive||r.settings?.cinematic)cinematic.mechanics+=' '+(tieBreak?'No viable strike remained; the established highest-tier tie-break resolves the deadlock.':'Modeled '+(helpers.length?'combined attack':'attack')+' '+Math.round(force*10)/10+' versus defense '+Math.round(defend(b)*10)/10+'.')+(immersive?' Terrain: '+detail.venue+'.':'');
  const lastStand=immersive&&activeTeam(b).length===1&&!final;
  if(lastStand)log('last-stand','One fighter remains',b.name+' is the last representative of '+teamName(b)+'. The team must hold this position without reinforcements; no bonus is granted for being last.',[b],{side:b.side});
  b.active=false;pressure(a);a.elims++;a.impact+=b.tier*2+(final?5:0);
  if(immersive){const previousMomentum=momentum[a.side];momentum[a.side]=Math.min(3,momentum[a.side]+1);momentum[b.side]=Math.max(-3,momentum[b.side]-1);teamMemory[b.side][a.kind]=(teamMemory[b.side][a.kind]||0)+1;a.history.push(b.name);detail.after=Math.round(a.stamina*100);detail.guardWear=Math.round(a.guardWear*1000)/10;detail.momentumAfter=momentum[a.side];detail.shift=previousMomentum<=0&&momentum[a.side]>0?'Momentum returns to '+teamName(a):null;}

  helpers.forEach(h=>{pressure(h);h.assists++;h.impact+=b.tier;});
  log('elimination',final?'The deciding moment':title,narration(a,b,helpers),[...groupMembers,b],{actor:a.name,target:b.name,assists:helpers.map(h=>h.name),side:a.side,targetSide:b.side,teamOut:!teams[b.side].some(x=>x.active),cinematic,...(detail?{immersive:detail}:{})});
  previousActor=a;
  if(!teams[b.side].some(x=>x.active)){
   out.push(b.side);
   if(!final)log('team-out',teamName(b)+' is out',b.name+' was '+teamName(b)+"’s last remaining fighter. "+liveSides().length+' teams remain.',[b],{side:b.side});
  }
  if(coalition&&!final){
   log('alliance-end','The pact is over',threatText(b)+' With their common opponent gone, '+list(sides.map(i=>r.players[i].name))+' are rivals again. Each team must now fight for itself.',groupMembers,{side:a.side});
  }
  inEncounter=false;if(scene>initial)throw Error('Battle did not converge.');
 }
 function threatText(b){return b.name+' has been eliminated.';}
 const winner=liveSides()[0],survivors=teams.map(t=>t.filter(x=>x.active).map(x=>x.name)),ranking=[winner,...out.reverse()];
 const mvp=people.slice().sort((a,b)=>b.impact-a.impact||b.elims-a.elims||Number(b.active)-Number(a.active)||b.base-a.base)[0];
 const strongest=people.slice().sort((a,b)=>b.base-a.base||b.rating-a.rating)[0];
 const steal=people.slice().sort((a,b)=>(b.base/(b.price+1))-(a.base/(a.price+1))||b.impact-a.impact)[0];
 log('result','The multiverse has its champion',r.players[winner].name+' claims the title. '+survivors[winner].join(', ')+(survivors[winner].length===1?' is the last remaining fighter.':' are the last remaining fighters.'),survivors[winner],{side:winner});
 const finalIndex=events.findLastIndex(e=>e.type==='elimination'),before=events.slice(0,finalIndex),decisive=events[finalIndex];
 // Chapters are built from related scenes, splitting before alliances, the closing duel and major turning points.
 const chapters=[],maxActs=initial>=16?5:initial>=7?4:initial>=3?3:1;
 const actNames=['The first clash','Rivalries ignite','A turning point','The battlefield narrows','The last stand'];
 let current=[],cutAt=Math.max(1,Math.ceil(Math.max(1,scene-1)/Math.max(1,maxActs-1))),count=0;
 const push=()=>{if(!current.length)return;const first=current.find(e=>e.type==='alliance'),closing=current.find(e=>e.type==='showdown'),pivotal=current.find(e=>e.type==='rivalry');const k=chapters.length;chapters.push({title:closing?'The last stand':first?first.title:pivotal&&k>0?pivotal.title:actNames[Math.min(k,3)],events:current});current=[];count=0;};
 for(const e of before){
  if(e.type==='showdown'){push();current.push(e);continue;}
  if((count>=cutAt||cinematic&&count>=1&&(e.type==='alliance'||e.type==='last-stand'||e.type==='rivalry'))&&chapters.length<maxActs-2&&e.turn!==current.at(-1)?.turn&&!(immersive&&e.immersive?.wave<e.turn&&current.some(x=>x.turn===e.immersive.wave)))push();
  
  current.push(e);if(e.type==='elimination')count++;
 }
 push();let entered=initial;
 chapters.forEach((c,i)=>{
  c.act='Act '+roman[i];
  const alliance=c.events.find(e=>e.type==='alliance'),first=c.events.find(e=>e.type==='elimination'),closing=c.events.find(e=>e.type==='showdown');
  c.summary=i===0?(closing?'Both teams cross the fractured battlefield toward the decisive confrontation.':'A fractured city hangs between worlds. The first fighters rush for position while the stronger powers cast long shadows over the skyline.'):closing?'The battlefield has fallen quiet. What began with '+initial+' contenders now comes down to the final two teams.':alliance?'The field has narrowed to '+entered+' fighters. The next confrontation will test whether opposing teams can put survival ahead of rivalry.':first?'Only '+entered+' fighters remain as the contest enters its next phase. '+first.characters.slice(0,2).join(' and ')+' are about to become central to the fight.':'The remaining fighters regroup as the stakes rise.';
  entered-=c.events.filter(e=>e.type==='elimination').length;
 });
 if(cinematic){
  chapters.forEach(c=>{if(c.events.some(e=>e.type==='alliance'))c.title='A coalition forms';else if(c.events.some(e=>e.type==='last-stand'))c.title='The line thins';else if(c.events.some(e=>e.type==='rivalry'))c.title='Old rivals return';else if(c.events.some(e=>e.immersive?.after<75))c.title='The cost of the battle';});
 }
 const teamStrength=teams.map(t=>Math.round(total(t.map(x=>x.rating))/t.length*100)/100);
 return {storyVersion:1,winner,ranking,teamStrength,events,chapters,decisive,survivors,mvp:mvp.name,mvpSide:mvp.side,mvpReason:mvp.name+' recorded '+mvp.elims+' elimination'+(mvp.elims===1?'':'s')+' and '+mvp.assists+' assist'+(mvp.assists===1?'':'s')+'; impact accounts for the strength of the opponents and the final confrontation.',strongest:strongest.name,steal:{name:steal.name,price:steal.price,side:steal.side},turns:scene,eliminations:teams.map(t=>t.map(x=>({name:x.name,count:x.elims,assists:x.assists}))),teamEliminations:teams.map(t=>total(t.map(x=>x.elims))),allianceCount,rescueCount,arenaCount:1};
}
return {run,moves};
})();
