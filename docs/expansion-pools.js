'use strict';
(()=>{
const P=window.DraftPools, art=window.DraftExpansionArt={}, profiles=window.DraftPowerProfiles={};
const split=s=>s.trim().split('\n').filter(Boolean).map(x=>x.split('|'));
const add=(id,label,icon,criteria,rows)=>{
 const items=rows.map(([name,desc,visual,title,score])=>{
  let h=2166136261;for(const c of name)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  const base=Number(score)||93;
  art[id+'|'+name]={visual:visual||icon,title:title||name};
  return [name,desc,...Array.from({length:5},(_,i)=>Math.max(88,Math.min(99,base+((h>>>(i*5))%7)-3)))];
 });
 P[id]={label,icon,criteria,items};
};
const powers=split(`
Time manipulation|Slow local time and briefly accelerate your own actions.|⏳|control|92|temporal|Slow the surrounding field|time distortion
Teleportation|Instantly relocate within sight or to a known point.|🌀|mobility|91|spatial|Blink behind a defense|spatial jump
Telekinesis|Move objects and redirect incoming projectiles with your mind.|🧲|control|94|mental|Suspend and redirect debris|telekinetic hold
Super strength|Move enormous weights and deliver immense physical force.|💪|offense|94|physical|Drive through an opening|force
Super speed|Move and react far faster than ordinary opponents.|⚡|mobility|95|kinetic|Cross the arena in a blur|speed
Flight|Move freely in three dimensions and attack from above.|🪽|mobility|92|air|Take the high ground|aerial maneuver
Invisibility|Become visually undetectable, though sound and traces remain.|👁️|mobility|91|stealth|Disappear from sight|visual concealment
Invulnerability|Resist ordinary physical damage; not absolute immunity to exotic effects.|🛡️|defense|95|physical|Stand firm behind a hardened defense|durability
Regeneration|Rapidly recover from injuries, with a finite energy reserve.|💚|defense|94|biology|Recover and renew stamina|self repair
Fire manipulation|Shape heat and flames at range.|🔥|offense|94|fire|Send a rolling wall of flame|heat
Ice manipulation|Freeze moisture and shape ice barriers and projectiles.|❄️|control|93|ice|Lock the ground in a sheet of ice|freezing
Lightning manipulation|Direct electrical arcs and concentrated energy.|⚡|offense|94|electric|Arc lightning across the terrain|electrical discharge
Water manipulation|Shape water into defensive walls and high-pressure streams.|🌊|control|93|water|Redirect a powerful current|water pressure
Earth manipulation|Shift rock and soil into barricades and obstacles.|🪨|defense|92|earth|Raise a protective stone rampart|terrain control
Wind manipulation|Shape air currents and disrupt trajectories.|🌪️|control|92|air|Cut off the approach with a vortex|air pressure
Gravity manipulation|Increase, reduce, or redirect local gravitational force.|🪐|control|96|gravity|Pin the opposing movement with gravity|gravity field
Magnetism|Control magnetic metals and alter moving metal trajectories.|🧲|control|93|metal|Pull metallic debris into a moving shield|magnetic field
Force fields|Project protective barriers and containment bubbles.|🔷|defense|95|energy|Seal the approach with a layered barrier|force barrier
Energy projection|Emit focused energy beams and pulses.|💥|offense|93|energy|Release a concentrated pulse|energy beam
Energy absorption|Absorb incoming energy within limits and redirect some of it.|🔋|defense|95|absorb|Catch and redirect incoming energy|energy absorption
Intangibility|Phase through physical matter for brief intervals.|👻|defense|95|spatial|Phase past an incoming obstacle|phasing
Shapeshifting|Change physical appearance and form within your own mass.|🦎|mobility|91|biology|Change shape to slip past a defense|morphing
Size manipulation|Grow or shrink while retaining a useful response speed.|🔎|offense|91|physical|Change scale and exploit a blind spot|size shift
Elasticity|Stretch limbs and absorb impact through elastic movement.|🪢|defense|90|physical|Stretch around an obstruction|elastic reach
Duplication|Create a handful of temporary physical copies.|👥|control|94|numbers|Spread duplicates across multiple angles|clones
Mind reading|Sense immediate intentions rather than control others.|🧠|utility|92|mental|Anticipate an opponent’s next action|intent sensing
Telepathy|Communicate mentally and disrupt focus with psychic pressure.|🧠|control|94|mental|Challenge the opposing concentration|psychic pressure
Precognition|Glimpse probable immediate actions, not an infallible future.|🔮|utility|95|temporal|Read the likely next exchange|foresight
Illusion creation|Create convincing sensory decoys that can be detected.|🎭|control|93|stealth|Draw attention toward a false target|sensory illusion
Sound manipulation|Shape sound waves, silence and disruptive resonance.|🔊|offense|91|sonic|Disrupt focus with a resonant wave|sonic force
Light manipulation|Shape visible light, dazzling flashes and concentrated rays.|☀️|offense|92|light|Flash across the opponent’s line of sight|light beam
Shadow manipulation|Manipulate shadows and conceal movement in darkness.|🌑|control|92|stealth|Mask an approach with shifting shadows|shadow cover
Plant manipulation|Rapidly grow and shape vines and roots from available ground.|🌿|control|91|earth|Entangle pathways with roots|vegetation
Animal communication|Coordinate with nearby animals and sense their warnings.|🐦|utility|89|biology|Use animal warnings to find openings|animal awareness
Weather control|Adjust local rain, wind and storm conditions over time.|⛈️|control|94|air|Build a storm over the arena|weather
Portal creation|Link two nearby places with stable temporary portals.|🚪|mobility|96|spatial|Open a shortcut around a blockade|portals
Healing|Restore stamina and accelerate recovery, within a finite limit.|✨|defense|92|biology|Recover from mounting exhaustion|healing
Technopathy|Interface with and redirect nearby machinery.|🤖|utility|92|tech|Repurpose nearby machinery|machine control
Super intelligence|Analyze unfamiliar patterns and develop rapid tactics.|♟️|utility|95|mental|Identify the defense’s weak point|tactical analysis
Enhanced senses|Track faint movement, sound and heat signatures.|👂|utility|91|sense|Locate movement beyond visible cover|sensory tracking
Power mimicry|Adapt a nearby ability briefly at reduced effectiveness.|🪞|utility|96|copy|Mirror a useful aspect of the opposing kit|adaptive mimicry
Power nullification|Briefly suppress one nearby active power; requires focus.|🚫|control|96|null|Interrupt one active ability|suppression
Matter manipulation|Reshape nearby nonliving materials within limited volume.|🧱|control|96|matter|Reconfigure cover into a new obstacle|material shaping
Density control|Adjust your density to become lighter or much harder to move.|⚖️|defense|92|physical|Anchor yourself against a heavy attack|density
Probability manipulation|Nudge small plausible events; cannot rewrite guaranteed outcomes.|🎲|utility|94|chance|Create a narrow tactical opening|probability
Construct creation|Form temporary solid energy tools and barriers.|💎|defense|94|energy|Build a precise protective construct|hard light
Astral projection|Scout mentally beyond your physical body at some risk.|🌌|utility|90|mental|Scout an approach from beyond cover|astral scouting
Adhesion|Cling to almost any surface and maneuver across walls.|🕸️|mobility|89|physical|Traverse a vertical surface|wall movement
`);
add('superpowers','Superpowers','✦',['Power','Versatility','Defense','Control','Creativity'],powers.map(([n,d,v,role,score])=>[n,d,v,'',score]));
for(const [name,desc,visual,role,score,element,action,short] of powers)profiles[name]={role,element,action,short,skill:Number(score)};
add('gaming_setups','Dream gaming setups','🎮',['Performance','Comfort','Design','Immersion','Practicality'],split(`
Triple-monitor racing cockpit|Three curved displays with a direct-drive wheel and a full racing seat.|🏎️ 🖥️|Sim racing
Minimalist white battlestation|Clean white desk, matching peripherals and hidden wiring.|🤍 🖥️|Gaming computer
Neon cyberpunk setup|Dark room, magenta and cyan lights, wide monitor.|🌆 🖥️|Gaming computer
4K OLED cinematic setup|Large OLED display, rich blacks and surround audio.|🎬 🖥️|OLED
Ultrawide productivity rig|Single panoramic display with a spacious desktop.|🖥️ 🖱️|Ultrawide formats
Dual-PC streaming studio|Dedicated gaming and streaming computers, microphone and lighting.|🎙️ 🖥️|Live streaming
Wood-and-plants setup|Natural wood desk, plants, soft warm lighting.|🌿 🖥️|Computer desk
Compact esports station|High refresh monitor, low-latency mouse and small keyboard.|⌨️ 🖱️|Esports
Cozy console lounge|Large TV, couch, controller dock and ambient lighting.|🛋️ 🎮|Home theater
VR room-scale arena|Open play area, headset and tracking space.|🥽 🎮|Virtual reality headset
Handheld gaming den|Portable gaming devices with a docking station and comfy seating.|🎮 🛋️|Handheld game console
Retro arcade corner|Classic cabinets and vintage gaming memorabilia.|🕹️ 👾|Arcade cabinet
Flight-simulator cockpit|Throttle, flight stick, pedal controls and panoramic views.|✈️ 🖥️|Flight simulator
Mechanical-keyboard workshop|Custom boards, switches, tools and a display shelf.|⌨️ 🔧|Mechanical keyboard
Black stealth rig|Matte black gear with subtle lighting and sound treatment.|🖤 🖥️|Gaming computer
Pastel cozy setup|Soft pastel colors, matching accessories and gentle lighting.|🌸 🖥️|Computer desk
Wall-mounted battle station|Floating displays and shelves for a clean floor area.|🖥️ 🧱|Computer desk
Standing-desk gaming rig|Adjustable desk, ergonomic seating and monitor arms.|🪑 🖥️|Standing desk
Home theater console setup|Projector or OLED TV with a surround system.|📽️ 🎮|Home cinema
Water-cooled showcase PC|Transparent case, custom liquid loop and coordinated components.|💧 🖥️|Computer cooling
RGB spaceship setup|Immersive blue and violet lights and a dark panoramic display.|🚀 🖥️|Gaming computer
Laptop travel setup|Powerful laptop plus portable display and travel peripherals.|💻 🎧|Gaming laptop
Four-player couch co-op|Big screen, four controllers and wide seating.|🎮 🛋️|Local multiplayer
Retro CRT console setup|Vintage games on a classic tube television.|📺 🕹️|Cathode-ray tube
Anime-themed setup|Colorful wall art, collectibles and matching accents.|🌸 🎮|Gaming computer
Audiophile gaming desk|Studio headphones, separate DAC and precise desktop speakers.|🎧 🔊|Headphones
Sunlit corner office|Large window, comfortable desk and excellent natural light.|☀️ 🖥️|Computer desk
Industrial loft station|Dark metal, exposed brick and wood shelves.|🧱 🖥️|Computer desk
Space-saving corner rig|L-shaped desk with compact monitors and smart storage.|📐 🖥️|Computer desk
Gaming room with snack bar|Dedicated desk plus a small snack and drink station.|🍿 🎮|Game room
`));
add('landmarks','World landmarks','🏛️',['Architecture','History','Beauty','Recognition','Experience'],split(`
Eiffel Tower|Paris, France · iron landmark.|🗼
Taj Mahal|Agra, India · marble mausoleum.|🕌
Great Pyramid of Giza|Egypt · ancient pyramid.|🔺
Colosseum|Rome, Italy · ancient amphitheater.|🏛️
Great Wall of China|China · mountain fortifications.|🏯
Statue of Liberty|New York, USA · harbor monument.|🗽
Sydney Opera House|Australia · waterfront performance halls.|🎭
Burj Khalifa|Dubai, UAE · towering skyscraper.|🏙️
Big Ben|London, UK · iconic clock tower.|🕰️|Big Ben
Christ the Redeemer|Rio de Janeiro, Brazil · mountaintop statue.|⛰️
Machu Picchu|Peru · Inca mountain citadel.|⛰️
Petra|Jordan · rock-cut ancient city.|🏜️
Sagrada Família|Barcelona, Spain · monumental basilica.|⛪
Angkor Wat|Cambodia · temple complex.|🏯
Mount Rushmore|South Dakota, USA · carved mountain monument.|🪨
Stonehenge|England · ancient stone circle.|🪨
Golden Gate Bridge|San Francisco, USA · suspension bridge.|🌉
Leaning Tower of Pisa|Pisa, Italy · leaning bell tower.|🗼
Acropolis of Athens|Athens, Greece · ancient hilltop complex.|🏛️
Chichén Itzá|Mexico · Maya archaeological site.|🔺
Neuschwanstein Castle|Bavaria, Germany · mountaintop palace.|🏰
Hagia Sophia|Istanbul, Türkiye · historic domed building.|🕌
St. Basil's Cathedral|Moscow, Russia · colorful domes.|⛪|Saint Basil's Cathedral
Alhambra|Granada, Spain · palace and fortress.|🏰
Forbidden City|Beijing, China · imperial palace.|🏯
Mount Fuji|Japan · iconic volcanic peak.|🗻
Grand Canyon|Arizona, USA · spectacular gorge.|🏜️
Niagara Falls|Canada and USA · giant waterfalls.|🌊
Moai of Easter Island|Rapa Nui · monumental stone figures.|🗿|Moai
Empire State Building|New York, USA · Art Deco skyscraper.|🏙️
Tower Bridge|London, UK · historic bridge.|🌉
Louvre Pyramid|Paris, France · glass museum entrance.|🔺
Marina Bay Sands|Singapore · distinctive rooftop complex.|🏙️
Hollywood Sign|Los Angeles, USA · hillside landmark.|🎬
`));
add('fast_food','Fast-food chains','🍔',['Taste','Menu variety','Value','Consistency','Popularity'],split(`
McDonald's|Burgers, fries and shakes.|🍔 🍟|McDonald's
Burger King|Flame-grilled burgers.|🍔 🔥
Wendy's|Square burgers and Frostys.|🍔 🍦
Chick-fil-A|Chicken sandwiches and waffle fries.|🍗 🍟
Popeyes|Louisiana-style fried chicken.|🍗
KFC|Fried chicken and sides.|🍗
Taco Bell|Tacos, burritos and creative combos.|🌮
Chipotle|Build-your-own bowls and burritos.|🌯
Subway|Custom sandwiches.|🥪
In-N-Out Burger|Classic burgers and animal-style fries.|🍔 🍟
Five Guys|Custom burgers and fries.|🍔 🍟
Shake Shack|Burgers and shakes.|🍔 🥤
Raising Cane's|Chicken fingers and signature sauce.|🍗
Domino's|Pizza and delivery favorites.|🍕|Domino's Pizza
Pizza Hut|Pan pizza and sides.|🍕
Little Caesars|Quick, affordable pizza.|🍕
Papa Johns|Pizza and garlic sauce.|🍕|Papa Johns
Panda Express|American Chinese fast casual.|🥡
Jollibee|Fried chicken and Filipino favorites.|🍗
Dairy Queen|Ice cream and fast-food classics.|🍦
Sonic Drive-In|Drive-in drinks and burgers.|🥤 🍔
Jack in the Box|Burgers, tacos and late-night classics.|🍔 🌮
Whataburger|Texas-style burgers.|🍔
Culver's|ButterBurgers and frozen custard.|🍔 🍦
Arby's|Roast beef sandwiches.|🥪
Wingstop|Wings with many sauce flavors.|🍗
Del Taco|Tacos and burritos.|🌮
El Pollo Loco|Fire-grilled chicken and bowls.|🍗
Jersey Mike's|Sub sandwiches.|🥪
Jimmy John's|Fast sandwich service.|🥪
Panera Bread|Sandwiches, soups and bakery items.|🥖
Dunkin'|Coffee and donuts.|☕ 🍩|Dunkin' Donuts
`));
add('dinosaurs','Dinosaurs & prehistoric giants','🦖',['Size','Defense','Agility','Uniqueness','Iconic status'],split(`
Tyrannosaurus rex|Large Cretaceous tyrannosaur with powerful jaws.|🦖|Tyrannosaurus
Triceratops|Three-horned herbivore with a bony frill.|🦕
Velociraptor|Small feathered predatory dinosaur.|🦖
Stegosaurus|Plated herbivore with a spiked tail.|🦕
Brachiosaurus|Long-necked high-browsing sauropod.|🦕
Spinosaurus|Sail-backed predator adapted to aquatic habitats.|🦖 🌊
Ankylosaurus|Heavily armored herbivore with a tail club.|🦕 🛡️
Allosaurus|Large Jurassic theropod predator.|🦖
Diplodocus|Long-necked and long-tailed sauropod.|🦕
Giganotosaurus|Giant theropod from South America.|🦖
Carnotaurus|Horned theropod with short forelimbs.|🦖
Pachycephalosaurus|Dome-headed dinosaur.|🦕
Parasaurolophus|Duck-billed dinosaur with a long head crest.|🦕
Apatosaurus|Massive Jurassic sauropod.|🦕
Brontosaurus|Large long-necked sauropod.|🦕
Utahraptor|Large dromaeosaur with sickle claws.|🦖
Deinonychus|Agile predatory dromaeosaur.|🦖
Dilophosaurus|Early Jurassic two-crested theropod.|🦖
Iguanodon|Herbivore with distinctive thumb spikes.|🦕
Therizinosaurus|Long-clawed, unusual theropod.|🦖
Oviraptor|Small feathered theropod.|🦖
Compsognathus|Small carnivorous dinosaur.|🦎
Gallimimus|Fast ostrich-like dinosaur.|🦤
Kentrosaurus|Stegosaur with prominent spikes.|🦕
Argentinosaurus|Enormous titanosaur sauropod.|🦕
Carcharodontosaurus|Large African theropod.|🦖
Pteranodon|Flying prehistoric reptile, not a dinosaur.|🪽
Quetzalcoatlus|Giant pterosaur, not a dinosaur.|🪽
Mosasaurus|Marine reptile, not a dinosaur.|🌊
Plesiosaurus|Long-necked marine reptile.|🌊 🦕
`));
add('cities','Cities to live in','🏙️',['Livability','Culture','Scenery','Convenience','Fun'],split(`
Tokyo|Japan · transit, food and culture.|🚄 🏙️
New York City|USA · arts, food and urban energy.|🗽
London|United Kingdom · history and global culture.|🕰️
Paris|France · architecture and cuisine.|🗼
Singapore|Singapore · green urban planning and transport.|🌿 🏙️
Sydney|Australia · harbor and beaches.|🌊 🏙️
Melbourne|Australia · coffee, sport and arts.|☕
Vancouver|Canada · mountains and waterfront.|🏔️
Toronto|Canada · diverse neighborhoods and skyline.|🏙️
San Diego|USA · beaches and sunny coastal life.|🏖️
Los Angeles|USA · entertainment and sunny neighborhoods.|🎬
San Francisco|USA · hills, technology and bay scenery.|🌉
Seattle|USA · coffee and Pacific Northwest scenery.|☕ 🏔️
Chicago|USA · architecture, music and lakefront.|🏙️
Boston|USA · universities and history.|🏛️
Miami|USA · beaches and Art Deco culture.|🌴
Austin, Texas|USA · music, technology and outdoor life.|🎸
Amsterdam|Netherlands · canals and cycling.|🚲
Copenhagen|Denmark · cycling and harbor life.|🚲 🌊
Stockholm|Sweden · islands and Nordic design.|🌊
Oslo|Norway · forests and fjords.|🏔️
Zurich|Switzerland · lakes and efficient transit.|🏔️
Vienna|Austria · classical music and architecture.|🎻
Munich|Germany · parks and Alpine access.|🏔️
Barcelona|Spain · architecture and beaches.|🏖️
Madrid|Spain · museums, parks and nightlife.|🏛️
Rome|Italy · food and historic architecture.|🏛️
Lisbon|Portugal · hills and coastal views.|🌊
Seoul|South Korea · food, design and technology.|🏙️
Hong Kong|Hong Kong · skyline and mountain trails.|🏙️
Taipei|Taiwan · night markets and accessible nature.|🍜
Dubai|UAE · striking architecture and amenities.|🏙️
Auckland|New Zealand · harbors and nature.|⛵
Cape Town|South Africa · mountains and coastline.|⛰️
Honolulu|USA · Pacific beaches and island life.|🌺
`));
add('empires','Historical empires & civilizations','🏛️',['Legacy','Innovation','Culture','Influence','Organization'],split(`
Roman Empire|Mediterranean empire known for roads, law and engineering.|🏛️
Ancient Egypt|Nile civilization renowned for monuments and writing.|🔺
Persian Achaemenid Empire|Vast Persian empire with imperial roads and administration.|🏛️|Achaemenid Empire
Mongol Empire|Eurasian empire founded by Genghis Khan.|🐎
Ottoman Empire|Long-lived empire centered on Anatolia and Istanbul.|🕌
British Empire|Global maritime empire with enduring but contested legacy.|⛵
Byzantine Empire|Eastern Roman empire centered on Constantinople.|⛪
Mughal Empire|South Asian empire known for art and monumental architecture.|🕌
Inca Empire|Andean empire with extensive road and terrace networks.|⛰️
Aztec Empire|Mesoamerican empire centered on Tenochtitlan.|🔺
Maya civilization|Mesoamerican civilization with astronomy and writing.|🔺
Han dynasty|Chinese dynasty associated with Silk Road connections.|🏯
Tang dynasty|Chinese dynasty noted for cosmopolitan trade and poetry.|🏯
Song dynasty|Chinese dynasty of commerce, printing and engineering.|🏯
Ming dynasty|Chinese dynasty known for maritime expeditions and architecture.|🏯
Qing dynasty|Last imperial dynasty of China.|🏯
Maurya Empire|Early South Asian empire associated with Ashoka.|🏛️
Gupta Empire|South Asian dynasty known for scholarship and culture.|📜
Ancient Greece|Greek city-states and a legacy of philosophy and art.|🏛️
Empire of Alexander the Great|Empire spanning Greece, Egypt and Persia.|🏛️|Macedonia (ancient kingdom)
Carthage|Mediterranean trading power centered in North Africa.|⛵
Babylonian Empire|Mesopotamian civilization associated with Babylon.|🏛️|Babylonia
Assyrian Empire|Ancient Mesopotamian imperial state.|🏛️|Neo-Assyrian Empire
Abbasid Caliphate|Caliphate associated with Baghdad and scholarship.|📚
Umayyad Caliphate|Early Islamic caliphate spanning North Africa and Asia.|🕌
Spanish Empire|Global maritime empire with American and Asian territories.|⛵
Portuguese Empire|Maritime trade network and overseas empire.|⛵
Mali Empire|West African empire associated with Mansa Musa and Timbuktu.|📚
Kingdom of Kush|Nile valley kingdom with pyramids and distinctive culture.|🔺
Khmer Empire|Southeast Asian empire centered on Angkor.|🏯
`));
add('game_characters','Video game characters','🕹️',['Iconic status','Character design','Abilities','Personality','Legacy'],split(`
Mario|Super Mario series.|🍄|Mario
Luigi|Super Mario series.|🟢|Luigi
Princess Peach|Super Mario series.|👑|Princess Peach
Bowser|Super Mario series.|🐢|Bowser
Yoshi|Super Mario series.|🥚|Yoshi
Donkey Kong|Donkey Kong series.|🍌|Donkey Kong (character)
Link|The Legend of Zelda.|🗡️|Link (The Legend of Zelda)
Princess Zelda|The Legend of Zelda.|👑|Princess Zelda
Ganondorf|The Legend of Zelda.|🔮|Ganon
Kirby|Kirby series.|⭐|Kirby (character)
Sonic the Hedgehog|Sonic series.|💨|Sonic the Hedgehog (character)
Tails|Sonic series.|🦊|Tails (Sonic the Hedgehog)
Shadow the Hedgehog|Sonic series.|⚡|Shadow the Hedgehog
Master Chief|Halo.|🛡️|Master Chief (Halo)
Kratos|God of War.|🪓|Kratos (God of War)
Lara Croft|Tomb Raider.|🧭
Nathan Drake|Uncharted.|🧭|Nathan Drake (Uncharted)
Solid Snake|Metal Gear.|📦
Samus Aran|Metroid.|🚀
Pac-Man|Pac-Man.|🟡|Pac-Man (character)
Mega Man|Mega Man series.|🤖|Mega Man (character)
Ryu|Street Fighter.|🥋|Ryu (Street Fighter)
Chun-Li|Street Fighter.|🥋
Scorpion|Mortal Kombat.|🦂|Scorpion (Mortal Kombat)
Sub-Zero|Mortal Kombat.|❄️|Sub-Zero (Mortal Kombat)
Cloud Strife|Final Fantasy VII.|⚔️
Sephiroth|Final Fantasy VII.|⚔️|Sephiroth (Final Fantasy)
Geralt of Rivia|The Witcher.|🐺
Arthur Morgan|Red Dead Redemption 2.|🤠|Arthur Morgan (Red Dead)
John Marston|Red Dead Redemption.|🤠|John Marston (Red Dead)
Joel Miller|The Last of Us.|🎒|Joel (The Last of Us)
Ellie|The Last of Us.|🎸|Ellie (The Last of Us)
Aloy|Horizon.|🏹|Aloy
Crash Bandicoot|Crash Bandicoot series.|🦊|Crash Bandicoot (character)
Spyro|Spyro the Dragon.|🐉|Spyro (character)
Steve|Minecraft.|⛏️|Steve (Minecraft)
Creeper|Minecraft.|🧨|Creeper (Minecraft)
Gordon Freeman|Half-Life.|🔧
Doom Slayer|Doom.|🛡️
Ezio Auditore|Assassin's Creed.|🦅|Ezio Auditore da Firenze
`));
add('mythology','Mythological gods & legends','⚡',['Power','Influence','Abilities','Recognition','Mythic legacy'],split(`
Zeus|Greek mythology · sky and thunder.|⚡
Poseidon|Greek mythology · sea and earthquakes.|🌊
Hades|Greek mythology · underworld.|🌑
Athena|Greek mythology · wisdom and strategy.|🦉
Apollo|Greek mythology · music, prophecy and healing.|☀️
Artemis|Greek mythology · wilderness and hunting.|🏹
Ares|Greek mythology · war.|⚔️
Aphrodite|Greek mythology · love and beauty.|🌹
Hermes|Greek mythology · journeys and messages.|🪽
Hephaestus|Greek mythology · craftsmanship and fire.|🔥
Hera|Greek mythology · marriage and queenship.|👑
Demeter|Greek mythology · agriculture.|🌾
Dionysus|Greek mythology · theater and festivities.|🎭
Heracles|Greek mythology · heroic strength.|💪
Odin|Norse mythology · wisdom and poetry.|🐦
Thor|Norse mythology · thunder.|⚡|Thor
Loki|Norse mythology · trickery and transformation.|🎭|Loki
Freya|Norse mythology · love and magic.|✨|Freyja
Tyr|Norse mythology · law and courage.|⚔️|Týr
Heimdall|Norse mythology · watchfulness.|🌈|Heimdall
Fenrir|Norse mythology · immense mythical wolf.|🐺
Jörmungandr|Norse mythology · world serpent.|🐍
Ra|Egyptian mythology · sun.|☀️
Anubis|Egyptian mythology · funerary rites.|🐺
Isis|Egyptian mythology · magic and protection.|✨
Osiris|Egyptian mythology · afterlife and regeneration.|🌿
Horus|Egyptian mythology · sky and kingship.|🦅
Bastet|Egyptian mythology · protection and cats.|🐈
Thoth|Egyptian mythology · writing and wisdom.|📜
Set|Egyptian mythology · desert and storms.|🏜️|Set (deity)
Sun Wukong|Chinese legend · Monkey King.|🐒
Amaterasu|Japanese mythology · sun.|☀️
Susanoo|Japanese mythology · storms.|🌪️|Susanoo-no-Mikoto
Quetzalcoatl|Mesoamerican traditions · feathered serpent.|🐍
`));
// Mixed mode is a virtual pool assembled from real categories by the engine, not duplicated in the index.
window.DraftMixedSources=()=>Object.keys(P).filter(id=>id!=='mixed');
})();
