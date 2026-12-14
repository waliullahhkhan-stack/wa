const cards=$$('.pcard'),tabs=$$('.tab'),pill=$('.pill');
const pillTo=t=>{pill.style.width=t.offsetWidth+'px';pill.style.transform=`translateX(${t.offsetLeft}px)`};
const stagger=()=>{let n=0;cards.forEach(c=>{if(!c.classList.contains('gone'))c.style.setProperty('--i',n++%3)})};
stagger();
function filter(cat){
  cards.forEach(c=>{c._was=!c.classList.contains('gone');c._r=c.getBoundingClientRect()});
  cards.forEach(c=>c.classList.toggle('gone',!(cat==='all'||c.dataset.cat===cat)));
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
tabs.forEach(t=>t.onclick=()=>{tabs.forEach(x=>x.setAttribute('aria-selected',x===t));pillTo(t);filter(t.dataset.f)});
const cur=()=>tabs.find(t=>t.getAttribute('aria-selected')==='true');
pillTo(cur());addEventListener('resize',()=>pillTo(cur()));document.fonts&&document.fonts.ready.then(()=>pillTo(cur()));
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
