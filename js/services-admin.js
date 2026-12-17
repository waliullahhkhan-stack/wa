// Admin > Services: add, edit, order, publish and delete services
(()=>{
const {esc,ICONS}=Store;
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const sorted=c=>[...c.services].sort((a,b)=>(+a.order||999)-(+b.order||999));
const txt=(n,l,v,area,extra='')=>`<label class="fld"><span>${l}</span>${area?`<textarea data-f="${n}" ${extra}>${esc(v)}</textarea>`:`<input data-f="${n}" value="${esc(v)}" ${extra}>`}</label>`;
const icons=(n,cur)=>`<label class="fld"><span>Icon</span><select data-f="${n}"><option value="">${cur?'Keep current icon':'No icon'}</option>${Object.keys(ICONS).map(k=>`<option value="${k}"${ICONS[k]===cur?' selected':''}>${k}</option>`).join('')}</select></label>`;
const img=(n,cur,l='Image')=>`<div class="imgf" data-img="${n}"><label class="fld"><span>${l}</span>${cur?`<img src="${esc(cur)}" alt="">`:''}<input type="file" accept="image/*"></label>${cur?'<label><input type="checkbox"> Remove image</label>':''}</div>`;
const KINDS={items:['What’s included in this service?','feature'],reasons:['Why choose me?','reason'],packages:['Packages','package']};
const row=(k,r={})=>`<div class="fpanel rowbox" data-row="${k}">${txt('title',k==='packages'?'Package name':k==='items'?'Feature or task title':'Heading',r.title||'')}${k==='packages'?txt('price','Price',r.price||'')+txt('desc','What is in it (one per line)',r.desc||'',1):txt('desc','Short description',r.desc||'',1)+icons('icon',r.icon)+img('image',r.image)}
<button type="button" class="btn ghost" data-svc="rowup">↑ Up</button><button type="button" class="btn ghost" data-svc="rowdown">↓ Down</button><button type="button" class="btn ghost" data-svc="rowdel">Remove</button></div>`;
const group=(k,v)=>`<h3>${KINDS[k][0]}</h3><div data-list="${k}">${(v[k]||[]).map(r=>row(k,r)).join('')}</div><button type="button" class="btn ghost" data-svc="rowadd" data-k="${k}">+ Add ${KINDS[k][1]}</button>`;
const list=c=>`<h2>Services</h2><p class="mission">Published services appear in the Services menu in this order. Each one has its own page.</p><button class="btn" data-go="services:new">+ Add new service</button>
${sorted(c).map(s=>`<div class="fpanel" data-id="${esc(s.id||slug(s.title))}"><h3>${esc(s.title)}</h3><p>/services/${esc(s.slug||slug(s.title))} · ${s.off?'Unpublished':'Published'}</p>
<button class="btn ghost" data-go="services:${esc(s.id||slug(s.title))}">Edit</button><button class="btn ghost" data-svc="up">↑ Move up</button><button class="btn ghost" data-svc="down">↓ Move down</button><button class="btn ghost" data-svc="toggle">${s.off?'Publish':'Unpublish'}</button><button class="btn ghost" data-svc="delete">Delete</button></div>`).join('')}`;
const idOf=s=>s.id||slug(s.title);
const editor=(c,id)=>{const raw=c.services.find(s=>idOf(s)===id), v=fullService(raw||{heroBtn:'Hire me',ctaBtn:'Get started',ctaUrl:'/contact',whyTitle:'Why choose me?',off:true});
  const f=(n,l,area,x)=>txt(n,l,v[n]??'',area,x);
  return `<button class="btn ghost" data-go="services">All services</button><h2>${raw?'Edit service':'New service'}</h2><form data-do="service" data-id="${raw?esc(id):''}" novalidate>
<div class="fpanel" data-main><h3>Basics</h3>${f('title','Service name (shown in the menu) *')}${f('slug','URL slug (empty = made from the name)')}${f('heading','Page headline, H1 (empty = service name)')}${f('desc','Short description *',1)}
<p><label><input type="checkbox" data-f="published"${v.off?'':' checked'}> Published</label></p>${icons('icon',v.icon)}${img('image',v.image||v.banner,'Hero image')}${f('heroBtn','Hero button text')}
<h3>Service details</h3>${f('details','What the service does',1)}${f('helps','How it helps clients and businesses',1)}
<h3>Pricing</h3>${f('price','Starting price, e.g. $150 (empty = hidden)')}${f('unit','Price unit, e.g. per project')}${f('priceDesc','Pricing description',1)}
<h3>Call to action</h3>${f('ctaTitle','Heading')}${f('ctaText','Text',1)}${f('ctaBtn','Button text')}${f('ctaUrl','Button link (used by both buttons)')}
<h3>Search engines (SEO)</h3>${f('seoTitle','SEO title (about 60 characters)',0,'data-count="60"')}${f('seoDesc','Meta description (about 160 characters)',1,'data-count="160"')}
<h3>Why choose me heading</h3>${f('whyTitle','Heading')}</div>
${group('items',v)}${group('reasons',v)}${group('packages',v)}
<p class="mission" role="status" data-err></p><button class="btn">Save service</button></form>`};
const get=(box,n)=>box.querySelector(`[data-f="${n}"]`)?.value.trim()??'';
const picture=async(box,old)=>{const w=box.querySelector(':scope>[data-img]');if(!w)return old||'';const file=w.querySelector('input[type=file]').files[0];
  if(file){if(!file.type.startsWith('image/'))throw new Error('choose an image file.');return Store.upload(file)}return w.querySelector('input[type=checkbox]')?.checked?'':old||''};
async function collect(form,c){
  const m=form.querySelector('[data-main]'), id=form.dataset.id, old=c.services.find(s=>idOf(s)===id);
  const title=get(m,'title'), s=slug(get(m,'slug')||title), url=get(m,'ctaUrl')||'/contact';
  if(!title)throw new Error('enter a service name.');
  if(!get(m,'desc'))throw new Error('enter a short description.');
  if(!s)throw new Error('enter a URL slug using English letters or numbers.');
  if(c.services.some(x=>x!==old&&(x.slug||slug(x.title))===s))throw new Error('another service already uses the URL /services/'+s+'.');
  if(/^\s*(javascript|data|vbscript):/i.test(url))throw new Error('the button link must be a page or web address.');
  const item={...old,id:old?idOf(old):s+'-'+Date.now().toString(36),title,slug:s,order:old?.order??c.services.length+1,off:!m.querySelector('[data-f=published]').checked};
  for(const k of ['heading','desc','heroBtn','details','helps','price','unit','priceDesc','ctaTitle','ctaText','ctaBtn','seoTitle','seoDesc','whyTitle'])item[k]=get(m,k);
  item.ctaUrl=url; item.icon=ICONS[get(m,'icon')]||old?.icon||'';
  item.image=await picture(m,old?.image||old?.banner); item.banner='';
  const before=old?fullService(old):{};
  for(const k in KINDS){const out=[];
    for(const box of form.querySelectorAll(`[data-row="${k}"]`)){
      const i=box.dataset.i, prev=(before[k]||[])[i]||{}, t=get(box,'title'), d=get(box,'desc');
      if(!t){if(d)throw new Error('every '+KINDS[k][1]+' needs a title.');continue}
      out.push(k==='packages'?{title:t,price:get(box,'price'),desc:d}:{title:t,desc:d,icon:ICONS[get(box,'icon')]||prev.icon||'',image:await picture(box,prev.image)});
    }
    item[k]=out}
  delete item.activities;delete item.benefits;delete item.intro;delete item.whyText;
  return old?c.services.map(x=>x===old?item:x):[...c.services,item];
}
// after drawing: remember each row's original position and show character counts
function mount(root){
  for(const k in KINDS)root.querySelectorAll(`[data-row="${k}"]`).forEach((r,i)=>r.dataset.i=i);
  root.querySelectorAll('[data-count]').forEach(x=>{const s=x.closest('label').querySelector('span'),t=s.textContent,up=()=>s.textContent=`${t}: ${x.value.length}/${x.dataset.count}`;x.addEventListener('input',up);up()});
}
// buttons; returns the new services list when something must be saved
function click(b,c){
  const a=b.dataset.svc;
  if(a==='rowadd'){b.previousElementSibling.insertAdjacentHTML('beforeend',row(b.dataset.k));return}
  if(a.startsWith('row')){const r=b.closest('[data-row]');
    if(a==='rowdel'){if(confirm('Remove this item? It is deleted when you save the service.'))r.remove()}
    else if(a==='rowup')r.previousElementSibling?.before(r);else r.nextElementSibling?.after(r);
    return}
  const id=b.closest('[data-id]').dataset.id, all=sorted(c).map(s=>({...s})), i=all.findIndex(s=>idOf(s)===id);
  if(i<0)return;
  if(a==='delete'){if(!confirm(`Delete “${all[i].title}” and its page? This cannot be undone.`))return;all.splice(i,1)}
  if(a==='toggle')all[i].off=!all[i].off;
  if(a==='up'&&i>0)[all[i-1],all[i]]=[all[i],all[i-1]];
  if(a==='down'&&i<all.length-1)[all[i+1],all[i]]=[all[i],all[i+1]];
  all.forEach((s,n)=>s.order=n+1);
  return all;
}
window.SvcAdmin={view:(c,id)=>id?editor(c,id):list(c),collect,click,mount};
})();
