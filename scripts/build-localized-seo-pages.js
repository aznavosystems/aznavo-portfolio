const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const base='http://127.0.0.1:4175';
const origin='https://www.aznavo.com';
const pages=['index.html','solutions.html','securecloud.html','software-saas.html','ia-ocr.html','products.html','industries.html','cybersecurity.html','cloud-ai.html','company.html','contact.html',...fs.readdirSync('.').filter(file=>/^product-.*\.html$/.test(file)).sort()];
const esc=value=>String(value||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function setTag(html,selector,markup,pattern){const re=pattern||selector;return re.test(html)?html.replace(re,markup):html.replace('</head>',`${markup}</head>`)}
function metadataHtml(html,page,lang,meta,localized){
  const norm=page==='index.html'?'/index.html':`/${page}`;
  const canonical=`${origin}/${lang}${norm}`;
  const enUrl=`${origin}/en${norm}`,frUrl=`${origin}/fr${norm}`;
  html=html.replace(/<html\b([^>]*)lang="[^"]*"([^>]*)>/i,`<html$1lang="${lang}"$2>`);
  html=html.replace(/<title>[\s\S]*?<\/title>/i,`<title>${esc(meta.title)}</title>`);
  html=html.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?\s*>/i,`<meta name="description" content="${esc(meta.description)}">`);
  const links=`<link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="en" href="${enUrl}"><link rel="alternate" hreflang="fr" href="${frUrl}"><link rel="alternate" hreflang="x-default" href="${enUrl}">`;
  html=html.replace(/<link\s+rel="canonical"[^>]*>/i,'').replace(/<link\s+rel="alternate"[^>]*hreflang="(?:en|fr|x-default)"[^>]*>/gi,'');
  html=html.replace('</head>',`${links}</head>`);
  const tags=[['og:title',meta.title],['og:description',meta.description],['og:type','website'],['og:site_name','AZNAVO Systems'],['og:url',canonical],['og:locale',lang==='fr'?'fr_FR':'en_US'],['og:image',meta.image],['og:image:alt',meta.title],['og:locale:alternate',lang==='fr'?'en_US':'fr_FR'],['twitter:card','summary_large_image'],['twitter:title',meta.title],['twitter:description',meta.description],['twitter:image',meta.image]];
  for(const [key,value] of tags){const attr=key.startsWith('og:')?'property':'name';const tag=`<meta ${attr}="${key}" content="${esc(value)}">`;const re=new RegExp(`<meta\\s+${attr}="${key.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\$&')}"[^>]*>`,'i');html=re.test(html)?html.replace(re,tag):html.replace('</head>',`${tag}</head>`)}
  const schema={'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':`${origin}/#organization`,name:'AZNAVO Systems',url:`${origin}/`,email:'aznavosystems@gmail.com',telephone:'+216 26 956 122',logo:`${origin}/assets/brand-home/aznavo-logo.png`},{'@type':'WebSite','@id':`${origin}/#website`,name:'AZNAVO Systems',url:`${origin}/`,publisher:{'@id':`${origin}/#organization`},inLanguage:['en','fr']},{'@type':'WebPage','@id':`${canonical}#webpage`,url:canonical,name:meta.title,description:meta.description,inLanguage:lang,isPartOf:{'@id':`${origin}/#website`},about:{'@id':`${origin}/#organization`}}]};
  const json=`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>`;
  html=html.replace(/<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi,'');
  html=html.replace('</head>',`${json}</head>`);
  if(localized){
    html=html.replace(/<meta\s+charset="utf-8"\s*\/?\s*>/i,match=>`${match}<base href="/">`);
    const fragmentPath=lang==='en'?`/en${norm}`:`/fr${norm}`;
    html=html.replace(/href="#([^"]*)"/g,(_m,fragment)=>`href="${fragmentPath}#${fragment}"`);
  }
  return html;
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 for(const page of pages){
   const original=fs.readFileSync(page,'utf8');
   for(const lang of ['en','fr']){
     const tab=await browser.newPage();
     await tab.goto(`${base}/${page}?lang=${lang}`,{waitUntil:'domcontentloaded',timeout:20000});
     await tab.waitForFunction(expected=>document.documentElement.lang===expected&&!!document.querySelector('meta[name="description"]')?.content,lang,{timeout:12000});
     await tab.waitForTimeout(80);
     const meta=await tab.evaluate(()=>({title:document.title,description:document.querySelector('meta[name="description"]')?.content||'',image:document.querySelector('meta[property="og:image"]')?.content||''}));
     await tab.close();
     const html=metadataHtml(original,page,lang,meta,false);
     if(lang==='en')fs.writeFileSync(page,html,'utf8');
     const localized=metadataHtml(original,page,lang,meta,true);
     const dest=path.join(lang,page);
     fs.mkdirSync(path.dirname(dest),{recursive:true});
     fs.writeFileSync(dest,localized,'utf8');
   }
   process.stdout.write(`${page}: EN+FR static metadata generated\n`);
 }
 await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
