'use strict';
// Subjective draft ratings, not measurements of countries or companies.
(()=>{
 const refs=window.DraftBonusReferences={};
 const add=(id,label,icon,criteria,groups,reference)=>{
  const items=[];
  for(const [desc,base,list] of groups)for(const entry of list.split('|')){
   const [name,slug]=entry.split('~');
   let h=2166136261;for(const c of name)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
   items.push([name,desc,...Array.from({length:5},(_,k)=>Math.max(65,Math.min(99,base+((h>>>(k*5))%15)-7)))]);
   refs[id+'|'+name]=reference(slug);
  }
  window.DraftPools[id]={label,icon,criteria,items};
 };
 add('flags','World flags','FL',['Design','Colors','Symbolism','Recognition','Distinctiveness'],[
  ['Flag of the country · design draft',95,'Japan~jp|Brazil~br|Canada~ca|United Kingdom~gb|United States~us|South Korea~kr|Nepal~np|South Africa~za|Mexico~mx|India~in|Bhutan~bt|Jamaica~jm|Sri Lanka~lk'],
  ['Flag of the country · design draft',91,'Switzerland~ch|Argentina~ar|France~fr|Germany~de|Italy~it|Spain~es|Portugal~pt|Greece~gr|Sweden~se|Norway~no|Finland~fi|Denmark~dk|Iceland~is|New Zealand~nz|Australia~au|China~cn|Vietnam~vn|Thailand~th|Turkey~tr|Morocco~ma|Kenya~ke|Philippines~ph|Malaysia~my|Singapore~sg|Israel~il|Egypt~eg|Saudi Arabia~sa|United Arab Emirates~ae'],
  ['Flag of the country · design draft',86,'Ireland~ie|Netherlands~nl|Belgium~be|Austria~at|Poland~pl|Ukraine~ua|Czechia~cz|Croatia~hr|Romania~ro|Hungary~hu|Serbia~rs|Indonesia~id|Bangladesh~bd|Pakistan~pk|Chile~cl|Colombia~co|Peru~pe|Uruguay~uy|Costa Rica~cr|Panama~pa|Cuba~cu|Dominican Republic~do|Ghana~gh|Nigeria~ng|Tunisia~tn|Ethiopia~et|Tanzania~tz|Fiji~fj']
 ],code=>[{src:'https://flagcdn.com/'+code+'.svg',file:'https://flagcdn.com/',label:'Flag · Flagpedia',fit:'contain'},{src:'https://flagcdn.com/w640/'+code+'.png',file:'https://flagcdn.com/',label:'Flag · Flagpedia',fit:'contain'}]);
 add('brands','Iconic brands','BR',['Recognition','Logo design','Influence','Legacy','Desirability'],[
  ['Tech, media & entertainment',96,'Apple~apple|Google~google|Netflix~netflix|Spotify~spotify|YouTube~youtube|PlayStation~playstation|Samsung~samsung|Sony~sony|NVIDIA~nvidia'],
  ['Fashion, cars & lifestyle',96,'Nike~nike|Adidas~adidas|Ferrari~ferrari|Porsche~porsche|Lamborghini~lamborghini|BMW~bmw|Tesla~tesla|Toyota~toyota|McLaren~mclaren|Bugatti~bugatti|Coca-Cola~cocacola|McDonald’s~mcdonalds|Starbucks~starbucks|Red Bull~redbull'],
  ['Apps, games & entertainment',91,'TikTok~tiktok|Instagram~instagram|Snapchat~snapchat|Discord~discord|Reddit~reddit|Twitch~twitch|Steam~steam|Roblox~roblox|Epic Games~epicgames|EA~ea|Ubisoft~ubisoft|Rockstar Games~rockstargames|SEGA~sega|HBO~hbo|Crunchyroll~crunchyroll'],
  ['Everyday brands',87,'Puma~puma|Under Armour~underarmour|New Balance~newbalance|Audi~audi|Honda~honda|Ford~ford|Burger King~burgerking|KFC~kfc|LG~lg|Panasonic~panasonic|Intel~intel|AMD~amd|ASUS~asus|Bose~bose|JBL~jbl|Nikon~nikon|IKEA~ikea|Target~target|eBay~ebay|PayPal~paypal|Visa~visa|Mastercard~mastercard|Uber~uber|Lyft~lyft|Airbnb~airbnb|Booking.com~bookingdotcom']
 ],slug=>[{src:'https://cdn.jsdelivr.net/npm/simple-icons@16.0.0/icons/'+slug+'.svg',file:'https://github.com/simple-icons/simple-icons/blob/16.0.0/icons/'+slug+'.svg',label:'Brand logo · Simple Icons',fit:'contain'},{src:'https://unpkg.com/simple-icons@16.0.0/icons/'+slug+'.svg',file:'https://github.com/simple-icons/simple-icons/blob/16.0.0/icons/'+slug+'.svg',label:'Brand logo · Simple Icons',fit:'contain'}]);
})();

// Primary draft positions for the former "Career edition" entries.
(()=>{
const groups={
 nba:{PG:'Pete Maravich|Gary Payton|Derrick Rose|Rajon Rondo|Jrue Holiday|De\'Aaron Fox|Jamal Murray|Trae Young|LaMelo Ball|Cade Cunningham',SF:'DeMar DeRozan|Jaylen Brown',PF:'Kevin Love|Pascal Siakam|Zion Williamson|Paolo Banchero',C:'Yao Ming|Marc Gasol|Bam Adebayo|Domantas Sabonis|Chet Holmgren'},
 wnba:{G:'Teresa Weatherspoon|Sophie Cunningham|Marina Mabrey|DiJonai Carrington',F:'Rickea Jackson',C:'Rebecca Lobo|Cameron Brink|Kamilla Cardoso'},
 nfl:{QB:'Ben Roethlisberger|Philip Rivers|Eli Manning|Russell Wilson|Matthew Stafford|Cam Newton|Michael Vick|Andrew Luck|Jalen Hurts|Dak Prescott|Troy Aikman',RB:'Marshawn Lynch|Frank Gore',WR:'Davante Adams|Mike Evans|A.J. Brown|CeeDee Lamb|Cooper Kupp|Stefon Diggs',TE:'George Kittle|Antonio Gates|Shannon Sharpe|Jason Witten',DE:'Michael Strahan',LB:'Luke Kuechly|Bobby Wagner',CB:'Richard Sherman|Jalen Ramsey'},
 soccer:{Midfielder:'Kaká|Mesut Özil|Jude Bellingham|Phil Foden|Rodri|Pedri|Gavi|Jamal Musiala|N\'Golo Kanté|Paul Pogba',Defender:'Giorgio Chiellini',Forward:'Francesco Totti|Robin van Persie|Thomas Müller|Wayne Rooney|Harry Kane|Bukayo Saka|Vinícius Júnior|Antoine Griezmann|Olivier Giroud|Luis Figo|Sadio Mané|Son Heung-min|Alex Morgan|Megan Rapinoe|Sam Kerr'},
 mlb:{OF:'Joe DiMaggio|Reggie Jackson|Manny Ramirez|Vladimir Guerrero', '3B':'Adrián Beltré',C:'Joe Mauer|Josh Gibson',P:'Bob Gibson|Tom Seaver'},
 nhl:{RW:'Teemu Selänne|Mitch Marner',C:'Joe Thornton|Jack Eichel|Connor Bedard',D:'Drew Doughty|P.K. Subban|Quinn Hughes',LW:'Matthew Tkachuk'}
};
groups.nba_modern=groups.nba;
for(const [id,roles] of Object.entries(groups))for(const [pos,names] of Object.entries(roles))for(const name of names.split('|')){const row=window.DraftPools[id].items.find(x=>x[0]===name);if(row)row[1]=pos+' · peak-career edition';}
// Supplement thin position groups so ordinary multi-team lobbies don't run out.
const additions={
 soccer:{Goalkeeper:'Peter Schmeichel|Lev Yashin|Oliver Kahn|Petr Čech|Edwin van der Sar|Thibaut Courtois|Alisson Becker|David de Gea|Emiliano Martínez',Defender:'Alessandro Nesta|Fabio Cannavaro|Virgil van Dijk|Rio Ferdinand|John Terry|Marcelo|Ashley Cole|Gerard Piqué|Raphaël Varane|Thiago Silva|Antonio Rüdiger|Trent Alexander-Arnold|Achraf Hakimi|Kyle Walker|Javier Zanetti|Lilian Thuram'},
 nfl:{OT:'Anthony Muñoz|Joe Thomas|Walter Jones|Jonathan Ogden|Trent Williams|Lane Johnson|Orlando Pace|Tyron Smith',G:'John Hannah|Larry Allen|Quenton Nelson|Zack Martin',C:'Mike Webster|Dermontti Dawson|Jeff Saturday',DE:'Bruce Smith|Julius Peppers|Dwight Freeney|Richard Dent',LB:'Derrick Thomas|Junior Seau|Brian Urlacher|Patrick Willis',CB:'Darrelle Revis|Champ Bailey|Rod Woodson|Charles Woodson',S:'Ronnie Lott|Brian Dawkins|Sean Taylor'},
 mlb:{C:'Johnny Bench|Mike Piazza|Iván Rodríguez|Carlton Fisk|Gary Carter|Roy Campanella|Yadier Molina|J.T. Realmuto', '3B':'Chipper Jones|George Brett|Mike Schmidt|Nolan Arenado',SS:'Ozzie Smith|Francisco Lindor|Corey Seager', '2B':'Rogers Hornsby|Roberto Alomar|Dustin Pedroia'},
 nhl:{D:'Chris Chelios|Scott Niedermayer|Paul Coffey|Brian Leetch|Al MacInnis|Zdeno Chára|Duncan Keith|Roman Josi|Miro Heiskanen|Adam Fox',G:'Marc-André Fleury|Ed Belfour|Terry Sawchuk|Jacques Plante|Roberto Luongo'},
 nba_modern:{C:'Ben Wallace|Alonzo Mourning|Dikembe Mutombo|DeAndre Jordan|Brook Lopez|Joakim Noah|DeMarcus Cousins'},
 wnba:{C:'Tina Charles|Liz Cambage|Brittney Griner|Chamique Holdsclaw|Kara Braxton|Azura Stevens'}
};
for(const [id,roles] of Object.entries(additions))for(const [pos,names] of Object.entries(roles))for(const name of names.split('|')){
 const pool=window.DraftPools[id];if(pool.items.some(x=>x[0]===name))continue;
 // Holdsclaw is a forward, not a center.
 const actual=name==='Chamique Holdsclaw'?'F':pos;
 const elite=new Set('Lev Yashin|Peter Schmeichel|Oliver Kahn|Alessandro Nesta|Fabio Cannavaro|Virgil van Dijk|Javier Zanetti|Anthony Muñoz|John Hannah|Larry Allen|Bruce Smith|Ronnie Lott|Rod Woodson|Johnny Bench|Mike Schmidt|Rogers Hornsby|Iván Rodríguez|Paul Coffey|Scott Niedermayer|Terry Sawchuk|Jacques Plante|Ben Wallace|Dikembe Mutombo|Tina Charles'.split('|'));
 const high=new Set('Petr Čech|Edwin van der Sar|Thibaut Courtois|Rio Ferdinand|John Terry|Marcelo|Ashley Cole|Gerard Piqué|Thiago Silva|Lilian Thuram|Joe Thomas|Walter Jones|Jonathan Ogden|Trent Williams|Orlando Pace|Zack Martin|Mike Webster|Dermontti Dawson|Julius Peppers|Derrick Thomas|Junior Seau|Brian Urlacher|Darrelle Revis|Champ Bailey|Charles Woodson|Brian Dawkins|Mike Piazza|Carlton Fisk|Gary Carter|Roy Campanella|Yadier Molina|Chipper Jones|George Brett|Ozzie Smith|Roberto Alomar|Chris Chelios|Brian Leetch|Al MacInnis|Zdeno Chára|Duncan Keith|Roman Josi|Marc-André Fleury|Ed Belfour|Roberto Luongo|Alonzo Mourning|Liz Cambage'.split('|'));
 const v=elite.has(name)?[97,96,98,97,96]:high.has(name)?[95,94,96,95,94]:[92,93,94,92,93];
 pool.items.push([name,actual+' · peak-career edition',...v]);
}
})();
