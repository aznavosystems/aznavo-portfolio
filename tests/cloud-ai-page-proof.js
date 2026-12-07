const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const origin = 'http://localhost:4173';
const output = path.join(__dirname, '..', 'artifacts', 'cloud-ai-proof');
const widths = [2560,1920,1440,1280,1024,920,820,768,650,430,390,360];
const expected = {
  fr: ['Le Cloud et l’IA au service de votre performance.','Une plateforme Cloud sécurisée pour vos données et vos équipes.','AZNAVO One AI.','Un écosystème complet, du Cloud à l’IA.'],
  en: ['Cloud and AI for better performance.','A secure Cloud platform for your data and teams.','AZNAVO One AI.','An integrated ecosystem, from Cloud to AI.']
};

(async()=>{
  await fs.mkdir(output,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const failures=[],summary=[];
  for(const width of widths)for(const lang of ['fr','en']){
    const page=await browser.newPage({viewport:{width,height:width>=1280?1000:900},isMobile:width<=430,hasTouch:width<=820,reducedMotion:'no-preference'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
    try{
      await page.goto(`${origin}/cloud-ai.html?lang=${lang}`,{waitUntil:'domcontentloaded'});
      await page.locator('.cloud-ai-card').first().waitFor({state:'visible',timeout:10000});
      await page.waitForTimeout(300);
      const initial=await page.evaluate(()=>({
        lang:document.documentElement.lang,title:document.querySelector('.hero-content h1')?.innerText,
        heroHeight:Math.round(document.querySelector('.page-hero').getBoundingClientRect().height),
        heroLoaded:document.querySelector('.hero-image')?.naturalWidth>0,heroSrc:document.querySelector('.hero-image')?.getAttribute('src'),
        secure:document.querySelector('.cloud-ai-secure-copy h2')?.innerText,one:document.querySelector('.cloud-ai-one h2')?.innerText,
        heading:document.querySelector('.cloud-ai-heading h2')?.innerText,cards:document.querySelectorAll('.cloud-ai-card').length,
        images:[...document.querySelectorAll('.cloud-ai-card img')].map(x=>x.getAttribute('src')),
        securePoints:document.querySelectorAll('.cloud-ai-secure-points li').length,onePoints:document.querySelectorAll('.cloud-ai-one-points li').length,
        benefits:document.querySelectorAll('.cloud-ai-benefit').length,scrollWidth:document.documentElement.scrollWidth,
        buttons:[...document.querySelectorAll('.hero-actions a')].map(a=>a.getAttribute('href'))
      }));
      if(initial.lang!==lang)failures.push(`${width}/${lang}: document language mismatch`);
      if(initial.title!==expected[lang][0])failures.push(`${width}/${lang}: hero translation mismatch (${initial.title})`);
      if(initial.secure!==expected[lang][1]||initial.one!==expected[lang][2]||initial.heading!==expected[lang][3])failures.push(`${width}/${lang}: section translation mismatch`);
      if(!initial.heroLoaded||!initial.heroSrc.includes('cloud-ai-hero-panorama.png'))failures.push(`${width}/${lang}: panoramic hero failed to load`);
      if(initial.cards!==6||new Set(initial.images).size!==6)failures.push(`${width}/${lang}: expected six distinct expertise images`);
      if(initial.securePoints!==6||initial.onePoints!==4||initial.benefits!==4)failures.push(`${width}/${lang}: feature or benefit count mismatch`);
      if(initial.scrollWidth>width)failures.push(`${width}/${lang}: horizontal overflow (${initial.scrollWidth})`);
      if(width>650&&(initial.heroHeight<420||initial.heroHeight>460))failures.push(`${width}/${lang}: desktop hero height ${initial.heroHeight}px`);
      if(initial.buttons[0]!=='securecloud.html'||initial.buttons[1]!=='#cloud-expertise')failures.push(`${width}/${lang}: hero commercial link mismatch`);
      const directDemo=await page.locator('a[href*="demo"],a[href*="login"],a[href*="signup"]').evaluateAll(els=>els.map(a=>a.getAttribute('href')).filter(h=>h&&!h.startsWith('contact.html')));
      if(directDemo.length)failures.push(`${width}/${lang}: direct demo/application link found`);
      const revealSelectors='.cloud-ai-secure-copy h2,.cloud-ai-secure-art,.cloud-ai-secure-points li,.cloud-ai-one-copy h2,.cloud-ai-one-points li,.cloud-ai-card,.cloud-ai-benefit,.cloud-ai-cta-inner>*';
      const pageHeight=await page.evaluate(()=>document.documentElement.scrollHeight);
      for(let y=0;y<pageHeight;y+=Math.max(420,Math.round(page.viewportSize().height*.72))){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(95)}
      await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(1000);
      const after=await page.locator(revealSelectors).evaluateAll(els=>els.map(e=>({opacity:Number(getComputedStyle(e).opacity),visibility:getComputedStyle(e).visibility,height:e.getBoundingClientRect().height})));
      if(after.some(e=>e.opacity<.98||e.visibility==='hidden'||e.height<1))failures.push(`${width}/${lang}: hidden content after scroll`);
      const unloaded=await page.locator('.cloud-ai-card img').evaluateAll(xs=>xs.filter(x=>!x.naturalWidth).map(x=>x.src));
      if(unloaded.length)failures.push(`${width}/${lang}: card image failed to load: ${unloaded.join(', ')}`);
      if(errors.length)failures.push(`${width}/${lang}: browser errors ${errors.join(' || ')}`);
      if([1920,820,390].includes(width)){
        await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(900);
        const suffix=`${lang}-${width}`;
        await page.screenshot({path:path.join(output,`cloud-ai-${suffix}-full.png`),fullPage:true,animations:'disabled'});
        for(const [selector,name] of [['.cloud-ai-secure','securecloud'],['.cloud-ai-one','one-ai'],['.cloud-ai-expertise','expertise'],['.cloud-ai-benefits','benefits'],['.cloud-ai-cta','cta']])await page.locator(selector).screenshot({path:path.join(output,`cloud-ai-${suffix}-${name}.png`),animations:'disabled'});
      }
      summary.push({width,lang,heroHeight:initial.heroHeight,heroLoaded:initial.heroLoaded,cards:initial.cards,imagesLoaded:initial.images.length-unloaded.length,overflow:initial.scrollWidth-width,errors:errors.length});
    }catch(e){failures.push(`${width}/${lang}: ${e.stack||e.message}`)}finally{await page.close()}
  }
  const navPage=await browser.newPage({viewport:{width:1440,height:900}});
  await navPage.goto(`${origin}/cybersecurity.html?lang=fr`,{waitUntil:'domcontentloaded'});
  await navPage.locator('.site-header').waitFor();
  await navPage.locator('.site-header a[data-nav="cloud"]').click();
  await navPage.waitForURL('**/cloud-ai.html');
  if(await navPage.locator('h1').innerText()!==expected.fr[0])failures.push('navigation Cybersecurity -> Cloud & AI failed');
  const images=[...await fs.readdir(output)];
  await navPage.close();await browser.close();
  const result={pass:failures.length===0,checks:widths.length*2+1,failures,summary,captures:images};
  console.log(JSON.stringify(result,null,2));
  if(failures.length)process.exit(1);
})();
