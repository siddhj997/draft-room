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
