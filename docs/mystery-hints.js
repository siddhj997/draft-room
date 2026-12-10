'use strict';
// Context clues, never the answer, a visual description, or a hidden rating.
window.DraftMysteryHints=(()=>{
const P=window.DraftPools, groups={};
function put(id,label,names){const map=groups[id]??={};for(const name of names.split('|'))map[name]=label;}
function regexGroup(id,label,re){for(const [n] of P[id].items)if(re.test(n))put(id,label,n);}
const regions={
 'Europe':'United Kingdom|England|Scotland|France|Germany|Italy|Spain|Portugal|Greece|Switzerland|Austria|Netherlands|Belgium|Czechia|Croatia|Romania|Hungary|Serbia|Poland|Ukraine|Denmark|Sweden|Norway|Finland|Iceland|Ireland|Monaco|Vatican City',
 'East Asia':'Japan|China|Hong Kong|Taiwan|South Korea',
 'Southeast Asia':'Vietnam|Thailand|Philippines|Malaysia|Singapore|Indonesia|Cambodia',
 'South Asia':'India|Nepal|Bhutan|Sri Lanka|Bangladesh|Pakistan',
 'Middle East':'Turkey|Türkiye|Israel|Jordan|Saudi Arabia|United Arab Emirates|UAE|Oman|Qatar',
 'North Africa':'Egypt|Morocco|Tunisia',
 'Sub-Saharan Africa':'South Africa|Kenya|Ethiopia|Tanzania|Ghana|Nigeria|Zambia|Zimbabwe|Seychelles',
 'North America':'Canada|United States|USA|Mexico',
 'Central America & Caribbean':'Jamaica|Costa Rica|Panama|Cuba|Dominican Republic|Bahamas|Puerto Rico|Saint Lucia|Turks and Caicos',
 'South America':'Brazil|Argentina|Chile|Colombia|Peru|Uruguay|Bolivia|Ecuador',
 'Oceania':'New Zealand|Australia|Fiji|French Polynesia',
 'Indian Ocean':'Maldives',
 'Northern Eurasia':'Russia',
 'Polar region':'Antarctica'
};
const region=Object.fromEntries(Object.entries(regions).flatMap(([r,ns])=>ns.split('|').map(n=>[n,r])));
const states='California|Florida|Ohio|New Jersey|Virginia|Tennessee|Pennsylvania|North Carolina|Missouri|Georgia|Illinois|Hawaii|Colorado|Utah|Arizona|Wyoming|South Dakota'.split('|');
const province='Ontario|Alberta'.split('|');
const us='Hawaii|New York City|Maui, Hawaii|Kauai, Hawaii|Oahu, Hawaii'.split('|');
const exceptions={'Swiss Alps':'Switzerland','Iguazú Falls':'Argentina and Brazil','Galápagos Islands':'Ecuador','Patagonia':'Argentina and Chile','Bora Bora':'French Polynesia','Great Wall of China':'China','Niagara Falls':'Canada and USA','Rapa Nui':'Chile','Ubud, Bali':'Indonesia','Bali':'Indonesia','Kauai, Hawaii':'USA','Maui, Hawaii':'USA'};
function country(loc){
 if(exceptions[loc])return exceptions[loc];
 let last=loc.split(',').at(-1).trim();
 if(states.includes(last)||us.includes(loc))return 'USA';
 if(province.includes(last))return 'Canada';
 if(last==='UK'||last==='England'||last==='Scotland')return 'United Kingdom';
 if(last==='Bali')return 'Indonesia';
 return region[last]||last.includes(' and ')?last:null;
}
function travel(id,name,desc){
 const loc=id==='destinations'?name:desc.split('·')[0].trim();
 let c=country(loc);
 if(!c)return null;
 if(c==='UAE')c='United Arab Emirates';
 // Country-level answers (Iceland, Singapore, etc.) need a one-level-broader clue.
 if(name.toLowerCase()===c.toLowerCase()||name.toLowerCase()===loc.toLowerCase()&&!name.includes(',')&&region[name])return 'Region: '+(region[c]||region[name]||'International destination');
 return 'Country or territory: '+c;
}
const types={
 movies:[
 ['Science fiction',/Inception|Interstellar|Back to the Future|Jurassic Park|WALL-E|Arrival|Blade Runner|Matrix|Star Wars|Empire Strikes Back|Return of the Jedi|E\.T\.|Alien|Terminator|Dune|Mad Max|Martian|2001:|Avatar|Transformers|Hunger Games/],
 ['Animation',/Spider-Verse|Toy Story|Finding Nemo|Lion King|WALL-E|^Up$|Ratatouille|Inside Out|Coco|Spirited Away|Mononoke|Your Name|Suzume|Howl|Incredibles|Iron Giant|Fantastic Mr|^Soul$|Encanto|Zootopia|Lego Movie|Wild Robot|Shrek|Kung Fu Panda|Train Your Dragon|Frozen|Moana|Mario Bros|Despicable Me|Minions|^Cars$|Monsters|Polar Express/],
 ['Superhero film',/Dark Knight|Avengers|Spider-Man|Guardians of the Galaxy|Iron Man|Black Panther|Logan|^The Batman$|Captain America|Thor:|Doctor Strange|Deadpool/],
 ['Crime or mystery',/Godfather|12 Angry Men|Parasite|Prestige|Memento|Catch Me|Ocean.s Eleven|Knives Out|Bourne|Mission: Impossible|Shawshank|Green Mile/],
 ['History or biographical drama',/Dunkirk|Oppenheimer|Gladiator|King.s Speech|Imitation Game|Moneyball|Ford v Ferrari|Beautiful Mind|Apollo 13|Hidden Figures|Social Network|Pursuit of Happyness|Forrest Gump/],
 ['Fantasy adventure',/Lord of the Rings|Pirates of the Caribbean|Princess Bride|Raiders|Wizard of Oz|Harry Potter|Mummy/],
 ['Romance or coming-of-age',/Little Women|Pride & Prejudice|La La Land|Casablanca|Titanic|Notebook|10 Things|Crazy Rich Asians|Parent Trap|Clueless|Mean Girls|Legally Blonde|Devil Wears Prada/],
 ['Comedy or character drama',/Truman Show|Whiplash|Good Will Hunting|Grand Budapest|Barbie|Home Alone/],
 ['Sports or action drama',/Top Gun|Rocky|Creed|Karate Kid|Fast and the Furious|Fast Five/],
 ['Horror or suspense',/Jaws|Sixth Sense|Quiet Place/],
 ['Musical',/Sound of Music|Greatest Showman/]],
 games:[
 ['Platform or action-adventure',/Mario Odyssey|Mario 64|Mario Galaxy|Mario Bros|Mario World|Zelda|Donkey Kong|Sonic|Metroid|Celeste|Cuphead|Hollow Knight|Astro Bot|Ratchet|Crash/],
 ['Racing or sports',/Mario Kart|Wii Sports|Rocket League|Gran Turismo|Forza|FIFA|EA Sports|NBA 2K|Madden|Need for Speed/],
 ['Role-playing / adventure',/Pokémon|Witcher|Elder Scrolls|Fallout|Final Fantasy|Persona|Baldur|Elden Ring|Dark Souls|Bloodborne|Sekiro|Hades|Undertale|Monster Hunter|Cyberpunk|Genshin|Honkai|World of Warcraft/],
 ['Sandbox or simulation',/Minecraft|Animal Crossing|Stardew|Sims|Terraria|Subnautica|No Man.s Sky|Roblox|Forest|Rust/],
 ['Competitive multiplayer',/Smash|Splatoon|Fortnite|Apex|Overwatch|Team Fortress|Counter-Strike|Valorant|League of Legends|Dota|Call of Duty|PUBG|World of Tanks|Fall Guys|Dead by Daylight|Among Us|Street Fighter|Tekken|Brawl Stars/],
 ['Narrative action or adventure',/Red Dead|Grand Theft Auto|Half-Life|BioShock|Last of Us|God of War|Uncharted|Horizon|Ghost of Tsushima|Spider-Man|Batman|Hitman|Halo|Gears of War|Resident Evil|Walking Dead|Life Is Strange|Detroit|Assassin.s Creed/],
 ['Puzzle or strategy',/Tetris|Portal|Civilization|Clash|Candy Crush|Angry Birds|Plants vs. Zombies|Pac-Man/],
 ['Casual or party game',/It Takes Two|A Way Out|Overcooked|Subway Surfers|Temple Run|Geometry Dash|Mario Party/],
 ['Rhythm game',/Just Dance|Guitar Hero|Beat Saber/],
 ['Horror game',/Five Nights/]],
 tv:[
 ['Crime or thriller',/Breaking Bad|Better Call Saul|Sopranos|Wire|Sherlock|Squid Game|Money Heist|Daredevil|Ozark|Peaky Blinders|Prison Break|Fargo|True Detective|Mr. Robot/],
 ['Fantasy or science fiction',/Game of Thrones|Stranger Things|Last of Us|Severance|Dark \(|Wednesday|Boys|Invincible|Mandalorian|Andor|Loki|WandaVision|Fallout|House of the Dragon|Walking Dead|Black Mirror|Lost|Vampire Diaries|Umbrella Academy/],
 ['Animated series',/Avatar:|Arcane|Simpsons|South Park|Rick and Morty|Gravity Falls|Adventure Time|SpongeBob|Regular Show/],
 ['Comedy or sitcom',/Office|Friends|Ted Lasso|Brooklyn Nine-Nine|Modern Family|Parks and Recreation|How I Met|New Girl|Big Bang|Community|Seinfeld|Good Place|Fresh Prince/],
 ['Historical drama',/Band of Brothers|Chernobyl|The Crown|Queen.s Gambit/],
 ['Character-driven drama',/Succession|The Bear|Suits|Cobra Kai|Gilmore Girls|Grey.s Anatomy|Outer Banks|Euphoria/]]
};
for(const [id,rows] of Object.entries(types))for(const [label,re] of rows)regexGroup(id,'Genre: '+label,re);
const cuisine={
 'Italian':'Pizza|Pasta carbonara|Lasagna|Tiramisu|Gelato|Risotto|Gnocchi|Focaccia|Caprese salad|Garlic bread',
 'Mexican or Mexican-American':'Tacos|Burrito|Quesadilla|Nachos|Churros|Enchiladas',
 'Japanese':'Sushi|Ramen|Katsu curry|Tempura|Mochi',
 'South Asian':'Butter chicken|Paneer tikka masala|Biryani|Samosa|Dosa|Naan|Chole bhature|Pav bhaji|Gulab jamun',
 'Chinese':'Dumplings|Chow mein|Fried rice|Baozi|Dim sum',
 'Thai':'Pad Thai|Tom yum|Massaman curry',
 'Vietnamese':'Pho|Bánh mì',
 'Korean':'Bibimbap|Korean fried chicken|Tteokbokki',
 'Middle Eastern or Mediterranean':'Shawarma|Falafel|Hummus|Baklava|Greek salad',
 'French or European':'French fries|Crêpe|Croissant|Pretzel|French onion soup|Paella',
 'North American comfort food':'Hamburger|Fried chicken|Grilled cheese sandwich|Macaroni and cheese|Steak|Barbecue ribs|Chicken wings|Chocolate chip cookies|Chocolate brownie|Cheesecake|Ice cream|Pancakes|Waffles|Doughnuts|Apple pie|Chocolate cake|Cinnamon roll|Avocado toast|Bagel|Poutine|Caesar salad|Clam chowder|Lobster roll',
 'British':'Fish and chips',
 'East Asian':'Bubble tea',
 'Latin American':'Açaí bowl|Empanada'
};
for(const [c,ns] of Object.entries(cuisine))put('foods','Cuisine: '+c,ns);
const athletes={
 tennis:{
 'Europe':'Novak Djokovic|Rafael Nadal|Roger Federer|Steffi Graf|Martina Navratilova|Björn Borg|Boris Becker|Andy Murray|Stan Wawrinka|Carlos Alcaraz|Jannik Sinner|Daniil Medvedev|Alexander Zverev|Iga Świątek|Aryna Sabalenka|Simona Halep|Justine Henin|Kim Clijsters|Maria Sharapova|Monica Seles|Martina Hingis|Dominic Thiem|Grigor Dimitrov|Casper Ruud|Andrey Rublev|Stefanos Tsitsipas|Caroline Wozniacki|Petra Kvitová|Victoria Azarenka|Emma Raducanu',
 'North America':'Serena Williams|Chris Evert|Billie Jean King|Pete Sampras|Andre Agassi|John McEnroe|Jimmy Connors|Coco Gauff|Venus Williams|Lindsay Davenport|Jessica Pegula|Andy Roddick|Arthur Ashe|Michael Chang|Taylor Fritz|Frances Tiafoe|Ben Shelton',
 'Oceania':'Rod Laver|Ashleigh Barty','Asia':'Naomi Osaka|Kei Nishikori|Elena Rybakina','South America':'Juan Martín del Potro','North Africa':'Ons Jabeur'},
 f1:{
 'Europe':'Lewis Hamilton|Michael Schumacher|Max Verstappen|Alain Prost|Sebastian Vettel|Fernando Alonso|Niki Lauda|Jackie Stewart|Jim Clark|Nigel Mansell|Mika Häkkinen|Kimi Räikkönen|Jenson Button|Nico Rosberg|Damon Hill|James Hunt|Charles Leclerc|Lando Norris|George Russell|Carlos Sainz|Valtteri Bottas|Robert Kubica|Nico Hülkenberg|Esteban Ocon|Pierre Gasly|Oliver Bearman|Andrea Kimi Antonelli',
 'South America':'Ayrton Senna|Juan Manuel Fangio|Felipe Massa','North America':'Mario Andretti|Gilles Villeneuve|Sergio Pérez|Lance Stroll','Oceania':'Oscar Piastri|Daniel Ricciardo|Mark Webber','Asia':'Alexander Albon|Yuki Tsunoda'},
 golf:{
 'North America':'Tiger Woods|Jack Nicklaus|Arnold Palmer|Ben Hogan|Bobby Jones|Sam Snead|Tom Watson|Phil Mickelson|Scottie Scheffler|Brooks Koepka|Jordan Spieth|Dustin Johnson|Justin Thomas|Bryson DeChambeau|Collin Morikawa|Xander Schauffele|Lee Trevino|Nancy Lopez|Lorena Ochoa|Nelly Korda|Michelle Wie West|Lexi Thompson|Fred Couples|Bubba Watson|Rickie Fowler|Max Homa|Rose Zhang',
 'Europe':'Seve Ballesteros|Rory McIlroy|Jon Rahm|Viktor Hovland|Nick Faldo|Annika Sörenstam|Sergio García|Justin Rose|Tommy Fleetwood|Ludvig Åberg',
 'Africa':'Gary Player|Ernie Els','Asia':'Hideki Matsuyama|Inbee Park','Oceania':'Adam Scott|Vijay Singh|Greg Norman|Lydia Ko|Jason Day|Cameron Smith'}
};
for(const [id,rs] of Object.entries(athletes))for(const [r,ns] of Object.entries(rs))put(id,'Career associated with '+r,ns);
const fastGroups={'Burgers or American-style fast food':"McDonald's|Burger King|Wendy's|In-N-Out Burger|Five Guys|Shake Shack|Sonic Drive-In|Jack in the Box|Whataburger|Culver's|Arby's",'Chicken-focused chain':"Chick-fil-A|Popeyes|KFC|Raising Cane's|Jollibee|Wingstop|El Pollo Loco",'Mexican-inspired chain':'Taco Bell|Chipotle|Del Taco','Pizza chain':"Domino's|Pizza Hut|Little Caesars|Papa Johns",'Sandwiches or bakery chain':"Subway|Jersey Mike's|Jimmy John's|Panera Bread|Dunkin'",'Asian-inspired chain':'Panda Express','Dessert and quick-service chain':'Dairy Queen'};
for(const [g,ns] of Object.entries(fastGroups))put('fast_food','Type: '+g,ns);
const brands={'Consumer electronics':'Apple|Samsung|Sony|LG|Panasonic|ASUS|Bose|JBL|Nikon','Internet and social platforms':'Google|YouTube|TikTok|Instagram|Snapchat|Discord|Reddit|Twitch','Streaming or media':'Netflix|Spotify|HBO|Crunchyroll','Gaming':'PlayStation|Steam|Roblox|Epic Games|EA|Ubisoft|Rockstar Games|SEGA','Computing hardware':'NVIDIA|Intel|AMD','Athletic apparel':'Nike|Adidas|Puma|Under Armour|New Balance','Automotive':'Ferrari|Porsche|Lamborghini|BMW|Tesla|Toyota|McLaren|Bugatti|Audi|Honda|Ford','Food and beverages':'Coca-Cola|McDonald’s|Starbucks|Red Bull|Burger King|KFC','Retail and marketplace':'IKEA|Target|eBay','Financial services':'PayPal|Visa|Mastercard','Travel or transportation':'Uber|Lyft|Airbnb|Booking.com'};
for(const [g,ns] of Object.entries(brands))put('brands','Industry: '+g,ns);
const dinosaurs={'Late Cretaceous':'Tyrannosaurus rex|Triceratops|Velociraptor|Ankylosaurus|Carnotaurus|Pachycephalosaurus|Parasaurolophus|Therizinosaurus|Oviraptor|Gallimimus|Quetzalcoatlus|Mosasaurus|Pteranodon','Late Jurassic':'Stegosaurus|Brachiosaurus|Allosaurus|Diplodocus|Apatosaurus|Brontosaurus|Compsognathus|Kentrosaurus','Early Cretaceous':'Utahraptor|Deinonychus|Iguanodon','Middle to Late Cretaceous':'Spinosaurus|Giganotosaurus|Argentinosaurus|Carcharodontosaurus','Early Jurassic':'Dilophosaurus|Plesiosaurus'};
for(const [g,ns] of Object.entries(dinosaurs))put('dinosaurs','Period: '+g,ns);
const empires={'Mediterranean world':'Roman Empire|Byzantine Empire|Ancient Greece|Empire of Alexander the Great|Carthage','North Africa':'Ancient Egypt|Kingdom of Kush','Western Asia':'Persian Achaemenid Empire|Babylonian Empire|Assyrian Empire|Abbasid Caliphate|Umayyad Caliphate|Ottoman Empire','East Asia':'Han dynasty|Tang dynasty|Song dynasty|Ming dynasty|Qing dynasty|Mongol Empire','South Asia':'Mughal Empire|Maurya Empire|Gupta Empire','Americas':'Inca Empire|Aztec Empire|Maya civilization','Western Europe':'British Empire|Spanish Empire|Portuguese Empire','West Africa':'Mali Empire','Southeast Asia':'Khmer Empire'};
for(const [g,ns] of Object.entries(empires))put('empires','Historical region: '+g,ns);
function hint(id,row,role){
 const [name,desc='']=row;
 if(id==='vacation_all')id=window.DraftVacationSources[name];
 if(window.DraftExpansionHints?.[id+'|'+name])return window.DraftExpansionHints[id+'|'+name];
 if(['scenic','destinations','cities','landmarks','resorts','parks'].includes(id))return travel(id,name,desc)||'Region: '+(region[desc.split('·')[0].trim()]||'International destination');
 if(id==='flags')return 'Region: '+(region[name]||'International');
 if(groups[id]?.[name])return groups[id][name];
 if(id.startsWith('music')){const [era,genre]=desc.split('·').map(x=>x.trim());return 'Era: '+era+' · Sound: '+(genre||'popular music');}
 if(role&&role!=='flex')return 'Primary position: '+role;
 if(id==='pokemon'){const f=window.DraftCharacterFinales.fighter(id,row);return 'One of its types: '+f.typing[0];}
 if(id==='anime')return 'Series: '+desc.split('·')[0].trim();
 if(id==='dc'||id==='starwars'){
  const p=window.DraftCharacterFinales?.profiles?.[id]?.[name];
  return ({cosmic:'Supernatural or cosmic scale',spatial:'Mobility or unusual abilities',energy:'Supernatural or energy-based combat',control:'Battlefield control',melee:'Close-range combat',tactics:'Equipment or tactics'})[p?.style]||desc.split('·').at(-1).trim();
 }
 if(id==='marvel'){
  const screen=desc.split('·')[0].trim(),franchise=screen.replace(/\s*\(.*$/,'').replace(/\s+season.*$/i,'');
  if(franchise&&!franchise.toLowerCase().includes(name.toLowerCase())&&!name.toLowerCase().includes(franchise.toLowerCase()))return 'Screen appearance: '+franchise;
  return /x-men|mutant/i.test(desc)?'Screen universe: X-Men':/spider/i.test(desc)?'Screen universe: Sony / Marvel films':'Screen universe: Marvel live action or animation';
 }
 if(id==='superpowers'){const p=window.DraftPowerProfiles?.[name];return 'Combat role: '+(p?.role||'utility');}
 if(id==='game_characters'){
  const franchise=desc.replace(/\.$/,'').replace(/ series$/,' franchise');
  if(!franchise.toLowerCase().includes(name.toLowerCase()))return 'Origin: '+franchise;
  return /Mario|Donkey Kong|Kirby/.test(name)?'Origin: Nintendo platform games':/Crash|Spyro/.test(name)?'Origin: 1990s platform games':'Origin: classic arcade or platform games';
 }
 if(id==='mythology')return 'Tradition: '+desc.split('·')[0].trim();
 if(id==='cars'){
  const m=name.split(' ')[0],r=/^(Ferrari|Lamborghini|Pagani|Alfa)$/.test(m)?'Italy':/^(Porsche|BMW|Mercedes|Audi)/.test(m)?'Germany':/^(McLaren|Aston|Rolls|Bentley|Lotus|Range)/.test(m)?'United Kingdom':/^(Bugatti)$/.test(m)?'France':/^(Koenigsegg)$/.test(m)?'Sweden':/^(Rimac)$/.test(m)?'Croatia':/^(Lexus|Nissan|Toyota|Subaru|Honda|Mazda|Acura)$/.test(m)?'Japan':'United States';
  return 'Manufacturer origin: '+r;
 }
 if(id==='properties'){
  const rs=[[/Malibu|Manhattan|Beverly Hills|Hollywood|Miami|Aspen|Hamptons|Las Vegas|Hawaii|New York|Palm Springs|Tahoe|San Diego|Colorado/,'USA'],[/Swiss/,'Switzerland'],[/Japanese|Tokyo/,'Japan'],[/Dubai/,'United Arab Emirates'],[/Italian|Tuscany/,'Italy'],[/Bali/,'Indonesia'],[/London/,'United Kingdom'],[/Greek|Santorini/,'Greece'],[/Paris|French/,'France'],[/Singapore/,'Singapore'],[/Norwegian/,'Norway'],[/Vancouver/,'Canada'],[/Maldives/,'Maldives'],[/Barcelona/,'Spain'],[/Sydney/,'Australia'],[/Bora Bora/,'French Polynesia'],[/Cape Town/,'South Africa']];
  return 'Location: '+(rs.find(([re])=>re.test(name))?.[1]||'International');
 }
 if(id==='activities'){
  const where=[[/Disney|Universal|NBA|Super Bowl|Broadway|Times Square|Las Vegas|San Diego|Monterey|Warner Bros|Coachella|Grand Canyon/,'North America or international'],[/Wimbledon|Monaco|Eiffel|Venice|Italian|Swiss|Louvre|Colosseum/,'Europe'],[/Japan|Nintendo|Maldives|Dubai|Grand Mosque/,'Asia'],[/Banff|Hawaiian/,'North America'],[/Sydney|Barrier Reef/,'Oceania'],[/Safari|Egypt/,'Africa']];
  const g=where.find(([re])=>re.test(name));if(g)return 'Likely region: '+g[1];
  return /VIP|Private|Luxury|Five-Star|Courtside/.test(name)?'Access: premium or private experience':'Access: leisure or special-event experience';
 }
 if(id==='gaming_setups'){
  const g=/racing|flight|VR|arcade|retro/i.test(name)?'Specialized gaming':/stream|dual-PC|keyboard|productivity|office/i.test(name)?'Gaming and creation':/couch|console|handheld|theater/i.test(name)?'Casual or console gaming':'PC-oriented gaming';
  return 'Intended use: '+g;
 }
 if(id==='custom')return desc&&desc!==name?'Context: '+desc.split(/[.;]/)[0].replaceAll(name,'the item').slice(0,100):'Custom item; no clue supplied.';
 // Remaining metadata is a broad label, not an excerpt of distinctive visual features.
 return 'Category context: '+(desc.split('·')[0].trim()||'Not specified');
}
return {hint,country,groups};
})();
