const assert=require('node:assert/strict');global.window=global;
for(const x of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','expansion-images','setup-photos','image-references','travel-image-references','music-image-references','extra-image-references','pokemon-image-index'])require('../docs/'+x+'.js');
class El{constructor(tag){this.tagName=tag;this.children=[];this.style={setProperty(){}};this.isConnected=true;this.className='';}append(...children){this.children.push(...children);}replaceChildren(...nodes){this.children=nodes;}setAttribute(){}set src(v){this.url=v;queueMicrotask(()=>v.includes('bad.invalid')?this.onerror?.():this.onload?.());}}
global.document={createElement:x=>new El(x)};
let calls=0;global.fetch=async url=>{calls++;let p=new URL(url).searchParams.get('titles')?.split('|')[0];return {ok:true,json:async()=>({query:{pages:[{title:p,terms:{description:['American basketball player and singer; video game and film']},thumbnail:{source:'https://upload.wikimedia.org/test.jpg'},pageimage:'test.jpg'}]}})}};
require('../docs/images.js');
(async()=>{let count=0;
for(const [category,pool] of Object.entries(DraftPools))for(const x of pool.items){if(category==='gaming_setups'){const el=new El('div');await DraftImages.show(el,category,x[0]);assert.equal(el.children[0].tagName,'img');assert(el.children[0].url.startsWith('data:image/webp;base64,'));count++;continue;}let refs=DraftImages.known(category,x[0]);if(!refs.length)assert(['nba_modern','wnba','nfl','soccer','mlb','nhl'].includes(category),category+' '+x[0]);assert(refs.every(r=>r.src.startsWith('https://')&&r.file.startsWith('https://')&&r.label));const el=new El('div');await DraftImages.show(el,category,x[0],'',true);assert.equal(el.children[0].tagName,'a',category+' '+x[0]);assert.equal(el.children[0].children[0].tagName,'img');count++;}
const fallback=new El('div');await DraftImages.show(fallback,'custom','No Photo','',true);assert.equal(fallback.children[0].className,'art-card art-custom compact');
DraftExpandedImageReferences['nba|Test Player']=[{src:'https://bad.invalid/1.jpg',file:'https://bad.invalid/',label:'test'}];const el=new El('div');await DraftImages.show(el,'nba','Test Player','',true);assert.equal(el.children[0].tagName,'a');assert(calls>0);
console.log('PASS: '+Object.keys(DraftPools).length+' categories, '+count+' image-backed entries, simulated rendering and failed-source fallback.');
})().catch(e=>{console.error(e);process.exitCode=1});

