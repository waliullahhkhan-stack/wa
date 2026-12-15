const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
// mobile nav
$('.burger').onclick=()=>{const o=$('nav ul').classList.toggle('open');$('.burger').setAttribute('aria-expanded',o)};
// staggered reveal on scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
$$('section:not(.hero)').forEach(s=>$$('.rv',s).forEach((el,i)=>{el.style.setProperty('--i',Math.min(i,6));io.observe(el)}));
$$('.hero .rv').forEach((el,i)=>{el.style.setProperty('--i',i+2);setTimeout(()=>el.classList.add('in'),50)});
// counters
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);
const n=e.target,end=+n.dataset.to,dec=+(n.dataset.dec||0),suf=n.dataset.suf||'',t0=performance.now(),d=2000;
(function f(t){const p=Math.min((t-t0)/d,1),v=end*(1-Math.pow(1-p,3));n.textContent=v.toFixed(dec)+suf;if(p<1)requestAnimationFrame(f)})(t0)}),{threshold:.6});
$$('[data-to]').forEach(n=>co.observe(n));
// testimonials
if($('.track')){
const tr=$('.track'),qs=$$('.quote'),dots=$('.dots');let k=0,timer;
qs.forEach((_,i)=>dots.append(document.createElement('i')));
function go(n){k=(n+qs.length)%qs.length;tr.style.transform=`translateX(-${k*100}%)`;$$('i',dots).forEach((d,i)=>d.classList.toggle('on',i===k))}
function auto(){clearInterval(timer);timer=setInterval(()=>go(k+1),5500)}
$('.prev').onclick=()=>{go(k-1);auto()};$('.next').onclick=()=>{go(k+1);auto()};
$$('i',dots).forEach((d,i)=>d.onclick=()=>{go(i);auto()});go(0);auto();
}
