const { chromium } = require('playwright');
const { productDetails } = require('../site-content');
const base = 'http://127.0.0.1:4173';

(async () => {
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const page = await browser.newPage({viewport:{width:1440,height:1000}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const failures=[];
  const listing=await page.goto(`${base}/products.html`,{waitUntil:'networkidle'});
  if(listing.status()!==200)failures.push('product catalogue did not load');
  const cards=await page.locator('.product-card').evaluateAll(nodes=>nodes.map(node=>({href:node.querySelector('.product-overview-link').getAttribute('href'),contact:node.querySelector('.product-contact-link').getAttribute('href')})));
  if(cards.length!==15)failures.push(`expected 15 product overviews, found ${cards.length}`);
  if(cards.some(card=>/demo\.html|\.html\.html|newmedica\//i.test(card.href)))failures.push('a catalogue card still links to a demo application');
  const pages=[];
  for(const product of productDetails){
    const response=await page.goto(`${base}/product-${product.slug}.html?lang=fr`,{waitUntil:'networkidle'});
    if(response.status()!==200)failures.push(`${product.slug}: page returned ${response.status()}`);
    const fr=await page.locator('h1').innerText();
    const sections=await page.locator('.product-detail-panel').count();
    if(fr!==product.name||sections!==2||!(await page.locator('.product-sector-tags span').count()))failures.push(`${product.slug}: incomplete French overview`);
    await page.locator('[data-lang="en"]').click();
    await page.waitForTimeout(80);
    if(!(await page.locator('.product-detail-intro>p').innerText()).includes(product.description[0]))failures.push(`${product.slug}: English copy did not switch`);
    const demoHref=await page.locator('.product-detail-cta .button-primary').getAttribute('href');
    if(!demoHref.includes(`product=${encodeURIComponent(product.name)}`)||!demoHref.includes('demo=1'))failures.push(`${product.slug}: demo CTA does not preselect this product`);
    pages.push(product.slug);
  }
  for(const name of [productDetails[0].name,productDetails[6].name,productDetails[14].name]){
    await page.goto(`${base}/contact.html?product=${encodeURIComponent(name)}&demo=1`,{waitUntil:'networkidle'});
    const chosen=await page.locator('[name="product"]').inputValue();
    if(chosen!==name)failures.push(`contact form did not preselect ${name}`);
  }
  for(const file of ['aznavo-one-ai.html','AZNAVO_CyberTwin_Demo.html','erp-crm.html.html','law-demo.html.html','compta.html.html','cabinet-medical.html','aznavo-dental-suite (1).html','location.html','formapilot.html','pharmacie.html','immobilier-demo.html','Logistics Platform.html','Prototype_AI_Hotel_Tunisie.html','newmedica/index.html','newmedica/suite/index.html']){
    const response=await page.request.get(`${base}/${encodeURI(file)}`);
    if(response.status()!==200)failures.push(`preserved local application missing: ${file} (${response.status()})`);
  }
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:width===390?844:1000});
    await page.goto(`${base}/?lang=fr`,{waitUntil:'networkidle'});
    const boundary=await page.evaluate(()=>{const cta=document.querySelector('.footer-cta-band'),footer=document.querySelector('.site-footer'),wave=document.querySelector('.footer-wave');return{tag:cta.tagName,parent:cta.parentElement.tagName,gap:Math.round(footer.getBoundingClientRect().top-cta.getBoundingClientRect().bottom),width:Math.round(cta.getBoundingClientRect().width),viewport:innerWidth,background:getComputedStyle(wave).backgroundImage}});
    if(boundary.tag!=='SECTION'||boundary.parent!=='BODY'||boundary.gap>1||boundary.width!==boundary.viewport||!boundary.background.includes('cta-digital-wave-v2.webp'))failures.push(`${width}px contact banner/footer composition: ${JSON.stringify(boundary)}`);
  }
  if(errors.length)failures.push(...errors.map(error=>`browser error: ${error}`));
  await browser.close();
  console.log(JSON.stringify({productOverviewPages:pages.length,checkedLanguages:['fr','en'],preservedLocalApplications:15,failures},null,2));
  if(failures.length)process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
