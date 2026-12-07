const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const base = 'http://127.0.0.1:4173';
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'artifacts', 'software-saas-page-proof');
const viewports = [['1920',1920,1080],['1440',1440,900],['1024',1024,900],['820',820,980],['390',390,844]];
const languages = ['fr','en'];
fs.mkdirSync(output,{recursive:true});

async function scrollPage(page, height) {
  const total=await page.evaluate(()=>document.documentElement.scrollHeight), step=Math.max(340,Math.round(height*.68)), seen=new Set();
  let maxAnimations=0,hiddenHeader=false;
  const positions=[]; for(let y=0;y<total-height;y+=step)positions.push(y); positions.push(Math.max(0,total-height));
  for(const y of [...new Set(positions)]){
    await page.evaluate(top=>window.scrollTo({top,behavior:'smooth'}),y); await page.waitForTimeout(520);
    const state=await page.evaluate(()=>({active:document.getAnimations().filter(a=>a.playState==='running').length,hidden:document.querySelector('.site-header')?.classList.contains('header-hidden'),sections:[...document.querySelectorAll('.page-hero,#page-content>section')].map((s,i)=>{const r=s.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0?i:-1}).filter(i=>i>=0)}));
    maxAnimations=Math.max(maxAnimations,state.active);hiddenHeader ||= Boolean(state.hidden);state.sections.forEach(i=>seen.add(i));
  }
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'}));await page.waitForTimeout(700);
  const headerReturns=await page.locator('.site-header').evaluate(el=>!el.classList.contains('header-hidden'));
  return {seen:seen.size,totalSections:await page.locator('.page-hero,#page-content>section').count(),maxAnimations,hiddenHeader,headerReturns};
}

async function installTransitionProbe(page){await page.evaluate(()=>{window.name='';new MutationObserver(()=>{if(document.body.classList.contains('leaving'))window.name='transition-started'}).observe(document.body,{attributes:true,attributeFilter:['class']})})}
async function openSolutionsMenu(page,mobile){
  if(mobile){if(await page.locator('.menu-toggle').getAttribute('aria-expanded')!=='true')await page.locator('.menu-toggle').click();const disclosure=page.locator('.nav-group:has(.nav-link[data-nav="solutions"]) .nav-disclosure');if(await disclosure.getAttribute('aria-expanded')!=='true')await disclosure.click();}
  else await page.locator('.nav-group:has(.nav-link[data-nav="solutions"])').hover();
}
async function transition(page,fromSelector,target,expectedRoute,mobile){
  await installTransitionProbe(page);
  if(target==='saas'||target==='securecloud')await openSolutionsMenu(page,mobile);
  await page.locator(target==='saas'?'.nav-group:has(.nav-link[data-nav="solutions"]) .nav-popover [data-copy="menuSaas"]':target==='securecloud'?'.nav-group:has(.nav-link[data-nav="solutions"]) .nav-popover [data-copy="menuSecurecloud"]':fromSelector).click({timeout:6000});
  await page.waitForURL(`**/${expectedRoute}.html**`,{timeout:9000});
  return page.evaluate(()=>({route:document.body.dataset.page,transition:window.name==='transition-started'}));
}

async function main(){
  const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const failures=[],summaries=[];
  for(const [label,width,height] of viewports)for(const lang of languages){
    const mobile=width<500,context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1});
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(l=>localStorage.setItem('aznavo-lang',l),lang);
    await page.goto(`${base}/software-saas.html?lang=${lang}`,{waitUntil:'networkidle'});await page.waitForSelector('.software-app-card',{timeout:7000});await page.waitForTimeout(500);
    const initial=await page.evaluate(()=>{
      const visible=el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return s.display!=='none'&&s.visibility==='visible'&&r.width>0&&r.height>0&&Number(s.opacity)>.94};
      const text=document.querySelector('#page-content').innerText;
      const hero=document.querySelector('.hero-image'),heroCanvas=document.querySelector('.hero-webgl'),appSwiper=document.querySelector('.software-app-carousel')?.swiper,sectorSwiper=document.querySelector('.software-sector-carousel')?.swiper;
      const appLinks=[...document.querySelectorAll('.software-app-card .software-app-actions a:first-child')].map(a=>({href:a.getAttribute('href'),label:a.innerText.trim()}));
      const demoLinks=[...document.querySelectorAll('.software-app-card .software-app-actions a:last-child')].map(a=>a.getAttribute('href'));
      const navSaas=document.querySelector('.nav-group:has(.nav-link[data-nav="solutions"]) .nav-popover [data-copy="menuSaas"]');
      const footerSaas=document.querySelector('.site-footer .footer-column [data-copy="menuSaas"]');
      const appImageSources=new Set([...document.querySelectorAll('.software-app-card figure img')].map(i=>i.getAttribute('src')));
      const sectorRect=document.querySelector('.software-sector-carousel').getBoundingClientRect();
      const sectorCardsFullyVisible=[...document.querySelectorAll('.software-sector-card')].filter(card=>{const r=card.getBoundingClientRect();return r.left>=sectorRect.left-1&&r.right<=sectorRect.right+1}).length;
      return {lang:document.documentElement.lang,route:document.body.dataset.page,title:document.title,h1:document.querySelector('.hero-content h1').innerText.replace(/\s+/g,' ').trim(),heroClaim:document.querySelector('.software-hero-claim')?.innerText.trim(),heroLoaded:hero.complete&&hero.naturalWidth>1000&&hero.currentSrc.includes('software-saas-hero-v2.webp'),webglScene:heroCanvas.dataset.scene,navActive:document.querySelector('.nav-link[data-nav="solutions"]')?.getAttribute('aria-current'),navSaas:navSaas?.getAttribute('href'),footerSaas:footerSaas?.getAttribute('href'),benefits:document.querySelectorAll('.software-benefit-card').length,categories:document.querySelectorAll('.software-category').length,capabilities:document.querySelectorAll('.software-capability').length,apps:document.querySelectorAll('.software-app-card').length,appArtCount:appImageSources.size,sectors:document.querySelectorAll('.software-sector-card').length,sectorIconCount:document.querySelectorAll('.software-sector-icon img').length,sectorCardsFullyVisible,steps:document.querySelectorAll('.software-process-step').length,processArt:document.querySelectorAll('.software-process-node img').length,sections:document.querySelectorAll('#page-content>section').length,appSwiper:Boolean(appSwiper),sectorSwiper:Boolean(sectorSwiper),appLinks,demoLinks,ctaLinks:[...document.querySelectorAll('.software-contact-actions a')].map(a=>a.getAttribute('href')),text,featureAnim:getComputedStyle(document.querySelector('.software-benefit-card img')).animationName,processAnim:getComputedStyle(document.querySelector('.software-process-node')).animationName,images:[...document.querySelectorAll('main img')].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),noOverflow:document.documentElement.clientWidth===innerWidth&&document.documentElement.scrollWidth<=innerWidth+8,headerVisible:visible(document.querySelector('.site-header'))};
    });
    if(initial.lang!==lang||initial.route!=='software-saas'||initial.h1!=='AZNAVO Software & SaaS'||!initial.heroLoaded||initial.webglScene!=='software')failures.push(`${label}/${lang}: page route, bilingual hero, panorama or Three.js scene failed`);
    if(initial.heroClaim!==(lang==='fr'?'Des applications métiers performantes et évolutives.':'Powerful and scalable business applications.')||initial.appArtCount!==15||initial.processArt!==4)failures.push(`${label}/${lang}: translated hero claim, distinct product artwork or process artwork is incomplete`);
    if(initial.sectorIconCount!==7||(width>=1000&&initial.sectorCardsFullyVisible<4))failures.push(`${label}/${lang}: sector icons or complete desktop card layout are incomplete`);
    if(initial.navActive!=='page'||initial.navSaas!=='software-saas.html'||initial.footerSaas!=='software-saas.html')failures.push(`${label}/${lang}: Software & SaaS navigation links or active state are incorrect`);
    if(initial.benefits!==4||initial.categories!==4||initial.capabilities!==8||initial.apps!==15||initial.sectors!==7||initial.steps!==4||initial.sections!==8)failures.push(`${label}/${lang}: page sections or commercial applications are incomplete`);
    if(!initial.appSwiper||!initial.sectorSwiper||initial.featureAnim==='none'||initial.processAnim==='none')failures.push(`${label}/${lang}: carousel or motion layer did not initialize`);
    if(initial.appLinks.length!==15||initial.appLinks.some(link=>!/^product-[a-z0-9-]+\.html$/.test(link.href)||!fs.existsSync(path.join(root,link.href))))failures.push(`${label}/${lang}: an application card does not link to an existing commercial page`);
    if(initial.demoLinks.length!==15||initial.demoLinks.some(href=>!href.startsWith('contact.html?product=')||!href.endsWith('&demo=1')))failures.push(`${label}/${lang}: an application demo request bypasses AZNAVO contact`);
    if(initial.ctaLinks.length!==2||initial.ctaLinks.some(href=>!href.startsWith('contact.html?product=Software%20%26%20SaaS')))failures.push(`${label}/${lang}: CTA links do not preselect Software & SaaS`);
    const expectedTitle=lang==='fr'?'Des solutions logicielles adaptées à vos enjeux métier.':'Software solutions tailored to your business needs.';
    const expectedCTA=lang==='fr'?'Concrétisez votre transformation digitale avec AZNAVO.':'Bring your digital transformation to life with AZNAVO.';
    if(!initial.text.includes(expectedTitle)||!initial.text.includes(expectedCTA))failures.push(`${label}/${lang}: page language content is incomplete or mixed`);
    if(initial.images.length||!initial.noOverflow||!initial.headerVisible)failures.push(`${label}/${lang}: an image, responsive layout or header has a visibility issue (${JSON.stringify({images:initial.images,noOverflow:initial.noOverflow,headerVisible:initial.headerVisible})})`);
    if(mobile){await page.locator('.software-benefit-card').first().dispatchEvent('pointermove',{pointerType:'touch',clientX:20,clientY:20});const tilt=await page.locator('.software-benefit-card').first().evaluate(el=>getComputedStyle(el).getPropertyValue('--tilt-y'));if(tilt!=='0deg')failures.push(`${label}/${lang}: mouse tilt is active for touch`);}
    const carouselResult=await page.evaluate(()=>{const a=document.querySelector('.software-app-carousel').swiper,s=document.querySelector('.software-sector-carousel').swiper,ai=a.realIndex,si=s.realIndex;a.slideNext(0);s.slideNext(0);const changed=a.realIndex!==ai&&s.realIndex!==si;a.slidePrev(0);s.slidePrev(0);return{changed,appCount:a.slides.length,sectorCount:s.slides.length}});
    if(!carouselResult.changed||carouselResult.appCount!==15||carouselResult.sectorCount!==7)failures.push(`${label}/${lang}: application or sector carousel did not advance correctly`);
    if(mobile&&await page.locator('.menu-toggle').getAttribute('aria-expanded')==='true'){await page.locator('.menu-toggle').click();await page.waitForTimeout(150);}
    const scroll=await scrollPage(page,height);
    if(scroll.seen!==scroll.totalSections||!scroll.hiddenHeader||!scroll.headerReturns||scroll.maxAnimations<1)failures.push(`${label}/${lang}: scroll reveals, page visibility or header direction failed (${JSON.stringify(scroll)})`);
    await page.evaluate(async()=>{const images=[...document.querySelectorAll('main img')];images.forEach(image=>image.loading='eager');await Promise.all(images.map(image=>image.decode().catch(()=>{})));});
    const lazyFailures=await page.evaluate(()=>[...document.querySelectorAll('main img')].filter(img=>!img.naturalWidth).map(img=>img.currentSrc||img.src));
    if(lazyFailures.length)failures.push(`${label}/${lang}: assets failed after progressive scroll (${lazyFailures.join(', ')})`);
    await page.screenshot({path:path.join(output,`software-saas-${label}-${lang}.png`),fullPage:true,animations:'disabled'});
    if(lang==='fr'&&(width===1440||width===390))for(const [name,selector] of [['hero','.page-hero'],['portfolio','.software-portfolio-scene'],['capabilities','.software-capabilities'],['apps','.software-apps'],['timeline','.software-process'],['cta','.software-contact-band']])await page.locator(selector).screenshot({path:path.join(output,`${name}-${label}-fr.png`),animations:'disabled'});
    const result={viewport:label,lang,sections:scroll.totalSections,scrollSteps:Math.ceil((await page.evaluate(()=>document.documentElement.scrollHeight))/Math.max(340,height*.68)),runningAnimations:scroll.maxAnimations,headerHideReturn:scroll.hiddenHeader&&scroll.headerReturns,carouselCards:{applications:carouselResult.appCount,sectors:carouselResult.sectorCount},assets:'loaded'};summaries.push(result);console.log(JSON.stringify(result));
    if(errors.length)failures.push(`${label}/${lang}: browser errors ${errors.join(' | ')}`);
    await context.close();
  }

  const transitions=[
    {from:'index.html',to:'saas',expected:'software-saas',reverse:'home',reverseSelector:'.main-nav [data-nav="home"]'},
    {from:'solutions.html',to:'saas',expected:'software-saas',reverse:'solutions',reverseSelector:'.nav-link[data-nav="solutions"]'},
    {from:'securecloud.html',to:'saas',expected:'software-saas',reverse:'securecloud',reverseSelector:'.nav-group:has(.nav-link[data-nav="solutions"]) .nav-popover [data-copy="menuSecurecloud"]'}
  ];
  for(const spec of transitions){
    for(const mobile of [false,true]){
      const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),page=await context.newPage();await page.addInitScript(()=>localStorage.setItem('aznavo-lang','fr'));await page.goto(`${base}/${spec.from}?lang=fr`,{waitUntil:'networkidle'});await page.waitForTimeout(350);
      if(spec.from==='index.html'){
        await installTransitionProbe(page);await openSolutionsMenu(page,mobile);await page.locator('.nav-group:has(.nav-link[data-nav="solutions"]) .nav-popover [data-copy="menuSaas"]').click();await page.waitForURL('**/software-saas.html**',{timeout:9000});
      }else{await transition(page,'', 'saas','software-saas',mobile);}
      const outbound=await page.evaluate(()=>({route:document.body.dataset.page,transition:window.name==='transition-started'}));
      await installTransitionProbe(page);
      if(spec.reverse==='securecloud')await openSolutionsMenu(page,mobile);else if(mobile&&await page.locator('.menu-toggle').getAttribute('aria-expanded')!=='true')await page.locator('.menu-toggle').click();else if(!mobile&&spec.reverse==='securecloud')await openSolutionsMenu(page,false);
      await page.locator(spec.reverseSelector).click({timeout:6000});await page.waitForURL(`**/${spec.reverse==='home'?'index':spec.reverse}.html**`,{timeout:9000});
      const inbound=await page.evaluate(()=>({route:document.body.dataset.page,transition:window.name==='transition-started'}));
      if(outbound.route!=='software-saas'||!outbound.transition||inbound.route!==spec.reverse||!inbound.transition)failures.push(`${mobile?'mobile':'desktop'} ${spec.from} <-> Software & SaaS transition failed (${JSON.stringify({outbound,inbound})})`);
      console.log(JSON.stringify({transition:mobile?'mobile':'desktop',from:spec.from,to:'software-saas',outbound,inbound}));await context.close();
    }
  }

  const audit=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  for(const [route,expected] of [['index.html','.expertise-card .expertise-more[href="software-saas.html"]'],['solutions.html','.solutions-capability-card[href="software-saas.html"]']]){const p=await audit.newPage();await p.addInitScript(()=>localStorage.setItem('aznavo-lang','fr'));await p.goto(`${base}/${route}?lang=fr`,{waitUntil:'networkidle'});if(!await p.locator(expected).count())failures.push(`${route}: Software & SaaS expertise card link is missing`);await p.close();}
  const contact=await audit.newPage();await contact.addInitScript(()=>localStorage.setItem('aznavo-lang','fr'));await contact.goto(`${base}/contact.html?product=Software%20%26%20SaaS&demo=1`,{waitUntil:'networkidle'});await contact.waitForTimeout(400);const formSelection=await contact.evaluate(()=>({product:document.querySelector('[name="product"]')?.value,inquiry:document.querySelector('[name="inquiry"]')?.selectedIndex}));if(formSelection.product!=='Software & SaaS'||formSelection.inquiry!==2)failures.push(`Contact form does not preselect Software & SaaS demo (${JSON.stringify(formSelection)})`);await contact.close();await audit.close();
  await browser.close();
  console.log(JSON.stringify({screenshots:output,transitions:transitions.length*2,failures},null,2));
  if(failures.length){for(const failure of failures)console.error('FAIL',failure);process.exitCode=1;}else console.log('PASS Software & SaaS FR/EN 1920/1440/820/390; 15 application routes; section animations; carousel interaction; contact presets; Home/Solutions/SecureCloud transitions desktop + mobile');
}
main().catch(error=>{console.error(error);process.exitCode=1});
