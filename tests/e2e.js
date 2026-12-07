const {chromium}=require('playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const base='http://127.0.0.1:4173';
const routes=['/','/solutions.html','/products.html','/industries.html','/cybersecurity.html','/cloud-ai.html','/company.html','/contact.html'];
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const out=path.join(__dirname,'..','artifacts','screenshots-v5');await fs.mkdir(out,{recursive:true});const failures=[];const summary={pages:routes.length,viewports:3,sections:0,visibleSections:0,productDemos:15,failed:failures};
  for(const [device,width,height] of [['desktop',1440,1000],['tablet',820,1180],['mobile',390,844]]){
    const context=await browser.newContext({viewport:{width,height},reducedMotion:'no-preference'});
    for(const route of routes){
      const page=await context.newPage();page.on('pageerror',e=>failures.push(`${device} ${route} JS: ${e.message}`));page.on('console',m=>{if(m.type()==='error'&&!(route==='/contact.html'&&m.text().includes('503 (Service Unavailable)')))failures.push(`${device} ${route} console: ${m.text()}`)});
      const response=await page.goto(base+route,{waitUntil:'networkidle',timeout:30000}).catch(async e=>{failures.push(`${device} ${route} navigation: ${e.message}`);return null});
      if(!response||response.status()!==200)failures.push(`${route}: HTTP ${response&&response.status()}`);
      await page.waitForTimeout(300);
      const meta=await page.evaluate(()=>({lang:document.documentElement.lang,title:document.title,h1:document.querySelector('h1')?.innerText,overflow:document.documentElement.scrollWidth>innerWidth,nav:[...document.querySelectorAll('.main-nav a[data-nav]')].map(x=>x.dataset.nav),hero:getComputedStyle(document.querySelector('.hero-image')).objectFit,heroLoaded:document.querySelector('.hero-image').naturalWidth>0,sections:[...document.querySelectorAll('.content-section')].map(s=>({kind:s.dataset.section,text:s.innerText.trim().replace(/\s+/g,' ').length,visible:s.getBoundingClientRect().width>0&&getComputedStyle(s).display!=='none',media:s.querySelectorAll('img,canvas,.capability,.product-card').length}))}));
      if(!meta.h1)failures.push(`${route}: missing H1`);if(meta.overflow)failures.push(`${device} ${route}: horizontal overflow`);if(!meta.heroLoaded||meta.hero!=='cover')failures.push(`${route}: unique hero image missing/not cover`);
      if(meta.nav.some(x=>['partners','investors'].includes(x)))failures.push(`${route}: excluded navigation item still present`);
      for(const s of meta.sections){summary.sections++;if(!s.visible||s.text<60)failures.push(`${device} ${route}: ${s.kind} section missing visible content (${s.text})`);else summary.visibleSections++;}
      const imagePaths=await page.locator('.section-image img').evaluateAll(imgs=>imgs.map(x=>new URL(x.src).pathname));if(new Set(imagePaths).size!==imagePaths.length)failures.push(`${route}: same image reused in multiple feature sections`);
      if(await page.locator('.ui-window,.document-visual,.product-preview').count())failures.push(`${route}: decorative fake software interface remains`);
      if(route==='/products.html'){
        const count=await page.locator('.product-card').count();if(count!==15)failures.push(`${device}: expected 15 preserved demo entries, found ${count}`);
        const links=await page.locator('.product-overview-link').evaluateAll(async as=>Promise.all(as.map(async a=>{if(!/product-[a-z0-9-]+\.html$/.test(new URL(a.href).pathname))return `${a.href} is not a product overview`;try{let r=await fetch(a.href,{method:'HEAD'});return r.status>=400?`${a.href} ${r.status}`:null}catch(e){return `${a.href} ${e.message}`} })));if(links.filter(Boolean).length)failures.push(`${device}: broken product overview links ${links.filter(Boolean).join(', ')}`);
        if(await page.locator('.product-contact-link').count()!==15)failures.push(`${device}: product contact actions incomplete`);
        const swiper=await page.locator('.portfolio-swiper').evaluate(el=>({class:el.classList.contains('swiper-initialized'),slides:el.swiper?.slides.length,active:el.swiper?.activeIndex}));if(!swiper.class||swiper.slides!==15)failures.push(`${device}: Swiper not initialized for 15 cards`);
        if(device==='desktop'){await page.locator('.carousel-next').click();await page.waitForTimeout(750);if(!(await page.locator('.portfolio-swiper').evaluate(el=>el.swiper.activeIndex>0||el.swiper.isEnd)))failures.push('carousel next button did not advance');}
      }
      if(device==='desktop'){
        await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(420);
        await page.locator('.language-option[data-lang="fr"]').click();if(await page.locator('html').getAttribute('lang')!=='fr')failures.push(`${route}: language control did not switch to French`);const french=await page.locator('main').innerText();if(french.includes('\uFFFD')||french.includes('\u00C3'))failures.push(`${route}: French text encoding is corrupted`);await page.screenshot({path:path.join(out,`${path.basename(route,'.html')||'home'}-fr-desktop.png`),fullPage:true});await page.locator('.language-option[data-lang="en"]').click();
      }
      if(device==='mobile'&&route==='/'){await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.locator('.menu-toggle').click();if(!(await page.locator('.main-nav').evaluate(el=>el.classList.contains('open'))))failures.push('mobile nav did not open');await page.locator('.menu-toggle').click();}
      if(route==='/contact.html'&&device==='desktop'){
        await page.route('**/api/contact',r=>r.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'service_not_configured'})}));
        for(const [name,value] of [['name','Local Preview'],['company','AZNAVO Test'],['email','preview@example.com'],['message','Local form flow check.']])await page.locator(`.contact-form [name=${name}]`).fill(value);
        await page.locator('[name=inquiry]').selectOption({index:1});await page.locator('[name=consent]').check();await page.locator('.submit-button').click();await page.waitForTimeout(200);if(!(await page.locator('.form-message').innerText()))failures.push('contact form did not show backend error state');
      }
      // Capture real page states after all sections have entered the viewport so scroll reveals are visible.
      for(const section of await page.locator('.content-section').all()){await section.evaluate(el=>scrollTo({top:el.offsetTop-innerHeight*.38,behavior:'instant'}));await page.waitForTimeout(900);}
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(180);
      const animation=await page.evaluate(()=>({gsap:!!window.gsap,lenis:document.documentElement.classList.contains('lenis'),canvas:[...document.querySelectorAll('canvas')].map(c=>({w:c.width,h:c.height})),revealed:[...document.querySelectorAll('.content-section')].filter(s=>getComputedStyle(s).opacity!=='0').length}));
      if(!animation.gsap)failures.push(`${route}: GSAP missing`);if(!animation.lenis)failures.push(`${route}: Lenis not active`);if(animation.canvas.some(c=>c.w===0||c.h===0))failures.push(`${route}: 3D canvas has zero dimensions`);
      const slug=route==='/'?'home':path.basename(route,'.html');await page.screenshot({path:path.join(out,`${slug}-${device}.png`),fullPage:true});await page.close();
    }await context.close();
  }
  const demoNames=['aznavo-one-ai.html','AZNAVO_CyberTwin_Demo.html','erp-crm.html.html','law-demo.html.html','compta.html.html','cabinet-medical.html','aznavo-dental-suite (1).html','location.html','formapilot.html','pharmacie.html','immobilier-demo.html','Logistics Platform.html','Prototype_AI_Hotel_Tunisie.html','newmedica/index.html','newmedica/suite/index.html'];
  for(const file of demoNames){const r=await fetch(`${base}/${encodeURI(file)}`,{method:'HEAD'});if(!r.ok)failures.push(`preserved demo route ${file}: ${r.status}`);}
  const method=await fetch(base+'/api/contact');if(method.status!==405)failures.push(`API GET expected 405, got ${method.status}`);
  const invalid=await fetch(base+'/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'A',company:'B',email:'invalid',inquiry:'bad',message:'no',consent:true})});if(invalid.status!==400)failures.push(`invalid API expected 400, got ${invalid.status}`);
  const spam=await fetch(base+'/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({website:'bot',name:'Bot',company:'Bot',email:'bot@example.com'})});if(spam.status!==200)failures.push(`honeypot expected 200, got ${spam.status}`);
  const origin=await fetch(base+'/api/contact',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://attacker.example'},body:'{}'});if(origin.status!==403)failures.push(`API origin check expected 403, got ${origin.status}`);
  const ready=await fetch(base+'/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Local Test',company:'Preview',email:'preview@example.com',inquiry:'Product demonstration',product:'SecureCloud',message:'Local endpoint readiness check.',consent:true})});if(ready.status!==503)failures.push(`unconfigured API expected 503, got ${ready.status}`);
  for(const asset of ['home','solutions','products','industries','cybersecurity','ai-ocr','cloud','network','company','contact']){const r=await fetch(base+`/assets/brand-v5/${asset}.webp`);if(!r.ok)failures.push(`unique visual ${asset} unavailable: ${r.status}`);}
  await browser.close();console.log(JSON.stringify({...summary,screenshots:out},null,2));if(failures.length)process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1});
