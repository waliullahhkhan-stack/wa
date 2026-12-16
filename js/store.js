(()=>{
const {url,key}=CONFIG, live=!!(url&&key), ADMIN='admin@portfolio.example', S=sessionStorage;
const THEMES={charcoal:['Charcoal Orange','#16171a','#1e2024','#2c2e34','#f3f0ea','#9b9da5','#ff6a1a','#2f8bff'],
midnight:['Midnight Blue','#0b1022','#131a33','#253056','#eef2ff','#99a3c4','#4f8cff','#22d3ee'],
slate:['Slate Purple','#17151f','#211e2d','#353047','#f4f1fb','#a7a0bb','#a78bfa','#f472b6'],
emerald:['Emerald Dark','#0d1613','#14211c','#24382f','#ecf7f1','#93aba0','#34d399','#fbbf24']};
const theme=k=>['bg','panel','line','text','muted','orange','blue'].forEach((n,i)=>document.documentElement.style.setProperty('--'+n,(THEMES[k]||THEMES.charcoal)[i+1]));
const svg=p=>'<svg viewBox="0 0 24 24">'+p+'</svg>';
const ICONS={film:svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5"/>'),cut:svg('<path d="M4 6h16M4 18h16M8 6v12M16 6v12M4 12h16"/>'),color:svg('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18" opacity=".5"/><circle cx="12" cy="12" r="3"/>'),channel:svg('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M10 8.5l5 2.5-5 2.5z"/>'),motion:svg('<path d="M5 19L19 5M9 5h10v10"/><circle cx="6" cy="6" r="2"/>'),reels:svg('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),trophy:svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>'),star:svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),mic:svg('<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M9 21h6"/>'),search:svg('<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>'),pen:svg('<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>'),chat:svg('<path d="M21 12a8 8 0 01-11.8 7L4 20l1.1-4.9A8 8 0 1121 12z"/>')};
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
// Old built-in Video Editor SEO profile. If the database still holds one of these exact old defaults, the new default is used instead (anything you typed yourself is never replaced).
const OLD_SEO={job:"Video Editor and Content Creator",bio:"Professional video editor with 5 years of experience turning raw footage into stories that hook.",topics:"Video editing, YouTube video editing, Short-form video editing, Color grading, Sound design, YouTube channel management"};
const merge=d=>{const b=structuredClone(DEFAULTS);if(!d)return b;const m={...b,...d,settings:{...b.settings,...d.settings},text:{...b.text,...d.text},seo:{...d.seo}};
  for(const k in OLD_SEO)if(m.settings[k]===OLD_SEO[k])m.settings[k]=b.settings[k];
  return m};
const cached=()=>{try{const d=JSON.parse(localStorage.getItem('site_cache'));return d?merge(d):null}catch{return null}};
async function load(){
  let d;
  if(live){const rows=await api('/rest/v1/site?id=eq.1&select=data',{timeout:6000});d=rows[0]&&rows[0].data;try{localStorage.setItem('site_cache',JSON.stringify(d||null))}catch{}}
  else d=JSON.parse(localStorage.getItem('site')||'null');
  return merge(d);
}
async function save(d){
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
window.Store={live,THEMES,ICONS,theme,load,cached,save,login,password,upload,esc,token};
})();
