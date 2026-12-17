// Sends service pages to Google with title, canonical and content already in the HTML
const fs=require('fs'),path=require('path'),vm=require('vm');
const DB='https://vbojdfdjeryctnahsjde.supabase.co', KEY='sb_publishable_RzkbNvZnLFWfxmV4_08RsQ_qqwcyIWg';
const read=f=>fs.readFileSync(path.join(process.cwd(),f),'utf8');
module.exports=async(req,res)=>{
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const w={structuredClone,Store:{esc,ICONS:{}}}; w.window=w; vm.createContext(w);
  for(const f of ['js/content.js','js/services-data.js','js/service-page.js'])vm.runInContext(read(f),w);
  let d;
  try{const r=await fetch(DB+'/rest/v1/site?id=eq.1&select=data',{headers:{apikey:KEY},signal:AbortSignal.timeout(5000)});d=r.ok&&(await r.json())[0]?.data}catch{}
  const c={projects:d?.projects||w.DEFAULTS.projects,text:d?.text||{}};
  const sl=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const list=(d&&d.svc2?w.addNewServices(d):w.SERVICE_DEFAULTS).filter(v=>!v.off).sort((a,b)=>(+a.order||999)-(+b.order||999))
    .map(v=>({...v,id:v.id||sl(v.title),slug:v.slug||sl(v.title)}));
  const slug=req.query.slug, v=slug&&list.find(x=>x.slug===slug);
  let body,t,desc,u,ld,status=200;
  if(!slug){res.statusCode=307;res.setHeader('Location',list.length?'/services/'+list[0].slug:'/contact');return res.end()}
  if(v){
    const full=w.fullService(v), m=w.serviceMeta(full,c);
    body=w.serviceHTML(full,c); ({t,d:desc,u,ld}=m);
  }else{status=404;t='Service not found';desc='This service is not available.';body='<section class="phead"><div class="wrap"><h1>Service not found</h1><a class="btn" href="/">Home</a></div></section>'}
  let html=read('service.html');
  const put=(re,val)=>{html=html.replace(re,(_,a,b)=>a+esc(val)+b)};
  put(/(<title>)[\s\S]*?(<\/title>)/,t);
  for(const k of ['name="description"','name="twitter:title"','property="og:title"','property="og:description"','name="twitter:description"'])
    put(new RegExp('(<meta content=")[^"]*(" '+k+')'),k.includes('title')?t:desc);
  if(status===404)html=html.replace(/index,follow[^"]*/,'noindex');
  const extra=(u?`<link href="${esc(u)}" rel="canonical"/><meta content="${esc(u)}" property="og:url"/>`:'')+(ld?`<script id="svc-ld" type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>`:'');
  html=html.replace(/<style id="hide">body\{opacity:0\}<\/style>/,'').replace('</head>',()=>extra+'<style>.rv{opacity:1;transform:none}</style></head>').replace('<main></main>',()=>'<main>'+body+'</main>');
  res.statusCode=status;
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.setHeader('Cache-Control','s-maxage=300, stale-while-revalidate=86400');
  res.end(html);
};
