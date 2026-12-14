// skill meters: fill smoothly and count up when scrolled into view
const so=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;so.unobserve(e.target);
const el=e.target,lv=+el.dataset.level,f=$('.fill',el),n=$('span',el),t0=performance.now(),d=1800;
setTimeout(()=>{f.style.width=lv+'%';(function a(t){const p=Math.min((t-t0-200)/d,1),v=lv*(1-Math.pow(1-Math.max(p,0),3));n.textContent=Math.round(v)+'%';if(p<1)requestAnimationFrame(a)})(performance.now())},200)}),{threshold:.5});
$$('.sk').forEach(s=>so.observe(s));
