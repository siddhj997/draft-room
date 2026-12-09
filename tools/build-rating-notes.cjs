'use strict';
// Generate compact public editorial context without altering the game ratings.
const fs=require('node:fs'),path=require('node:path');global.window=global;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool'])require('../docs/'+f);
require('./alpha-records');require('./alpha');
const notes=[],seen=new Map(),index={};
for(const [id,p] of Object.entries(DraftPools)){
 index[id]=p.items.map(x=>{const a=DraftAlpha.assess(id,x[0]);const note=a.note+' '+(a.quality==='provisional'?'Provisional assessment; individual evidence is limited.':'Editorial context, not a measured audience vote.');if(!seen.has(note)){seen.set(note,notes.length);notes.push(note);}return seen.get(note).toString(36);}).join(',');
}
fs.writeFileSync(path.join(__dirname,'../docs/rating-notes.js'),"'use strict';\n// Generated editorial context; public scores remain unchanged.\nwindow.DraftRatingNotes=(()=>{const notes="+JSON.stringify(notes)+",index="+JSON.stringify(index)+";const maps={};for(const [id,p] of Object.entries(DraftPools)){const v=index[id].split(',');maps[id]=new Map(p.items.map((x,i)=>[x[0],notes[parseInt(v[i],36)]]));}return (id,name)=>maps[id]?.get(name)||'';})();\n");
