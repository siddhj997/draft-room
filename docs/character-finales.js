'use strict';
// Original fantasy matchups. These tiers are editorial cross-universe assumptions,
// not canon measurements. Standard/strongest established forms, neutral arena,
// no external resources or prep; no random upsets. Every fighter has a named kit.
window.DraftCharacterFinales=(()=>{
const profiles={anime:{},dc:{},starwars:{}};
function add(id,tier,style,list){for(const record of list.split('|')){const [name,kit]=record.split('~');profiles[id][name]={tier,style,kit};}}
const a=(t,s,l)=>add('anime',t,s,l);
a(10,'cosmic','Whis~angelic martial arts, extreme speed and time manipulation|Beerus~Hakai destruction energy and divine ki');
a(9,'cosmic','Goku~Ultra Instinct, ki control and Kamehameha|Vegeta~divine ki, ki blasts and Ultra Ego|Broly~rapidly escalating Saiyan ki and strength|Frieza~Black Frieza-level speed and energy attacks|Gohan~Beast-level ki and explosive power|Saitama~overwhelming physical force and extraordinary growth|Garou~cosmic martial-arts mimicry and adaptation');
a(8,'cosmic','Piccolo~Orange Piccolo strength, regeneration and Special Beam Cannon');
a(8,'spatial','Sung Jinwoo~shadow army, shadow exchange and overwhelming monarch power|Sosuke Aizen~Kyoka Suigetsu sensory hypnosis and immense spiritual power|Ichigo Kurosaki~Bankai speed and Getsuga Tensho');
a(7,'energy','Kenpachi Zaraki~enormous spiritual pressure and sword power|Byakuya Kuchiki~Senbonzakura blade swarms');
a(7,'control','Tatsumaki~large-scale psychokinetic barriers and lifting force');
a(6,'energy','Naruto Uzumaki~Six Paths chakra, shadow clones and Rasenshuriken|Madara Uchiha~Susanoo, Rinnegan and Six Paths abilities|Hashirama Senju~wood constructs and Sage Mode');
a(6,'spatial','Sasuke Uchiha~Rinnegan position swaps and Susanoo|Obito Uchiha~Kamui intangibility and dimensional movement');
a(5,'spatial','Satoru Gojo~Infinity, Six Eyes and Unlimited Void|Kakashi Hatake~Sharingan tactics and Kamui|Minato Namikaze~Flying Raijin teleportation and sealing techniques|Trafalgar Law~ROOM spatial manipulation and surgical precision');
a(5,'energy','Pain~gravity manipulation and the Six Paths|Ryomen Sukuna~Cleave, Dismantle, Malevolent Shrine and space-cutting slash|Monkey D. Luffy~Gear Five elasticity, Haki and creative combat|Kaido~dragon form, durability and Haki|Whitebeard~quake powers and massive reach|Blackbeard~darkness and quake powers|Shanks~advanced Haki and swordsmanship|Akainu~magma and large-area pressure|Genos~high-output cyborg weapons|Shigeo Kageyama~psychic barriers and telekinetic force|Father~large-scale alchemy and absorption');
a(5,'control','Makima~control abilities and indirect pressure');
a(4,'melee','Roronoa Zoro~three-sword style and Haki|Sanji~extreme-speed kicks and heat|Itachi Uchiha~genjutsu, Amaterasu and Susanoo|Gaara~sand shields and restraint|Yuta Okkotsu~Rika, copied techniques and cursed energy|Meruem~exceptional speed, durability and analysis|Isaac Netero~rapid Nen strikes with the Bodhisattva|Cha Hae-In~mana-enhanced swordsmanship|All Might~One For All strength and speed|Izuku Midoriya~One For All and multiple inherited abilities|Tomura Shigaraki~Decay, regeneration and multiple Quirks');
a(3,'energy','Roy Mustang~precise flame alchemy|Katsuki Bakugo~explosive mobility and blasts|Shoto Todoroki~large ice barriers and flames|Chrollo Lucilfer~stolen Nen techniques and tactical adaptability|Muzan Kibutsuji~extreme regeneration and rapid attacks|Yoriichi Tsugikuni~Sun Breathing and exceptional precision|Akaza~regeneration and martial arts|Gon Freecss~Nen-enhanced strength and Jajanken|Killua Zoldyck~Godspeed and electrical Nen|Hisoka~Bungee Gum and deceptive agility|Kurapika~Nen chains and Emperor Time');
a(3,'melee','Yuji Itadori~cursed energy, physical speed and close-range technique|Toji Fushiguro~Heavenly Restriction and cursed tools|Denji~chainsaw transformation and endurance|Power~blood weapons and unpredictable aggression|Tanjiro Kamado~Sun Breathing and refined swordsmanship|Nezuko Kamado~demon regeneration and blood flame|Kyojuro Rengoku~Flame Breathing and defense|Tengen Uzui~Sound Breathing and fast dual blades|Zenitsu Agatsuma~Thunder Breathing bursts of speed|Inosuke Hashibira~Beast Breathing and agile swordplay|Giyu Tomioka~Water Breathing and calm defensive technique|King Bradley~Ultimate Eye and remarkable sword precision');
a(3,'control','Megumi Fushiguro~Ten Shadows shikigami and terrain control|Nobara Kugisaki~Resonance and Straw Doll Technique');
a(2,'tactics','Edward Elric~rapid transmutation and terrain manipulation|Alphonse Elric~armored body and defensive alchemy|Scar~deconstruction alchemy and hand-to-hand skill|Eren Yeager~Attack Titan transformation and endurance|Reiner Braun~Armored Titan durability|Armin Arlert~Colossal Titan transformation and tactical planning|Levi Ackerman~ODM mobility and precise blade work|Mikasa Ackerman~ODM mobility and exceptional swordsmanship');
a(1,'tactics','Light Yagami~Death Note strategy, restricted without verified identities|L Lawliet~deduction and tactical planning without supernatural combat powers|Lelouch Lamperouge~Geass commands requiring eye contact and tactical planning');
const d=(t,s,l)=>add('dc',t,s,l);
d(10,'cosmic','Darkseid~Omega Beams and New God strength|Trigon~demonic magic and dimensional power');
d(9,'cosmic','Superman~Kryptonian speed, strength, flight and heat vision|Supergirl~Kryptonian strength, speed and flight|Zod~Kryptonian abilities and military training|Doomsday~adaptive toughness and immense force|Martian Manhunter~telepathy, intangibility and strength|Doctor Fate~Helmet of Fate magic and mystical barriers');
d(8,'spatial','The Flash~Speed Force mobility and phasing|Reverse-Flash~negative Speed Force and extreme speed|Zoom~super-speed and time-related movement|Raven~soul-self, magic and teleportation|Zatanna~verbal spellcasting and mystical control');
d(5,'control','Constantine~occult knowledge and binding spells, limited without preparation');
d(8,'energy','Wonder Woman~divine strength, combat skill and lasso|Shazam~magical lightning and superhuman strength|Black Adam~magical lightning, speed and strength|Green Lantern~willpower constructs and flight|Sinestro~fear-powered constructs and flight|Firestorm~matter transmutation and energy|Swamp Thing~plant control and regeneration|Brainiac~advanced technology and vast intelligence|Lobo~superhuman strength and regeneration|Superboy~Kryptonian strength and tactile telekinesis');
d(6,'energy','Starfire~starbolts and flight|Cyborg~cybernetic weapons, sensors and technology|Blue Beetle~Scarab armor and versatile weapons|Steppenwolf~superhuman strength and axe combat|Aquaman~Atlantean strength and trident|Atom Smasher~size-changing strength|Killer Frost~heat absorption and ice|Captain Cold~cold gun and movement control|Black Canary~sonic Canary Cry|Red Tornado~wind control and android resilience|Plastic Man~extreme elasticity and shapeshifting|Vixen~animal abilities through the Tantu Totem|Hawkman~Nth metal flight and melee weapons|Hawkgirl~Nth metal and aerial combat|Cyclone~wind manipulation and flight|Beast Boy~animal transformations and adaptive movement');
d(4,'melee','King Shark~shark strength and durability|Black Manta~powered armor and eye beams|Ocean Master~Atlantean strength and trident|Bane~Venom-enhanced strength and grappling|Deathstroke~enhanced reflexes and tactical swordsmanship|Poison Ivy~plant manipulation and toxins');
d(3,'tactics','Batman~combat training, gadgets and tactical analysis|Lex Luthor~advanced armor and technology|The Joker~traps and deception without preparation|Nightwing~acrobatic combat and gadgets|Robin~trained martial arts and equipment|Red Hood~weapons and tactical mobility|Batgirl~martial arts and technical skill|Green Arrow~precision archery and trick arrows|Harley Quinn~agility and improvised equipment|Catwoman~agility and stealth|Riddler~puzzles and strategic deception|Scarecrow~fear toxin and psychological pressure|Penguin~gadgets and schemes|Two-Face~weapons and criminal tactics|Deadshot~precision marksmanship|Peacemaker~equipment and marksmanship|Bloodsport~modular weaponry and marksmanship|Ratcatcher 2~rat swarm control and creative tactics');
const s=(t,k,l)=>add('starwars',t,k,l);
s(9,'control','Emperor Palpatine~Force lightning, telekinesis and dark-side mastery|Yoda~Force mastery, agility and defensive lightsaber technique|Luke Skywalker~advanced Force abilities and lightsaber mastery');
s(8,'control','Darth Vader~Force telekinesis, armor and lightsaber mastery|Anakin Skywalker~high Force potential and aggressive lightsaber technique|Mace Windu~Vaapad lightsaber combat and Force mastery|Count Dooku~Makashi dueling, lightning and telekinesis|Obi-Wan Kenobi~Soresu defense and tactical Force use');
s(7,'melee','Darth Maul~double-bladed lightsaber and athletic combat|Ahsoka Tano~dual lightsabers and Force agility|Qui-Gon Jinn~living Force intuition and lightsaber skill|Kylo Ren~Force restraint and powerful lightsaber strikes|Rey~Force healing, telekinesis and lightsaber skill|Plo Koon~Force mastery and lightsaber technique|Kit Fisto~agile lightsaber combat and Force skill|Aayla Secura~Force mobility and lightsaber combat|Shaak Ti~Force discipline and lightsaber defense|Baylan Skoll~heavy lightsaber technique and Force experience|Asajj Ventress~dual sabers and dark-side Force powers');
s(6,'control','Ezra Bridger~Force connection and unorthodox combat|Kanan Jarrus~Force awareness and lightsaber defense|Cal Kestis~Force stasis and varied lightsaber stances|Grand Inquisitor~spinning saber and Force tracking|Reva Sevander~lightsaber aggression and Force telekinesis|Shin Hati~Force abilities and aggressive dueling|Savage Opress~dark-side strength and double-bladed lightsaber|Barriss Offee~Force ability and lightsaber technique|Grogu~powerful but tiring telekinesis and Force protection');
s(5,'melee','General Grievous~four lightsabers and cyborg mobility|Din Djarin~beskar armor, blaster and jetpack|Boba Fett~Mandalorian armor, jetpack and weapons|Jango Fett~Mandalorian armor, jetpack and blasters|Bo-Katan Kryze~beskar and aerial combat|Cad Bane~quick-draw blasters and jet boots|Fennec Shand~precision marksmanship and agility|Bossk~hunting skill and blaster equipment|IG-11~droid accuracy and rotating upper body|Chirrut Îmwe~heightened awareness and staff combat');
s(3,'tactics','Han Solo~quick-draw blaster and improvisation|Leia Organa~leadership and blaster skill|Chewbacca~Wookiee strength and bowcaster|Lando Calrissian~improvisation and blaster skill|Grand Admiral Thrawn~strategic analysis without a fleet|Captain Rex~clone tactics and dual blasters|Commander Cody~clone command and rifle skills|Finn~stormtrooper training and blaster skill|Poe Dameron~piloting skill and blaster training|Jyn Erso~rebel fieldcraft and close combat|Cassian Andor~espionage and tactical equipment|Saw Gerrera~guerrilla tactics and experience|Hera Syndulla~piloting and tactical coordination|Sabine Wren~Mandalorian armor and explosives|Garazeb Orrelios~Lasat strength and bo-rifle|Hunter~enhanced senses and tactical combat|Crosshair~exceptional precision marksmanship|K-2SO~security droid strength and durability|Moff Gideon~combat armor and Darksaber skill');
s(1,'tactics','R2-D2~droid tools and resourceful distraction|C-3PO~translation and negotiation without combat equipment|BB-8~agility and utility tools|Jabba the Hutt~criminal influence without external forces|General Hux~military command without a fleet|Wedge Antilles~piloting without a starfighter|Admiral Ackbar~fleet tactics without a fleet|Nien Nunb~piloting and technical aptitude');
const titles={anime:'Anime crossover championship',dc:'DC crossover championship',starwars:'Galactic championship',pokemon:'Pokémon team championship'};
const names={cosmic:'overwhelming power',spatial:'spatial control',energy:'ranged power',control:'battlefield control',melee:'close-range combat',tactics:'tactics and equipment'};
const types=window.DraftPokemonProfiles||{},chart=window.DraftTypeChart||{};
// Explicit within-tier distinctions for major rivals; close cross-series comparisons remain interpretive.
const nuances={Whis:8,Beerus:3,Frieza:7,Goku:5,Vegeta:4,Saitama:6,Garou:3,Gohan:2,Broly:0,'Sung Jinwoo':5,'Sosuke Aizen':3,'Ichigo Kurosaki':5,'Kenpachi Zaraki':4,'Byakuya Kuchiki':1,'Naruto Uzumaki':5,'Sasuke Uchiha':4,'Madara Uchiha':7,'Hashirama Senju':1,'Obito Uchiha':2,'Satoru Gojo':5,'Ryomen Sukuna':7,'Monkey D. Luffy':4,Kaido:5,Whitebeard:5,Blackbeard:2,Shanks:5,Akainu:2,'Yuta Okkotsu':2,'All Might':3,'Izuku Midoriya':4,'Tomura Shigaraki':5,'Yoriichi Tsugikuni':6,'Muzan Kibutsuji':4,Meruem:6,'Isaac Netero':3,'Light Yagami':0,'L Lawliet':0,Superman:7,Doomsday:5,Supergirl:4,Zod:3,'Martian Manhunter':4,'Doctor Fate':5,Darkseid:7,Trigon:5,'The Flash':7,'Reverse-Flash':6,Zoom:4,Raven:3,Zatanna:3,'Green Lantern':4,Sinestro:3,'Wonder Woman':6,Shazam:4,'Black Adam':5,Batman:5,'Lex Luthor':4,'The Joker':0,'Emperor Palpatine':7,Yoda:6,'Luke Skywalker':4,'Darth Vader':6,'Anakin Skywalker':5,'Mace Windu':7,'Count Dooku':4,'Obi-Wan Kenobi':5,'Darth Maul':3,'Ahsoka Tano':6,'Kylo Ren':2,Rey:3,'General Grievous':6,'Din Djarin':4,'Boba Fett':3};
const avg=x=>x.reduce((a,b)=>a+b,0)/Math.max(1,x.length);
const round=x=>Math.round(x*10)/10;
function fighter(id,item,price=0){
 const [name,desc,...v]=item;
 if(id==='pokemon'){
  const p=types[name];if(!p)throw Error('Missing Pokémon profile: '+name);
  const [typing,hp,atk,def,spa,spd,speed]=p, offense=Math.max(atk,spa),durability=(hp+def+spd)/3;
  return {name,price,typing,offense,durability,speed,base:offense*.38+durability*.42+speed*.2,kit:typing.join('/')+' type · '+(atk>=spa?'physical':'special')+' offense',fatigue:0};
 }
 const p=profiles[id]?.[name];if(!p)throw Error('Missing fighter profile: '+name);
 // Authored power tier dominates; bounded technique/kit advantages decide comparable fighters.
 return {...p,name,price,base:p.tier*24+({cosmic:8,spatial:7,energy:5,control:6,melee:4,tactics:1}[p.style])+(nuances[name]||0),fatigue:0};
}
function effect(attack,defense){return defense.reduce((x,t)=>x*(chart[attack]?.[t]??1),1);}
function typeAttack(a,b){return a.typing.map(t=>({type:t,factor:effect(t,b.typing)})).sort((x,y)=>y.factor-x.factor||x.type.localeCompare(y.type))[0];}
// Named interactions supersede generic same-tier style edges, without randomness.
const specific={
 'Ryomen Sukuna|Satoru Gojo':[19,'Sukuna’s space-cutting slash can bypass Infinity; ordinary contact attacks cannot.'],
 'Obito Uchiha|Kakashi Hatake':[0,'Kamui makes ordinary attacks unreliable; Kakashi can contest the linked dimension.'],
 'Kakashi Hatake|Obito Uchiha':[6,'Kakashi’s linked Kamui can contest Obito’s usual dimensional escape, though Obito still has a higher power tier.'],
 'Obi-Wan Kenobi|Anakin Skywalker':[5,'Obi-Wan’s patient Soresu defense can exploit Anakin’s aggressive approach.'],
 'Mace Windu|Emperor Palpatine':[10,'Vaapad and Windu’s lightsaber discipline give him a credible way to contest a dark-side duelist.'],
 'Doctor Fate|Superman':[11,'Mystical attacks and binding spells give Fate a route around Superman’s conventional physical defenses.'],
 'Shazam|Superman':[8,'Magical lightning offers a specialized threat that raw physical durability does not fully answer.'],
 'The Flash|Superman':[8,'Speed Force mobility makes landing an ordinary direct attack difficult.'],
 'Blackbeard|Monkey D. Luffy':[9,'Blackbeard’s darkness can suppress Devil Fruit abilities on contact; Luffy must rely on Haki and mobility.'],
 'Shanks|Blackbeard':[5,'Shanks fights with Haki rather than a Devil Fruit, limiting the value of Blackbeard’s nullification.'],
 'Yoriichi Tsugikuni|Muzan Kibutsuji':[12,'Yoriichi’s Sun Breathing and precision are especially dangerous against demonic regeneration.'],
 'Muzan Kibutsuji|Tanjiro Kamado':[5,'Muzan’s speed and regeneration make sustaining a solo exchange especially difficult.'],
 'Meruem|Isaac Netero':[7,'Meruem’s durability and adaptive analysis help him find openings through Netero’s repeated strikes.'],
 'Sosuke Aizen|Kenpachi Zaraki':[5,'Aizen’s sensory hypnosis complicates attempts to land direct sword attacks.']
};
const counters={spatial:['melee','energy'],control:['melee','tactics'],energy:['tactics'],melee:['tactics'],cosmic:[],tactics:[]};
function matchup(id,a,b){
 let scores,details,why;
 if(id==='pokemon'){
  const ab=typeAttack(a,b),ba=typeAttack(b,a),adv=x=>x===0?-35:Math.log2(x)*14;
  scores=[a.base+adv(ab.factor)-a.fatigue,b.base+adv(ba.factor)-b.fatigue];
  details=[a.name+' '+ab.type+' offense: '+ab.factor+'× vs '+b.typing.join('/'),b.name+' '+ba.type+' offense: '+ba.factor+'× vs '+a.typing.join('/')];
  const win=scores[0]>=scores[1]?a:b,other=win===a?b:a,x=win===a?ab:ba,y=win===a?ba:ab;
  why=win.name+(x.factor>y.factor?' has the stronger offensive type matchup ('+x.factor+'× versus '+y.factor+'×).':win.base>other.base?' has the stronger combined offensive, defensive and speed profile.':' benefits from the opponent’s accumulated fatigue or the comparable stat matchup.')+' '+(x.factor===0?'Its native attack is ineffective, but the simplified model allows neutral coverage at a penalty.':'Its native typing provides a plausible route to the advantage.');
 }else{
  const near=Math.abs(a.tier-b.tier)<=1, special=(x,y)=>specific[x.name+'|'+y.name],edge=(x,y)=>near?(counters[x.style]?.includes(y.style)?9:0)+(special(x,y)?.[0]||0):0;
  scores=[a.base+edge(a,b)-a.fatigue,b.base+edge(b,a)-b.fatigue];
  details=[a.name+': '+a.kit,b.name+': '+b.kit];
  const win=scores[0]>=scores[1]?a:b,other=win===a?b:a;
  why=special(win,other)?.[0]>0?special(win,other)[1]+' '+win.name+' has the stronger modeled matchup after accounting for that interaction.':win.tier>other.tier?win.name+' operates on a higher modeled power tier. The advantage comes from '+win.kit+' compared with '+other.kit+'.':edge(win,other)>edge(other,win)?win.name+' can use '+names[win.style]+' to limit '+other.name+'’s '+names[other.style]+'.':win.fatigue<other.fatigue?win.name+' is fresher and can sustain '+win.kit+' against an opponent worn down by earlier encounters.':win.name+' has the stronger modeled combination of '+names[win.style]+' and overall power at this tier.';
 }
 const winner=scores[0]===scores[1]?(a.base>b.base?0:b.base>a.base?1:a.name.localeCompare(b.name)<=0?0:1):scores[0]>scores[1]?0:1;
 // The narrative must use the same tie-breaker as the result.
 if(scores[0]===scores[1])why=(winner===0?a.name:b.name)+' wins the exact modeled tie '+(a.base!==b.base?'on higher pre-match strength.':'on the stable name tie-breaker; this matchup is too close for a definitive power claim.');
 return {winner,scores:scores.map(round),details,why};
}
function run(r){
 const immersive=!!r.settings?.immersive,id=r.categoryId,teams=r.players.map((p,i)=>({i,name:p.name,fighters:p.roster.map((o,slot)=>({...fighter(id,r.deck[o.index],o.price),...(immersive?{formation:r.formations?.[i]?.indexOf(slot)??-1}:{})})).sort((a,b)=>b.base-a.base||a.name.localeCompare(b.name))}));
 const seed=teams.map(t=>({i:t.i,power:avg(t.fighters.map(f=>f.base))+.35*t.fighters[0].base})).sort((a,b)=>b.power-a.power||a.i-b.i).map(x=>x.i);
 const matches=[],stages=[],eliminated=[];let active=seed.slice(),size=2**Math.ceil(Math.log2(active.length)),stageNumber=0;
 const impact=new Map(),carry=new Map();
 function duel(a,b){
  const line=[teams[a],teams[b]].map(t=>t.fighters.map(f=>({...f,fatigue:immersive?carry.get(f.name)||0:0}))),events=[],indices=[0,0],points=[0,0],momentum=[0,0],seen=[{},{}];
  const terrain=['Open arena','Obstructed arena','Narrow approach'][(parseInt(r.commitment.slice(8,16),16)+matches.length)%3];
  const key=f=>id==='pokemon'?f.typing[0]:f.style;
  while(indices[0]<line[0].length&&indices[1]<line[1].length){
   const f=line[0][indices[0]],g=line[1][indices[1]],pair=[f,g],sides=[a,b];
   const adjustments=pair.map((x,k)=>{if(!immersive)return {value:0};const o=r.orders?.[sides[k]]??0,cap=line[k].slice(indices[k]).find(y=>y.formation===0),style=key(x);
    const advantage=terrain==='Open arena'&&['Flying','energy','cosmic'].includes(style)||terrain==='Obstructed arena'&&['Ghost','spatial','tactics'].includes(style)||terrain==='Narrow approach'&&['Rock','control','melee'].includes(style)?1.5:0;
    const leadership=cap&&(cap.style==='tactics'||cap.style==='control')?1:0,adaptation=Math.min(2,(seen[k][style]||0)*.65);
    const conditional=o===1&&x.base>=Math.max(...line[k].slice(indices[k]).map(y=>y.base))?.8:o===2&&x.fatigue>4?1:o===3&&line[1-k].length-indices[1-k]===1?.8:0;
    const tactic=r.tactics?.[sides[k]]??0,styleMatch=tactic===1?['energy','melee','Fire','Fighting'].includes(style):tactic===2?['control','Rock','Steel'].includes(style):tactic===3?['tactics','spatial','Psychic','Ghost'].includes(style):false;const tactical=styleMatch?.75:0;const value=advantage+leadership+momentum[k]*.55-adaptation+conditional+tactical;
    return {value,terrain:advantage,captain:cap?.name||null,leadership,adaptation,conditional,tactical,momentum:momentum[k],order:o,prior:x.fatigue};});
   const m=matchup(id,{...f,fatigue:f.fatigue-adjustments[0].value},{...g,fatigue:g.fatigue-adjustments[1].value}),win=m.winner,loss=1-win,w=win?g:f,l=win?f:g;
   const opening=id==='pokemon'?f.name+' and '+g.name+' circle the arena, testing their native type coverage.':f.name+' opens with '+f.kit+'. '+g.name+' answers with '+g.kit+'.';
   const text=opening+' '+m.why+(w.fatigue?' '+w.name+' carried '+round(w.fatigue)+' fatigue into this encounter.':'')+(immersive?' '+terrain+': '+pair.map((x,k)=>x.name+' has '+round(adjustments[k].value)+' net situational points (terrain, tactical adaptation, coordination and momentum)').join('; ')+'.'+(line[loss].length-indices[loss]===1?' '+l.name+' makes the team’s last stand without an artificial boost.':''):'');
   events.push({winner:w.name,loser:l.name,side:win===0?a:b,score:m.scores,details:m.details,text,matchup:[f.name,g.name],...(immersive?{immersive:{terrain,adjustments}}:{})});
   impact.set(w.name,(impact.get(w.name)||0)+1+l.base/100);
   // Tier mismatches should not wear a cosmic fighter down as much as a close contest.
   const drain=Math.max(2,Math.min(id==='pokemon'?20:14,(id==='pokemon'?18:12)-Math.abs(m.scores[0]-m.scores[1])*.12));
   w.fatigue+=drain;if(immersive){for(let k=0;k<2;k++){seen[k][key(pair[k])]=(seen[k][key(pair[k])]||0)+1;momentum[k]=Math.max(-2,Math.min(2,momentum[k]+(k===win?1:-1)));}carry.set(w.name,Math.min(10,w.fatigue*.3));carry.set(l.name,0);}indices[loss]++;points[win]++;
  }
  const winner=indices[0]===line[0].length?b:a,remaining=line[winner===a?0:1].slice(indices[winner===a?0:1]).map(x=>x.name);
  return {a,b,winner,score:points,events,remaining,recap:teams[winner].name+' advances with '+remaining.join(', ')+ ' still in contention. '+events.at(-1).text};
 }
 while(active.length>1){
  const byes=active.slice(0,Math.max(0,size-active.length)),pair=active.slice(byes.length),next=byes.slice(),stage={name:active.length===2?'Championship':'Round '+(++stageNumber),byes,matches:[]};
  while(pair.length){const a=pair.shift(),b=pair.pop();if(b===undefined){next.push(a);break;}const m=duel(a,b);stage.matches.push(matches.length);matches.push(m);next.push(m.winner);eliminated.push(m.winner===a?b:a);}
  stages.push(stage);active=next.sort((a,b)=>seed.indexOf(a)-seed.indexOf(b));size/=2;
 }
 const winner=active[0],champ=matches.at(-1),best=teams[winner].fighters.slice().sort((a,b)=>(impact.get(b.name)||0)-(impact.get(a.name)||0)||b.base-a.base)[0],ranking=[winner,...eliminated.reverse()];
 return {kind:'duel',title:titles[id],winner,ranking,matches,stages,fighters:teams.flatMap(t=>t.fighters.map(f=>({name:f.name,team:t.i,tier:f.tier??null,typing:f.typing??null,base:round(f.base),kit:f.kit}))),mvp:best.name,reason:champ.recap,model:id==='pokemon'?'Default-form base stats, attacking type effectiveness, speed and fatigue; simplified native-type matchups, not an exact video-game battle.':'Established character abilities, editorial cross-universe power tiers, matchup advantages and fatigue. Neutral arena; no extra equipment, prep or outside help. Interpretive, not canon.'};
}
return {title:id=>titles[id]||'',run,profiles,fighter,matchup};
})();
