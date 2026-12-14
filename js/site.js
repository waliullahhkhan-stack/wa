(async()=>{
const page=document.currentScript.dataset.page, {esc,theme,load}=Store;
const all=s=>document.querySelectorAll(s), one=s=>document.querySelector(s);
try{
const c=await load().catch(()=>structuredClone(DEFAULTS)), s=c.settings, edit=c.text[page]||{};
theme(s.theme);
// edited page text
const val=v=>edit[v.trim()];
const walk=document.createTreeWalker(one('main'),NodeFilter.SHOW_TEXT);
for(let n;n=walk.nextNode();) if(!n.parentElement.closest('svg,option,.sgrid,.awards,.pgrid,.work')&&val(n.data)!==undefined) n.data=n.data.replace(n.data.trim(),()=>val(n.data));
if(val(document.title)!==undefined)document.title=val(document.title);
const m=one('meta[name=description]'); if(val(m.content)!==undefined)m.content=val(m.content);
for(const a of ['data-to','data-level'])all('['+a+']').forEach(e=>{const v=val(e.getAttribute(a));if(v!==undefined)e.setAttribute(a,v)});
// lists
const art=p=>`<div class="art" style="${esc(p.style||'background:linear-gradient(135deg,var(--orange),var(--blue))')}">${p.image?`<img src="${esc(p.image)}" alt="${esc(p.title)}">`:''}</div>`;
const ico=i=>`<div class="ico">${i.image?`<img src="${esc(i.image)}" alt="${esc(i.title)}">`:i.icon||'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg>'}</div>`;
const play='<span class="play"><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M7 4l13 8-13 8z"/></svg></span>';
const cats={yt:'YouTube Long Form',sf:'Short-Form Reels',cg:'Color Grading & Sound Design'};
const fill=(sel,list,f)=>{const e=one(sel);if(e)e.innerHTML=list.map(f).join('')};
fill('.sgrid',c.services,v=>`<article class="scard rv">${ico(v)}<h3>${esc(v.title)}</h3><p>${esc(v.desc)}</p><div class="tags">${(v.tags||'').split(',').filter(t=>t.trim()).map(t=>`<span>${esc(t.trim())}</span>`).join('')}</div><div class="price"><div><small>Starting at</small><strong>${esc(v.price)}<em>${esc(v.unit)}</em></strong></div><a class="btn ghost" href="contact.html">Get a quote</a></div></article>`);
fill('.awards',c.awards,v=>`<article class="acard rv">${ico(v)}<div><div class="ahead"><h3>${esc(v.title)}</h3>${v.year?`<span class="year">${esc(v.year)}</span>`:''}</div><p class="by">${esc(v.by)}</p><p class="why">${esc(v.why)}</p></div></article>`);
fill('.pgrid',c.projects,v=>`<div class="pcard rv" data-cat="${esc(v.cat)}"><button class="pc" aria-haspopup="dialog"><div class="th">${art(v)}${play}</div><div class="body"><span class="chip">${esc(cats[v.cat])}</span><h3>${esc(v.title)}</h3><p>${esc(v.desc)}</p></div></button></div>`);
fill('.work',c.featured,v=>`<a class="thumb rv" href="portfolio.html" aria-label="${esc(v.title)}">${art(v)}${play}<div class="cap"><b>${esc(v.title)}</b><small>${esc(v.desc)}</small></div></a>`);
one('.lb .note')?.remove();
// photos, contact details, social links
const photo=s[page==='index'?'photo_home':'photo_about'];
if(photo)all('.frame img').forEach(i=>{i.src=photo;i.alt='Portrait photo'});
all('a[href^="mailto:"]').forEach(a=>{a.href='mailto:'+s.email;const b=a.querySelector('b');if(b)b.textContent=s.email});
const form=one('#cform'); if(form){form.dataset.mail=s.email;form.type.innerHTML='<option value="" selected disabled>Choose one</option>'+c.services.map(v=>`<option>${esc(v.title)}</option>`).join('')+'<option>Something else</option>'}
const wa=one('div.crow b'); if(wa&&s.whatsapp)wa.innerHTML=`<a href="https://wa.me/${s.whatsapp.replace(/\D/g,'')}">${esc(s.whatsapp)}</a>`;
const nets={youtube:'YouTube',instagram:'Instagram',linkedin:'LinkedIn'};
for(const k in nets)all(`.soc a[aria-label=${nets[k]}]`).forEach(a=>s[k]?a.href=s[k]:a.remove());
const so=one('.socials'); if(so)so.innerHTML=Object.keys(nets).filter(k=>s[k]).map(k=>`<a class="sbtn" href="${esc(s[k])}">${nets[k]}</a>`).join('');
}finally{
  one('#hide')?.remove();
  for(const f of ['main',{portfolio:'portfolio',about:'about',contact:'contact'}[page]].filter(Boolean)){const e=document.createElement('script');e.src=`js/${f}.js`;e.async=false;document.body.append(e)}
}
})();
