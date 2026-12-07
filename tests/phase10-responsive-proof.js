const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const origin = 'http://127.0.0.1:4173';
const out = path.resolve('artifacts/global-responsive-final-proof');
const widths = [2560,1920,1600,1440,1366,1280,1024,920,820,768,700,650,540,430,414,390,375,360];
const pages = [
  ['home','index.html'],['solutions','solutions.html'],['securecloud','securecloud.html'],
  ['software-saas','software-saas.html'],['ia-ocr','ia-ocr.html'],['products','products.html'],
  ['industries','industries.html'],['cybersecurity','cybersecurity.html'],['cloud-ai','cloud-ai.html']
];
const languages = ['fr','en'];
const captures = new Set([1920,820,390]);
const isMobile = width => width <= 650;

(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const results=[],failures=[];
  for(const [pageName,route] of pages) for(const width of widths) for(const lang of languages){
    const height=width>=1280?1000:width>=768?900:844;
    const context=await browser.newContext({viewport:{width,height},isMobile:isMobile(width),hasTouch:isMobile(width),reducedMotion:'reduce'});
    const page=await context.newPage(), errors=[];
    let data;
    page.on('pageerror',e=>errors.push(e.message));
    try{
      const response=await page.goto(`${origin}/${route}?lang=${lang}`,{waitUntil:'domcontentloaded',timeout:20000});
      await page.waitForFunction(()=>document.querySelector('.page-hero h1')?.textContent.trim().length>0,{timeout:10000});
      await page.waitForTimeout(80);
      data=await page.evaluate(()=>{
        const rect=el=>{const r=el.getBoundingClientRect();return{x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height),right:Math.round(r.right),bottom:Math.round(r.bottom)}};
        const hero=document.querySelector('.page-hero'),header=document.querySelector('.site-header'),footer=document.querySelector('.site-footer');
        const broken=[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.getAttribute('src'));
        const text=document.body.innerText;
        return {http:document.readyState,lang:document.documentElement.lang,title:document.querySelector('h1')?.innerText.trim(),viewport:innerWidth,docWidth:document.documentElement.scrollWidth,hero:rect(hero),heroSrc:hero.querySelector('.hero-image')?.getAttribute('src'),heroLoaded:hero.querySelector('.hero-image')?.naturalWidth>0,header:rect(header),headerRight:rect(header).right,footerWidth:rect(footer).width,brokenImages:broken,products:document.querySelectorAll('.product-catalog-card').length||document.querySelectorAll('.product-card').length,industries:document.querySelectorAll('.industry-page-card').length};
      });
      data.page=pageName;data.width=width;data.lang=lang;data.status=response?.status();data.errors=errors;
      const bad=[];
      if(data.status!==200)bad.push(`HTTP ${data.status}`);
      if(!data.title)bad.push('missing H1');
      if(data.docWidth>width+1)bad.push(`horizontal overflow ${data.docWidth}/${width}`);
      if(data.headerRight>width+1)bad.push('header exceeds viewport');
      if(!data.heroLoaded)bad.push('hero image failed to load');
      if(data.brokenImages.length)bad.push(`broken images: ${data.brokenImages.join(', ')}`);
      if(errors.length)bad.push(`page errors: ${errors.join('; ')}`);
      data.failures=bad;if(bad.length)failures.push({page:pageName,width,lang,failures:bad});
      if(captures.has(width)){
        const stableWidth=width;
        await page.evaluate(async()=>{await Promise.all([...document.images].map(async img=>{img.loading='eager';try{await img.decode()}catch{}}));});
        await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
        await page.waitForTimeout(120);
        await page.addStyleTag({content:'.page-wipe,.scroll-progress,.cursor-core,.cursor-ring{display:none!important}.site-header{visibility:visible!important;opacity:1!important;transform:none!important}'});
        const target=path.join(out,`${pageName}-${lang}-${stableWidth}-full.png`);
        await page.screenshot({path:target,fullPage:true,animations:'disabled',timeout:30000});
        data.capture=path.basename(target);
        const heroPath=path.join(out,`${pageName}-${lang}-${stableWidth}-hero.png`);
        await page.locator('.page-hero').screenshot({path:heroPath,animations:'disabled',timeout:15000});
        data.heroCapture=path.basename(heroPath);
      }
    }catch(e){const item={page:pageName,width,lang,failures:[e.message]};failures.push(item);results.push(item);await context.close();continue;}
    results.push(data);await context.close();
  }
  await browser.close();
  const report={generatedAt:new Date().toISOString(),origin,widths,languages,pages:pages.map(p=>p[0]),combinations:results.length,expectedCombinations:pages.length*widths.length*languages.length,failures,captures:results.filter(x=>x.capture||x.heroCapture).map(x=>({page:x.page,width:x.width,lang:x.lang,full:x.capture,hero:x.heroCapture})),results};
  fs.writeFileSync(path.join(out,'responsive-proof.json'),JSON.stringify(report,null,2));
  fs.writeFileSync(path.join(out,'responsive-proof.md'),`# Phase 10 responsive proof\n\n- Routes: ${pages.length}\n- Widths: ${widths.join(', ')} px\n- Languages: FR and EN\n- Route/width/language checks: ${results.length}/${report.expectedCombinations}\n- Failures: ${failures.length}\n- Captures: ${report.captures.length} full pages plus hero captures\n\n${failures.length?failures.map(f=>`- **${f.page} · ${f.width}px · ${f.lang}**: ${f.failures.join('; ')}`).join('\n'):'All recorded viewport checks passed.'}\n`);
  console.log(JSON.stringify({combinations:results.length,expected:report.expectedCombinations,failures:failures.length,captures:report.captures.length,report:path.join(out,'responsive-proof.json')},null,2));
  if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
