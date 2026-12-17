(()=>{
const {esc,theme,THEMES,ICONS}=Store, app=document.getElementById('app');
const PAGES={index:'Home',portfolio:'Portfolio',about:'About',awards:'Awards',contact:'Contact'};
// every list on the website: title, the field that must be filled, the fields, and whether it has an icon / image
const LISTS={
projects:{t:'Portfolio projects',k:'title',f:[['title','Title'],['cat','Category','cat'],['svc','Show on service page','svc'],['desc','Description','area']],img:1,hint:'Add as many projects as you like. Choose the category for each one. Add or rename categories in "Portfolio categories".'},
categories:{t:'Portfolio categories',k:'name',f:[['name','Category name']],hint:'These are the filter tabs on the Portfolio page (for example SEO or Graphic Design). A category can only be deleted when no project uses it.'},
featured:{t:'Home featured work',k:'title',f:[['title','Title'],['desc','Small label']],img:1},
highlights:{t:'Home "What I do" cards',k:'title',f:[['title','Title'],['desc','Description','area']],icon:1},
awards:{t:'Awards and achievements',k:'title',f:[['title','Title'],['year','Year'],['by','Awarded by (full line)'],['why','Description','area']],icon:1,img:1},
testimonials:{t:'Client testimonials',k:'quote',f:[['quote','What the client said','area'],['name','Client name'],['role','Role or company']]},
timeline:{t:'About page milestones',k:'title',f:[['title','Milestone'],['desc','Description','area']]},
skills:{t:'About page skills',k:'name',f:[['name','Skill'],['level','Level (0 to 100)','num']]},
brands:{t:'Brand names (sliding row on Home)',k:'name',f:[['name','Brand name']]}};
const CONTACT={email:'Contact email',whatsapp:'WhatsApp number with country code, e.g. 8801712345678 (shown only as a WhatsApp button, the number is never displayed)',};
const SEO={job:'Your job title for Google, e.g. SEO Expert and Graphic Designer',bio:'Short bio for Google (1 or 2 sentences)',topics:'Topics you are an expert in (separate with commas), e.g. SEO, Technical SEO, Logo design, Branding'};
const label=(id,i,v)=>id==='global'?'Text: '+v:i===0?'SEO title (best under 60 characters)':i===1?'SEO meta description (best under 160 characters)':i===2?'Main heading (H1)':id==='index'&&i===3?'Role shown under the name (also part of the H1)':'Text: '+(v.length>50?v.slice(0,50)+'…':v);
let c, view='home', note='';
const isSeo=(id,i)=>id!=='global'&&i<2;
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'category';
const field=(n,l,v,type='text')=>`<label class="fld"><span>${esc(l)}</span>${type==='area'||String(v).length>70?`<textarea name="${n}">${esc(v)}</textarea>`:`<input type="${type==='num'?'number':type==='password'?'password':'text'}" name="${n}" value="${esc(v)}"${type==='num'?' min="0" max="100"':''}>`}</label>`;
const image=(n,cur)=>`<label class="fld"><span>Image</span>${cur?`<img src="${esc(cur)}" alt="">`:''}<input type="file" name="${n}" accept="image/*"></label>${cur?`<p><label><input type="checkbox" name="rm_${n}"> Remove image</label></p>`:''}`;
const tile=(v,l)=>`<button class="card" data-go="${v}">${l}</button>`;
const card=(kind,item,i)=>{const L=LISTS[kind];return `<div class="fpanel">${item?'':'<h3>Add new (leave the first field empty to skip)</h3>'}${L.f.map(([f,l,ty])=>ty==='check'?`<p><label><input type="checkbox" name="${f}${i}"${item?.[f]?' checked':''}> ${l}</label></p>`:ty==='svc'?`<label class="fld"><span>${l}</span><select name="svc${i}"><option value="">None</option>${c.services.map(o=>`<option value="${esc(o.id||slug(o.title))}"${item?.svc===(o.id||slug(o.title))?' selected':''}>${esc(o.title)}</option>`).join('')}</select></label>`:ty==='cat'?`<label class="fld"><span>${l}</span><select name="cat${i}">${c.categories.map(o=>`<option value="${esc(o.id)}"${item?.cat===o.id?' selected':''}>${esc(o.name)}</option>`).join('')}</select></label>`:field(f+i,l,item?.[f]??'',ty)).join('')}${L.icon?`<label class="fld"><span>Icon</span><select name="icon${i}"><option value="">${item?'Keep current icon':'Standard icon'}</option>${Object.keys(ICONS).map(k=>`<option value="${k}">${k}</option>`).join('')}</select></label>`:''}${L.img?image('img'+i,item?.image):''}<label><input type="checkbox" name="top${i}"> Show this item first</label>${item?`<br><label><input type="checkbox" name="del${i}"> Delete this item</label>`:''}</div>`};
const COLORS={'bar-bg':'Contact bar background','bar-text':'Contact bar text','h-bg':'Main header background','h-text':'Main header text','h-accent':'Accent (icons, active link)'};
const sel=(n,v,o)=>`<select name="${n}">${o.map(x=>`<option${x===v?' selected':''}>${x}</option>`).join('')}</select>`;
const inp=(n,v,p)=>`<input name="${n}" value="${esc(v||'')}" placeholder="${p}" aria-label="${p}">`;
const ROWS={nav:['Menu links',r=>inp('nl',r.label,'Text')+inp('nu',r.url,'Link, e.g. /about')],
items:['Contact details',r=>sel('ci',r.icon,['phone','email','pin','clock','link'])+inp('ct',r.text,'Text')+inp('cu',r.url,'Link (optional)')],
socials:['Social media links',r=>sel('sn',r.net,Store.NETS)+inp('su',r.url,'Full link')]};
const row=(k,r={})=>`<div class="hrow">${ROWS[k][1](r)}<button type="button" data-up>↑</button><button type="button" data-rm>Remove</button></div>`;
const headerForm=h=>`<h2>Header</h2><form data-do="save"><div class="fpanel"><p><label><input type="checkbox" name="bar"${h.bar?' checked':''}> Show the contact bar</label></p>${field('logo','Logo text',h.logo)}${image('logoImg',h.logoImg)}${field('btnText','Header button text (empty = no button)',h.btnText)}${field('btnUrl','Header button link',h.btnUrl)}</div>${Object.entries(ROWS).map(([k,[t]])=>`<div class="fpanel"><h3>${t}</h3><div>${h[k].map(r=>row(k,r)).join('')}</div><button type="button" data-addrow="${k}">+ Add</button></div>`).join('')}<div class="fpanel"><h3>Colors</h3><p>Tick a color to override your theme.</p>${Object.entries(COLORS).map(([k,l])=>`<p><label><input type="checkbox" name="on_${k}"${h.colors[k]?' checked':''}> ${l}</label> <input type="color" name="${k}" value="${h.colors[k]||'#16171a'}" aria-label="${l}"></p>`).join('')}</div><button class="btn">Save changes</button></form>`;
function draw(){
  theme(c?.settings.theme);
  if(!Store.token()||!c){app.innerHTML=`<h1>Admin login</h1><p role="status">${esc(note)}</p><form class="fpanel" data-do="login">${field('user','Username','')}${field('pass','Password','','password')}<button class="btn">Log in</button></form>`;return}
  const [kind,id]=view.split(':'); let body='';
  const wrap=(title,inner)=>`<h2>${title}</h2><form class="fpanel" data-do="save">${inner}<button class="btn">Save changes</button></form>`;
  if(kind==='home')body=`<h1>Dashboard</h1><p class="mission">Changing the website to SEO and Graphic Design? Go through the tiles below: <b>Page text</b> for every page, then open each list (projects, categories, awards, testimonials...) and press <b>Tick all Delete boxes</b>, fill in your own items and press Save changes. Do not forget <b>SEO profile for Google</b> and <b>Contact and social links</b>.</p><h2>Page text</h2><div class="tiles">${Object.entries(PAGES).map(([k,n])=>tile('text:'+k,n+' page')).join('')}</div><h2>Add, edit or delete</h2><div class="tiles">${tile('services','Services and service pages')}${Object.entries(LISTS).map(([k,l])=>tile(k,l.t)).join('')}</div><h2>Design and settings</h2><div class="tiles">${tile('header','Header (contact bar and menu)')}${tile('text:global','Footer text')}${tile('seo','SEO profile for Google')}${tile('photos','Profile photos')}${tile('contact','Contact email and WhatsApp')}${tile('theme','Color theme')}${tile('password','Change password')}</div>`;
  if(kind==='header')body=headerForm(Store.header(c));
  if(kind==='text')body=wrap(id==='global'?'Menu, logo and footer text':PAGES[id]+' page text',STRINGS[id].map((v,i)=>field('t'+i,label(id,i,v),isSeo(id,i)?(c.seo?.[id]?.[i?'description':'title']||v):c.text[id]?.[v]??v)).join(''));
  if(kind==='seo')body=wrap('SEO profile for Google',Object.entries(SEO).map(([k,l])=>field(k,l,c.settings[k]||'',k==='job'?'text':'area')).join('')+'<p class="mission">Google reads this to understand who you are. It is also added to your pages as structured data (schema).</p>');
  if(LISTS[kind]){const L=LISTS[kind],items=c[kind];body=`<h2>${L.t}</h2><p class="mission">${L.hint||'Edit any item, tick Delete to remove it, or fill the empty card at the bottom to add a new one. Then press Save changes.'}</p>${kind==='projects'?'<button class="btn ghost" data-go="categories">Portfolio categories</button>':''}<form data-do="save"><input type="hidden" name="count" value="${items.length+1}">${items.map((it,i)=>card(kind,it,i)).join('')}${card(kind,null,items.length)}<button type="button" class="btn ghost" data-more="${kind}">+ Add another</button><button type="button" class="btn ghost" data-delall>Tick all &quot;Delete&quot; boxes</button><button class="btn">Save changes</button></form>`}
  if(kind==='photos')body=wrap('Profile photos','<h3>Home page</h3>'+image('photo_home',c.settings.photo_home)+'<h3>About page</h3>'+image('photo_about',c.settings.photo_about));
  if(kind==='contact')body=wrap('Contact and social links',Object.entries(CONTACT).map(([k,l])=>field(k,l,c.settings[k])).join('')+field('budgets','Budget ranges in the contact form (one per line)',c.settings.budgets||'','area'));
  if(kind==='theme')body=`<h2>Color theme</h2><div class="tiles">${Object.entries(THEMES).map(([k,t])=>`<button class="card" data-theme-pick="${k}" style="background:${t[1]};color:${t[4]}"><b style="color:${t[6]}">●</b> <b style="color:${t[7]}">●</b><br>${t[0]}${c.settings.theme===k?' ✓':''}</button>`).join('')}</div>`;
  if(kind==='password')body=`<h2>Change password</h2><form class="fpanel" data-do="password">${field('new','New password (10+ characters)','','password')}${field('again','Repeat new password','','password')}<button class="btn">Change password</button></form>`;
  if(kind==='services')body=SvcAdmin.view(c,id);
  app.innerHTML=`<button class="btn ghost" data-go="home">Dashboard</button><a class="btn ghost" href="/" target="_blank">View website</a><button class="btn ghost" data-out>Log out</button>${Store.live?'':'<p class="mission">TEST MODE: changes are saved only in this browser. Visitors cannot see them until you connect Supabase (see SETUP.txt).</p>'}<p class="mission">Change the default password before going live.</p><p class="mission" role="status">${esc(note)}</p>${body}`;
  if(kind==='services')SvcAdmin.mount(app);
}
async function run(job){try{await job()}catch(e){
  if(/log in again/i.test(e.message)){sessionStorage.clear();c=null;note='Your session ended. Please log in again, then repeat the change.'}
  else note=e.name==='QuotaExceededError'?'Not saved: browser storage is full. Use fewer images in test mode.':'Not saved: '+e.message}
  draw()}
const commit=async next=>{await Store.save(next);c=next;note='Saved. Your website is updated.'};
app.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.svc){e.preventDefault();const next=SvcAdmin.click(b,c);if(next)run(()=>commit({...c,services:next}));return}
  if('delall' in b.dataset){const bx=[...b.form.querySelectorAll('input[name^="del"]')],on=bx.some(x=>!x.checked);bx.forEach(x=>x.checked=on);return}
  if(b.dataset.more){const f=b.form,n=+f.elements.count.value;b.insertAdjacentHTML('beforebegin',card(b.dataset.more,null,n));f.elements.count.value=n+1;return}
  if(b.dataset.addrow){b.previousElementSibling.insertAdjacentHTML('beforeend',row(b.dataset.addrow));return}
  if('rm' in b.dataset){b.parentElement.remove();return}
  if('up' in b.dataset){const r=b.parentElement;r.previousElementSibling?.before(r);return}
  if(b.dataset.go){view=b.dataset.go;note='';draw()}
  if('out' in b.dataset){sessionStorage.clear();note='';draw()}
  if(b.dataset.themePick)run(()=>commit({...c,settings:{...c.settings,theme:b.dataset.themePick}}))};
app.onsubmit=e=>{e.preventDefault();const f=e.target;
  if(f.dataset.do==='service'){const btn=f.querySelector('button:not([type])'),err=f.querySelector('[data-err]');btn.disabled=true;err.textContent='Saving…';
    // errors are shown in place so that nothing you typed is lost
    (async()=>{try{const services=await SvcAdmin.collect(f,c);await commit({...c,services});view='services';draw();scrollTo(0,0)}catch(x){err.textContent='Not saved: '+x.message;btn.disabled=false}})();return}
  const d=new FormData(f),g=n=>String(d.get(n)??'').trim();
  run(async()=>{
    if(f.dataset.do==='login'){await Store.login(g('user'),d.get('pass'));c=await Store.load();note='';return}
    if(f.dataset.do==='password'){if(g('new').length<10||g('new')!==g('again'))throw new Error('use 10+ characters, typed the same twice.');await Store.password(g('new'));note='Password changed.';return}
    f.querySelectorAll('button').forEach(x=>x.disabled=true);
    const n=structuredClone(c),[kind,id]=view.split(':');
    const pic=async(name,old)=>{const file=d.get(name);return file&&file.size?Store.upload(file):d.has('rm_'+name)?'':old||''};
    if(kind==='text'){n.text[id]={};n.seo={...n.seo};const sp={};
      STRINGS[id].forEach((v,i)=>{const x=g('t'+i);
        if(isSeo(id,i)){if(x&&x!==v)sp[i?'description':'title']=x}   // SEO title / meta description (empty = use the built-in one)
        else if(x!==v)n.text[id][v]=x});
      if(id!=='global'){if(Object.keys(sp).length)n.seo[id]=sp;else delete n.seo[id]}}
    if(LISTS[kind]){const L=LISTS[kind],first=[],rest=[];
      for(let i=0;i<+d.get('count');i++){const old=c[kind][i];if(d.has('del'+i)||(!old&&!g(L.k+i)))continue;
        const item={...old};
        for(const [k,,ty] of L.f)item[k]=ty==='check'?d.has(k+i):ty==='num'?Math.max(0,Math.min(100,+g(k+i)||0)):g(k+i);
        if(L.icon)item.icon=ICONS[g('icon'+i)]||item.icon||ICONS.star;
        if(L.img)item.image=await pic('img'+i,old?.image);
        if(kind==='categories')item.id=old?.id||slug(item.name)+'-'+Date.now().toString(36)+i;
        (d.has('top'+i)?first:rest).push(item)}
      n[kind]=[...first,...rest];
      if(kind==='categories'){const ids=new Set(n.categories.map(x=>x.id)),bad=c.projects.filter(p=>!ids.has(p.cat));if(bad.length)throw new Error('these projects still use a deleted category, change or delete them first: '+bad.map(p=>p.title).join(', '))}}
    if(kind==='header'){const all=k=>d.getAll(k).map(x=>x.trim()), link=u=>u&&!/^(https?:|mailto:|tel:)/i.test(u)&&/^www\.|\.com\//i.test(u)?'https://'+u:u;
      const zip=(keys,names)=>{const a=keys.map(all);return a[0].map((_,i)=>Object.fromEntries(names.map((m,j)=>[m,a[j][i]])))};
      n.header={bar:d.has('bar'),logo:g('logo'),logoImg:await pic('logoImg',c.header?.logoImg),btnText:g('btnText'),btnUrl:g('btnUrl')||'/contact',
        nav:zip(['nl','nu'],['label','url']).filter(x=>x.label&&x.url),items:zip(['ci','ct','cu'],['icon','text','url']).filter(x=>x.text).map(x=>({...x,url:link(x.url)})),
        socials:zip(['sn','su'],['net','url']).filter(x=>x.url).map(x=>({...x,url:link(x.url)})),colors:Object.fromEntries(Object.keys(COLORS).filter(k=>d.has('on_'+k)).map(k=>[k,g(k)]))}}
    if(kind==='photos')for(const k of ['photo_home','photo_about'])n.settings[k]=await pic(k,n.settings[k]);
    if(kind==='contact'){for(const k in CONTACT){let v=g(k);if(v&&['instagram','x'].includes(k)&&/^@?[\w.]+$/.test(v))v='https://'+(k==='x'?'x.com/':'instagram.com/')+v.replace(/^@/,'');if(v&&!['email','whatsapp','phone','address'].includes(k)&&!/^https?:\/\//i.test(v))v='https://'+v;n.settings[k]=v}n.settings.budgets=g('budgets')}
    if(kind==='seo')for(const k in SEO)n.settings[k]=g(k);
    await commit(n);
  })};
run(async()=>{if(Store.token())c=await Store.load()});
})();
