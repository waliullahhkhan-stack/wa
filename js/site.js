(async()=>{
const page=document.currentScript.dataset.page, {esc,theme,load,cached}=Store;
const all=s=>document.querySelectorAll(s), one=s=>document.querySelector(s);
const unhide=()=>one('#hide')?.remove(); setTimeout(unhide,7000); // the page never stays blank
try{
// if the server cannot be reached, show the last saved copy from this browser, then the sample content
const c=await load().catch(()=>cached()||structuredClone(DEFAULTS)), s=c.settings, edit=c.text[page]||{};
theme(s.theme);
// edited page text
const val=v=>{const k=v.trim();return Object.hasOwn(edit,k)?edit[k]:undefined};
const SKIP='svg,option,.sgrid,.awards,.pgrid,.work,.cards,.track,.marq,.tl,.skills,.tabs';
const walk=document.createTreeWalker(one('main'),NodeFilter.SHOW_TEXT);
for(let n;n=walk.nextNode();) if(!n.parentElement.closest(SKIP)&&val(n.data)!==undefined) n.data=n.data.replace(n.data.trim(),()=>val(n.data));
const meta=(sel,v)=>{const x=one(sel);if(x)x.content=v};
// SEO title and meta description: the values saved in the admin panel (c.seo) win; the built-in page text is the fallback
const sp=(c.seo||{})[page]||{};
const t0=sp.title||val(document.title); if(t0){document.title=t0;meta('meta[property="og:title"]',t0);meta('meta[name="twitter:title"]',t0)}
const m=one('meta[name=description]'); if(m){const d0=sp.description||val(m.content); if(d0){m.content=d0;meta('meta[property="og:description"]',d0);meta('meta[name="twitter:description"]',d0)}}
const gl=c.text.global||{}, rewrite=r=>{if(!r)return;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){const k=n.data.trim();if(k&&Object.hasOwn(gl,k)&&!n.parentElement.closest('svg'))n.data=n.data.replace(k,()=>gl[k])}};
rewrite(one('header'));rewrite(one('footer'));
all('[data-to]').forEach(e=>{const v=val(e.getAttribute('data-to'));if(v!==undefined)e.setAttribute('data-to',v)});
const sl=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const svcs=c.services.filter(v=>!v.off).sort((a,b)=>(+a.order||999)-(+b.order||999));
const href=v=>'/services/'+(v.slug||sl(v.title));
const isSvc=u=>/(^|\/)services(\.html)?$/.test(u);
const H=Store.header(c), cur=page==='index'?'/':'/'+page;
one('header nav ul').innerHTML=H.nav.map(n=>isSvc(n.url)?(svcs.length?`<li class="has-dd"><button type="button" class="ddb${page==='service'?' on':''}" aria-expanded="false" aria-controls="svc-menu">${esc(n.label)} <span aria-hidden="true">▾</span></button><ul class="dd" id="svc-menu">${svcs.map(v=>`<li><a href="${esc(href(v))}"${location.pathname===href(v)?' aria-current="page"':''}>${esc(v.title)}</a></li>`).join('')}</ul></li>`:''):`<li><a href="${esc(n.url)}"${n.url===cur?' class="on" aria-current="page"':''}>${esc(n.label)}</a></li>`).join('');
one('header .logo').innerHTML=H.logoImg?`<img src="${esc(H.logoImg)}" alt="${esc(H.logo)}">`:`${esc(H.logo)}<b>.</b>`;
if(H.btnText)one('header .burger').insertAdjacentHTML('beforebegin',`<a class="btn hbtn" href="${esc(H.btnUrl)}">${esc(H.btnText)}</a>`);
for(const k in H.colors)one('header').style.setProperty('--'+k,H.colors[k]);
if(c.header)for(const k of Store.NETS)s[k]=H.socials.find(x=>x.net===k)?.url||'';
const li=one('header .has-dd');
if(li){const t=li.querySelector('.ddb'), set=o=>{li.classList.toggle('open',o);li.classList.remove('shut');t.setAttribute('aria-expanded',o)};
  t.onclick=()=>set(!li.classList.contains('open'));
  document.addEventListener('click',e=>{if(!li.contains(e.target))set(false)});
  li.addEventListener('keydown',e=>{if(e.key==='Escape'){set(false);li.classList.add('shut');t.focus()}});
  li.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')set(false)})}
// footer "Services" link points to the first published service
all('footer a').forEach(a=>{if(isSvc(a.getAttribute('href'))||a.hasAttribute('data-svc-link')){if(svcs.length)a.setAttribute('href',href(svcs[0]));else a.parentElement.remove()}});
if(page==='service'){
  const key=location.pathname.split('/').filter(Boolean).pop(), v=svcs.find(x=>(x.slug||sl(x.title))===key), main=one('main');
  if(key==='services'){location.replace(svcs.length?href(svcs[0]):'/contact');return}
  if(!v){document.title='Service not found';main.innerHTML='<section class="phead"><div class="wrap"><h1>Service not found</h1><p class="sub">This service is not available.</p><a class="btn" href="/contact">Contact me</a></div></section>';document.head.insertAdjacentHTML('beforeend','<meta name="robots" content="noindex">')}
  else renderService({...v,id:v.id||sl(v.title),slug:v.slug||sl(v.title)},c,main);
}
// lists
const ph='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg>';
const art=p=>`<div class="art" style="${esc(p.style||'background:linear-gradient(135deg,var(--orange),var(--blue))')}">${p.image?`<img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" decoding="async">`:''}</div>`;
const ico=i=>`<div class="ico">${i.image?`<img src="${esc(i.image)}" alt="${esc(i.title)}" loading="lazy" decoding="async">`:i.icon||ph}</div>`;
const cat=Object.fromEntries(c.categories.map(x=>[x.id,x.name]));
const fill=(sel,list,f)=>{const e=one(sel);if(!e)return;e.innerHTML=list.map(f).join('');const sec=e.closest('section');if(sec)sec.hidden=!list.length};
if(page!=='service')fill('.cards',c.highlights,v=>`<div class="card rv">${v.icon||ph}<h3>${esc(v.title)}</h3><p>${esc(v.desc)}</p></div>`);
fill('.awards',c.awards,v=>`<article class="acard rv">${ico(v)}<div><div class="ahead"><h3>${esc(v.title)}</h3>${v.year?`<span class="year">${esc(v.year)}</span>`:''}</div><p class="by">${esc(v.by)}</p><p class="why">${esc(v.why)}</p></div></article>`);
const tabs=one('.tabs'); if(tabs)tabs.innerHTML='<span class="pill"></span><button class="tab" role="tab" data-f="all" aria-selected="true">All work</button>'+c.categories.map(x=>`<button class="tab" role="tab" data-f="${esc(x.id)}" aria-selected="false">${esc(x.name)}</button>`).join('');
fill('.pgrid',c.projects,v=>`<div class="pcard rv" data-cat="${esc(v.cat)}"><button class="pc" aria-haspopup="dialog"><div class="th">${art(v)}</div><div class="body"><span class="chip">${esc(cat[v.cat]||'Other')}</span><h3>${esc(v.title)}</h3><p>${esc(v.desc)}</p></div></button></div>`);
fill('.work',c.featured,v=>`<a class="thumb rv" href="/portfolio" aria-label="${esc(v.title)}">${art(v)}<div class="cap"><b>${esc(v.title)}</b><small>${esc(v.desc)}</small></div></a>`);
fill('.track',c.testimonials,v=>`<div class="quote"><div><p>“${esc(v.quote)}”</p><cite>${esc(v.name)}<span>${esc(v.role)}</span></cite></div></div>`);
let b=c.brands.map(x=>x.name).filter(Boolean),base=[...b]; while(base.length&&base.length<8)base=base.concat(b);
fill('.marq div',[...base,...base],v=>`<span>${esc(v)}</span>`);
fill('.tl',c.timeline,v=>`<div class="tli rv"><h3>${esc(v.title)}</h3><p>${esc(v.desc)}</p></div>`);
fill('.skills',c.skills,v=>!(+v.level>0)?`<div class="sk0 rv"><div class="top">${esc(v.name)}</div></div>`:`<div class="sk rv" data-level="${Math.max(0,Math.min(100,+v.level||0))}"><div class="top">${esc(v.name)}<span>0%</span></div><div class="track2"><div class="fill"></div></div></div>`);
one('.lb .note')?.remove();
// photos, contact details, social links
const photo=s[page==='index'?'photo_home':'photo_about'], nm=gl['Waliullah Khan']??'Waliullah Khan';
all('.frame img').forEach(i=>{i.alt=nm+(s.job?', '+s.job:'');if(photo)i.src=photo});
all('.gmailbtn').forEach(a=>{a.href='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(s.email)});
const form=one('#cform'); if(form){form.dataset.mail=s.email;form.elements.type.innerHTML='<option value="" selected disabled>Choose one</option>'+svcs.map(v=>`<option>${esc(v.title)}</option>`).join('')+'<option>Something else</option>';
  const bl=String(s.budgets||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(bl.length)form.elements.budget.innerHTML='<option value="" selected disabled>Choose a range</option>'+bl.map(x=>`<option>${esc(x)}</option>`).join('')}
const PATHS={youtube:'M23 7a3 3 0 00-2-2c-2-.5-9-.5-9-.5s-7 0-9 .5a3 3 0 00-2 2 31 31 0 000 10 3 3 0 002 2c2 .5 9 .5 9 .5s7 0 9-.5a3 3 0 002-2 31 31 0 000-10zM10 15.5v-7l6 3.5z',facebook:'M22 12a10 10 0 10-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0022 12z',instagram:'M12 7a5 5 0 100 10 5 5 0 000-10zm0 8.2A3.2 3.2 0 1112 8.8a3.2 3.2 0 010 6.4zM17.3 5.5a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM7.5 2h9A5.5 5.5 0 0122 7.5v9a5.5 5.5 0 01-5.5 5.5h-9A5.5 5.5 0 012 16.5v-9A5.5 5.5 0 017.5 2zm0 1.8A3.7 3.7 0 003.8 7.5v9a3.7 3.7 0 003.7 3.7h9a3.7 3.7 0 003.7-3.7v-9a3.7 3.7 0 00-3.7-3.7z',x:'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',linkedin:'M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6c.6-1 2-1.9 3.9-1.9 4 0 4.8 2.6 4.8 6V21h-4v-5c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.700V21h-4z',whatsapp:'M20.52 3.48A11.86 11.86 0 0012.04 0C5.5 0 .2 5.3.2 11.84c0 2.09.55 4.13 1.59 5.93L0 24l6.4-1.68a11.83 11.83 0 005.64 1.44h.01c6.54 0 11.84-5.3 11.84-11.84 0-3.16-1.23-6.13-3.37-8.44zM12.05 21.77h-.01a9.9 9.9 0 01-5.04-1.38l-.36-.21-3.8 1 1.01-3.7-.24-.38a9.9 9.9 0 01-1.52-5.25c0-5.47 4.45-9.92 9.93-9.92 2.65 0 5.14 1.03 7.01 2.91a9.85 9.85 0 012.9 7.01c0 5.47-4.45 9.93-9.88 9.93zm5.44-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z'};
const NAMES={facebook:'Facebook',instagram:'Instagram',x:'X',linkedin:'LinkedIn',youtube:'YouTube'};
const sv=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[k]}"/></svg>`;
const links=Object.keys(NAMES).filter(k=>s[k]);
// contact bar: built from Admin > Header
const IC={phone:'<path d="M5 3h4l2 5-3 2a12 12 0 006 6l2-3 5 2v4a2 2 0 01-2 2A17 17 0 013 5a2 2 0 012-2z"/>',email:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',pin:'<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',link:'<path d="M7 17L17 7M9 7h8v8"/>'};
const auto=i=>i.url||(i.icon==='email'?'mailto:'+i.text:i.icon==='phone'?'tel:'+i.text.replace(/[^\d+]/g,''):'');
const soc=H.socials.filter(x=>x.url&&PATHS[x.net]);
if(H.bar&&(H.items.length||soc.length)){
  one('header').insertAdjacentHTML('afterbegin',`<div class="topbar"><div class="wrap2"><div class="ti">${H.items.map(i=>{const u=auto(i),t=u?'a':'span';return `<${t}${u?` href="${esc(u)}"`:''}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[i.icon]||IC.link}</svg>${esc(i.text)}</${t}>`}).join('')}</div><div class="ts">${soc.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" aria-label="${NAMES[x.net]}">${sv(x.net)}</a>`).join('')}</div></div></div>`);
  new ResizeObserver(e=>one('main').style.paddingTop=e[0].target.offsetHeight+'px').observe(one('.topbar'))}
// footer icons: only networks that have a link in the admin panel are shown
all('.soc').forEach(e=>{e.setAttribute('role','group');e.setAttribute('aria-label','Social media links');e.innerHTML=links.map(k=>`<a href="${esc(s[k])}" target="_blank" rel="me noopener noreferrer" aria-label="${NAMES[k]}" title="${NAMES[k]}">${sv(k)}</a>`).join('')});
const so=one('.socials'); if(so)so.innerHTML=links.map(k=>`<a class="sbtn" href="${esc(s[k])}" target="_blank" rel="me noopener noreferrer" aria-label="${NAMES[k]}">${sv(k)}${NAMES[k]}</a>`).join('');
// WhatsApp button (the number itself is never shown on the page)
let wn=String(s.whatsapp||'').replace(/\D/g,''); if(wn.startsWith('00'))wn=wn.slice(2); if(/^01\d{9}$/.test(wn))wn='880'+wn.slice(1);
const wa=one('.wa'); if(wa&&wn.length>=8){wa.innerHTML=`<a class="sbtn wabtn" href="https://wa.me/${wn}" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">${sv('whatsapp')}<span>WhatsApp</span></a>`;wa.hidden=false}
// search-engine data follows what you save in the admin panel
const ldEl=one('script[type="application/ld+json"]');
if(ldEl)try{const j=JSON.parse(ldEl.textContent),title=document.title,desc=(one('meta[name=description]')||{}).content||'',tp=String(s.topics||'').split(',').map(x=>x.trim()).filter(Boolean);
  for(const o of j['@graph']){
    if(o['@type']==='Person'){o.name=nm;if(s.job)o.jobTitle=s.job;if(s.bio)o.description=s.bio;if(tp.length)o.knowsAbout=tp;else delete o.knowsAbout;if(links.length)o.sameAs=links.map(k=>s[k]);else delete o.sameAs}
    else if(o['@type']==='Organization'){o.name=nm;if(links.length)o.sameAs=links.map(k=>s[k]);else delete o.sameAs}
    else if(o['@type']==='WebSite'){o.name=nm;if(s.job)o.description=s.job+' portfolio'}
    else if(/Page$/.test(o['@type'])){o.name=title;o.description=desc}
  }
  ldEl.textContent=JSON.stringify(j)}catch{}
}finally{
  unhide();
  for(const f of ['main',{portfolio:'portfolio',about:'about',contact:'contact'}[page]].filter(Boolean)){const e=document.createElement('script');e.src=`js/${f}.js`;e.async=false;document.body.append(e)}
}
})();
