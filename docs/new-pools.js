'use strict';
// The entries are curated in broad popularity/quality bands; scores are subjective game ratings.
(()=>{
const add=(id,label,icon,criteria,groups)=>{
 const items=[],seen=new Set();
 for(const [desc,score,list] of groups)for(const raw of list.split('|')){
  const [name,detail]=raw.trim().split('~'); if(!name||seen.has(name))continue; seen.add(name);
  let h=2166136261; for(const c of name)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  const ratings=Array.from({length:5},(_,i)=>Math.max(55,Math.min(99,score+((h>>>(i*5))%13)-6)));
  items.push([name,detail||desc,...ratings]);
 }
 window.DraftPools[id]={label,icon,criteria,items};
};
const characters=['Power','Skill','Versatility','Strategy','Impact'];
add('anime','Anime characters','AN',characters,[
 ['Dragon Ball',97,'Goku|Vegeta|Beerus|Broly|Gohan|Frieza|Whis|Piccolo'],
 ['Naruto',94,'Naruto Uzumaki|Sasuke Uchiha|Madara Uchiha|Itachi Uchiha|Kakashi Hatake|Hashirama Senju|Obito Uchiha|Minato Namikaze|Gaara|Pain'],
 ['One Piece',93,'Monkey D. Luffy|Roronoa Zoro|Shanks|Kaido|Whitebeard|Blackbeard|Sanji|Trafalgar Law|Akainu'],
 ['Jujutsu Kaisen',94,'Satoru Gojo|Ryomen Sukuna|Yuta Okkotsu|Yuji Itadori|Megumi Fushiguro|Toji Fushiguro|Nobara Kugisaki'],
 ['Demon Slayer',90,'Tanjiro Kamado|Nezuko Kamado|Muzan Kibutsuji|Yoriichi Tsugikuni|Kyojuro Rengoku|Tengen Uzui|Akaza|Zenitsu Agatsuma|Inosuke Hashibira|Giyu Tomioka'],
 ['Hunter × Hunter',91,'Gon Freecss|Killua Zoldyck|Meruem|Isaac Netero|Hisoka|Kurapika|Chrollo Lucilfer'],
 ['Fullmetal Alchemist: Brotherhood',89,'Edward Elric|Alphonse Elric|Roy Mustang|Scar|Father|King Bradley'],
 ['Attack on Titan',89,'Eren Yeager|Levi Ackerman|Mikasa Ackerman|Reiner Braun|Armin Arlert'],
 ['One-Punch Man',97,'Saitama|Genos|Garou|Tatsumaki'],
 ['Bleach',94,'Ichigo Kurosaki|Sosuke Aizen|Kenpachi Zaraki|Byakuya Kuchiki'],
 ['Solo Leveling',96,'Sung Jinwoo|Cha Hae-In'],
 ['My Hero Academia',89,'Izuku Midoriya|All Might|Katsuki Bakugo|Shoto Todoroki|Tomura Shigaraki'],
 ['Mob Psycho 100',94,'Shigeo Kageyama'],
 ['Death Note',87,'Light Yagami|L Lawliet'],
 ['Chainsaw Man',89,'Denji|Makima|Power'],
 ['Code Geass',90,'Lelouch Lamperouge']
]);
add('dc','DC characters','DC',characters,[
 ['DC screen character',97,'Superman|Darkseid|Doctor Fate|The Flash|Wonder Woman|Shazam|Black Adam|Supergirl|Martian Manhunter|Green Lantern'],
 ['DC screen character',92,'Batman|Aquaman|Cyborg|Zod|Doomsday|Steppenwolf|Lex Luthor|The Joker|Harley Quinn|Deathstroke|Bane|Black Manta|Ocean Master|King Shark|Poison Ivy|Catwoman|Riddler|Scarecrow|Penguin|Two-Face|Deadshot|Peacemaker|Bloodsport|Ratcatcher 2'],
 ['DC screen character',93,'Raven|Starfire|Beast Boy|Nightwing|Robin|Red Hood|Batgirl|Green Arrow|Black Canary|Constantine|Zatanna|Swamp Thing|Reverse-Flash|Zoom|Killer Frost|Captain Cold|Firestorm|Hawkman|Atom Smasher|Cyclone|Blue Beetle|Superboy|Brainiac|Trigon|Sinestro|Lobo|Red Tornado|Plastic Man|Vixen|Hawkgirl']
]);
add('starwars','Star Wars characters','SW',characters,[
 ['Star Wars · Force user',97,'Darth Vader|Yoda|Luke Skywalker|Emperor Palpatine|Obi-Wan Kenobi|Anakin Skywalker|Mace Windu|Darth Maul|Count Dooku|Ahsoka Tano|Qui-Gon Jinn|Kylo Ren|Rey'],
 ['Star Wars · Jedi / Sith',91,'Ezra Bridger|Kanan Jarrus|Cal Kestis|Asajj Ventress|Grand Inquisitor|Reva Sevander|Plo Koon|Kit Fisto|Aayla Secura|Shaak Ti|Baylan Skoll|Shin Hati|Grogu|Savage Opress|Barriss Offee'],
 ['Star Wars · heroes and villains',90,'Han Solo|Leia Organa|Chewbacca|Lando Calrissian|Boba Fett|Jango Fett|Din Djarin|Bo-Katan Kryze|Cad Bane|General Grievous|Grand Admiral Thrawn|Captain Rex|Commander Cody|Finn|Poe Dameron|Jyn Erso|Cassian Andor|Saw Gerrera|Chirrut Îmwe|Hera Syndulla|Sabine Wren|Garazeb Orrelios|Hunter|Crosshair|Fennec Shand|Bossk|IG-11|K-2SO|R2-D2|C-3PO|BB-8|Jabba the Hutt|Moff Gideon|General Hux|Wedge Antilles|Admiral Ackbar|Nien Nunb']
]);
add('cars','Dream cars','CAR',['Performance','Design','Luxury','Engineering','Desirability'],[
 ['Hypercars',98,'Bugatti Chiron|Bugatti Veyron|Bugatti Tourbillon|Koenigsegg Jesko|Koenigsegg Agera RS|Pagani Huayra|Pagani Zonda|McLaren P1|McLaren F1|Ferrari LaFerrari|Porsche 918 Spyder|Rimac Nevera|Aston Martin Valkyrie|Mercedes-AMG One|Lamborghini Veneno'],
 ['Supercars',95,'Lamborghini Aventador|Lamborghini Huracán|Lamborghini Revuelto|Lamborghini Murciélago|Ferrari F40|Ferrari Enzo|Ferrari 458 Italia|Ferrari 488 Pista|Ferrari SF90 Stradale|Ferrari 812 Superfast|McLaren 720S|McLaren 765LT|McLaren Senna|Porsche 911 GT3 RS|Porsche 911 Turbo S|Ford GT|Audi R8|Chevrolet Corvette Z06|Lexus LFA|Nissan GT-R'],
 ['Luxury and performance cars',90,'Rolls-Royce Phantom|Rolls-Royce Ghost|Rolls-Royce Cullinan|Bentley Continental GT|Bentley Bentayga|Aston Martin DB12|Aston Martin DBS|Mercedes-Benz G-Class|Mercedes-AMG GT|BMW M3|BMW M4|BMW M5|BMW i8|Porsche Taycan|Porsche Carrera GT|Range Rover|Ferrari Purosangue|Lamborghini Urus|Lotus Emira|Acura NSX|Toyota Supra|Ford Mustang Shelby GT500|Dodge Challenger SRT Demon|Subaru WRX STI|Honda Civic Type R|Mazda RX-7|Tesla Roadster (2008)|Alfa Romeo Giulia Quadrifoglio']
]);
add('tv','Popular TV shows','TV',['Story','Characters','Entertainment','Impact','Rewatchability'],[
 ['Acclaimed television series',97,'Breaking Bad|Better Call Saul|Game of Thrones|The Sopranos|The Wire|Succession|Stranger Things|The Office (American TV series)|Friends|The Last of Us (TV series)|Band of Brothers|Chernobyl (miniseries)|Avatar: The Last Airbender|Arcane (TV series)|Sherlock (TV series)|Severance (TV series)|The Bear (TV series)|Dark (TV series)'],
 ['Popular television series',93,'Wednesday (TV series)|Squid Game|Money Heist|The Boys (TV series)|Invincible (TV series)|The Mandalorian|Andor (TV series)|Loki (TV series)|WandaVision|Daredevil (TV series)|Fallout (TV series)|House of the Dragon|The Walking Dead (TV series)|Ozark (TV series)|Peaky Blinders|Black Mirror|The Crown (TV series)|Lost (TV series)|Prison Break|Suits (American TV series)|Ted Lasso|Brooklyn Nine-Nine|Modern Family|Parks and Recreation|How I Met Your Mother|New Girl|The Big Bang Theory|Community (TV series)|Seinfeld|Cobra Kai|The Queen’s Gambit (miniseries)|The Good Place|Fargo (TV series)|True Detective|Mr. Robot|The Simpsons|South Park|Rick and Morty|Gravity Falls|Adventure Time|SpongeBob SquarePants|Regular Show|Gilmore Girls|The Fresh Prince of Bel-Air|The Vampire Diaries|Grey’s Anatomy|The Umbrella Academy|Outer Banks (TV series)|Euphoria (American TV series)']
 ]);
add('resorts','Luxury resorts','RS',['Setting','Rooms','Service','Experiences','Luxury'],[
 ['Iconic island or beach resort',97,'Soneva Fushi~Baa Atoll, Maldives|Soneva Jani~Noonu Atoll, Maldives|Gili Lankanfushi~North Malé Atoll, Maldives|One&Only Reethi Rah~Maldives|Four Seasons Resort Bora Bora~French Polynesia|The St. Regis Bora Bora Resort~French Polynesia|Conrad Bora Bora Nui~French Polynesia|The Brando~Tetiaroa, French Polynesia|Amanpulo~Palawan, Philippines|Jade Mountain~Saint Lucia|Amanyara~Turks and Caicos|COMO Parrot Cay~Turks and Caicos|North Island~Seychelles|Six Senses Zil Pasyon~Seychelles|Four Seasons Resort Seychelles~Mahé, Seychelles|The Ritz-Carlton Maldives, Fari Islands~Maldives|Joali Maldives~Raa Atoll, Maldives'],
 ['Luxury destination resort',94,'Amangiri~Utah, USA|Aman Tokyo~Tokyo, Japan|Aman Kyoto~Kyoto, Japan|Aman Venice~Venice, Italy|Badrutt’s Palace Hotel~St. Moritz, Switzerland|The Chedi Andermatt~Andermatt, Switzerland|Hotel du Cap-Eden-Roc~Antibes, France|Grand Hotel Tremezzo~Lake Como, Italy|Four Seasons Hotel George V~Paris, France|Burj Al Arab~Dubai, UAE|Atlantis The Royal~Dubai, UAE|Atlantis The Palm~Dubai, UAE|Al Maha Desert Resort~Dubai, UAE|Six Senses Zighy Bay~Oman|Marina Bay Sands~Singapore|Raffles Hotel Singapore~Singapore|Mandarin Oriental Bangkok~Bangkok, Thailand|Four Seasons Resort Bali at Sayan~Ubud, Bali|Alila Villas Uluwatu~Bali, Indonesia|COMO Shambhala Estate~Ubud, Bali|Four Seasons Resort Maui at Wailea~Hawaii, USA|Grand Wailea~Maui, Hawaii|The Ritz-Carlton Kapalua~Maui, Hawaii|Four Seasons Resort Hualalai~Hawaii, USA|Montage Laguna Beach~California, USA|The Resort at Pelican Hill~California, USA|Hotel del Coronado~Coronado, California|The Peninsula Beverly Hills~California, USA|Post Ranch Inn~Big Sur, California|The Broadmoor~Colorado Springs, USA|The Little Nell~Aspen, Colorado|Fairmont Chateau Lake Louise~Alberta, Canada|Fairmont Banff Springs~Alberta, Canada|Explora Patagonia~Torres del Paine, Chile|Singita Sabi Sand~South Africa|Giraffe Manor~Nairobi, Kenya|Royal Mansour Marrakech~Marrakech, Morocco']
]);
add('pokemon','Pokémon','PK',['Power','Speed','Versatility','Durability','Design'],[
 ['Legendary / mythical Pokémon',97,'Mewtwo|Mew|Lugia|Ho-Oh|Rayquaza|Groudon|Kyogre|Dialga|Palkia|Giratina|Arceus|Darkrai|Reshiram|Zekrom|Kyurem|Xerneas|Yveltal|Zygarde|Solgaleo|Lunala|Necrozma|Zacian|Zamazenta|Eternatus|Koraidon|Miraidon|Deoxys|Celebi|Jirachi|Victini'],
 ['Fan-favorite Pokémon',93,'Charizard|Blastoise|Venusaur|Pikachu|Raichu|Eevee|Vaporeon|Jolteon|Flareon|Espeon|Umbreon|Leafeon|Glaceon|Sylveon|Gengar|Alakazam|Machamp|Snorlax|Dragonite|Tyranitar|Salamence|Metagross|Garchomp|Lucario|Greninja|Infernape|Blaziken|Sceptile|Swampert|Gardevoir|Gallade|Gyarados|Lapras|Aerodactyl|Scizor|Steelix|Onix|Arcanine|Ninetales|Absol|Flygon|Luxray|Electivire|Magmortar|Krookodile|Hydreigon|Volcarona|Haxorus|Aegislash|Goodra|Decidueye|Incineroar|Primarina|Mimikyu|Dragapult|Corviknight|Toxtricity|Cinderace|Inteleon|Rillaboom|Meowscarada|Skeledirge|Quaquaval|Annihilape|Kingambit|Tinkaton|Ceruledge|Armarouge|Baxcalibur']
]);
add('foods','Favorite foods','FD',['Flavor','Texture','Versatility','Popularity','Craveability'],[
 ['World favorites',96,'Pizza|Tacos|Sushi|Burrito|Hamburger|French fries|Fried chicken|Pasta carbonara|Lasagna|Ramen|Pad Thai|Butter chicken|Paneer tikka masala|Biryani|Dumplings|Pho|Quesadilla|Nachos|Grilled cheese sandwich|Macaroni and cheese|Steak|Barbecue ribs|Chicken wings|Fish and chips|Shawarma|Falafel|Hummus|Samosa|Dosa|Naan|Chole bhature|Pav bhaji|Chow mein|Fried rice|Bibimbap|Korean fried chicken|Tteokbokki|Katsu curry|Tempura|Baozi|Dim sum'],
 ['Comfort foods and desserts',93,'Chocolate chip cookies|Chocolate brownie|Cheesecake|Ice cream|Tiramisu|Pancakes|Waffles|Crêpe|Churros|Doughnuts|Apple pie|Chocolate cake|Cinnamon roll|Gelato|Baklava|Gulab jamun|Mochi|Bubble tea|Açaí bowl|Avocado toast|Bagel|Croissant|Pretzel|Garlic bread|Poutine|Tom yum|Massaman curry|Enchiladas|Bánh mì|Empanada|Paella|Risotto|Gnocchi|Focaccia|Caprese salad|Greek salad|Caesar salad|French onion soup|Clam chowder|Lobster roll']
 ]);
add('parks','Theme parks','TP',['Rides','Theming','Entertainment','Atmosphere','Overall experience'],[
 ['Major theme park',96,'Disneyland~Anaheim, California|Disney California Adventure~Anaheim, California|Magic Kingdom~Orlando, Florida|Epcot~Orlando, Florida|Disney’s Hollywood Studios~Orlando, Florida|Disney’s Animal Kingdom~Orlando, Florida|Universal Studios Hollywood~Los Angeles, California|Universal Studios Florida~Orlando, Florida|Universal Islands of Adventure~Orlando, Florida|Universal Epic Universe~Orlando, Florida|Tokyo Disneyland~Tokyo, Japan|Tokyo DisneySea~Tokyo, Japan|Disneyland Paris~Marne-la-Vallée, France|Walt Disney Studios Park~Marne-la-Vallée, France|Hong Kong Disneyland~Hong Kong|Shanghai Disneyland~Shanghai, China|Universal Studios Japan~Osaka, Japan|Universal Studios Singapore~Sentosa, Singapore|Universal Beijing Resort~Beijing, China'],
 ['Popular amusement park',92,'Cedar Point~Sandusky, Ohio|Six Flags Magic Mountain~Valencia, California|Six Flags Great Adventure~Jackson, New Jersey|Knott’s Berry Farm~Buena Park, California|Busch Gardens Tampa Bay~Tampa, Florida|Busch Gardens Williamsburg~Williamsburg, Virginia|SeaWorld Orlando~Orlando, Florida|SeaWorld San Diego~San Diego, California|Dollywood~Pigeon Forge, Tennessee|Kings Island~Mason, Ohio|Hersheypark~Hershey, Pennsylvania|Canada’s Wonderland~Vaughan, Ontario|Carowinds~Charlotte, North Carolina|Silver Dollar City~Branson, Missouri|Six Flags Over Georgia~Austell, Georgia|Six Flags Great America~Gurnee, Illinois|Legoland California~Carlsbad, California|Legoland Florida~Winter Haven, Florida|Europa-Park~Rust, Germany|Phantasialand~Brühl, Germany|Efteling~Kaatsheuvel, Netherlands|PortAventura Park~Salou, Spain|Alton Towers~Staffordshire, England|Thorpe Park~Surrey, England|Tivoli Gardens~Copenhagen, Denmark|Liseberg~Gothenburg, Sweden|Ferrari World Abu Dhabi~Abu Dhabi, UAE|Warner Bros. World Abu Dhabi~Abu Dhabi, UAE|IMG Worlds of Adventure~Dubai, UAE|Gardaland~Castelnuovo del Garda, Italy|Fuji-Q Highland~Yamanashi, Japan|Nagashima Spa Land~Mie, Japan|Lotte World~Seoul, South Korea|Everland~Yongin, South Korea|Ocean Park Hong Kong~Hong Kong|Chimelong Ocean Kingdom~Zhuhai, China|Dreamworld~Gold Coast, Australia|Warner Bros. Movie World~Gold Coast, Australia']
 ]);
// Explicit power / combat skill edits prevent fame alone from making a non-powered character a cosmic peer.
// Other axes remain subjective draft ratings.
const powerBands={
 anime:[[99,'Goku|Vegeta|Beerus|Whis|Broly|Saitama|Garou|Sung Jinwoo'],[95,'Naruto Uzumaki|Sasuke Uchiha|Madara Uchiha|Hashirama Senju|Shigeo Kageyama|Ichigo Kurosaki|Sosuke Aizen|Monkey D. Luffy|Kaido|Whitebeard|Shanks'],[84,'Edward Elric|Alphonse Elric|Roy Mustang|Tanjiro Kamado|Kyojuro Rengoku|Levi Ackerman|Mikasa Ackerman|Armin Arlert'],[55,'Light Yagami|L Lawliet|Lelouch Lamperouge']],
 dc:[[99,'Superman|Darkseid|Doctor Fate|The Flash|Reverse-Flash|Trigon|Supergirl|Doomsday'],[95,'Wonder Woman|Shazam|Black Adam|Martian Manhunter|Green Lantern|Raven|Brainiac|Sinestro|Zod'],[80,'Batman|Nightwing|Green Arrow|Deathstroke|Bane|Peacemaker|Deadshot|Harley Quinn|Black Manta'],[58,'The Joker|Riddler|Penguin|Two-Face|Lex Luthor']],
 starwars:[[99,'Darth Vader|Yoda|Emperor Palpatine|Anakin Skywalker|Luke Skywalker'],[94,'Obi-Wan Kenobi|Mace Windu|Count Dooku|Ahsoka Tano|Darth Maul|Rey|Kylo Ren'],[79,'Han Solo|Boba Fett|Jango Fett|Din Djarin|Captain Rex|Chewbacca|General Grievous|Bo-Katan Kryze'],[56,'C-3PO|R2-D2|BB-8|Jabba the Hutt|Grand Admiral Thrawn|General Hux|Admiral Ackbar']],
 pokemon:[[99,'Arceus|Mewtwo|Rayquaza|Groudon|Kyogre|Dialga|Palkia|Giratina|Necrozma|Zacian|Eternatus'],[85,'Charizard|Blastoise|Venusaur|Gengar|Alakazam|Lucario|Greninja|Garchomp|Dragonite|Tyranitar'],[65,'Eevee|Pikachu']]
};
for(const [id,bands] of Object.entries(powerBands))for(const [value,names] of bands)for(const name of names.split('|')){const item=window.DraftPools[id].items.find(x=>x[0]===name);if(item)item[2]=value;}

})();
