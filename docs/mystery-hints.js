'use strict';
// Clues describe broad characteristics, not initials, answer length, ratings or prices.
window.DraftMysteryHints=(()=>{
const scenic={};
const add=(clue,names)=>names.split('|').forEach(n=>scenic[n]=clue);
add('A cold-weather trip; the main attraction is best appreciated after dark.','Northern lights in Iceland');
add('A dramatic mountain landscape by the water; a boat ride is a great way to see it.','Milford Sound fjords|Geirangerfjord');
add('A high-altitude escape with unusually colorful water and mountain views.','Lake Louise|Moraine Lake|Torres del Paine|Aoraki Mount Cook');
add('A coastal escape in southern Europe; especially beautiful toward evening.','Santorini sunset in Oia|Amalfi Coast drive');
add('A tropical island escape with calm, clear water and a resort-like atmosphere.','Bora Bora lagoon|Maldives overwater villas');
add('An alpine European escape with mountain scenery and smaller villages nearby.','Swiss Alps at Zermatt|Lauterbrunnen Valley|Hallstatt lakeside village');
add('A European mountain adventure with dramatic peaks and high-altitude views.','Jungfraujoch|Dolomites at Tre Cime');
add('A relaxing European waterfront with historic buildings and a slower pace.','Lake Como waterfront|Venice Grand Canal');
add('An East Asian cultural experience where the scenery is a huge part of the appeal.','Kyoto cherry blossoms|Arashiyama bamboo grove');
add('An East Asian landscape where the view depends heavily on the weather.','Mount Fuji from Lake Kawaguchi');
add('A modern Asian cityscape that comes alive after dark.','Tokyo skyline at night|Gardens by the Bay at night|Marina Bay skyline');
add('An early-morning experience in an unusual rocky landscape.','Cappadocia balloon sunrise|Haleakalā sunrise');
add('An architectural wonder in a dry landscape; ancient history is the draw.','Petra Treasury|Pyramids of Giza');
add('An Asian historical attraction admired for its scale and craftsmanship.','Taj Mahal gardens|Great Wall of China at Mutianyu');
add('A Southeast Asian coastal escape with striking rock formations and clear water.','Ha Long Bay|Phi Phi Islands|Palawan El Nido lagoons');
add('A lush Southeast Asian escape with green hills and unusual landscapes.','Bali rice terraces|Chocolate Hills of Bohol');
add('A remote island adventure with distinctive wildlife and scenery.','Komodo National Park|Galápagos wildlife islands');
add('A coastal city where the surrounding geography is part of the skyline.','Sydney Harbour|Table Mountain and Cape Town|Rio de Janeiro from Sugarloaf');
add('A warm-water adventure with marine life as a major attraction.','Great Barrier Reef');
add('A tropical beach known for its unusually striking natural colors and shapes.','Whitehaven Beach|Anse Source d’Argent');
add('An ocean-facing landscape with dramatic natural rock formations.','Twelve Apostles|Cliffs of Moher|Na Pali Coast|Big Sur coastal highway');
add('An outdoor adventure with mountain views reflected in calm water.','Queenstown Lake Wakatipu');
add('A nature experience in which darkness makes the scenery more impressive.','Waitomo glowworm caves');
add('A rugged northern European coastal escape with mountains and small settlements.','Lofoten Islands');
add('A green European landscape where flowing water is a major attraction.','Plitvice Lakes');
add('A historic European landmark where the surrounding setting is part of the experience.','Mont Saint-Michel|Paris Eiffel Tower at dusk');
add('A rugged, windswept European landscape with valleys and mountains.','Scottish Highlands at Glencoe');
add('A cold-region water landscape shaped by ice and changing weather.','Jökulsárlón glacier lagoon|Perito Moreno Glacier|Antarctic Peninsula');
add('A dramatic natural water feature; the sound and mist are part of the experience.','Skógafoss waterfall|Victoria Falls|Iguazú Falls|Niagara Falls');
add('A place where unusual mineral-rich water and geology create vivid colors.','Iceland Blue Lagoon|Yellowstone Grand Prismatic Spring|Dead Sea shoreline');
add('A dry, open landscape with striking colors near sunrise or sunset.','Sahara dunes at Erg Chebbi|Wadi Rum desert');
add('An African outdoor experience where timing and season change what you see.','Serengeti migration');
add('An ancient American site with an extraordinary natural backdrop.','Machu Picchu|Tulum Mayan ruins');
add('A very open South American landscape with a striking weather-dependent optical effect.','Salar de Uyuni mirror');
add('A western North American outdoor escape with towering rock formations.','Yosemite Valley|Grand Canyon at sunset|Antelope Canyon|Zion Narrows');
add('A warm-region water experience surrounded by naturally sculpted rock.','Cenotes of Yucatán');
const themes=[
 [/\b(heist|crime|gangster|detective|criminal|mystery|thriller)\b/i,'Crime, suspense or complicated schemes'],
 [/\b(space|alien|futuristic|science fiction|sci-fi|robot|cyber|dystopian)\b/i,'Science fiction or futuristic themes'],
 [/\b(war|military|historical|history|true story|biopic|period)\b/i,'History, conflict or real-world events'],
 [/\b(animated|animation|cartoon|family|fairy tale)\b/i,'Animation or family-friendly themes'],
 [/\b(comedy|funny|satire|humor|hilarious)\b/i,'Comedy or lighter storytelling'],
 [/\b(romance|romantic|love|relationship)\b/i,'Relationships or emotional storytelling'],
 [/\b(horror|haunting|scary|supernatural|survival)\b/i,'Danger, suspense or survival'],
 [/\b(fantasy|magic|myth|wizard|superhero|adventure|epic)\b/i,'Adventure or extraordinary worlds'],
 [/\b(racing|race|driving|cars|kart)\b/i,'Speed, competition or driving'],
 [/\b(build|building|craft|sandbox|open.world|explore|exploration)\b/i,'Exploration or creative freedom'],
 [/\b(shooter|shooting|combat|fighting|action|battle)\b/i,'Action or skill-based competition'],
 [/\b(puzzle|strategy|tactical|simulation|management)\b/i,'Planning, problem-solving or strategy'],
 [/\b(beach|ocean|coastal|sea|lagoon|island|yacht|waterfront|coral)\b/i,'A water-focused escape'],
 [/\b(mountain|alpine|ski|snow|glacier|cliff|hiking|forest)\b/i,'A scenic outdoor escape'],
 [/\b(temple|museum|historic|architecture|culture|ancient|palace)\b/i,'Culture, history or architecture'],
 [/\b(wildlife|safari|animals|nature|national park)\b/i,'Nature and wildlife'],
 [/\b(city|skyline|urban|street|shopping|nightlife|transit)\b/i,'An urban experience'],
 [/\b(spa|relax|wellness|private|luxury|resort)\b/i,'Relaxation or luxury'],
 [/\b(desert|sand|dunes|dry)\b/i,'A dry or rocky landscape'],
 [/\b(burger|fries|sandwich|chicken|pizza|taco|noodle|rice|bread|cheese)\b/i,'A savory, filling choice'],
 [/\b(sweet|dessert|ice cream|chocolate|cake|shake)\b/i,'A sweeter choice'],
 [/\b(technology|tech|software|digital|computer|electronics)\b/i,'Technology-oriented'],
 [/\b(fashion|clothing|apparel|shoe|luxury)\b/i,'Lifestyle or design-oriented'],
];
const styleClue={cosmic:'Large-scale power or extraordinary physical abilities.',spatial:'Mobility, space or unusual defensive techniques.',energy:'A fighter relying on supernatural or energy-based abilities.',control:'A fighter who can influence opponents or the battlefield.',melee:'Close-range skill or physical abilities.',tactics:'Tactical skill or equipment matters more than raw power.'};
const safeText=(v,name)=>{
 let result=String(v||'').replace(/\s+/g,' ').trim();
 for(const word of name.split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>=3)){
  const re=new RegExp('\\b'+word+'\\b','gi');result=result.replace(re,'…');
 }
 return result.replace(/(?:…[ ,·/-]*){2,}/g,'… ').trim();
};
function hint(id,row,role){
 const [name,desc='']=row;
 if(id==='scenic'&&scenic[name])return scenic[name];
 if(id.startsWith('music')){
  const [era,genre]=desc.split('·').map(x=>x.trim());
  return [era&&/\d{4}s/.test(era)?'Released in the '+era:'A recognizable track',genre?'Sound: '+safeText(genre,name):''].filter(Boolean).join(' · ');
 }
 if(role)return 'Usually plays as a '+role+'; judged at career peak.';
 if(id==='anime'||id==='dc'||id==='starwars'){
  const profile=window.DraftCharacterFinales?.profiles?.[id]?.[name];
  if(profile&&styleClue[profile.style])return styleClue[profile.style];
  return id==='anime'?'From '+safeText(desc.split('·')[0],name)+'; identity withheld.':safeText(desc,name);
 }
 if(id==='marvel'){
  const profile=window.DraftMarvelProfiles?.[name],d=desc.split('·').at(-1);
  const power=/cosmic|reality|dimension|infinity/i.test(d)?'Large-scale or reality-altering abilities':/magic|sorcer|mystic|spell/i.test(d)?'Mystical or magical abilities':/tech|armor|weapon|suit/i.test(d)?'Technology or equipment plays a major role':/strength|speed|durab|combat/i.test(d)?'Physical combat or exceptional movement':/mind|telepath|psychic/i.test(d)?'Mental or psychic abilities':'Specialized powers or combat skill';
  return power+'; screen incarnation.';
 }
 if(id==='superpowers'){
  const p=window.DraftPowerProfiles?.[name];
  if(p)return 'A '+p.role+'-focused ability'+(p.element?' with a '+safeText(p.element,name)+' theme':'')+'.';
 }
 const matches=themes.filter(([r])=>r.test(desc)).map(([,v])=>v);
 if(matches.length&&(id!=='custom'))return matches.slice(0,2).join(' · ')+'.';
 // Existing metadata is often a useful genre, region, type, era or franchise.
 // Remove name fragments and avoid exposing the full descriptive answer.
 const detail=safeText(desc.split('·')[0],name);
 if(detail&&/[\p{L}]{3}/u.test(detail)&&detail.length<=90)return detail;
 if(detail&&/[\p{L}]{3}/u.test(detail))return detail.split(/[,;.!]/)[0].split(' ').slice(0,8).join(' ')+'…';
 return 'Identity hidden; only the category is known.';
}
return {hint};
})();
