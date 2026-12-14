(()=>{
const {esc,theme,THEMES}=Store, app=document.getElementById('app');
const PAGES={index:'Home',portfolio:'Portfolio',services:'Services',about:'About',awards:'Awards',contact:'Contact'};
const LISTS={services:['Services and prices',{title:'Name',desc:'Description',tags:'Tags (comma separated)',price:'Price, e.g. $150',unit:'Price unit, e.g. per video'}],
awards:['Awards and achievements',{title:'Title',year:'Year',by:'Awarded by',why:'Description'}],
projects:['Portfolio projects',{title:'Title',cat:'Category',desc:'Description'}],
featured:['Home featured work',{title:'Title',desc:'Small label'}]};
const CONTACT={email:'Contact email',whatsapp:'WhatsApp number with country code',youtube:'YouTube link',instagram:'Instagram link',linkedin:'LinkedIn link'};
const CATS={yt:'YouTube Long Form',sf:'Short-Form Reels',cg:'Color Grading & Sound Design'};
let c, view='home', note='';
const field=(n,l,v,type='text')=>`<label class="fld"><span>${esc(l)}</span>${String(v).length>70||n==='desc'||n==='why'?`<textarea name="${n}">${esc(v)}</textarea>`:`<input type="${type}" name="${n}" value="${esc(v)}">`}</label>`;
const image=(n,cur)=>`<label class="fld"><span>Image</span>${cur?`<img src="${esc(cur)}" alt="">`:''}<input type="file" name="${n}" accept="image/*"></label>${cur?`<p><label><input type="checkbox" name="rm_${n}"> Remove image</label></p>`:''}`;
const tile=(v,l)=>`<button class="card" data-go="${v}">${l}</button>`;
function draw(){
  theme(c?.settings.theme);
  if(!Store.token()||!c){app.innerHTML=`<h1>Admin login</h1><p role="status">${esc(note)}</p><form class="fpanel" data-do="login">${field('user','Username','')}${field('pass','Password','','password')}<button class="btn">Log in</button></form>`;return}
  const [kind,id]=view.split(':'); let body='';
  const wrap=(title,inner)=>`<h2>${title}</h2><form class="fpanel" data-do="save">${inner}<button class="btn">Save changes</button></form>`;
  if(kind==='home')body=`<h1>Dashboard</h1><h2>Page text</h2><div class="tiles">${Object.entries(PAGES).map(([k,n])=>tile('text:'+k,n+' page')).join('')}</div><h2>Content and design</h2><div class="tiles">${Object.entries(LISTS).map(([k,l])=>tile(k,l[0])).join('')}${tile('photos','Profile photos')}${tile('contact','Contact and social links')}${tile('theme','Color theme')}${tile('password','Change password')}</div>`;
  if(kind==='text')body=wrap(PAGES[id]+' page text',STRINGS[id].map((v,i)=>field('t'+i,i===0?'SEO title':i===1?'SEO meta description':'Text',c.text[id]?.[v]??v)).join(''));
  if(LISTS[kind])body=`<h2>${LISTS[kind][0]}</h2><form data-do="save">${[...c[kind],null].map((item,i)=>`<div class="fpanel">${item?'':'<h3>Add new (leave the title empty to skip)</h3>'}${Object.entries(LISTS[kind][1]).map(([f,l])=>f==='cat'?`<label class="fld"><span>${l}</span><select name="cat${i}">${Object.entries(CATS).map(([o,n])=>`<option value="${o}"${item?.cat===o?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`:field(f,l,item?.[f]??'').replace(`name="${f}"`,`name="${f}${i}"`)).join('')}${image('img'+i,item?.image)}${item?`<label><input type="checkbox" name="del${i}"> Delete this item</label>`:''}</div>`).join('')}<button class="btn">Save changes</button></form>`;
  if(kind==='photos')body=wrap('Profile photos','<h3>Home page</h3>'+image('photo_home',c.settings.photo_home)+'<h3>About page</h3>'+image('photo_about',c.settings.photo_about));
  if(kind==='contact')body=wrap('Contact and social links',Object.entries(CONTACT).map(([k,l])=>field(k,l,c.settings[k])).join(''));
  if(kind==='theme')body=`<h2>Color theme</h2><div class="tiles">${Object.entries(THEMES).map(([k,t])=>`<button class="card" data-theme-pick="${k}" style="background:${t[1]};color:${t[4]}"><b style="color:${t[6]}">●</b> <b style="color:${t[7]}">●</b><br>${t[0]}${c.settings.theme===k?' ✓':''}</button>`).join('')}</div>`;
  if(kind==='password')body=`<h2>Change password</h2><form class="fpanel" data-do="password">${field('new','New password (10+ characters)','','password')}${field('again','Repeat new password','','password')}<button class="btn">Change password</button></form>`;
  app.innerHTML=`<button class="btn ghost" data-go="home">Dashboard</button><a class="btn ghost" href="index.html" target="_blank">View website</a><button class="btn ghost" data-out>Log out</button>${Store.live?'':'<p class="mission">TEST MODE: changes are saved only in this browser. Visitors cannot see them until you connect Supabase (see SETUP.txt).</p>'}<p class="mission">Change the default password before going live.</p><p class="mission" role="status">${esc(note)}</p>${body}`;
}
async function run(job){try{await job()}catch(e){note=e.name==='QuotaExceededError'?'Not saved: browser storage is full. Use fewer images in test mode.':'Not saved: '+e.message}draw()}
const commit=async next=>{await Store.save(next);c=next;note='Saved. Your website is updated.'};
app.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.go){view=b.dataset.go;note='';draw()}
  if('out' in b.dataset){sessionStorage.clear();note='';draw()}
  if(b.dataset.themePick)run(()=>commit({...c,settings:{...c.settings,theme:b.dataset.themePick}}))};
app.onsubmit=e=>{e.preventDefault();const f=e.target,d=new FormData(f),g=n=>String(d.get(n)??'').trim();
  run(async()=>{
    if(f.dataset.do==='login'){await Store.login(g('user'),d.get('pass'));c=await Store.load();note='';return}
    if(f.dataset.do==='password'){if(g('new').length<10||g('new')!==g('again'))throw new Error('use 10+ characters, typed the same twice.');await Store.password(g('new'));note='Password changed.';return}
    f.querySelector('button.btn').disabled=true;
    const n=structuredClone(c),[kind,id]=view.split(':');
    const pic=async(name,old)=>{const file=d.get(name);return file&&file.size?Store.upload(file):d.has('rm_'+name)?'':old||''};
    if(kind==='text'){n.text[id]={};STRINGS[id].forEach((v,i)=>{if(g('t'+i)!==v)n.text[id][v]=g('t'+i)})}
    if(LISTS[kind]){const out=[];for(let i=0;i<=c[kind].length;i++){const old=c[kind][i];if(d.has('del'+i)||(!old&&!g('title'+i)))continue;const item={...old};for(const k in LISTS[kind][1])item[k]=g(k+i);item.image=await pic('img'+i,old?.image);out.push(item)}n[kind]=out}
    if(kind==='photos')for(const k of ['photo_home','photo_about'])n.settings[k]=await pic(k,n.settings[k]);
    if(kind==='contact')for(const k in CONTACT){let v=g(k);if(v&&!['email','whatsapp'].includes(k)&&!/^https?:\/\//i.test(v))v='https://'+v;n.settings[k]=v}
    await commit(n);
  })};
run(async()=>{if(Store.token())c=await Store.load()});
})();
