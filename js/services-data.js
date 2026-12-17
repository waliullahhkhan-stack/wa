// Starting content for the services. After your first save, everything is edited in Admin > Services.
(()=>{
const I=()=>Store.ICONS;
const rows=(list,icons)=>list.map(([title,desc],i)=>({title,desc,icon:icons[i%icons.length],image:''}));
const make=(o)=>({id:o.slug,off:false,image:'',banner:'',tags:'',price:'',unit:'',priceDesc:'Every project is different. Tell me your goals and website size, and I will send a clear quote before any work starts.',packages:[],
  heroBtn:'Hire me',ctaBtn:'Get started',ctaUrl:'/contact',whyTitle:'Why choose me?',...o});
const svg=p=>'<svg viewBox="0 0 24 24">'+p+'</svg>';
const SEARCH=svg('<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>'),CHART=svg('<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>'),
PIN=svg('<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),PEN=svg('<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>'),
CHAT=svg('<path d="M21 12a8 8 0 01-11.8 7L4 20l1.1-4.9A8 8 0 1121 12z"/>'),STAR=svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>');
const why=(a)=>rows(a,[CHAT,CHART,STAR]);
window.SERVICE_DEFAULTS=[
make({slug:'seo-strategy',order:1,title:'SEO Strategy & Website Optimization',heading:'SEO Strategy and Website Optimization That Helps Customers Find You',icon:SEARCH,
desc:'A clear SEO plan and practical fixes that make your website easier to find, use and understand.',
details:'I review how your website is built, what it says and how search engines read it. Then I turn the findings into a prioritised plan and work through it, starting with the changes likely to matter most.',
helps:'Your business gets a website that loads and reads well, pages that answer what people search for, and a way to measure whether the work is paying off.',
items:rows([['SEO audit','A review of technical, content and link issues, with priorities.'],['Technical fixes','Crawling, indexing, speed and mobile usability improvements.'],['On-page optimization','Titles, meta descriptions, headings, internal links and image text.'],['Tracking and reporting','Google Search Console and Google Analytics 4 setup and plain-language reports.']],[SEARCH,PEN,PEN,CHART]),
reasons:why([['Clear communication','You hear what I am doing and why, without jargon.'],['Priorities first','Work starts with the issues that matter most for your goals.'],['Search and design together','I also design, so page changes stay clear and on brand.']]),
ctaTitle:'Ready to improve your search visibility?',ctaText:'Share your website and goals, and I will suggest the first steps.',
seoTitle:'SEO Strategy & Website Optimization | Waliullah Khan',seoDesc:'SEO strategy and website optimization: audits, technical fixes, on-page SEO and tracking. Discover how to make your website easier to find.'}),
make({slug:'keyword-research',order:2,title:'Keyword Research & Competitor Analysis',heading:'Keyword Research and Competitor Analysis to Plan Content With Purpose',icon:CHART,
desc:'Learn what your customers search for, where competitors show up and which topics to target first.',
details:'I collect the search terms that fit your business, group them by what the searcher wants and compare your pages with the competitors who appear for them.',
helps:'You stop guessing about content. Each page has a topic, a purpose and a place in your plan.',
items:rows([['Keyword list','Relevant terms with search intent and difficulty notes.'],['Topic grouping','Keywords grouped so pages do not compete with each other.'],['Competitor review','What competing sites rank for and where the gaps are.'],['Content plan','A prioritised list of pages to create or improve.']],[SEARCH,CHART,SEARCH,PEN]),
reasons:why([['Relevance over volume','I choose terms that match what you actually offer.'],['Usable results','You receive a plan you can act on, not only a spreadsheet.'],['Open reasoning','Each recommendation comes with a short explanation.']]),
ctaTitle:'Want to know what your customers search for?',ctaText:'Tell me about your business and main competitors.',
seoTitle:'Keyword Research & Competitor Analysis | Waliullah Khan',seoDesc:'Keyword research and competitor analysis that shows what customers search for and which pages to build first. Explore what is included.'}),
make({slug:'local-seo',order:3,title:'Local SEO & Google Maps Optimization',heading:'Local SEO and Google Maps Optimization for Nearby Customers',icon:PIN,
desc:'Help people nearby find your business on Google Search and Google Maps.',
details:'I set up or improve your Google Business Profile, keep your business details consistent across the web and make your website clear about where you work.',
helps:'Nearby customers can find correct hours, directions, services and contact details, and reach you more easily.',
items:rows([['Google Business Profile','Categories, services, description, photos and hours.'],['Consistent business details','Name, address and phone checked across directories.'],['Local pages','Location and service content for your website.'],['Review guidance','Honest ways to ask for and reply to customer reviews.']],[PIN,SEARCH,PEN,CHAT]),
reasons:why([['Guideline-friendly work','No fake reviews or keyword-stuffed business names.'],['Your profile stays yours','You keep ownership and access.'],['Practical advice','Simple habits your team can keep up.']]),
ctaTitle:'Want more local customers to find you?',ctaText:'Send me your business name and location to start.',
seoTitle:'Local SEO & Google Maps Optimization | Waliullah Khan',seoDesc:'Local SEO and Google Maps optimization: Business Profile setup, consistent listings and local pages. Learn how nearby customers can find you.'}),
make({slug:'graphic-design',order:4,title:'Professional Graphic Design',heading:'Professional Graphic Design That Keeps Your Brand Consistent',icon:PEN,
desc:'Logos, social posts, banners and interface visuals that look like they belong to one brand.',
details:'I start with your audience and where the design will be used, share a direction, refine it with your feedback and deliver files ready for web or print.',
helps:'A consistent look makes your business easier to recognise and your messages easier to read.',
items:rows([['Logo and brand identity','Logo, colors and type that work together.'],['Social media design','Post and story designs with a consistent style.'],['Marketing graphics','Banners, ads and promotional artwork.'],['UI/UX design','Clear layouts for websites and apps.']],[PEN,CHAT,STAR,SEARCH]),
reasons:why([['Built around your brand','Designs start from your audience, not a copied template.'],['Feedback built in','You review the direction before final files.'],['Design with search in mind','Web graphics are prepared with size and image text in view.']]),
ctaTitle:'Need design that fits your brand?',ctaText:'Tell me what you need designed and when you need it.',
seoTitle:'Professional Graphic Design Services | Waliullah Khan',seoDesc:'Professional graphic design for logos, social media, banners and UI. See what is included and start a design project that fits your brand.'}),
make({slug:'digital-marketing',order:5,title:'Digital Marketing',heading:'Digital Marketing Services in Bangladesh With a Clear Plan',icon:CHAT,
desc:'A practical digital marketing plan with Google Ads, Meta Ads and social media campaigns.',
details:'I learn who you want to reach and what you offer, choose the channels that fit your budget, set up the campaigns and adjust them using the results.',
helps:'Your budget goes toward a defined audience and goal, and you can see what each campaign is doing.',
items:rows([['Marketing strategy','Goals, audience and channels agreed before spending.'],['Google Ads','Search campaigns built around relevant keywords.'],['Meta Ads','Facebook and Instagram campaigns for your audience.'],['Campaign optimization','Regular review of results and practical changes.']],[CHART,SEARCH,CHAT,STAR]),
reasons:why([['Plain reporting','Results explained without jargon.'],['Design included','Ad creatives can be designed to match your brand.'],['Search in the plan','Paid campaigns and SEO work toward the same goal.']]),
ctaTitle:'Ready to plan your marketing?',ctaText:'Tell me your goal and monthly budget.',
seoTitle:'Digital Marketing Services in Bangladesh | Waliullah Khan',seoDesc:'Digital marketing in Bangladesh: strategy, Google Ads, Meta Ads and social media campaigns. Explore what is included and ask for a quote.'})
];
const OLD=['SEO Specialist','Graphic Designer','Digital Marketing Consultant'];
window.DEFAULTS.services=SERVICE_DEFAULTS; window.DEFAULTS.svc2=true;
// One-time move of content saved by the earlier version: the three overview cards go,
// the four services are added, and any service you made yourself is kept but unpublished.
window.migrateServices=list=>{
  const have=new Set(SERVICE_DEFAULTS.map(s=>s.slug));
  const mine=(list||[]).filter(s=>!OLD.includes(s.title)&&!have.has(s.slug||s.id));
  return [...structuredClone(SERVICE_DEFAULTS),...mine.map((s,i)=>({...s,off:true,order:5+i}))];
};
// adds the Digital Marketing service to content saved before it existed (until the next admin save)
window.addNewServices=d=>d.dm||d.services.some(s=>s.slug==='digital-marketing')?d.services:[...d.services,structuredClone(SERVICE_DEFAULTS.find(s=>s.slug==='digital-marketing'))];
// services saved in the old text format are read as item lists
window.fullService=v=>{
  const lines=t=>String(t||'').split(/\n/).map(x=>x.trim()).filter(Boolean);
  return {...v,items:v.items||lines(v.activities).map(title=>({title,desc:''})),
    reasons:v.reasons||lines(v.benefits).map(title=>({title,desc:''})),details:v.details??v.intro??'',packages:v.packages||[]};
};
})();
