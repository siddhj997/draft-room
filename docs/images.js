'use strict';
window.DraftImages=(()=>{
 const cache=new Map();
 const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 async function query(category,name){
  // Music: use a free artist portrait, not unlicensed album art. No arbitrary search results.
  let title=name,artist=false;
  if(category.startsWith('music')&&name.includes(' — ')){title=name.split(' — ').slice(1).join(' — ').split(/ feat\.| featuring /i)[0];artist=true;}
  if(['custom','properties','activities','marvel'].includes(category))return null;
  const url=new URL('https://en.wikipedia.org/w/api.php');
  url.search=new URLSearchParams({action:'query',format:'json',formatversion:'2',origin:'*',redirects:'1',titles:title,prop:'pageimages|info|pageprops',inprop:'url',piprop:'thumbnail|name',pithumbsize:'480',pilicense:'free'});
  const response=await fetch(url,{signal:AbortSignal.timeout(6000)});if(!response.ok)return null;
  const data=await response.json(),p=data.query?.pages?.[0];if(!p||p.missing||p.pageprops?.disambiguation!==undefined||!p.thumbnail?.source||!p.pageimage)return null;
  const actual=p.title.replace(/\s*\([^)]*\)$/,'');if(normalize(actual)!==normalize(title.replace(/\s*\([^)]*\)$/,'')))return null;
  const file='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.pageimage.replace(/ /g,'_'));
  if(!p.thumbnail.source.startsWith('https://upload.wikimedia.org/wikipedia/commons/'))return null;
  return {src:p.thumbnail.source,file,label:artist?'Artist photo':'Reference photo'};
 }
 async function show(el,category,name){
  if(!el)return;const key=category+'|'+name;
  if(!cache.has(key))cache.set(key,query(category,name).catch(()=>null));
  const result=await cache.get(key);if(!el.isConnected||!result)return;
  const img=document.createElement('img');img.alt=result.label+' — '+name;img.loading='lazy';img.referrerPolicy='no-referrer';img.onerror=()=>{el.hidden=true;};img.src=result.src;
  const link=document.createElement('a');link.href=result.file;link.target='_blank';link.rel='noopener noreferrer';link.textContent=result.label+' · Wikimedia Commons source / license';
  el.replaceChildren(img,link);el.hidden=false;
 }
 return {show};
})();