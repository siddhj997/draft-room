'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;
for(const f of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','film-judging','music-judging','rating-balance','vacation-pool','power-finale','pokemon-matchups','character-finales','finales','marvel-profiles','marvel-story','mystery-hints','alpha-scores','engine'])require('../docs/'+f);
const js=fs.readFileSync(require.resolve('../docs/app.js'),'utf8');
const root={innerHTML:''},create={},join={},nodes={app:root,create,join};
const doc={documentElement:{dataset:{landingLayout:'1'}},getElementById:id=>nodes[id]};
const ctx=vm.createContext({window:global,DraftPools,DraftFinales,document:doc,location:{search:'?room=AbC123'},URLSearchParams,console});
vm.runInContext(js.slice(0,js.indexOf('(async()=>{try{cats=')),ctx);
ctx.categories=DraftEngine.categories();
vm.runInContext('cats=categories;removeChat=()=>{};bind=()=>{};const originalSteppers=bindLandingSteppers;bindLandingSteppers=()=>{};landing()',ctx);
const layout1=root.innerHTML;
doc.documentElement.dataset.landingLayout='2';vm.runInContext('landing()',ctx);
const layout2=root.innerHTML;
// All original fields, defaults, input types and constraints stay identical.
const controls=html=>[...html.matchAll(/<(?:input|select|textarea)\b[^>]*>/g)].map(m=>m[0]);
assert.deepEqual(controls(layout1),controls(layout2));
assert(layout1.includes('<hr><h3>How to play</h3>')&&!layout1.includes('hero-vouchers')&&!layout1.includes('house-rules-card'));
assert(layout2.includes('hero-vouchers')&&layout2.includes('voucher-back')&&layout2.includes('house-rules-card'));
assert(layout2.includes('value="AbC123"'),'room invite still prepopulates exactly');
assert.equal(typeof create.onsubmit,'function');assert.equal(typeof join.onsubmit,'function');
class El{
 constructor(tag,text=''){this.tagName=tag;this.textContent=text;this.children=[];this.parentElement=null;this.listeners={};this.disabled=false;this.attrs={};}
 append(...children){for(const child of children){if(child.parentElement)child.parentElement.children=child.parentElement.children.filter(c=>c!==child);this.children.push(child);child.parentElement=this;}}
 replaceWith(other){const parent=this.parentElement;parent.children[parent.children.indexOf(this)]=other;other.parentElement=parent;this.parentElement=null;}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn){(this.listeners[k]??=[]).push(fn);}
 dispatchEvent(e){for(const fn of this.listeners[e.type]||[])fn(e);if(e.bubbles&&this.parentElement)this.parentElement.dispatchEvent(e);}
 click(){if(!this.disabled)this.dispatchEvent({type:'click'});}
 get valueAsNumber(){return this.value===''?NaN:Number(this.value);}
 stepUp(){this.value=String(Math.min(Number(this.max),Math.max(Number(this.min),this.valueAsNumber+1)));}
 stepDown(){this.value=String(Math.max(Number(this.min),Math.min(Number(this.max),this.valueAsNumber-1)));}
}
doc.createElement=tag=>new El(tag);ctx.Event=class{constructor(type,opts){this.type=type;this.bubbles=opts?.bubbles;}};
const form=new El('form'),grid=new El('div');form.elements={};form.append(grid);
for(const [name,label,min,max,value] of [['playerCount','Total players',2,12,2],['picks','Picks each',1,10,5],['credits','Credits each',1,1000,20],['cpuCount','CPU opponents',0,1,0]]){
 const field=new El('label',label),input=new El('input');Object.assign(input,{name,type:'number',min:String(min),max:String(max),value:String(value),required:true});field.append(input);grid.append(field);form.elements[name]=input;
}
let changes=0;form.addEventListener('input',()=>{const f=form.elements;f.cpuCount.max=String(Number(f.playerCount.value)-1);if(Number(f.cpuCount.value)>Number(f.cpuCount.max))f.cpuCount.value=f.cpuCount.max;});
form.addEventListener('change',()=>changes++);
ctx.form=form;
doc.documentElement.dataset.landingLayout='1';vm.runInContext('originalSteppers(form)',ctx);assert(grid.children.every(x=>x.tagName==='label'));
doc.documentElement.dataset.landingLayout='2';vm.runInContext('originalSteppers(form)',ctx);
const buttons=name=>{const input=form.elements[name],counter=input.parentElement;assert.equal(counter.className,'ledger-stepper');const [minus,actual,plus]=counter.children;assert.equal(actual,input);assert.equal(minus.type,'button');assert.equal(plus.type,'button');assert.equal(minus.attrs['aria-controls'],input.id);assert.equal(plus.attrs['aria-controls'],input.id);assert.equal(counter.parentElement.children[0].htmlFor,input.id);return {input,minus,plus};};
const player=buttons('playerCount'),cpu=buttons('cpuCount'),picks=buttons('picks'),credits=buttons('credits');
assert(player.minus.disabled&&cpu.minus.disabled);assert(!player.plus.disabled&&!cpu.plus.disabled);
player.plus.click();assert.equal(player.input.value,'3');assert.equal(cpu.input.max,'2');
cpu.plus.click();cpu.plus.click();assert.equal(cpu.input.value,'2');assert(cpu.plus.disabled);
player.minus.click();assert.equal(player.input.value,'2');assert.equal(cpu.input.value,'1');assert(cpu.plus.disabled);
picks.minus.click();credits.plus.click();assert.equal(picks.input.value,'4');assert.equal(credits.input.value,'21');assert.equal(changes,6);
credits.input.value='1000';credits.input.dispatchEvent(new ctx.Event('input',{bubbles:true}));assert(credits.plus.disabled);credits.plus.click();assert.equal(credits.input.value,'1000');
credits.minus.click();assert.equal(credits.input.value,'999');assert(!credits.plus.disabled);
const html=fs.readFileSync(require.resolve('../docs/index.html'),'utf8'),css=fs.readFileSync(require.resolve('../docs/landing-layout.css'),'utf8');
assert.match(html,/data-landing-layout="2"/);assert.match(html,/landing-layout\.css\?v=41/);assert.match(html,/class="masthead-meta"/);
assert.match(css, /--ledger-border: #1a1a1a/);assert.match(css, /--ledger-parchment: #efece6/);assert.match(css, /--ledger-checked: #c84b31/);assert.match(css,/mask-composite: intersect/);
assert.match(css,/data-landing-layout="2"\]\[data-theme="dark"\]/);
console.log('PASS: Layout 1 fallback, same native fields and invite code, accessible steppers, CPU clamp, upper and lower limits, event propagation, dark styling and scoped assets.');
