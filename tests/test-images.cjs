const assert=require('node:assert/strict');global.window=global;
for(const x of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','vacation-pool','expansion-images','setup-photos','image-references','travel-image-references','music-image-references','extra-image-references','pokemon-image-index'])require('../docs/'+x+'.js');
const attempts=[];class El{constructor(tag){this.tagName=tag;this.children=[];this.style={setProperty(){}};this.isConnected=true;this.className='';}append(...children){this.children.push(...children);}replaceChildren(...nodes){this.children=nodes;}setAttribute(){}set src(v){this.url=v;attempts.push(v);queueMicrotask(()=>v.includes('bad.invalid')?this.onerror?.():this.onload?.());}}
global.document={createElement:x=>new El(x)};
let calls=0;global.fetch=async url=>{if(String(url).startsWith('./expanded-images/'))return {ok:true,json:async()=>JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname,'../docs',String(url).split('?')[0]),'utf8'))};calls++;let p=new URL(url).searchParams.get('titles')?.split('|')[0];return {ok:true,json:async()=>({query:{pages:[{title:p,terms:{description:['American basketball player and singer; video game and film']},thumbnail:{source:'https://upload.wikimedia.org/test.jpg'},pageimage:'test.jpg'}]}})}};
require('../docs/images.js');
(async()=>{let count=0;
for(const [category,pool] of Object.entries(DraftPools))for(const x of pool.items){if(category==='gaming_setups'||DraftSetupPhotos[category+'|'+x[0]]||window.DraftPackedImageKeys?.[category+'|'+x[0]]){const el=new El('div');await DraftImages.show(el,category,x[0]);assert.equal(el.children[0].tagName,'img');assert(el.children[0].url.startsWith('data:image/webp;base64,'));count++;continue;}let refs=DraftImages.known(category,x[0]);if(!refs.length&&!window.DraftNewImageAliases?.[category+'|'+x[0]])assert(['nba_modern','wnba','nfl','soccer','mlb','nhl'].includes(category),category+' '+x[0]);assert(refs.every(r=>r.src.startsWith('https://')&&r.file.startsWith('https://')&&r.label));const el=new El('div');await DraftImages.show(el,category,x[0],'',true);assert.equal(el.children[0].tagName,'img',category+' '+x[0]);count++;}
const fallback=new El('div');await DraftImages.show(fallback,'custom','No Photo','',true);assert.equal(fallback.children[0].className,'art-card art-custom compact');
DraftExpandedImageReferences['nba|Test Player']=[{src:'https://bad.invalid/1.jpg',file:'https://bad.invalid/',label:'test'}];const el=new El('div');await DraftImages.show(el,'nba','Test Player','',true);assert.equal(el.children[0].tagName,'img');assert(calls>0);
// Cached images must work for guests even with third-party requests blocked.
const movie=DraftPools.movies.items[0][0], key='movies|'+movie;
window.DraftLocalImages={[key]:{local:'./image-cache/example.webp',src:'https://bad.invalid/example.jpg',label:'Original reference'}};
const first=new El('div'),guest=new El('div');attempts.length=0;
await Promise.all([DraftImages.show(first,'movies',movie),DraftImages.show(guest,'movies',movie,'',true)]);
assert(first.children[0].url.startsWith('./image-cache/'));assert(guest.children[0].url.startsWith('./image-cache/'));
assert(attempts.every(x=>x.startsWith('./image-cache/')), 'local delivery must not request original third-party host');
window.DraftLocalImages[key].local='https://bad.invalid/local-test.webp';
const backup=new El('div');await DraftImages.show(backup,'movies',movie);assert.equal(backup.children[0].tagName,'img');
console.log('PASS: '+Object.keys(DraftPools).length+' categories, '+count+' image-backed entries, simulated rendering and failed-source fallback.');
})().catch(e=>{console.error(e);process.exitCode=1});

