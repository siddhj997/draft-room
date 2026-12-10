'use strict';
// Offline data builder. Explicitly authored rubrics and existing individually scored records;
// never use the legacy hash-derived criterion values as Alpha input.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../docs'),read=n=>fs.readFileSync(path.join(root,n+'.js'),'utf8');
global.window=global;
const run=(n,s=read(n))=>vm.runInThisContext(s,{filename:n+'.js'});
const records={},grouped=new Set();
const save=(id,x,raw,note,quality)=>{(records[id]??={})[x[0]]={raw,note,quality};};
run('pools');
for(const [id,p] of Object.entries(DraftPools))if(!id.startsWith('music'))for(const x of p.items){
 if(/editorial ratings|editorial draft ratings|Widely recognized|Iconic vacation destination|Dream vacation experience|Imaginary dream home/.test(x[1])){
  grouped.add(id+'|'+x[0]);save(id,x,[83,83,83,83,83],'Limited item-level evidence in the original catalog; neutral provisional baseline pending review.','provisional');
 }else save(id,x,x.slice(2,7),'Existing item-specific editorial assessment: '+x[1],'editorial');
}
// Use declared quality bands, not name hashes. Every provisional trait begins at the same
// band value unless an explicit criterion assessment below supersedes it.
for(const n of ['new-pools','bonus-pools','expansion-pools']){
 let s=read(n);
 if(n==='new-pools')s=s.replace(/const ratings=Array\.from\([^\n]+/,'const ratings=Array(5).fill(score);');
 if(n==='bonus-pools')s=s.replace(/\.\.\.Array\.from\(\{length:5\},\(_,k\)=>Math\.max\(65,Math\.min\(99,base\+\(\(h>>>\(k\*5\)\)%15\)-7\)\)\)/,'...Array(5).fill(base)');
 if(n==='expansion-pools')s=s.replace(/\.\.\.Array\.from\(\{length:5\},\(_,i\)=>Math\.max\(88,Math\.min\(99,base\+\(\(h>>>\(i\*5\)\)%7\)-3\)\)\)/,'...Array(5).fill(base)');
 const prior=new Set(Object.keys(DraftPools));run(n,s);
 for(const [id,p] of Object.entries(DraftPools))for(const x of p.items){const authored=window.DraftExpansionAssessments?.[id+'|'+x[0]];if(authored&&!id.startsWith('music')){save(id,x,authored.raw,authored.note,'editorial');continue;}if(prior.has(id)&&records[id]?.[x[0]])continue;if(prior.has(id)){save(id,x,x.slice(2,7),'Named position supplement; existing explicit peak-career tier, pending individual statistical review.','provisional');continue;}if(!['anime','dc','starwars','pokemon'].includes(id)&&new Set(x.slice(2,7)).size!==1)throw Error('Unexpected non-band '+id+' '+x[0]);save(id,x,x.slice(2,7),'Provisional category band: '+x[1]+'. No unsupported differences between criteria.','provisional');}
}
for(const id of ['nfl','soccer','mlb','nhl','tennis','f1','wnba','golf'])for(const x of DraftPools[id].items){
 const r=records[id][x[0]];if(!r||r.quality!=='provisional'||!grouped.has(id+'|'+x[0]))continue;
 const role=x[1].split(' · ')[0],v=id==='nfl'&&role==='QB'?[91,82,88,94,87]:id==='soccer'&&role==='Midfielder'?[92,87,94,89,89]:id==='mlb'&&role==='P'?[93,85,91,92,89]:id==='nhl'&&role==='D'?[91,90,94,89,88]:[90,88,89,90,87];
 save(id,x,v,'Provisional position-aware assessment ('+role+'); typical peak-career strengths, not verified individual statistics.','provisional');
}
run('scenic-pools');for(const x of DraftPools.scenic.items)save('scenic',x,x.slice(2,7),'Item-specific scenic assessment: '+x[1],'editorial');
run('film-judging');for(const x of DraftPools.movies.items)save('movies',x,x.slice(2,7),DraftFilmNotes[x[0]],'editorial');
run('music-judging');for(const [id,p] of Object.entries(DraftPools))if(id.startsWith('music'))for(const x of p.items)save(id,x,x.slice(2,7),DraftMusicNotes[x[0]],'research-informed');
run('pokemon-matchups');run('marvel-profiles');run('character-finales');
for(const x of DraftPools.pokemon.items){const [typing,hp,atk,def,spa,spd,speed]=DraftPokemonProfiles[x[0]],off=Math.max(atk,spa),bulk=(hp+def+spd)/3;
 const convert=(v,scale)=>Math.min(100,Math.round(45+55*v/scale));
 save('pokemon',x,[convert(off,160),convert(speed,150),Math.min(99,76+typing.length*8+Math.round(Math.min(atk,spa)/20)),convert(bulk,135),90],typing.join('/')+' type; base HP '+hp+', attack '+atk+', defense '+def+', special attack '+spa+', special defense '+spd+', speed '+speed+'. Design held neutral (subjective).','stat-based');}
const traits={cosmic:[97,96,95,92,95],reality:[99,99,95,93,96],physical:[85,72,89,82,90],tech:[80,93,78,94,91],mind:[86,93,73,95,89],magnetic:[91,94,88,91,90],magic:[94,97,89,93,92],ward:[94,98,98,96,91],realm:[97,95,98,90,89],timeline:[99,94,97,92,92],insight:[96,94,96,99,91],regen:[79,80,98,83,87],energy:[91,85,88,85,89]};
for(const x of DraftPools.marvel.items){const p=DraftMarvelProfiles[x[0]],v=(traits[p.kind]||[85,87,85,88,88]).slice();v[0]=Math.round(45+p.tier*9);save('marvel',x,v,p.power+'; defense: '+p.defense+'. Screen tier '+p.tier+'/6; other traits are estimates based on ability class.','profile-based');}
for(const [id,profiles] of Object.entries(DraftCharacterFinales.profiles))for(const x of DraftPools[id].items){
 const p=profiles[x[0]],style={cosmic:[94,95,90],spatial:[93,98,92],energy:[92,87,85],control:[90,95,96],melee:[96,75,87],tactics:[85,86,99]}[p.style]||[85,85,85];
 save(id,x,[Math.min(100,40+6*p.tier),...style,Math.min(99,80+2*p.tier)],p.kit+'; tier '+p.tier+'/10, '+p.style+' approach. Skill, versatility and strategy are bounded estimates based on the documented kit.','profile-based');
}
// Authored rows in a separate compact source. Values 1–9 map to 60–100.
const manual=require('./alpha-editorial.cjs');
for(const [id,groups] of Object.entries(manual)){
 const p=DraftPools[id];if(!p)throw Error(id);
 for(const [codes,note,names] of groups){const raw=Array.from(codes,c=>55+5*Number(c));if(raw.length!==5||raw.some(x=>x<60||x>100))throw Error(codes);
 for(const name of names.split('|')){const row=p.items.find(x=>x[0]===name);if(!row)throw Error(id+' / '+name);if(id==='nba'&&!grouped.has(id+'|'+name))continue;save(id,row,raw,note,names.includes('|')?'shared-rubric':'editorial');}}
}
// Share player assessments across overlapping pools; preserve one raw vector per athlete.
for(const x of DraftPools.nba_modern.items)if(records.nba[x[0]])records.nba_modern[x[0]]=records.nba[x[0]];
// Store separate raw scores; data is independent of the legacy balance pass.
// Vacation combination is constructed at runtime from the two sources.
const common={},maps={},notes=[],noteMap=new Map();
for(const [id,rs] of Object.entries(records)){
 const k=id.startsWith('music')?'music':id;
 for(const [name,r] of Object.entries(rs)){
  const note=r.note.includes('Existing item-specific editorial assessment:')?'Existing item-specific editorial assessment; see item description.':r.note;
  if(!noteMap.has(note)){noteMap.set(note,notes.length);notes.push(note);}
  (maps[k]??={})[name]=[r.raw.join(','),noteMap.get(note),r.quality];
 }
}
const js="'use strict';\nwindow.DraftAlphaNotes="+JSON.stringify(notes)+";\nwindow.DraftAlphaRecords="+JSON.stringify(maps)+";\n";
fs.writeFileSync(path.join(__dirname,'alpha-records.js'),js);
console.log(Object.entries(records).map(([id,r])=>id+': '+Object.values(r).filter(x=>x.quality==='provisional').length+'/'+Object.keys(r).length+' provisional').join('\n'));
