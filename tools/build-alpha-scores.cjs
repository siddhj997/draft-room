'use strict';
global.window=global;const fs=require('node:fs'),path=require('node:path');
for(let f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool'])require('../docs/'+f);
require('./alpha-records');require('./alpha');
const scores=Object.fromEntries(Object.entries(DraftPools).map(([id,p])=>[id,p.items.map(x=>DraftAlpha.assess(id,x[0]).balanced.map(v=>(v-88).toString(36)).join('')).join('')]));
fs.writeFileSync(path.join(__dirname,'../docs/alpha-scores.js'),"'use strict';\n// Generated from the separate Alpha raw assessments; 5 base-36 digits per row.\nwindow.DraftAlpha=(()=>{const scores="+JSON.stringify(scores)+";\nconst maps={};for(const [id,p] of Object.entries(window.DraftPools)){const s=scores[id];if(!s||s.length!==5*p.items.length)throw Error('Alpha pool mismatch: '+id);maps[id]=new Map(p.items.map((x,i)=>[x[0],Array.from(s.slice(i*5,i*5+5),c=>88+parseInt(c,36))]));}\nreturn {version:1,row:(id,x)=>{const v=maps[id]?.get(x[0]);if(!v)throw Error('Missing Alpha score: '+id+' / '+x[0]);return [x[0],x[1],...v];}};})();\n");
