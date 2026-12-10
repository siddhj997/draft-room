'use strict';
window.DraftImages=(()=>{
 const cache=new Map(),goodURLs=new Map(),imageLoads=new Map(),packedCache=new Map(),norm=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 const actors={
 'Infinity Ultron':'Ross Marquand','Strange Supreme':'Benedict Cumberbatch','Dormammu':'Benedict Cumberbatch','The Watcher':'Jeffrey Wright','Loki — God of Stories':'Tom Hiddleston','Thanos — six Stones':'Josh Brolin','Thanos — no Stones':'Josh Brolin','Dark Phoenix':'Sophie Turner','Hela':'Cate Blanchett','Magneto':'Michael Fassbender','Professor X':'Cedric Smith','Cassandra Nova':'Emma Corrin','Apocalypse':'Oscar Isaac','Silver Surfer':'Doug Jones','Ghost Rider':'Nicolas Cage','The Spot':'Jason Schwartzman','Deadpool':'Ryan Reynolds','Wolverine':'Hugh Jackman','Wolverine — Deadpool & Wolverine':'Hugh Jackman','Storm':'Alison Sealy-Smith','Captain Marvel':'Brie Larson','Captain Marvel — Endgame':'Brie Larson','Ego':'Kurt Russell','Nightcrawler':'Alan Cumming','Spider-Man 2099':'Oscar Isaac','Scarlet Witch':'Elizabeth Olsen','Thor':'Chris Hemsworth','Thor — Ragnarok':'Chris Hemsworth','Hulk':'Mark Ruffalo','Hulk — Avengers':'Mark Ruffalo','Iron Man':'Robert Downey Jr.','Iron Man — Hulkbuster':'Robert Downey Jr.','Doctor Strange':'Benedict Cumberbatch','Vision':'Paul Bettany','White Vision':'Paul Bettany','Shang-Chi':'Simu Liu','Spider-Man':'Tom Holland','Spider-Man — Tobey Maguire':'Tobey Maguire','Spider-Man — Andrew Garfield':'Andrew Garfield','Spider-Man — Iron Spider':'Tom Holland','Captain America':'Chris Evans','Captain America — Mjolnir':'Chris Evans','Black Panther':'Chadwick Boseman','Black Panther — Shuri':'Letitia Wright','Ant-Man':'Paul Rudd','Kang':'Jonathan Majors','Quicksilver':'Evan Peters','Mystique':'Jennifer Lawrence','Rogue':'Lenore Zann','Gambit':'A. J. LoCascio','Cyclops':'Ray Chase','Beast':'George Buza','Iceman':'Shawn Ashmore','Juggernaut':'Ryan Reynolds','Colossus':'Stefan Kapičić','Cable':'Josh Brolin','Domino':'Zazie Beetz','Venom':'Tom Hardy','Carnage':'Woody Harrelson','Green Goblin':'Willem Dafoe','Doctor Octopus':'Alfred Molina','Electro':'Jamie Foxx','Sandman':'Thomas Haden Church','Lizard':'Rhys Ifans','Miles Morales':'Shameik Moore','Spider-Gwen':'Hailee Steinfeld','Moon Knight':'Oscar Isaac','Khonshu':'F. Murray Abraham','Agatha Harkness':'Kathryn Hahn','Wong':'Benedict Wong','Ancient One':'Tilda Swinton','Surtur':'Clancy Brown','Odin':'Anthony Hopkins','Gorr':'Christian Bale','Captain Carter':'Hayley Atwell','Arishem':'David Kaye','Ikaris':'Richard Madden','Daredevil':'Charlie Cox','Kingpin':'Vincent D’Onofrio','Blade':'Wesley Snipes','Fantastic Four — Mister Fantastic':'Ioan Gruffudd','Invisible Woman':'Jessica Alba','Human Torch':'Chris Evans','The Thing':'Michael Chiklis','Doctor Doom':'Julian McMahon','Drax':'Dave Bautista','Gamora':'Zoe Saldaña','Groot':'Vin Diesel','Valkyrie':'Tessa Thompson','Winter Soldier':'Sebastian Stan','Black Widow':'Scarlett Johansson','Hawkeye':'Jeremy Renner','Kate Bishop':'Hailee Steinfeld','Yelena Belova':'Florence Pugh','Red Guardian':'David Harbour','Abomination':'Tim Roth','She-Hulk':'Tatiana Maslany','Red Hulk':'Harrison Ford','X-23':'Dafne Keen','Spider-Man Noir':'Nicolas Cage','Spider-Punk':'Daniel Kaluuya','Peter B. Parker':'Jake Johnson','Namor':'Tenoch Huerta','Okoye':'Danai Gurira','Red Skull':'Hugo Weaving','Star-Lord':'Chris Pratt','Nebula':'Karen Gillan','Rocket Raccoon':'Bradley Cooper','Yondu':'Michael Rooker','He Who Remains':'Jonathan Majors','Wasp':'Evangeline Lilly','War Machine':'Don Cheadle','Falcon':'Anthony Mackie','Prowler':'Mahershala Ali','Vulture':'Michael Keaton','Mysterio':'Jake Gyllenhaal','Shuri':'Letitia Wright','Killmonger':'Michael B. Jordan','Ultron':'James Spader','Jane Foster — Mighty Thor':'Natalie Portman','Ms. Marvel':'Iman Vellani','Monica Rambeau':'Teyonah Parris','Wenwu':'Tony Leung Chiu-wai','Heimdall':'Idris Elba','Classic Loki':'Richard E. Grant','Sylvie':'Sophia Di Martino','America Chavez':'Xochitl Gomez','Mantis':'Pom Klementieff','Adam Warlock':'Will Poulter','Malekith':'Christopher Eccleston','Loki — Avengers':'Tom Hiddleston','Jean Grey':'Famke Janssen','Magneto — X-Men \u002797':'Matthew Waterson'};
 const places=[
 ['malibu','Malibu, California'],['manhattan|new york|central park|times square|broadway','New York City'],['swiss alps|swiss|alpine','Swiss Alps'],['kyoto|japanese zen','Kyoto'],['dubai','Dubai'],['lake como','Lake Como'],['bali','Bali'],['london|kensington','London'],['beverly hills|hollywood','Hollywood Hills'],['santorini|greek island','Santorini'],['paris|eiffel','Paris'],['singapore','Singapore'],['norwegian fjord','Geirangerfjord'],['hawaii|hawaiian','Hawaii'],['barcelona','Barcelona'],['vancouver','Vancouver'],['miami','Miami Beach'],['maldives','Maldives'],['aspen','Aspen, Colorado'],['hamptons','The Hamptons'],['tokyo','Tokyo'],['sydney','Sydney Harbour'],['las vegas|sphere','Las Vegas'],['french riviera','French Riviera'],['bora bora','Bora Bora'],['palm springs','Palm Springs, California'],['lake tahoe','Lake Tahoe'],['tuscany','Tuscany'],['san diego','San Diego'],['cape town','Cape Town'],['colorado','Colorado'],['disneyland','Disneyland'],['disney world|magic kingdom','Magic Kingdom'],['universal|nintendo world','Universal Studios Hollywood'],['harry potter','Warner Bros. Studio Tour London – The Making of Harry Potter'],['world cup','FIFA World Cup'],['super bowl','Super Bowl'],['nba|basketball','National Basketball Association'],['champions league','UEFA Champions League'],['monaco|formula 1','Monaco Grand Prix'],['wimbledon','Wimbledon Championships'],['olympic','Olympic Games'],['taylor swift','Taylor Swift'],['coachella','Coachella'],['venice|gondola','Venice'],['safari|wildlife','Safari'],['grand canyon','Grand Canyon'],['northern lights','Aurora'],['cherry blossom','Cherry blossom'],['yacht','Yacht'],['cruise','Cruise ship'],['movie theater','Movie theater'],['spa','Spa'],['chef|culinary|tasting menu','Fine dining'],['dessert','Dessert'],['pasta','Pasta'],['sushi','Sushi'],['chocolate','Chocolate'],['banff|lake louise','Lake Louise, Alberta'],['great barrier reef','Great Barrier Reef'],['louvre','Louvre'],['pyramid|egypt','Great Pyramid of Giza'],['colosseum','Colosseum'],['mosque','Sheikh Zayed Grand Mosque'],['aquarium','Monterey Bay Aquarium'],['zoo','San Diego Zoo'],['warner bros','Warner Bros. Studios, Burbank'],['escape room','Escape room'],['vr arcade','Virtual reality'],['observatory|stargazing','Observatory'],['museum','Museum'],['theme park','Amusement park'],['train','Luxury train'],['island|beach','Beach'],['concert|festival','Music festival'],['mountain|chalet','Chalet'],['hotel|resort','Resort']];
 const sports={nba:'basketball',nba_modern:'basketball',wnba:'basketball',nfl:'American football',soccer:'footballer',mlb:'baseball',nhl:'ice hockey',tennis:'tennis',f1:'racing driver',golf:'golfer'};
 const iconFor=(category,name)=>category.startsWith('music')?'♫':category==='marvel'?({cosmic:'✦',magic:'✧',energy:'ϟ',psychic:'◉',tech:'⬡',physical:'◆'}[window.DraftMarvelKinds?.[name]]||'✦'):({movies:'▣',games:'◈',properties:'⌂',destinations:'✈',activities:'★',nba:'🏀',nba_modern:'🏀',wnba:'🏀',nfl:'🏈',soccer:'⚽',mlb:'⚾',nhl:'🏒',tennis:'🎾',f1:'🏁',golf:'⛳'}[category]||'◆');
 function info(category,name,desc){
  category=category==='vacation_all'?window.DraftVacationSources?.[name]||category:category;
  const extra=window.DraftExpansionArt?.[category+'|'+name];if(extra){const isSong=category.startsWith('music');const title=isSong?extra.title.split(/ feat\.| featuring | & |, /i)[0]:extra.title;return {titles:[title,...(isSong?[title+' (singer)',title+' (band)']:[])],label:isSong?'Artist reference · '+title:'Image reference · '+name};}
  if(category.startsWith('music')){let artist=name.split(' — ').slice(1).join(' — ').split(/ feat\.| featuring /i)[0];return artist?{titles:[artist,artist+' (singer)',artist+' (band)',artist+' (rapper)'],label:'Artist photo · '+artist}:null;}
  if(category==='marvel'){const actor=actors[name],show=(desc||'').split(' · ')[0].replace(/ season.*$/i,'').replace(/ \(.*$/,'');return actor?{titles:[actor,actor.replace('’',"'"),actor+' (actor)'],label:'Screen performer · '+actor}:show?{titles:[show,show+' (film)',show+' (TV series)'],label:'Screen adaptation reference · '+show}:null;}
  if(category==='properties'||category==='activities'){const match=places.find(([pattern])=>new RegExp(pattern,'i').test(name))||[['','Ancient monument'],['','Photography'],['','Overwater bungalow'],['','Fireworks'],['','Restaurant']][['Private Ancient Wonders Tour','Scenic Photography Tour','Luxury Overwater Bungalow Stay','Disney Fireworks Show','Rooftop Dinner with Skyline Views'].indexOf(name)];if(!match)return null;return {titles:[match[1]],label:(category==='properties'?'Location reference (imaginary property)':'Experience reference')+' · '+match[1]};}
  if(category==='scenic'){const title=(window.DraftScenicQueries?.[name]||name);const aliases={'Northern lights in Iceland':'Aurora','Milford Sound fjords':'Milford Sound','Lake Louise':'Lake Louise (Alberta)','Moraine Lake':'Moraine Lake','Lake Como waterfront':'Lake Como','Phi Phi Islands':'Phi Phi Islands','Rio de Janeiro from Sugarloaf':'Sugarloaf Mountain','Palawan El Nido lagoons':'El Nido, Palawan','Dead Sea shoreline':'Dead Sea'};return {titles:[aliases[name]||name,title],label:'Scenic location reference'};}
  if(category==='destinations'){const short=name.split(',')[0];return {titles:[name,short],label:'Destination reference'};}
  if(category==='pokemon')return {titles:[name+' (Pokémon)',name],label:'Pokémon reference'};
  if(category==='anime')return {titles:[name+' (character)',name],label:'Character reference'};
  if(category==='dc')return {titles:[name+' (DC Comics)',name+' (character)',name],label:'DC character reference'};
  if(category==='starwars')return {titles:[name+' (Star Wars)',name],label:'Star Wars character reference'};
  if(category==='cars')return {titles:[name],label:'Vehicle reference'};
  if(category==='tv')return {titles:[name,name+' (TV series)'],label:'Television series reference'};
  if(category==='resorts')return {titles:[name.replaceAll('’',"'"),name,name+' (hotel)'],label:'Resort reference'};
  if(category==='parks')return {titles:[name.replaceAll('’',"'"),name,name+' (theme park)'],label:'Theme park reference'};
  if(category==='brands')return {titles:[name,name+' (company)'],label:'Brand reference'};
  if(category==='flags')return {titles:['Flag of '+name],label:'Flag reference'};
  if(category==='foods')return {titles:[name,name+' (food)'],label:'Food reference'};
  if(category==='movies')return {titles:[name+' (film)',name,name+' (2010 film)'],label:'Film reference'};
  if(category==='games')return {titles:[name+' (video game)',name],label:'Game reference'};
  if(sports[category])return {titles:[name,name+' ('+sports[category]+')'],label:'Athlete reference'};
  return null;
 }
 // The index contains links to existing public reference images, not copies.
 const referenceKey=(category,name)=>(category.startsWith('music')?'music':category==='nba_modern'?'nba':category)+'|'+name;
 const extraReferences={
  'cars|Porsche 911 Turbo S':[{src:'https://images.autozeitung.de/porsche-911-turbo-s-2020-01jpg%2Cid%3D0268387a%2Cb%3Dautozeitung%2Cw%3D910%2Crm%3Dsk.webp',file:'https://www.autozeitung.de/neuer-porsche-911-turbo-s-197432.html',label:'Vehicle reference'},{src:'https://images.finder.porsche.com/a3d5cf4e-0025-4551-b327-32959610f7c3/960',file:'https://finder.porsche.com/de/de-DE/details/porsche-911-turbo-s-gebraucht-XEXNEO?page=18',label:'Vehicle reference'}],
  'resorts|Soneva Jani':[{src:'https://cdn.maldivestraveller.mv/6dnsy2n9R04IoK8bt9iqK01Aa.jpg',file:'https://maldivestraveller.mv/en/listings/maldives-resorts/soneva-jani',label:'Resort reference'}],
  'starwars|Darth Vader':[{src:'https://mma.prnewswire.com/media/2554119/Doyle_New_York_Darth_Vader.jpg?p=twitter',file:'https://www.prnewswire.com/news-releases/iconic-darth-vader-costume-grace-kelly-letters-and-truman-capote-musical-to-headline-doyles-stage--screen-auction-302301386.html',label:'Character costume reference'}]
 };
 const known=(category,name)=>{category=category==='vacation_all'?window.DraftVacationSources?.[name]||category:category;return [...(window.DraftExpansionImages?.[referenceKey(category,name)]||[]),...(window.DraftBonusReferences?.[referenceKey(category,name)]||[]),...(extraReferences[referenceKey(category,name)]||[]),...(window.DraftExpandedImageReferences?.[referenceKey(category,name)]||[]),...(window.DraftImageReferences?.[referenceKey(category,name)]||[])];};
 const descFor=(category,name,desc)=>desc||window.DraftPools?.[category]?.items.find(x=>x[0]===name)?.[1]||'';
 const pauseCache=new Map(),badURLs=new Map();
 const tasks=[];let running=0;
 function schedule(fn){return new Promise(resolve=>{tasks.push({fn,resolve});pump();});}
 function pump(){while(running<5&&tasks.length){const {fn,resolve}=tasks.shift();running++;Promise.resolve().then(fn).catch(()=>[]).then(resolve).finally(()=>{running--;pump();});}}
 async function json(url,ms=6500){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),ms);
  try{const r=await fetch(url,{signal:controller.signal});return r.ok?await r.json():null;}catch{return null;}finally{clearTimeout(timer);}
 }
 async function wiki(titles,label,kind=''){
  const url=new URL('https://en.wikipedia.org/w/api.php');url.search=new URLSearchParams({action:'query',format:'json',formatversion:'2',origin:'*',redirects:'1',titles:[...new Set(titles)].join('|'),prop:'pageimages|pageprops|pageterms',wbptterms:'description',piprop:'thumbnail|name',pithumbsize:'480',pilicense:['movies','games','song','tv','character','pokemon'].includes(kind)?'any':'free'});
  const d=await json(url),pages=d?.query?.pages||[], redirects=d?.query?.redirects||[];
  const candidates=[];
  for(const title of titles){
   const canonical=redirects.find(r=>norm(r.from)===norm(title))?.to||title;
   const p=pages.find(p=>norm(p.title||'')===norm(canonical));
   if(!p||p.missing||p.pageprops?.disambiguation!==undefined||!p.thumbnail?.source?.startsWith('https://upload.wikimedia.org/'))continue;
   const detail=[p.title,...(p.terms?.description||[])].join(' ');
   if(kind==='movies'&&!/film|movie|cinema/i.test(detail))continue;
   if(kind==='games'&&!/video game|game series|computer game/i.test(detail))continue;
   if(kind==='tv'&&!/television|tv series|sitcom|series|miniseries|animated/i.test(detail))continue;
   if(kind==='character'&&!/character|fictional|superhero|supervillain|star wars|anime|manga|dragon ball|naruto|comics/i.test(detail))continue;
   if(kind==='pokemon'&&!/pokémon|pokemon/i.test(detail))continue;
   if(kind==='cars'&&!/car|automobile|vehicle|supercar|sports car/i.test(detail))continue;
   if(kind==='resorts'&&!/hotel|resort|lodg/i.test(detail))continue;
   if(kind==='parks'&&!/amusement|theme park|water park|resort/i.test(detail))continue;
   if(kind==='song'&&!/song|single|track/i.test(detail))continue;
   if(kind==='athlete'&&!/player|athlete|racing|driver|golfer|footballer|tennis|basketball|baseball|hockey/i.test(detail))continue;
   if(kind==='artist'&&!/singer|rapper|band|musician|group|artist|duo|producer|composer/i.test(detail))continue;
   candidates.push({src:p.thumbnail.source,file:'https://en.wikipedia.org/wiki/'+encodeURIComponent(p.title.replace(/ /g,'_')),label});
  }
  return candidates;
 }
 async function query(category,name,desc){
  if(category==='pokemon'){
   const slug=name.toLowerCase().replace(/[^a-z0-9-]/g,'');
   const p=await json('https://pokeapi.co/api/v2/pokemon/'+encodeURIComponent(slug));
   const artwork=p?.sprites?.other?.['official-artwork']?.front_default;
   if(artwork?.startsWith('https://raw.githubusercontent.com/PokeAPI/sprites/'))return [{src:artwork,file:'https://pokeapi.co/api/v2/pokemon/'+slug,label:'Pokémon artwork via PokéAPI'}];
  }
  if(category.startsWith('music')){
   const [track,...rest]=name.split(' — '),artist=rest.join(' — ');
   if(artist){const u=new URL('https://itunes.apple.com/search');u.search=new URLSearchParams({term:track+' '+artist,entity:'song',limit:'10'});const d=await json(u);
    const x=d?.results?.find(r=>norm(r.trackName||'')===norm(track)&&norm(r.artistName||'')===norm(artist));
    if(x?.artworkUrl100?.startsWith('https://')&&x.trackViewUrl?.startsWith('https://'))return [{src:x.artworkUrl100.replace(/100x100bb/,'600x600bb'),file:x.trackViewUrl,label:'Track artwork'}];
   }
  }
  if(category==='tv'){
   const short=name.replace(/ \([^)]*\)$/,'').replaceAll('’',"'");
   const d=await json('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(short));
   const x=Array.isArray(d)&&d.find(r=>norm(r.show?.name||'')===norm(short));
   if(x?.show?.image?.original?.startsWith('https://')&&x.show.url?.startsWith('https://'))return [{src:x.show.image.original,file:x.show.url,label:'TV series poster'}];
  }
  const spec=category==='marvel'?{titles:[desc.split(' · ')[0].replace(/ season.*$/i,'').replace(/ \(.*$/,'')+' (film)',desc.split(' · ')[0].replace(/ season.*$/i,'').replace(/ \(.*$/,'')],label:'Screen adaptation reference (not character portrait)'}:info(category,name,desc);
  if(!spec)return [];
  const kind=category.startsWith('music')?'artist':sports[category]?'athlete':['movies','games','tv','cars','resorts','parks','pokemon'].includes(category)?category:['anime','dc','starwars'].includes(category)?'character':'';
  const candidates=await wiki(spec.titles,spec.label,kind);
  // A real source can still be temporarily unavailable; retry failures on the next visit.
  if(candidates.length)return candidates;
  if(category==='anime')return wiki([desc,desc+' (TV series)'],'Series reference (not character portrait)','tv');
  if(category==='cars'){
   const base=name.replace(/ (?:GT3 RS|Turbo S|GT500|SRT Demon|STI|Type R|Z06|Pista|Superfast|RS|Stradale|LT)$/,'');
   const aliases={'Porsche 911 GT3 RS':'Porsche 911 GT3','Porsche 911 Turbo S':'Porsche 911 (992)','McLaren 765LT':'McLaren 720S','Koenigsegg Agera RS':'Koenigsegg Agera','Aston Martin DBS':'Aston Martin DBS Superleggera','Mercedes-AMG One':'Mercedes-AMG ONE','Acura NSX':'Honda NSX','Chevrolet Corvette Z06':'Chevrolet Corvette (C8)'};
   if(aliases[name]||base!==name)return wiki([aliases[name]||base,base],'Model family reference (not exact trim)','cars');
  }
  if(category==='resorts'&&desc)return wiki([desc,desc.split(',')[0]],'Destination reference (not resort photo)');

  return [];
 }
 function fallback(el,category,name,desc,compact=false,loading=false){
  const card=document.createElement('div');card.className='art-card art-'+category.replace(/[^a-z0-9_-]/gi,'')+(compact?' compact':'');
  let seed=0;for(const c of name)seed=(Math.imul(seed,31)+c.codePointAt(0))>>>0;
  card.style.setProperty('--art-hue',seed%360);
  const symbol=document.createElement('div');symbol.className='art-symbol';symbol.textContent=compact?name.split(/[\s—]+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase():iconFor(category,name);
  const t=document.createElement('div');t.className='art-name';t.textContent=compact?'':name;
  const d=document.createElement('div');d.className='art-description';d.textContent=compact?'':String(desc||'').split(' · ')[0];
  const label=document.createElement('div');label.className='art-credit';label.textContent=compact?'':loading?'Loading reference…':'Reference image unavailable';
  card.append(symbol,t,d,label);el.replaceChildren(card);el.hidden=false;
 }
 // Share image requests across auction, roster and finale rerenders. A detached
 // element must not cancel or poison a download that another device view needs.
 function loadImage(src){
  if(imageLoads.has(src))return imageLoads.get(src);
  if(badURLs.get(src)>Date.now())return Promise.resolve(false);
  const promise=new Promise(resolve=>{
   const img=document.createElement('img');img.decoding='async';img.referrerPolicy='no-referrer';
   let timer,settled=false;
   const complete=ok=>{if(settled)return;settled=true;clearTimeout(timer);img.onload=img.onerror=null;if(!ok){badURLs.set(src,Date.now()+30000);imageLoads.delete(src);}resolve(ok);};
   img.onload=()=>complete(true);img.onerror=()=>complete(false);
   timer=setTimeout(()=>complete(false),15000);img.src=src;
  });
  imageLoads.set(src,promise);return promise;
 }
 async function renderReference(el,result,name,compact){
  const src=result.src;
  if(!el.isConnected||!(await loadImage(src))||!el.isConnected)return false;
  const img=document.createElement('img');img.alt=result.label+' — '+name;img.decoding='async';img.referrerPolicy='no-referrer';
  if(result.fit==='contain'){img.style.objectFit='contain';img.style.background='#fff';img.style.padding=compact?'2px':'12px';}
  img.src=src;el.replaceChildren(img);el.hidden=false;return true;
 }
 async function show(el,category,name,desc='',compact=false){
  if(!el||!name)return;
  category=category==='vacation_all'?window.DraftVacationSources?.[name]||category:category;
  const original=window.DraftSetupPhotos?.[category+'|'+name];
  if(original){const img=document.createElement('img');img.alt=name+' · original concept illustration';img.src='data:image/webp;base64,'+original;el.replaceChildren(img);el.hidden=false;return;}
  desc=descFor(category,name,desc);fallback(el,category,name,desc,compact,true);
  const key=referenceKey(category,name),cached=goodURLs.get(key),local=window.DraftLocalImages?.[category+'|'+name]||window.DraftNewImageAliases?.[category+'|'+name];
  // Each packed category contains verified, resized source images. Lazy-load it
  // only when a newly added real-world reference is needed.
  const packedPath=window.DraftPackedImageKeys?.[category+'|'+name];
  if(packedPath){
   if(!packedCache.has(packedPath))packedCache.set(packedPath,fetch(packedPath).then(r=>r.ok?r.json():null).catch(()=>null));
   const entry=(await packedCache.get(packedPath))?.[name];
   if(entry?.data&&el.isConnected){
    const ref={...entry,src:'data:image/webp;base64,'+entry.data};
    if(await renderReference(el,ref,name,compact))return;
   }
  }
  const direct=[...(local?.local?[{...local,src:local.local}]:[]),...(cached?[cached]:[]),...known(category,name)];
  const tried=new Set();
  for(const ref of direct){if(!el.isConnected)return;if(tried.has(ref.src))continue;tried.add(ref.src);if(await renderReference(el,ref,name,compact)){goodURLs.set(key,ref);return;}}
  if(!el.isConnected)return;
  if(!cache.has(key)||pauseCache.get(key)<Date.now()){
   pauseCache.delete(key);
   cache.set(key,schedule(()=>query(category,name,desc)).then(v=>{if(!v.length)pauseCache.set(key,Date.now()+120000);return v;}));
  }
  for(const ref of await cache.get(key)){if(!el.isConnected)return;if(await renderReference(el,ref,name,compact)){goodURLs.set(key,ref);return;}}
  if(el.isConnected)fallback(el,category,name,desc,compact);
 }
 return {show,known,info};
})();

