const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const root=path.resolve(__dirname,'..');
const out=path.join(root,'artifacts','phase12-contact');
const widths=[320,360,375,390,414,430,540,600,630,650,768,820,1024,1280,1366,1440,1920,2560];
const views=[[1440,'desktop'],[630,'half-screen'],[768,'tablet'],[390,'mobile']];

(async()=>{
  await fs.mkdir(out,{recursive:true});
  const browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
  const errors=[];const failures=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error'&&!message.text().includes('favicon'))errors.push(message.text());});
  await page.goto('http://127.0.0.1:4173/contact.html?lang=fr',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.querySelector('.site-footer')?.dataset.sharedFooter==='true');
  await page.waitForTimeout(250);
  const initial=await page.evaluate(()=>({title:document.querySelector('.contact-hero h1')?.textContent.trim(),formTitle:document.querySelector('.contact-form-heading h2')?.textContent.trim(),inquiry:[...document.querySelector('[name="inquiry"]').options].slice(1).map(o=>o.textContent.trim()),products:document.querySelector('[name="product"]').options.length-1,companyRequired:document.querySelector('[name="company"]').required,email:document.querySelector('.contact-detail-card[href^="mailto:"]')?.getAttribute('href'),phone:document.querySelector('.contact-detail-card[href^="tel:"]')?.getAttribute('href'),footer:document.querySelector('.site-footer')?.dataset.sharedFooter,heroLoaded:document.querySelector('.contact-hero .hero-image')?.naturalWidth>0,architectureLoaded:document.querySelector('.contact-architecture img')?.naturalWidth>0,logo:document.querySelector('.site-header .brand-lockup img')?.getAttribute('src'),headerBackground:getComputedStyle(document.querySelector('.site-header')).backgroundColor,heroHeight:document.querySelector('.contact-hero').getBoundingClientRect().height,sharedHeroHeight:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--az-hero-height'))}));
  if(initial.title!=='Parlons de votre projet.')failures.push(`French hero title not rendered: ${initial.title}`);
  if(initial.products!==16)failures.push(`Expected 16 products; got ${initial.products}`);
  if(initial.companyRequired)failures.push('Company field should be optional');
  if(initial.inquiry.join('|')!=='Demander une démonstration|Obtenir des informations|Demander un devis|Proposer un partenariat|Assistance technique|Autre demande')failures.push('French inquiry list differs from requested six options');
  if(initial.email!=='mailto:aznavosystems@gmail.com'||initial.phone!=='tel:+21626956122')failures.push('Official email or phone link is incorrect');
  if(!initial.footer||!initial.heroLoaded||!initial.architectureLoaded)failures.push('Shared footer or one of the contact illustrations did not load');
  if(initial.logo!=='assets/brand-home/aznavo-logo.png'||!initial.headerBackground.includes('255, 255, 255'))failures.push('Contact header does not use the common white header and color logo');
  if(Math.abs(initial.heroHeight-initial.sharedHeroHeight)>1)failures.push('Contact hero does not use the shared responsive hero height');

  for(const width of widths){
    await page.setViewportSize({width,height:960});
    const metrics=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,form:document.querySelector('.contact-form').getBoundingClientRect().width,hero:document.querySelector('.contact-hero').getBoundingClientRect().height,sharedHero:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--az-hero-height')),footer:document.querySelector('.site-footer').getBoundingClientRect().width}));
    if(metrics.scroll>metrics.width)failures.push(`${width}px horizontal overflow: ${metrics.scroll}px`);
    if(metrics.form<280)failures.push(`${width}px contact form too narrow: ${metrics.form}px`);
    if(Math.abs(metrics.hero-metrics.sharedHero)>1)failures.push(`${width}px contact hero differs from shared height: ${metrics.hero}px vs ${metrics.sharedHero}px`);
  }
  const navEntries=await page.evaluate(()=>performance.getEntriesByType('navigation').length);
  if(navEntries!==1)failures.push(`Viewport resizing caused navigation entries: ${navEntries}`);
  await page.setViewportSize({width:768,height:900});
  const tabletMenu=page.locator('.menu-toggle');
  if(!(await tabletMenu.isVisible()))failures.push('Tablet header does not expose the navigation menu button');
  await tabletMenu.click();
  if(!(await page.locator('.main-nav.open .header-cta').isVisible()))failures.push('Tablet menu does not expose the contact CTA');
  await tabletMenu.click();
  const revealForCapture=async()=>{await page.evaluate(async()=>{const step=Math.round(innerHeight*.72),end=document.documentElement.scrollHeight;for(let y=0;y<end;y+=step){scrollTo(0,y);await new Promise(resolve=>setTimeout(resolve,110));}scrollTo(0,0);});await page.waitForTimeout(800);};

  for(const [width,label] of views){
    await page.setViewportSize({width,height:label==='mobile'?850:1000});
    await revealForCapture();
    if(label==='mobile'){
      const motion=await page.locator('.contact-architecture').evaluate(node=>node.classList.contains('is-visible'));
      const ctas=await page.locator('.site-footer .footer-cta-band>.button').count();
      if(!motion)failures.push('Contact illustration did not reveal during a real scroll');
      if(ctas!==0)failures.push('Contact footer repeats CTA buttons despite the existing form');
    }
    await page.screenshot({path:path.join(out,`contact-${label}-fr.png`),fullPage:true,animations:'disabled'});
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.locator('.language-option[data-lang="en"]').click();
  await page.waitForTimeout(200);
  const english=await page.evaluate(()=>({lang:document.documentElement.lang,title:document.querySelector('.contact-hero h1')?.textContent.trim(),inquiries:[...document.querySelector('[name="inquiry"]').options].slice(1).map(o=>o.textContent.trim()),consent:document.querySelector('.contact-form [name="consent"]')?.required}));
  if(english.lang!=='en'||english.title!=="Let’s talk about your project.")failures.push('English page copy did not switch correctly');
  if(english.inquiries[0]!=='Request a demonstration'||english.inquiries.length!==6||!english.consent)failures.push('English form options or required consent are incorrect');
  await page.setViewportSize({width:390,height:850});await revealForCapture();await page.screenshot({path:path.join(out,'contact-mobile-en.png'),fullPage:true,animations:'disabled'});

  const productNames=await page.evaluate(()=>[...document.querySelector('[name="product"]').options].slice(1).map(option=>option.value));
  for(const name of productNames){
    const query=new URLSearchParams({product:name,demo:'1',lang:'en'});
    await page.goto(`http://127.0.0.1:4173/contact.html?${query}`,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.querySelector('[name="product"]')?.options.length===17);
    const selection=await page.evaluate(()=>({product:document.querySelector('[name="product"]').value,inquiry:document.querySelector('[name="inquiry"]').value}));
    if(selection.product!==name)failures.push(`Product deep link failed to preselect ${name}`);
    if(selection.inquiry!=='Request a demonstration')failures.push(`Demo deep link failed to preselect for ${name}`);
  }

  await page.goto('http://127.0.0.1:4173/contact.html?lang=fr',{waitUntil:'networkidle'});await page.setViewportSize({width:390,height:850});
  await page.locator('[data-contact-intent="partnership"]').click();
  const partnership=await page.evaluate(()=>({value:document.querySelector('[name="inquiry"]').value,productHidden:document.querySelector('.contact-product-field').hidden,navigation:performance.getEntriesByType('navigation').length}));
  if(partnership.value!=='Proposer un partenariat'||!partnership.productHidden||partnership.navigation!==1)failures.push('Partnership action does not select and scroll within the page');
  await page.setViewportSize({width:1440,height:1000});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(300);await page.locator('.language-option[data-lang="en"]').click();await page.waitForFunction(()=>document.querySelector('[name="inquiry"]')?.value==='Propose a partnership');
  if(await page.locator('[name="inquiry"]').inputValue()!=='Propose a partnership')failures.push('Selected request type was not preserved across language changes');
  await page.locator('.language-option[data-lang="fr"]').click();await page.waitForTimeout(120);
  await page.locator('.privacy-details summary').click();
  if(!(await page.locator('.privacy-details').evaluate(node=>node.open)))failures.push('Inline privacy information did not open');
  await page.locator('.contact-form button[type="submit"]').click();
  const validation=await page.evaluate(()=>({valid:document.querySelector('.contact-form').checkValidity(),status:document.querySelector('.form-message').textContent.trim(),focused:document.activeElement?.name}));
  if(validation.valid||!validation.status||validation.focused!=='name')failures.push('Required field validation did not stop an incomplete submission');

  const footerEmail='client@example.com';
  await page.locator('.footer-newsletter input[type="email"]').fill(footerEmail);
  await page.locator('.footer-newsletter button[type="submit"]').click();
  await page.waitForURL(url=>url.pathname.endsWith('/contact.html')&&url.searchParams.get('email')===footerEmail);
  const footerContact=await page.evaluate(()=>({email:document.querySelector('.contact-form [name="email"]')?.value,lang:new URL(location.href).searchParams.get('lang')}));
  if(footerContact.email!==footerEmail||footerContact.lang!=='fr')failures.push('Footer email did not continue into the bilingual contact form');

  const videoContext=await browser.newContext({viewport:{width:390,height:844},recordVideo:{dir:out,size:{width:390,height:844}},reducedMotion:'no-preference',isMobile:true,hasTouch:true});
  const videoPage=await videoContext.newPage();
  videoPage.on('pageerror',error=>errors.push(error.message));
  await videoPage.goto('http://127.0.0.1:4173/contact.html?lang=fr',{waitUntil:'networkidle'});await videoPage.waitForTimeout(300);
  for(const selector of ['.contact-form','.contact-detail-card','.contact-expert-card','.contact-architecture','.site-footer']){
    await videoPage.locator(selector).first().scrollIntoViewIfNeeded();await videoPage.waitForTimeout(650);
  }
  await videoPage.evaluate(()=>scrollTo(0,0));await videoPage.waitForTimeout(500);
  const recordedVideo=videoPage.video();
  await videoContext.close();
  if(recordedVideo)await recordedVideo.saveAs(path.join(out,'contact-scroll-mobile-phase12.webm'));
  const videos=(await fs.readdir(out)).filter(name=>name.endsWith('.webm'));
  if(!videos.length)failures.push('Mobile scroll video was not produced');
  await browser.close();
  if(errors.length)failures.push(`Browser errors: ${errors.join(' | ')}`);
  console.log(JSON.stringify({initial,english,partnership,validation,widths:widths.length,captures:await fs.readdir(out),errors,failures},null,2));
  if(failures.length)process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
