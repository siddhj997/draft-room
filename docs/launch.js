/* Public result sharing. Never include room links, player names, or custom labels. */
'use strict';
(function () {
  const base='https://siddhj997.github.io/draft-room/';
  function shareData(d) {
    if(d.shareKind==='ranking') {
      const count=Number(d.shareCount), score=Number(d.shareScore);
      if(!['music','movies'].includes(d.shareCategory)||!Number.isInteger(count)||count<3||count>20||!Number.isFinite(score)||score<0||score>100)return null;
      return {title:'DraftRoom · Blind rankings',text:'I scored '+score.toFixed(1)+'/100 ranking '+count+' iconic '+(d.shareCategory==='music'?'songs':'movies')+' in DraftRoom. Can you beat it?',url:base+'blind-ranking.html'};
    }
    if(d.shareKind==='auction') {
      const total=Number(d.shareTotal), rank=Number(d.shareRank);
      if(!Number.isInteger(total)||total<2||total>12||!Number.isInteger(rank)||rank<0||rank>total)return null;
      const label=d.shareCategory||'Auction';
      return {title:'DraftRoom · Live auctions',text:(rank?'I placed #'+rank+' of '+total:'I finished a '+total+'-player auction')+' in DraftRoom ('+label+'). Draft your own team!',url:base};
    }
    return null;
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={shareData};
  if(typeof document==='undefined')return;
  document.addEventListener('click',async e=>{
    const button=e.target.closest('button[data-share-kind]');
    if(!button)return;
    const data=shareData(button.dataset);
    if(!data)return;
    const status=button.parentElement.querySelector('[role="status"]');
    const message=data.text+'\n'+data.url;
    try {
      if(typeof navigator.share==='function') {
        try {await navigator.share(data);return;}
        catch(err){if(err.name==='AbortError')return;}
      }
      if(navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message);
        if(status)status.textContent='Result copied!';
        return;
      }
    } catch(_) { /* Clipboard permission may be unavailable. */ }
    window.prompt('Copy your result:',message);
  });
})();
