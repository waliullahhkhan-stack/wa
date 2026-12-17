// Builds sitemap.xml with every published service (runs on Vercel)
const DB='https://vbojdfdjeryctnahsjde.supabase.co', KEY='sb_publishable_RzkbNvZnLFWfxmV4_08RsQ_qqwcyIWg';
const SITE='https://waliullahkhan.cv';
module.exports=async(req,res)=>{
  let slugs=['seo-strategy','keyword-research','local-seo','graphic-design','digital-marketing'];
  let awards=false;
  try{
    const r=await fetch(DB+'/rest/v1/site?id=eq.1&select=data',{headers:{apikey:KEY}});
    const d=r.ok&&(await r.json())[0]?.data;
    awards=!!d?.awards?.some(a=>a.title);
    if(d&&d.svc2){slugs=d.services.filter(s=>!s.off).map(s=>s.slug).filter(s=>/^[a-z0-9-]+$/.test(s));if(!d.dm&&!d.services.some(s=>s.slug==='digital-marketing'))slugs.push('digital-marketing')}
  }catch{}
  const urls=['/','/portfolio','/about','/contact','/privacy-policy',...(awards?['/awards']:[]),...slugs.map(s=>'/services/'+s)];
  res.setHeader('Content-Type','application/xml; charset=utf-8');
  res.setHeader('Cache-Control','s-maxage=600, stale-while-revalidate');
  res.end('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>`<url><loc>${SITE}${u}</loc></url>`).join('')+'</urlset>');
};
