const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const base = 'http://127.0.0.1:4173';
const output = path.resolve(__dirname, '..', 'artifacts', 'software-saas-art-position-proof');
const widths = [2560,1920,1800,1600,1440,1024,820,390];
fs.mkdirSync(output, { recursive: true });

async function measure(page) {
  return page.evaluate(() => {
    const art=document.querySelector('.software-portfolio-art'), image=art.querySelector(':scope > img'), copy=document.querySelector('.software-portfolio-copy');
    const rings=[...art.querySelectorAll('.software-platform-ring')];
    const rect=element=>{const r=element.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    const imageRect=rect(image), copyRect=rect(copy), ringRects=rings.map(rect);
    const separation=innerWidth>=901?copyRect.left-Math.max(imageRect.right,...ringRects.map(r=>r.right)):copyRect.top-Math.max(imageRect.bottom,...ringRects.map(r=>r.bottom));
    return {width:innerWidth,mode:innerWidth>=901?'horizontal':'vertical',separation:Math.round(separation),image:imageRect,rings:ringRects,copy:copyRect,transform:getComputedStyle(art).transform};
  });
}

async function main() {
  const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'}), failures=[];
  for(const width of widths){
    const mobile=width<500, page=await browser.newPage({viewport:{width,height:mobile?844:1000},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1});
    await page.addInitScript(()=>localStorage.setItem('aznavo-lang','fr'));
    await page.goto(`${base}/software-saas.html?lang=fr`,{waitUntil:'networkidle'});
    const scene=page.locator('.software-portfolio-scene');await scene.scrollIntoViewIfNeeded();await page.waitForTimeout(130);
    const during=await measure(page);await page.waitForTimeout(1050);const settled=await measure(page);
    if(during.separation<50||settled.separation<50)failures.push(`${width}px: illustration, platform or rings approach the copy inside 50px (${JSON.stringify({during:during.separation,settled:settled.separation})})`);
    if([1920,820,390].includes(width))await scene.screenshot({path:path.join(output,`portfolio-position-${width}.png`),animations:'disabled'});
    console.log(JSON.stringify({width,during:during.separation,settled:settled.separation,mode:settled.mode,imageWidth:Math.round(settled.image.width)}));
    await page.close();
  }
  await browser.close();console.log(JSON.stringify({output,failures},null,2));
  if(failures.length)process.exitCode=1;else console.log('PASS: portfolio illustration spacing stays at least 50px from copy during and after the entrance animation at all tested widths.');
}
main().catch(error=>{console.error(error);process.exitCode=1});
