(()=>{
const {url,key}=CONFIG, live=!!(url&&key), ADMIN='admin@portfolio.example', S=sessionStorage;
const THEMES={charcoal:['Charcoal Orange','#16171a','#1e2024','#2c2e34','#f3f0ea','#9b9da5','#ff6a1a','#2f8bff'],
midnight:['Midnight Blue','#0b1022','#131a33','#253056','#eef2ff','#99a3c4','#4f8cff','#22d3ee'],
slate:['Slate Purple','#17151f','#211e2d','#353047','#f4f1fb','#a7a0bb','#a78bfa','#f472b6'],
emerald:['Emerald Dark','#0d1613','#14211c','#24382f','#ecf7f1','#93aba0','#34d399','#fbbf24']};
const theme=k=>['bg','panel','line','text','muted','orange','blue'].forEach((n,i)=>document.documentElement.style.setProperty('--'+n,(THEMES[k]||THEMES.charcoal)[i+1]));
const svg=p=>'<svg viewBox="0 0 24 24">'+p+'</svg>';
const ICONS={pin:svg('<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),chart:svg('<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>'),motion:svg('<path d="M5 19L19 5M9 5h10v10"/><circle cx="6" cy="6" r="2"/>'),phone:svg('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),trophy:svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>'),star:svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),mic:svg('<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M9 21h6"/>'),search:svg('<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>'),pen:svg('<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>'),chat:svg('<path d="M21 12a8 8 0 01-11.8 7L4 20l1.1-4.9A8 8 0 1121 12z"/>')};
const token=()=>S.getItem('token');
const keep=j=>{S.setItem('token',j.access_token);S.setItem('refresh',j.refresh_token||'');S.setItem('exp',Date.now()+(j.expires_in-60)*1000)};
async function refresh(){
  const r=await fetch(url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:S.getItem('refresh')})});
  if(!r.ok)throw new Error('Your session ended. Log in again.');
  keep(await r.json());
}
async function api(path,o={}){
  const {timeout=15000,...opt}=o, authed=token()&&token()!=='demo';
  if(authed&&Date.now()>+S.getItem('exp'))await refresh();
  const h={apikey:key,...opt.headers}; if(authed)h.Authorization='Bearer '+token();
  const ac=new AbortController(), tm=setTimeout(()=>ac.abort(),timeout); let r;
  try{r=await fetch(url+path,{...opt,headers:h,cache:'no-store',signal:ac.signal})}
  catch(e){throw new Error(e.name==='AbortError'?'The server took too long to answer.':'Could not reach the server. Check your internet.')}
  finally{clearTimeout(tm)}
  if(!r.ok){const e=await r.json().catch(()=>({}));throw new Error(e.msg||e.message||e.error_description||'Request failed ('+r.status+'). Log in again.')}
  return r.status===204||r.status===201?null:r.json();
}
// saved data may be older than this version of the site: fill any missing parts from the defaults
// old page addresses (about.html, index.html ...) become the clean ones, also in content saved earlier
const cleanUrl=u=>{const m=String(u||'').trim().match(/^(?:(?:https?:\/\/(?:www\.)?waliullahkhan\.cv)?\/|\.\/)?(index|home|portfolio|services|about|awards|contact)(?:\.html)?\/?([?#].*)?$/i);
  if(!m)return u; const p=m[1].toLowerCase(); return '/'+(p==='index'||p==='home'?'':p)+(m[2]||'')};
const tidy=d=>{const fix=(o,k)=>{if(o&&o[k])o[k]=cleanUrl(o[k])}, h=d.header;
  if(h){fix(h,'btnUrl');for(const k of ['nav','items','socials'])(h[k]||[]).forEach(x=>fix(x,'url'))}
  (d.services||[]).forEach(x=>fix(x,'ctaUrl'));return d};
// Content saved by the previous version of the site is replaced with the new defaults; other saved content is kept.
const STALE=/video|youtube|\breels?\b|footage|colou?r grad|sound design|channel management|vlog|podcast|documentary|\bfilm|editor|editing|cinematic|tiktok|sample client/i;
const stale=v=>STALE.test(JSON.stringify(v??''));
const merge=d=>{const b=structuredClone(DEFAULTS);if(!d)return b;
  d=tidy(structuredClone(d));
  if(!d.svc2)d={...d,services:migrateServices(d.services),svc2:true};d.services=addNewServices(d);
  const m={...b,...d,settings:{...b.settings,...d.settings},text:{...d.text},seo:{...d.seo}};
  if(d.v)return m; // saved by this version: never overwrite
  for(const k of ['services','highlights','awards','testimonials','timeline','skills'])if(stale(m[k]))m[k]=b[k];
  for(const k of ['projects','featured','categories'])if(stale(m[k])){const own=m[k].filter(x=>!stale(x)&&!b[k].some(y=>y.title===x.title&&y.name===x.name));m[k]=[...b[k],...own]}
  if((m.brands||[]).some(x=>['Northbeam','Lumen Studio','Aurora Media','Pulse Fit'].includes(x.name)))m.brands=b.brands;
  for(const k of ['job','bio','topics'])if(stale(m.settings[k])||m.settings[k]===(d.settings||{})[k]&&/^(SEO Expert|Waliullah Khan is an SEO Expert|SEO, Technical SEO, Local)/.test(m.settings[k]))m.settings[k]=b.settings[k];
  for(const k of ['text','seo'])for(const p in m[k])if(stale(m[k][p]))delete m[k][p];
  return m};
const cached=()=>{try{const d=JSON.parse(localStorage.getItem('site_cache'));return d?merge(d):null}catch{return null}};
async function load(){
  let d;
  if(live){const rows=await api('/rest/v1/site?id=eq.1&select=data',{timeout:6000});d=rows[0]&&rows[0].data;try{localStorage.setItem('site_cache',JSON.stringify(d||null))}catch{}}
  else d=JSON.parse(localStorage.getItem('site')||'null');
  return merge(d);
}
async function save(d){
  d.v=2;d.dm=true;
  if(!live)return localStorage.setItem('site',JSON.stringify(d));
  await api('/rest/v1/site',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},body:JSON.stringify({id:1,data:d})});
  try{localStorage.setItem('site_cache',JSON.stringify(d))}catch{}
}
async function login(user,pass){
  if(!live){if(user!=='admin'||pass!==(localStorage.getItem('pass')||'Admin@123'))throw new Error('Wrong username or password.');return S.setItem('token','demo')}
  keep(await api('/auth/v1/token?grant_type=password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:user==='admin'?ADMIN:user,password:pass})}));
}
async function password(p){
  if(!live)return localStorage.setItem('pass',p);
  await api('/auth/v1/user',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:p})});
}
// shrinks the picture, then stores it online (live) or in this browser (test mode)
async function upload(file){
  const img=await createImageBitmap(file), k=Math.min(1,(live?1600:900)/Math.max(img.width,img.height)), c=document.createElement('canvas');
  c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  if(!live)return c.toDataURL('image/webp',.8);
  const blob=await new Promise(r=>c.toBlob(r,'image/webp',.85)), name=Date.now()+'.webp';
  await api('/storage/v1/object/media/'+name,{method:'POST',headers:{'Content-Type':blob.type},body:blob,timeout:60000});
  return url+'/storage/v1/object/public/media/'+name;
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const NETS=['facebook','linkedin','youtube','instagram','x'];
// header settings: saved values, or a starting point built from what the site already shows
const header=c=>{if(c.header)return c.header;const s=c.settings,g=c.text.global||{};
  return {bar:true,logo:g['Waliullah Khan']??'Waliullah Khan',logoImg:'',btnText:'',btnUrl:'/contact',colors:{},
  nav:['Home|/','Portfolio|/portfolio','Services|/services','About|/about','Awards|/awards','Contact|/contact'].map(x=>{const [a,url]=x.split('|');return {label:g[a]??a,url}}),
  items:[['phone',s.phone],['email',s.email],['pin',s.address]].filter(x=>x[1]&&!/example/.test(x[1])).map(([icon,text])=>({icon,text,url:''})),
  socials:NETS.filter(k=>s[k]).map(k=>({net:k,url:s[k]}))}};
window.Store={header,NETS,live,THEMES,ICONS,theme,load,cached,save,login,password,upload,esc,token};
})();
