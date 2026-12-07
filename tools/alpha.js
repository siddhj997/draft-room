'use strict';
// Alternative experimental scores. Never mutate the legacy pools.
// One common affine scale per category family preserves relative criterion gaps and
// duplicate song/athlete values, with integer tenths for the existing engine.
window.DraftAlpha=(()=>{
 const records=window.DraftAlphaRecords,notes=window.DraftAlphaNotes,pools=window.DraftPools;
 const sources={
  movies:[['American Film Institute film canon','https://www.afi.com/afi-lists/'],['Academy Awards records','https://awardsdatabase.oscars.org/']],
  music:[['Edison Gen Z Audio Report (ages 13–24)','https://www.edisonresearch.com/wp-content/uploads/2025/06/The-Gen-Z-Audio-Report-Webinar-FINAL.pdf'],['Spotify 2025 US Wrapped','https://newsroom.spotify.com/2025-12-03/wrapped-top-artists-songs-albums-podcasts-audiobooks/']],
  nba:[['NBA 75th Anniversary Team','https://www.nba.com/nba-75-anniversary-team']],f1:[['F1 champions Hall of Fame','https://www.formula1.com/en/drivers/hall-of-fame']],
  nfl:[['Pro Football Hall of Fame','https://www.profootballhof.com/hall-of-famers']],
  soccer:[['FIFA Legends criteria and achievements','https://inside.fifa.com/organisation/fifa-legends']],
  mlb:[['Baseball Hall of Fame player explorer','https://baseballhall.org/hall-of-fame/hall-of-fame-explorer']],
  nhl:[['Official NHL skater records','https://records.nhl.com/records/skater-records']],
  tennis:[['ATP Grand Slam records and stats','https://www.atptour.com/en/news/grand-slams-tournaments-records-stats']],
  wnba:[['Official W25 career influence list','https://pr.nba.com/wnba-25-greatest-players/']],
  dinosaurs:[['Natural History Museum dinosaur directory','https://www.nhm.ac.uk/discover/dino-directory/country/usa/gallery.html']],
  games:[['Game Awards criteria and winners','https://thegameawards.com/winners/game-of-the-year']],
  brands:[['Interbrand global brand ranking (recognition/influence context, not logo quality)','https://interbrand.com/best-brands/best-global-brands/']],
  pokemon:[['PokeAPI default-form base stats (catalog data)','https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv']],
  destinations:[['UNESCO listed cultural and natural attractions','https://whc.unesco.org/en/list']],
  scenic:[['UNESCO listed cultural and natural attractions','https://whc.unesco.org/en/list']],
  landmarks:[['UNESCO listed cultural and natural attractions','https://whc.unesco.org/en/list']]
 };
 const family=id=>id.startsWith('music')?'music':id==='nba_modern'?'nba':id==='scenic'||id==='vacation_all'?'destinations':id;
 function record(id,name){
  if(id==='vacation_all'){const src=window.DraftVacationSources[name],r=record(src,name);return src==='scenic'?{...r,raw:[r.raw[0],r.raw[2],r.raw[1],r.raw[3],r.raw[4]]}:r;}
  const v=records[id.startsWith('music')?'music':id]?.[name];if(!v)throw Error('Missing Alpha assessment: '+id+' / '+name);
  return {raw:v[0].split(',').map(Number),note:notes[v[1]],quality:v[2]};
 }
 const limits={},cache={};
 for(const [id,p] of Object.entries(pools))if(id!=='vacation_all')for(const x of p.items){const r=record(id,x[0]),f=family(id),l=limits[f]??=[Infinity,-Infinity];l[0]=Math.min(l[0],...r.raw);l[1]=Math.max(l[1],...r.raw);}
 const balance=(id,raw)=>{const [lo,hi]=limits[family(id)];return raw.map(v=>lo===hi?94:Math.max(88,Math.min(99,Math.round(88+(v-lo)*11/(hi-lo)))));};
 function assess(id,name){const r=record(id,name);return {...r,balanced:balance(id,r.raw),sources:sources[id.startsWith('music')?'music':id==='nba_modern'?'nba':id==='vacation_all'?'destinations':id]||[],sourceNote:'Category references are research context, not evidence that every individual score was independently verified.'};}
 function row(id,x){const k=id+'|'+x[0];if(!cache[k])cache[k]=assess(id,x[0]).balanced;return [x[0],x[1],...cache[k]];}
 return {assess,row,version:1};
})();
