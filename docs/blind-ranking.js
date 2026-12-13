'use strict';
(() => {
  const E=window.BlindRankingEngine, root=document.getElementById('rank-app');
  const categories={music:'All-time iconic songs',movies:'All-time iconic movies'};
  let data; try{data=E.restore(JSON.parse(localStorage.getItem(E.key)||'null'));}catch(_){data=E.restore(null);}
  let storageOK=true, busy=false;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const store=()=>{try{localStorage.setItem(E.key,JSON.stringify(data));}catch(_){storageOK=false;}};
  const items=id=>new Map(E.catalog(id).map(x=>[x.name,x]));
  function update(game){data.game=game;data.history[game.category]=game.seen.slice();store();}
  function art(name,category){
    const local=window.DraftLocalImages||{}, direct=local[category+'|'+name];
    if(direct?.local)return '<img src="'+esc(direct.local)+'" alt="'+esc(name)+'" decoding="async">';
    const references=window.DraftImageReferences?.[category+'|'+name]||window.DraftExpandedImageReferences?.[category+'|'+name]||[];
    const remote=references.find(x=>typeof x.src==='string'&&x.src.startsWith('https://'));
    if(remote && !remote.src.includes('expires='))return '<img src="'+esc(remote.src)+'" alt="'+esc(name)+'" referrerpolicy="no-referrer" decoding="async">';
    if(category==='music'){
      const artist=name.split(' — ')[1]?.split(/ feat\.| featuring /i)[0];
      const other=Object.entries(local).find(([k,v])=>k.startsWith('music|')&&k.split(' — ')[1]?.split(/ feat\.| featuring /i)[0]===artist&&v.local);
      if(other)return '<img src="'+esc(other[1].local)+'" alt="Artist reference" decoding="async">';
    }
    return '<span class="br-art-fallback" aria-hidden="true">'+(category==='music'?'♫':'▣')+'</span>';
  }
  function warning(){return storageOK?'':'<p class="br-warning" role="status">Browser storage is unavailable. Your current round works, but progress and replay history may not survive a refresh.</p>';}
  function title(name,cat){if(cat==='music'){const [song,...artist]=name.split(' — ');return '<strong>'+esc(song)+'</strong><small>'+esc(artist.join(' — '))+'</small>';}return '<strong>'+esc(name)+'</strong>';}
  function renderSetup(){
    root.innerHTML='<section class="br-intro"><div><span class="br-kicker">Solo game</span><h1>Rank it.<br><em>Then live with it.</em></h1><p>One item at a time. Place it anywhere on your list — but once it’s locked, there’s no going back.</p></div><div class="br-sample" aria-hidden="true"><span>01</span><b>?</b><span>02</span><b>?</b><span>03</span><b>?</b></div></section><section class="br-setup"><form id="br-settings"><h2>Set up your ranking</h2><fieldset><legend>Category</legend><div class="br-categories">'+Object.entries(categories).map(([id,label])=>'<label class="br-category"><input type="radio" name="category" value="'+id+'" '+(data.category===id?'checked':'')+'><span><b>'+esc(label)+'</b><small>'+E.catalog(id).length+' hand-picked items</small></span></label>').join('')+'</div></fieldset><label for="br-count">Number of ranks</label><div class="br-counter"><button type="button" id="br-minus" aria-label="Fewer ranks">−</button><input id="br-count" type="number" min="3" max="20" value="'+data.count+'" required><button type="button" id="br-plus" aria-label="More ranks">+</button></div><p class="sub">3–20 items · 10 is the default</p><button type="submit" class="br-primary">Start ranking →</button></form><aside class="br-how"><h2>How to play</h2><ol><li>See one randomly drawn item.</li><li>Choose any empty rank, with #1 as best.</li><li>Repeat until the list is full. Ranks cannot move.</li><li>Get a score based on how well your list compares with a research-informed reference for the items you drew.</li></ol><p>Items won’t repeat across rounds in this browser until their category’s pool is exhausted.</p></aside></section>'+warning();
    const form=document.getElementById('br-settings'), input=document.getElementById('br-count');
    const refresh=()=>{document.getElementById('br-minus').disabled=Number(input.value)<=E.MIN;document.getElementById('br-plus').disabled=Number(input.value)>=E.MAX;};
    document.getElementById('br-minus').onclick=()=>{input.stepDown();refresh();};
    document.getElementById('br-plus').onclick=()=>{input.stepUp();refresh();};input.oninput=refresh;refresh();
    form.onsubmit=e=>{e.preventDefault();const cat=form.elements.category.value,n=input.valueAsNumber;if(!Number.isInteger(n)||n<E.MIN||n>E.MAX)return;data.category=cat;data.count=n;update(E.draw(E.start(cat,n,data.history[cat])));render();root.scrollIntoView({block:'start'});};
  }
  function renderGame(){
    const g=data.game, current=g.current, placed=g.slots.filter(Boolean).length, item=items(g.category).get(current);
    root.innerHTML='<div class="br-game-header"><div><span class="br-kicker">'+esc(categories[g.category])+'</span><h1>Blind rankings</h1></div><div class="br-progress"><b>'+placed+' / '+g.count+'</b><span>ranks locked</span><progress max="'+g.count+'" value="'+placed+'" aria-label="Ranking progress"></progress></div></div><section class="br-board"><div class="br-current" aria-live="polite"><span class="br-kicker">Item '+(placed+1)+' of '+g.count+'</span><div class="br-art">'+art(current,g.category)+'</div><h2>'+title(current,g.category)+'</h2>'+(g.category==='movies'?'<p class="sub">'+esc(item.description.split(' · ')[0])+'</p>':'')+'<p>Choose an open spot. Your choice is final.</p></div><div class="br-list"><div class="br-list-head"><h2>Your ranking</h2><span class="br-kicker">Best → worst</span></div><ol class="br-slots">'+g.slots.map((name,i)=>'<li>'+(name?'<div class="br-slot filled"><span class="br-number">'+(i+1)+'</span><span class="br-slot-title">'+title(name,g.category)+'</span><span class="br-lock">Locked</span></div>':'<button class="br-slot" type="button" data-rank="'+i+'" aria-label="Place '+esc(current)+' at rank '+(i+1)+'"><span class="br-number">'+(i+1)+'</span><span class="br-empty">Place here</span><span class="br-arrow">→</span></button>')+'</li>').join('')+'</ol></div></section><div class="br-round-actions"><button type="button" class="br-secondary" id="br-abandon">End this round</button></div>'+warning();
    const currentArt=root.querySelector('.br-art img');
    if(currentArt)currentArt.addEventListener('error',()=>{currentArt.replaceWith(Object.assign(document.createElement('span'),{className:'br-art-fallback',textContent:g.category==='music'?'♫':'▣'}));},{once:true});
    root.querySelectorAll('[data-rank]').forEach(btn=>{btn.onclick=()=>{
      if(busy)return;busy=true;try{const rank=Number(btn.dataset.rank);update(E.place(data.game,rank));render();if(data.game.current===null)root.scrollIntoView({block:'start'});else if(window.matchMedia('(max-width: 700px)').matches)document.querySelector('.br-current')?.scrollIntoView({block:'start'});}finally{busy=false;}
    };});
    document.getElementById('br-abandon').onclick=()=>{if(window.confirm('End this round? Already revealed items will still count toward your no-repeat history.')){data.game=null;store();render();}};
  }
  function renderResults(){
    const g=data.game, result=E.score(g), rows=result.rows, referenceItems=items(g.category);
    const fmt=n=>n.toFixed(1);
    root.innerHTML='<section class="br-result-hero"><div><span class="br-kicker">Ranking complete · '+esc(categories[g.category])+'</span><h1>Final score</h1><p>'+result.correct+' clear matches · '+result.wrong+' clear reversals'+(result.tied?' · '+result.tied+' close calls accepted':'')+'</p></div><div class="br-score"><strong>'+fmt(result.score)+'</strong><small>/ 100</small></div></section><section class="br-results"><div><h2>Your ranking</h2><p class="sub">Point losses show each item’s share of misplaced comparisons.</p><ol class="br-slots result">'+rows.map(r=>'<li class="br-slot filled"><span class="br-number">'+r.rank+'</span><span class="br-slot-title">'+title(r.name,g.category)+'</span><span class="br-penalty">'+(r.penalty>=.05?'−'+fmt(r.penalty):'✓')+'</span></li>').join('')+'</ol></div><div><h2>Reference order</h2><p class="sub">A suggested order, not the only right answer. Close calls are accepted.</p><ol class="br-slots result reference">'+result.ideal.map(r=>'<li class="br-slot filled"><span class="br-number">'+r.rank+'</span><span class="br-slot-title">'+title(r.name,g.category)+'</span></li>').join('')+'</ol></div></section><section class="br-breakdown"><h2>What cost you points?</h2>'+(result.conflicts.length?'<ol>'+result.conflicts.slice(0,5).map(c=>'<li><b>'+esc(c.below)+'</b> (#'+c.belowRank+') ranked below <b>'+esc(c.above)+'</b> (#'+c.aboveRank+'). <span>−'+fmt(c.penalty)+' pts</span></li>').join('')+'</ol>':'<p>No meaningful reversals. Your ordering is fully defensible.</p>')+'<p class="sub">The score is relative to this round, not an absolute rating of any item. References within two points are interchangeable. Larger gaps and important top placements cost more; close pools are scored more gently.</p></section><details class="br-breakdown br-method"><summary>Why these references?</summary><p class="sub">These are independent ranking estimates, not auction scores or a survey of high school students. '+(g.category==='music'?'25% lasting popularity, 25% cultural legacy, 25% estimated student appeal, 15% musical craft, 10% peak success.':'20% craft and critical reception, 25% legacy, 25% estimated student appeal, 20% storytelling and audience reception, 10% reach.')+'</p><ul>'+result.ideal.map(r=>{const item=referenceItems.get(r.name);return '<li><b>'+esc(r.name)+'</b> — '+esc(item.note)+'</li>';}).join('')+'</ul></details><div class="br-replay"><button class="br-primary" id="br-again">Play again →</button></div>'+warning();
    document.getElementById('br-again').onclick=()=>{data.game=null;store();render();root.scrollIntoView({block:'start'});};
  }
  function render(){if(!data.game)renderSetup();else if(data.game.current!==null)renderGame();else renderResults();}
  render();
})();
