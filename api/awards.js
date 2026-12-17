// Puts saved awards into the HTML. The page is indexable only when at least one award exists.
const fs=require('fs'),path=require('path');
const DB='https://vbojdfdjeryctnahsjde.supabase.co', KEY='sb_publishable_RzkbNvZnLFWfxmV4_08RsQ_qqwcyIWg';
module.exports=async(req,res)=>{
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  let html=fs.readFileSync(path.join(process.cwd(),'awards.html'),'utf8'), d, failed=false;
  try{
    const r=await fetch(DB+'/rest/v1/site?id=eq.1&select=data',{headers:{apikey:KEY},signal:AbortSignal.timeout(5000)});
    if(!r.ok)throw new Error(r.status);
    d=(await r.json())[0]?.data;
  }catch{failed=true}
  // a database error must not send Google a noindex, so answer "try again later"
  if(failed){res.statusCode=503;res.setHeader('Retry-After','600')}
  const list=(d?.awards||[]).filter(a=>a.title);
  if(list.length){
    const cards=list.map(a=>`<article class="acard rv"><div class="ico">${a.image?`<img src="${esc(a.image)}" alt="${esc(a.title)}" loading="lazy" decoding="async">`:a.icon||''}</div><div><div class="ahead"><h3>${esc(a.title)}</h3>${a.year?`<span class="year">${esc(a.year)}</span>`:''}</div><p class="by">${esc(a.by)}</p><p class="why">${esc(a.why)}</p></div></article>`).join('');
    html=html.replace('content="noindex,follow"','content="index,follow,max-image-preview:large,max-snippet:-1"')
      .replace('<section hidden=""','<section')
      .replace('<div class="awards"></div>',()=>`<div class="awards">${cards}</div>`)
      .replace('Verified awards and certifications will be listed here.','Awards and certifications earned by Waliullah Khan.')
      .replace('<style id="hide">body{opacity:0}</style>','')
      .replace('</head>','<style>.rv{opacity:1;transform:none}</style></head>');
  }
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.setHeader('Cache-Control',failed?'no-store':'s-maxage=300, stale-while-revalidate=600');
  res.end(html);
};
