// Draws one service page from the saved content (used by service.html)
window.serviceHTML=(v,c)=>{
const {esc}=Store;
const safe=u=>/^\s*(javascript|data|vbscript):/i.test(u||'')?'/contact':u||'/contact';
const para=t=>String(t||'').split(/\n+/).filter(x=>x.trim()).map(x=>`<p class="sdesc">${esc(x)}</p>`).join('');
const sec=(h,b,cls='')=>`<section class="ssec ${cls}"><div class="wrap"><h2 class="rv">${esc(h)}</h2>${b}</div></section>`;
const cards=list=>`<div class="cards">${list.map(x=>`<article class="card rv">${x.image?`<img class="cimg" src="${esc(x.image)}" alt="${esc(x.title)}" loading="lazy">`:x.icon||''}<h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p></article>`).join('')}</div>`;
const btn=(t,cls='')=>`<a class="btn ${cls}" href="${esc(safe(v.ctaUrl))}">${esc(t)}</a>`;
const pic=v.image||v.banner;
const pr=c.projects.filter(p=>p.svc&&p.svc===v.id);
const price=`${v.price?`<p class="bigprice"><small>Starting at</small> <strong>${esc(v.price)}</strong> ${esc(v.unit)}</p>`:''}${para(v.priceDesc)}${v.packages.length?`<div class="cards packs">${v.packages.map(p=>`<article class="card rv"><h3>${esc(p.title)}</h3>${p.price?`<strong class="pp">${esc(p.price)}</strong>`:''}<ul>${String(p.desc||'').split(/\n/).filter(x=>x.trim()).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></article>`).join('')}</div>`:''}`;
return `<section class="phead shero"><div class="wrap"><div><h1 class="rv">${esc(v.heading||v.title)}</h1><p class="sub rv">${esc(v.desc)}</p>${btn(v.heroBtn||'Hire me','rv')}</div>
<div class="svis rv">${pic?`<img src="${esc(pic)}" alt="${esc(v.title)}">`:`<div class="ico">${v.icon||''}</div>`}</div></div></section>`
+(v.details||v.helps?sec('About this service',para(v.details)+(v.helps?`<h3 class="shelp">How it helps your business</h3>${para(v.helps)}`:'')):'')
+(v.items.length?sec("What’s included in this service?",cards(v.items)):'')
+(v.reasons.length?sec(v.whyTitle||'Why choose me?',cards(v.reasons)):'')
+(v.price||v.priceDesc||v.packages.length?sec('Pricing and packages',price):'')
+(pr.length?sec('Related projects',`<div class="cards">${pr.map(p=>`<a class="card rv" href="/portfolio">${p.image?`<img class="cimg" src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy">`:''}<h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p></a>`).join('')}</div>`):'')
+`<section class="cta"><div class="wrap"><div class="box rv"><h2>${esc(v.ctaTitle||'Ready to start?')}</h2>${v.ctaText?`<p>${esc(v.ctaText)}</p>`:''}${btn(v.ctaBtn||'Get started')}</div></div></section>`;
};
window.serviceMeta=(v,c)=>{
const name=c.text.global?.['Waliullah Khan']??'Waliullah Khan', u='https://waliullahkhan.cv/services/'+v.slug;
const t=v.seoTitle||v.title+' | '+name, d=v.seoDesc||String(v.desc||'').slice(0,155);
return {t,d,u,ld:{'@context':'https://schema.org','@graph':[
 {'@type':'Service',name:v.title,description:d,url:u,areaServed:{'@type':'Country',name:'Bangladesh'},provider:{'@type':'Person','@id':'https://waliullahkhan.cv/#person',name,url:'https://waliullahkhan.cv/'}},
 {'@type':'BreadcrumbList',itemListElement:[['Home','/'],[v.title,'/services/'+v.slug]].map(([n,p],i)=>({'@type':'ListItem',position:i+1,name:n,item:'https://waliullahkhan.cv'+p}))}]}};
};
window.renderService=(v0,c,main)=>{
const v=fullService(v0), m=serviceMeta(v,c);
main.innerHTML=serviceHTML(v,c);
document.title=m.t;
const set=(tag,key,val,attr='content',keyName='name')=>{let x=document.head.querySelector(`${tag}[${keyName}="${key}"]`);if(!x){x=document.createElement(tag);x.setAttribute(keyName,key);document.head.append(x)}x.setAttribute(attr,val)};
set('meta','description',m.d);set('meta','twitter:title',m.t);set('meta','twitter:description',m.d);
set('meta','og:title',m.t,'content','property');set('meta','og:description',m.d,'content','property');set('meta','og:url',m.u,'content','property');
set('link','canonical',m.u,'href','rel');
let ld=document.getElementById('svc-ld');if(!ld){ld=document.createElement('script');ld.id='svc-ld';ld.type='application/ld+json';document.head.append(ld)}ld.textContent=JSON.stringify(m.ld);
};
