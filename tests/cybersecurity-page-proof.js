const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const origin = 'http://localhost:4173';
const output = path.join(__dirname, '..', 'artifacts', 'cybersecurity-page');
const widths = [2560,1920,1440,1280,1024,920,820,768,650,430,390,360];
const expected = {
  fr: ['Protégez vos données, vos activités et votre croissance.','Une plateforme sécurisée pour vos données sensibles.','Une protection pensée pour votre organisation.','Renforcez la sécurité de votre entreprise avec AZNAVO.'],
  en: ['Protect your data, your operations and your growth.','A secure platform for your sensitive data.','Protection designed around your organization.','Strengthen your business security with AZNAVO.']
};

(async()=>{
  await fs.mkdir(output,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const failures=[], summary=[];
  for(const width of widths)for(const lang of ['fr','en']){
    const page=await browser.newPage({viewport:{width,height:width>=1280?1000:900},isMobile:width<=430,hasTouch:width<=820,reducedMotion:'no-preference'});
    const consoleErrors=[];page.on('pageerror',e=>consoleErrors.push(e.message));page.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text())});
    try{
      await page.goto(`${origin}/cybersecurity.html?lang=${lang}`,{waitUntil:'domcontentloaded'});
      await page.locator('.cyber-expertise-card').first().waitFor({state:'visible',timeout:10000});
      await page.waitForTimeout(280);
      const initial=await page.evaluate(()=>({
        title:document.querySelector('.hero-content h1')?.innerText,
        heroSrc:document.querySelector('.hero-image')?.getAttribute('src'),
        heroLoaded:document.querySelector('.hero-image')?.naturalWidth>0,
        heroHeight:Math.round(document.querySelector('.page-hero').getBoundingClientRect().height),
        pageWidth:document.documentElement.scrollWidth,
        menuToggle:getComputedStyle(document.querySelector('.menu-toggle')).display,
        headerRight:Math.round(document.querySelector('.site-header').getBoundingClientRect().right),
        cards:document.querySelectorAll('.cyber-expertise-card').length,
        text:[...document.querySelectorAll('.cyber-secure-copy h2,.cyber-section-heading h2,.cyber-contact-inner h2')].map(x=>x.innerText),
        media:Object.fromEntries(['.cyber-secure-art','.cyber-twin-panel'].map(sel=>{const e=document.querySelector(sel),r=e.getBoundingClientRect();return [sel,{w:Math.round(r.width),h:Math.round(r.height)}]})),
        hasSecure:document.querySelector('.cyber-secure-feature')!==null,
        hasTwin:document.querySelector('.cyber-twin-panel')!==null,
        demoHref:document.querySelector('.cyber-secure-actions .button-light')?.getAttribute('href'),
        twinHref:document.querySelector('.cyber-twin-copy .button')?.getAttribute('href'),
        contactDemo:document.querySelector('.cyber-contact-actions .button-outline')?.getAttribute('href'),
        atlas:[...document.querySelectorAll('.cyber-expertise-image')].map(e=>getComputedStyle(e).backgroundPosition)
      }));
      if(initial.title!==expected[lang][0])failures.push(`${width}/${lang}: hero title ${initial.title}`);
      if(!initial.heroLoaded)failures.push(`${width}/${lang}: hero image failed ${initial.heroSrc}`);
      if(initial.pageWidth>width+1)failures.push(`${width}/${lang}: horizontal overflow ${initial.pageWidth}`);
      if(width<=1000&&initial.menuToggle==='none')failures.push(`${width}/${lang}: tablet/mobile navigation toggle is hidden`);
      if(initial.headerRight>width+1)failures.push(`${width}/${lang}: header exceeds the viewport`);
      if(initial.cards!==6)failures.push(`${width}/${lang}: expected six expertise cards, got ${initial.cards}`);
      if(!initial.hasSecure||!initial.hasTwin)failures.push(`${width}/${lang}: missing SecureCloud or CyberTwin section`);
      if(initial.demoHref!=='contact.html?product=SecureCloud&demo=1')failures.push(`${width}/${lang}: SecureCloud demo CTA target incorrect`);
      if(initial.twinHref!=='product-cybertwin.html')failures.push(`${width}/${lang}: CyberTwin CTA target incorrect`);
      if(initial.contactDemo!=='contact.html?product=Cybersecurity&demo=1')failures.push(`${width}/${lang}: Cybersecurity demo CTA target incorrect`);
      if(initial.atlas.length!==6||new Set(initial.atlas).size!==6)failures.push(`${width}/${lang}: expertise images not unique`);
      if(width>=1280&&(initial.heroHeight<420||initial.heroHeight>460))failures.push(`${width}/${lang}: desktop hero height outside 420-460 (${initial.heroHeight})`);
      if(width>650){const h=initial.media['.cyber-secure-art'];if(h.w<200||h.h<120)failures.push(`${width}/${lang}: SecureCloud art too small`)}
      for(let y=0;y<await page.evaluate(()=>document.documentElement.scrollHeight);y+=Math.max(400,Math.round(page.viewportSize().height*.72))){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(120)}
      await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(1100);
      const visibility=await page.locator('.cyber-secure-copy h2,.cyber-secure-art,.cyber-secure-points li,.cyber-expertise-card,.cyber-twin-copy>*,.cyber-twin-art,.cyber-twin-points li,.cyber-commitment,.cyber-contact-inner>*').evaluateAll(els=>els.map(e=>({text:e.innerText||e.getAttribute('aria-label'),opacity:Number(getComputedStyle(e).opacity),visibility:getComputedStyle(e).visibility,rect:e.getBoundingClientRect().height})));
      const hidden=visibility.filter(x=>x.opacity<.98||x.visibility==='hidden'||x.rect<1);if(hidden.length)failures.push(`${width}/${lang}: content hidden after scroll: ${hidden.slice(0,3).map(x=>x.text).join('|')}`);
      if(consoleErrors.length)failures.push(`${width}/${lang}: browser errors ${consoleErrors.join(' || ')}`);
      if([1920,820,390].includes(width)){
        await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(900);
        await page.screenshot({path:path.join(output,`cybersecurity-${lang}-${width}-full.png`),fullPage:true,animations:'disabled'});
        await page.locator('.cyber-secure-feature').screenshot({path:path.join(output,`cyber-securecloud-${lang}-${width}.png`),animations:'disabled'});
        await page.locator('.cyber-expertise-section').screenshot({path:path.join(output,`cyber-expertise-${lang}-${width}.png`),animations:'disabled'});
        await page.locator('.cyber-twin-panel').screenshot({path:path.join(output,`cybertwin-${lang}-${width}.png`),animations:'disabled'});
      }
      summary.push({width,lang,heroHeight:initial.heroHeight,heroLoaded:initial.heroLoaded,cards:initial.cards,overflow:initial.pageWidth-width,errors:consoleErrors.length});
    }catch(e){failures.push(`${width}/${lang}: ${e.stack||e.message}`)}finally{await page.close()}
  }
  const form=await browser.newPage();
  try{await form.goto(`${origin}/contact.html?product=Cybersecurity&demo=1&lang=fr`,{waitUntil:'domcontentloaded'});await form.waitForTimeout(300);const value=await form.locator('.contact-form [name="product"]').inputValue();if(value!=='Cybersecurity')failures.push(`contact preset failed, value=${value}`);else summary.push({contactPreset:value});}catch(e){failures.push(`contact preset: ${e.message}`)}finally{await form.close()}
  const nav=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  try{
    await nav.goto(`${origin}/index.html?lang=fr`,{waitUntil:'domcontentloaded'});
    await nav.locator('.menu-toggle').click();
    await Promise.all([nav.waitForURL('**/cybersecurity.html*'),nav.locator('.main-nav a[data-nav="cybersecurity"]').click()]);
    await nav.waitForTimeout(350);
    await nav.locator('.menu-toggle').click();
    await nav.locator('[data-lang="fr"]').click();
    const french=await nav.locator('.hero-content h1').innerText();
    if(french!==expected.fr[0])failures.push(`French language toggle click failed: ${french}`);
    await nav.locator('[data-lang="en"]').click();
    const english=await nav.locator('.hero-content h1').innerText();
    if(english!==expected.en[0])failures.push(`language toggle click failed: ${english}`);
    await nav.locator('.menu-toggle').click();
    await Promise.all([nav.waitForURL('**/securecloud.html*'),nav.locator('.hero-actions .button-primary').click()]);
    summary.push({mobileNavClick:'cybersecurity.html',languageToggle:english,secureCloudClick:'securecloud.html'});
  }catch(e){failures.push(`navigation/language click: ${e.message}`)}finally{await nav.close()}
  await browser.close();
  console.log(JSON.stringify({pass:failures.length===0,checks:summary.length,failures,summary},null,2));
  if(failures.length)process.exitCode=1;
})();
