const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const origin = 'http://127.0.0.1:4173';
const pages = [['home','index.html'],['solutions','solutions.html'],['securecloud','securecloud.html'],['software-saas','software-saas.html'],['ia-ocr','ia-ocr.html'],['products','products.html'],['industries','industries.html'],['cybersecurity','cybersecurity.html'],['cloud-ai','cloud-ai.html']];
const output = path.resolve('artifacts/phase10-7-mobile-review');

(async()=>{
  await fs.mkdir(output,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const captures=[];
  for(const [name,route] of pages) for(const lang of ['fr','en']) {
    const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'no-preference'});
    const page=await context.newPage();
    await page.goto(`${origin}/${route}?lang=${lang}`,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.querySelector('.page-hero h1')?.textContent.trim().length>0);
    await page.evaluate(async()=>{await Promise.all([...document.images].map(async image=>{image.loading='eager';try{await image.decode()}catch{}}))});
    const maxScroll=await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
    for(let y=0;y<maxScroll;y+=620){await page.evaluate(pos=>window.scrollTo(0,pos),y);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));}
    await page.evaluate(pos=>window.scrollTo(0,pos),maxScroll);
    await page.waitForTimeout(2700);
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.waitForTimeout(800);
    await page.waitForTimeout(250);
    const full=path.join(output,`${name}-${lang}-390-full.png`);
    const hero=path.join(output,`${name}-${lang}-390-hero.png`);
    await page.screenshot({path:full,fullPage:true,animations:'disabled',timeout:45000});
    await page.locator('.page-hero').screenshot({path:hero,animations:'disabled',timeout:20000});
    captures.push({page:name,lang,width:390,full:path.basename(full),hero:path.basename(hero),height:await page.evaluate(()=>document.documentElement.scrollHeight)});
    await context.close();
  }
  await browser.close();
  await fs.writeFile(path.join(output,'captures.json'),JSON.stringify({generatedAt:new Date().toISOString(),captures},null,2));
  console.log(JSON.stringify({captures:captures.length,directory:output},null,2));
})().catch(error=>{console.error(error);process.exitCode=1});
