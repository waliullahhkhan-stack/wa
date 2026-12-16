// ---- filter tabs + pagination (PER = projects shown on each page) ----
const PER=9;
const cards=$$('.pcard'),tabs=$$('.tab'),pill=$('.pill'),grid=$('.pgrid');
const pillTo=t=>{pill.style.width=t.offsetWidth+'px';pill.style.transform=`translateX(${t.offsetLeft}px)`};
const stagger=()=>{let n=0;cards.forEach(c=>{if(!c.classList.contains('gone'))c.style.setProperty('--i',n++%3)})};
let cat='all',page=1;
const inCat=c=>cat==='all'||c.dataset.cat===cat;
// pagination bar, built here so it always matches the projects saved in the Admin Panel
const pager=document.createElement('nav');pager.className='pager';pager.hidden=true;pager.setAttribute('aria-label','Portfolio pages');
const count=document.createElement('p');count.className='pg-count';count.setAttribute('role','status');count.setAttribute('aria-live','polite');
const bar=document.createElement('div');bar.className='pg-bar';
pager.append(count,bar);grid.after(pager);
function pageList(pages){ // 1 2 3 ... 9 style list; a long list is shortened around the current page
  const keep=[...new Set([1,pages,page-1,page,page+1])].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b);
  if(pages<=7)return Array.from({length:pages},(_,i)=>i+1);
  const out=[];keep.forEach((n,i)=>{if(i&&n-keep[i-1]>1)out.push('gap');out.push(n)});return out;
}
function drawPager(total,pages,focusKey){
  grid.classList.toggle('paged',pages>1);pager.hidden=pages<2;
  if(pages<2){bar.innerHTML='';count.textContent='';return}
  const from=(page-1)*PER+1,to=Math.min(page*PER,total);
  count.textContent=`Showing ${from}\u2013${to} of ${total} projects`;
  bar.innerHTML=`<button type="button" class="pg-btn pg-nav" data-k="prev" data-p="${page-1}" aria-label="Previous page"${page<2?' disabled':''}>Previous</button>`+
    `<ul class="pg-nums">${pageList(pages).map(n=>n==='gap'?'<li class="pg-gap" aria-hidden="true">&hellip;</li>':`<li><button type="button" class="pg-btn" data-k="${n}" data-p="${n}" aria-label="Page ${n}"${n===page?' aria-current="page"':''}>${n}</button></li>`).join('')}</ul>`+
    `<span class="pg-of">Page ${page} of ${pages}</span>`+
    `<button type="button" class="pg-btn pg-nav" data-k="next" data-p="${page+1}" aria-label="Next page"${page>=pages?' disabled':''}>Next</button>`;
  if(focusKey){ // keep keyboard focus inside the bar after the page changes
    const b=bar.querySelector(`[data-k="${focusKey}"]:not(:disabled)`)||bar.querySelector('[aria-current]');b&&b.focus({preventScroll:true});
  }
}
// show only the cards of the current category + current page
function show(focusKey){
  const m=cards.filter(inCat),pages=Math.max(1,Math.ceil(m.length/PER));
  page=Math.min(Math.max(1,page),pages);
  const on=new Set(m.slice((page-1)*PER,page*PER));
  cards.forEach(c=>c.classList.toggle('gone',!on.has(c)));
  drawPager(m.length,pages,focusKey);
}
function update(focusKey){
  cards.forEach(c=>{c._was=!c.classList.contains('gone');c._r=c.getBoundingClientRect()});
  show(focusKey);
  stagger();
  cards.forEach(c=>{
    if(c.classList.contains('gone'))return;
    c.classList.add('in');
    const r=c.getBoundingClientRect();
    c.style.transition='none';
    if(c._was)c.style.transform=`translate(${c._r.left-r.left}px,${c._r.top-r.top}px)`;
    else{c.style.opacity=0;c.style.transform='translateY(22px) scale(.96)'}
    c.getBoundingClientRect();
    c.style.transition='';c.style.transform='';c.style.opacity='';
  });
}
const cur=()=>tabs.find(t=>t.getAttribute('aria-selected')==='true');
const pickTab=()=>{const t=tabs.find(x=>x.dataset.f===cat)||tabs[0];tabs.forEach(x=>x.setAttribute('aria-selected',x===t));pillTo(t)};
// address bar keeps the category and page (?cat=yt&page=2), so reload, share and Back all work
const setUrl=()=>{const q=new URLSearchParams();if(cat!=='all')q.set('cat',cat);if(page>1)q.set('page',page);const s=q.toString();history.pushState({cat,page},'',location.pathname+(s?'?'+s:'')+location.hash)};
const fromUrl=()=>{const q=new URLSearchParams(location.search),c=q.get('cat');cat=tabs.some(t=>t.dataset.f===c)?c:'all';page=Math.max(1,parseInt(q.get('page'),10)||1)};
const toTop=()=>{ // after changing page, bring the top of the grid back into view (the bar is at the bottom, which matters on phones)
  const t=$('.tabwrap').getBoundingClientRect().top+scrollY-88;
  if(scrollY>t)scrollTo({top:Math.max(0,t),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
};
tabs.forEach(t=>t.onclick=()=>{if(t.dataset.f===cat)return;cat=t.dataset.f;page=1;pickTab();update();setUrl()});
bar.onclick=e=>{const b=e.target.closest('.pg-btn');if(!b||b.disabled)return;
  const p=+b.dataset.p;if(!p||p===page)return;page=p;update(b.dataset.k);setUrl();toTop()};
addEventListener('popstate',()=>{fromUrl();pickTab();update()});
fromUrl();pickTab();show();stagger();
addEventListener('resize',()=>pillTo(cur()));document.fonts&&document.fonts.ready.then(()=>pillTo(cur()));
// lightbox
const lb=$('.lb'),x=$('.x',lb),btns=$$('button',lb);let last;
function open(card){
  last=card.querySelector('.pc');
  $('.big',lb).innerHTML=card.querySelector('.th').outerHTML;
  $('.chip',lb).textContent=$('.chip',card).textContent;
  $('h2',lb).textContent=$('h3',card).textContent;
  $('.d',lb).textContent=$('p',card).textContent;
  lb.classList.add('open');lb.setAttribute('aria-hidden','false');document.body.classList.add('lock');x.focus();
}
function shut(){lb.classList.remove('open');lb.setAttribute('aria-hidden','true');document.body.classList.remove('lock');last&&last.focus()}
cards.forEach(c=>$('.pc',c).onclick=()=>open(c));
x.onclick=$('.back',lb).onclick=shut;
lb.onclick=e=>{if(e.target===lb)shut()};
addEventListener('keydown',e=>{
  if(!lb.classList.contains('open'))return;
  if(e.key==='Escape')shut();
  if(e.key==='Tab'){const f=[x,$('.back',lb),$('.btn:not(.back)',lb)],i=f.indexOf(document.activeElement);
    e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}
});
