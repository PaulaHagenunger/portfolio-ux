const reduced=matchMedia('(prefers-reduced-motion: reduce)');
for(const deck of document.querySelectorAll('[data-gallery]')){
  const cards=[...deck.children];
  const typo=deck.dataset.gallery==='typo';
  const count=document.getElementById(({typo:'typo-count',bovary:'bovary-count',brain:'brain-count',facts:'fact-count'})[deck.dataset.gallery]);
  const controls=deck.closest('.brain-media')?.querySelector('.brain-controls');
  const caption=controls&&document.getElementById('brain-caption');
  const prev=controls?.querySelector('[data-prev]'),next=controls?.querySelector('[data-next]');
  const bar=typo?document.querySelector('.discovery progress'):null;
  const seen=new Set([0]);
  let current=0,frame,drag=null;
  const target=i=>Math.min(deck.scrollWidth-deck.clientWidth,cards[i].offsetLeft-cards[0].offsetLeft);
  function paint() {
    const diff=cards.map((_,i)=>Math.abs(deck.scrollLeft-target(i)));
    current=diff.indexOf(Math.min(...diff));
    seen.add(current);
    if(bar)bar.value=seen.size;
    if(controls){prev.disabled=current===0;next.disabled=current===cards.length-1;const title=cards[current].querySelector('figcaption strong').textContent;if(caption.textContent!==title)caption.textContent=title;}
    const label=typo?(seen.size===cards.length?'Alle vier Seiten entdeckt!':seen.size+' von '+cards.length+' Seiten entdeckt'):(current+1)+' von '+cards.length;
    if(count.textContent!==label)count.textContent=label;
  }
  function go(i){deck.scrollTo({left:target(Math.max(0,Math.min(i,cards.length-1))),behavior:reduced.matches?'auto':'smooth'});}
  if(controls){controls.hidden=false;prev.addEventListener('click',()=>go(current-1));next.addEventListener('click',()=>go(current+1));}
  deck.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1));}});
  deck.addEventListener('scroll',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint);},{passive:true});
  deck.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;drag={x:e.clientX,left:deck.scrollLeft,i:current,id:e.pointerId};deck.setPointerCapture(e.pointerId);deck.classList.add('dragging');});
  deck.addEventListener('pointermove',e=>{if(drag&&drag.id===e.pointerId)deck.scrollLeft=drag.left+drag.x-e.clientX;});
  function release(e){
    if(!drag||drag.id!==e.pointerId)return;
    const delta=drag.x-e.clientX,i=drag.i;
    drag=null;deck.classList.remove('dragging');
    go(Math.abs(delta)>30?i+Math.sign(delta):i);
  }
  deck.addEventListener('pointerup',release);deck.addEventListener('pointercancel',release);
  deck.addEventListener('dragstart',e=>e.preventDefault());
  paint();
}
