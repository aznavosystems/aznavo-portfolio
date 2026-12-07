const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const origin='http://127.0.0.1:4173';
const pages=[['home','index.html'],['solutions','solutions.html'],['securecloud','securecloud.html'],['software-saas','software-saas.html'],['ia-ocr','ia-ocr.html'],['products','products.html'],['industries','industries.html'],['cybersecurity','cybersecurity.html'],['cloud-ai','cloud-ai.html']];
const output=path.resolve('artifacts/phase10-7-mobile-review/videos');

(async()=>{
  await fs.mkdir(output,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const videos=[];
  for(const [name,route] of pages){
    const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'no-preference',recordVideo:{dir:output,size:{width:390,height:844}}});
    const page=await context.newPage();
    await page.goto(`${origin}/${route}?lang=fr`,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.querySelector('.page-hero h1')?.textContent.trim().length>0);
    await page.waitForTimeout(900);
    const max=await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
    const step=560;
    for(let y=0;y<max;y+=step){
      await page.evaluate(pos=>window.scrollTo({top:pos,behavior:'smooth'}),y+step);
      await page.waitForTimeout(720);
    }
    await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'}));
    await page.waitForTimeout(1100);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'}));
    await page.waitForTimeout(1100);
    const video=page.video();
    await context.close();
    const source=await video.path();
    const target=path.join(output,`${name}-fr-mobile-scroll.webm`);
    await fs.copyFile(source,target);
    videos.push({page:name,lang:'fr',viewport:'390x844',file:path.basename(target),bytes:(await fs.stat(target)).size});
  }
  await browser.close();
  await fs.writeFile(path.join(output,'videos.json'),JSON.stringify({generatedAt:new Date().toISOString(),videos},null,2));
  console.log(JSON.stringify({videos:videos.length,directory:output,files:videos.map(video=>video.file)},null,2));
})().catch(error=>{console.error(error);process.exitCode=1});
