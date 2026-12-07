const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const base='http://127.0.0.1:4173';
const out=path.resolve('artifacts/ia-ocr-proof');
fs.mkdirSync(out,{recursive:true});
const widths=[1920,1440,1024,820,390];
const errors=[];
let runningBrowser;

async function progressiveScroll(page){
  const height=await page.evaluate(()=>document.documentElement.scrollHeight);
  const step=Math.max(320,Math.floor(page.viewportSize().height*.72));
  for(let y=0;y<height;y+=step){await page.evaluate(top=>window.scrollTo(0,top),y);await page.waitForTimeout(160);}
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  await page.waitForTimeout(450);
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.waitForTimeout(250);
}

(async()=>{
  const browser=runningBrowser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const report=[];
  for(const lang of ['fr','en'])for(const width of widths){
    const context=await browser.newContext({viewport:{width,height:width<500?844:920},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<900});
    const page=await context.newPage();
    page.on('pageerror',error=>errors.push(`${lang}-${width} pageerror: ${error.message}`));
    page.on('console',message=>{if(message.type()==='error')errors.push(`${lang}-${width} console: ${message.text()}`);});
    const response=await page.goto(`${base}/ia-ocr.html?lang=${lang}`,{waitUntil:'networkidle'});
    await page.locator('.ocr-feature').first().waitFor({state:'attached'});
    await page.waitForFunction(()=>document.querySelector('.ocr-use-carousel')?.swiper&&document.querySelector('.hero-image')?.naturalWidth>0,{timeout:10000});
    const pre={status:response.status(),title:await page.locator('h1').innerText(),counts:await page.evaluate(()=>({benefits:document.querySelectorAll('.ocr-benefit').length,features:document.querySelectorAll('.ocr-feature').length,uses:document.querySelectorAll('.ocr-use').length})),overflow:await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),lang:await page.locator('html').getAttribute('lang')};
    if(pre.status!==200||pre.counts.benefits!==4||pre.counts.features!==8||pre.counts.uses!==4||pre.overflow>1||pre.lang!==lang)throw new Error(`page assertion failed ${lang}/${width}: ${JSON.stringify(pre)}`);
    await progressiveScroll(page);
    const vis=await page.locator('[data-ocr-reveal]').evaluateAll(nodes=>nodes.every(n=>{const s=getComputedStyle(n),r=n.getBoundingClientRect();return s.visibility!=='hidden'&&Number(s.opacity)>.95&&r.width>0&&r.height>0;}));
    if(!vis)throw new Error(`reveal visibility failed ${lang}/${width}`);
    const text=await page.locator('#main').innerText();
    if(text.includes('\uFFFD')||text.includes('\u00C3\u00A9')||text.includes('\u00C3'))throw new Error(`encoding issue ${lang}/${width}`);
    if(lang==='fr'&&!text.includes('Numérisation'))throw new Error('French content missing / encoding mismatch');
    if(lang==='en'&&!text.includes('Digitization'))throw new Error('English content missing');
    const art=await page.locator('.ocr-action-art img').evaluate(img=>({loaded:img.complete&&img.naturalWidth>0,width:img.naturalWidth}));
    const motion=await page.evaluate(()=>({scan:getComputedStyle(document.querySelector('.ocr-scanline')).animationName,hero:getComputedStyle(document.querySelector('.ia-ocr-hero .hero-image')).animationName,waves:getComputedStyle(document.querySelector('.ocr-cta-waves')).animationName,triggers:window.ScrollTrigger?.getAll().length||0,orbitTweens:window.gsap?.getTweensOf(document.querySelector('.ocr-action-orbit')).length||0,gsap:!!window.gsap,scrollTrigger:!!window.ScrollTrigger,swiper:!!document.querySelector('.ocr-use-carousel').swiper}));
    if(!art.loaded||!motion.gsap||!motion.scrollTrigger||!motion.swiper||motion.scan!=='ocr-scan'||motion.hero!=='ocr-hero-zoom'||motion.waves!=='ocr-wave-drift'||motion.triggers<1||motion.orbitTweens<1)throw new Error(`asset/animation missing ${lang}/${width} ${JSON.stringify({art,motion})}`);
    await page.screenshot({path:path.join(out,`ia-ocr-full-${lang}-${width}.png`),fullPage:true,animations:'disabled'});
    if(width===1440&&lang==='fr'){
      for(const [name,selector] of [['hero','.ia-ocr-hero'],['intro','.ocr-intro'],['benefits','.ocr-benefits'],['action','.ocr-action'],['features','.ocr-features'],['uses','.ocr-uses'],['cta','.ocr-cta'],['footer','.site-footer']]){
        await page.locator(selector).first().screenshot({path:path.join(out,`ia-ocr-${name}-fr-1440.png`),animations:'disabled'});
      }
    }
    if(width===1440&&lang==='en')await page.screenshot({path:path.join(out,'ia-ocr-full-en-1440.png'),fullPage:true,animations:'disabled'});
    report.push({lang,width,...pre,visibleAfterScroll:vis,artLoaded:art.loaded,animations:motion});
    await context.close();
  }

  const navContext=await browser.newContext({viewport:{width:1440,height:900}}), navPage=await navContext.newPage();
  navPage.on('pageerror',error=>errors.push(`navigation pageerror: ${error.message}`));
  await navPage.goto(`${base}/index.html?lang=fr`,{waitUntil:'networkidle'});
  const homeAiLinks=await navPage.locator('.expertise-card .expertise-more[href="ia-ocr.html"]').count();
  if(homeAiLinks!==2)throw new Error(`home AI/OCR commercial links expected 2, got ${homeAiLinks}`);
  const headerAiLinks=await navPage.locator('.nav-popover [data-copy="menuAiOcr"][href="ia-ocr.html"]').count();
  const footerAiLinks=await navPage.locator('.site-footer .footer-column [data-copy="menuAiOcr"][href="ia-ocr.html"]').count();
  if(headerAiLinks!==1||footerAiLinks!==1)throw new Error(`shared navigation links missing: header=${headerAiLinks}, footer=${footerAiLinks}`);
  await navPage.locator('.expertise-card .expertise-more[href="ia-ocr.html"]').first().click();
  await navPage.waitForURL(/ia-ocr\.html/);
  await navPage.locator('.main-nav .nav-link[data-nav="solutions"]').click();
  await navPage.waitForURL(/solutions\.html/);
  await navPage.goto(`${base}/solutions.html?lang=fr`,{waitUntil:'networkidle'});
  const solutionsLinks=await navPage.locator('.solutions-capability-card[href="ia-ocr.html"]').count();
  if(solutionsLinks!==2)throw new Error(`solutions AI/OCR links expected 2, got ${solutionsLinks}`);
  await navPage.locator('.solutions-capability-card[href="ia-ocr.html"]').first().click();
  await navPage.waitForURL(/ia-ocr\.html/);
  await navPage.setViewportSize({width:390,height:844});
  await navPage.goto(`${base}/ia-ocr.html?lang=fr`,{waitUntil:'networkidle'});
  await navPage.locator('.ocr-uses').scrollIntoViewIfNeeded();
  await navPage.waitForTimeout(550);
  await navPage.locator('.ocr-use-next').click();
  await navPage.waitForTimeout(100);
  const carouselIndex=await navPage.locator('.ocr-use-carousel').evaluate(el=>el.swiper.activeIndex);
  if(carouselIndex<1)throw new Error('carousel next control did not advance');
  const demoHref=await navPage.locator('.ia-ocr-hero .button-glass').getAttribute('href');
  await navPage.goto(`${base}/${demoHref}`,{waitUntil:'networkidle'});
  const selected=await navPage.locator('[name="product"]').inputValue();
  if(selected!=='OCR / document processing')throw new Error(`contact product preselection failed: ${selected}`);
  const selectedLabel=await navPage.locator('[name="product"] option:checked').innerText();
  if(selectedLabel!=='IA & OCR')throw new Error(`contact product label is not localized: ${selectedLabel}`);
  await navContext.close();
  await browser.close();runningBrowser=null;
  if(errors.length)throw new Error(errors.join('\n'));
  fs.writeFileSync(path.join(out,'proof.json'),JSON.stringify({result:'PASS',checkedAt:new Date().toISOString(),responsiveRuns:report,navigation:{homeAiLinks,solutionsLinks,carouselIndex,contactProductSelected:'OCR / document processing',contactProductLabel:selectedLabel},browserErrors:errors},null,2));
  console.log(JSON.stringify({result:'PASS',runs:report.length,navigation:{homeAiLinks,solutionsLinks,carouselIndex,contactProductSelected:'OCR / document processing',contactProductLabel:selectedLabel},screenshots:out},null,2));
})().catch(async error=>{console.error(error.stack||error);await runningBrowser?.close();process.exitCode=1;});
