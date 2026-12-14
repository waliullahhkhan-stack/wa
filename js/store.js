(()=>{
const {url,key}=CONFIG, live=!!(url&&key), ADMIN='admin@portfolio.example';
const THEMES={charcoal:['Charcoal Orange','#16171a','#1e2024','#2c2e34','#f3f0ea','#9b9da5','#ff6a1a','#2f8bff'],
midnight:['Midnight Blue','#0b1022','#131a33','#253056','#eef2ff','#99a3c4','#4f8cff','#22d3ee'],
slate:['Slate Purple','#17151f','#211e2d','#353047','#f4f1fb','#a7a0bb','#a78bfa','#f472b6'],
emerald:['Emerald Dark','#0d1613','#14211c','#24382f','#ecf7f1','#93aba0','#34d399','#fbbf24']};
const theme=k=>['bg','panel','line','text','muted','orange','blue'].forEach((n,i)=>document.documentElement.style.setProperty('--'+n,(THEMES[k]||THEMES.charcoal)[i+1]));
const token=()=>sessionStorage.getItem('token');
async function api(path,o={}){
  const h={apikey:key,...o.headers}; if(token()&&token()!=='demo')h.Authorization='Bearer '+token();
  const r=await fetch(url+path,{...o,headers:h,cache:'no-store'});
  if(!r.ok){const e=await r.json().catch(()=>({}));throw new Error(e.msg||e.message||e.error_description||'Request failed ('+r.status+'). Log in again.')}
  return r.status===204||r.status===201?null:r.json();
}
async function load(){
  let d;
  if(live){const rows=await api('/rest/v1/site?id=eq.1&select=data');d=rows[0]&&rows[0].data}
  else d=JSON.parse(localStorage.getItem('site')||'null');
  return d||structuredClone(DEFAULTS);
}
async function save(d){
  if(!live)return localStorage.setItem('site',JSON.stringify(d));
  await api('/rest/v1/site',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},body:JSON.stringify({id:1,data:d})});
}
async function login(user,pass){
  if(!live){if(user!=='admin'||pass!==(localStorage.getItem('pass')||'Admin@123'))throw new Error('Wrong username or password.');return sessionStorage.setItem('token','demo')}
  const r=await api('/auth/v1/token?grant_type=password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:user==='admin'?ADMIN:user,password:pass})});
  sessionStorage.setItem('token',r.access_token);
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
  await api('/storage/v1/object/media/'+name,{method:'POST',headers:{'Content-Type':blob.type},body:blob});
  return url+'/storage/v1/object/public/media/'+name;
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
window.Store={live,THEMES,theme,load,save,login,password,upload,esc,token};
})();
