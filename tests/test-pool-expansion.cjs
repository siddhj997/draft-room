'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.window=global;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','mystery-hints','alpha-scores','engine','rating-notes','setup-photos','expansion-images','images'])require('../docs/'+f);
const old={properties:38,music1960:28,music1970:45,music1980:47,music_electronic:49,music_country:38,music_latin:34,music_kpop:51,tennis:54,f1:39,wnba:52,golf:47,resorts:54,parks:57,superpowers:48,gaming_setups:30,landmarks:34,fast_food:32,dinosaurs:30,cities:35,empires:30,game_characters:40,mythology:34};
const normalized=x=>x.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
let local=0,online=0,fallback=0,newCount=0;
const packs=new Map();
for(const [id,n] of Object.entries(old)){
 const pool=DraftPools[id],additions=DraftMinimumPoolAdditions[id];assert(pool.items.length>=80,id);assert.equal(additions.length,80-n);
 const already=new Set(pool.items.slice(0,n).map(x=>normalized(x[0])));
 for(const r of additions){
  const row=pool.items.find(x=>x[0]===r.name),key=id+'|'+r.name;
  assert(row,key);assert(!already.has(normalized(r.name)),key+' duplicates an existing item');already.add(normalized(r.name));newCount++;
  assert(row.slice(2).every(v=>v>=88&&v<=99&&Number.isInteger(v)),key);
  assert(DraftAlpha.row(id,row).slice(2).every(v=>v>=88&&v<=99&&Number.isInteger(v)),key);
  assert(DraftRatingNotes(id,r.name).length>20,key);
  assert(DraftMysteryHints.hint(id,row).length>6,key);
  if(id==='superpowers'){const p=DraftPowerProfiles[r.name];assert(p?.action&&p.short&&p.element&&['control','offense','defense','mobility','utility'].includes(p.role),key);}
  if(id==='wnba')assert(['guard','forward','center'].includes(DraftFinales.rowRole(id,row)),key);
  if(DraftSetupPhotos[key]){assert(Buffer.from(DraftSetupPhotos[key],'base64').subarray(0,4).toString()==='RIFF',key);local++;}
  else if(window.DraftPackedImageKeys?.[key]){
   const file=DraftPackedImageKeys[key].split('?')[0];if(!packs.has(file))packs.set(file,JSON.parse(fs.readFileSync(path.join(__dirname,'../docs',file),'utf8')));
   const entry=packs.get(file)[r.name];assert(entry?.data&&entry.label&&(entry.file?.startsWith('https://')||entry.label==='Original concept illustration'),key);assert(Buffer.from(entry.data,'base64').subarray(0,4).toString()==='RIFF',key);local++;
  }else if(window.DraftNewImageAliases?.[key]){assert(DraftNewImageAliases[key].local.startsWith('./image-cache/'),key);local++;}
  else if(DraftImages.known(id,r.name).length)online++;
  else{assert(DraftImages.info(id,r.name,r.desc)?.titles?.length,key);fallback++;}
 }
}
assert.equal(newCount,894);
for(const [id,p] of Object.entries(DraftPools))assert(p.items.length>=60,id);
console.log('PASS: '+newCount+' additions, 23 categories at 80+, scores, unique rows, notes, hints, power profiles; images: '+local+' local, '+online+' direct, '+fallback+' dynamic lookup');
