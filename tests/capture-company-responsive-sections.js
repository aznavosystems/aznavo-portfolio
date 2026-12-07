const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const out = path.resolve(__dirname, '..', 'artifacts', 'phase11-company-responsive');
const widths = [[390, 'phone'], [768, 'tablet'], [1024, 'half-screen'], [1440, 'desktop']];

(async () => {
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1500 } });
  const report = [];
  await page.goto('http://127.0.0.1:4173/company.html?lang=fr', { waitUntil: 'networkidle' });
  for (const [width, label] of widths) {
    await page.setViewportSize({ width, height: 1500 });
    await page.evaluate(() => { const section=document.querySelector('.company-secure');window.scrollTo(0,section.getBoundingClientRect().top+scrollY-120); });
    await page.waitForTimeout(1100);
    await page.locator('.company-secure').screenshot({ path: path.join(out, `securecloud-${label}-${width}.png`), animations: 'disabled' });
    await page.evaluate(() => { const section=document.querySelector('.company-ambition');window.scrollTo(0,section.getBoundingClientRect().top+scrollY-innerHeight*.24); });
    await page.waitForTimeout(1150);
    const layout = await page.evaluate(() => {
      const rect = selector => { const r=document.querySelector(selector).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}; };
      const section=rect('.company-ambition'),inner=rect('.company-ambition-inner'),globe=rect('.company-globe'),image=rect('.company-globe>img');
      const orbits=[...document.querySelectorAll('.company-globe-orbit')].map(node=>{const r=node.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}});
      const title=rect('.company-ambition-copy h2');
      return {section,inner,globe,image,orbits,copyTitle:title,centerDelta:Math.abs(inner.left+inner.width/2-globe.left-globe.width/2),imageFits:image.left>=section.left-1&&image.right<=section.right+1&&image.top>=section.top-1&&image.bottom<=section.bottom-24,orbitsFit:orbits.every(orbit=>orbit.left>=section.left-1&&orbit.right<=section.right+1&&orbit.top>=section.top-1&&orbit.bottom<=section.bottom+1),secureFeatureCount:document.querySelectorAll('.company-secure-copy ul li').length,secureButtonCount:document.querySelectorAll('.company-secure .company-actions .button').length};
    });
    report.push({ width, layout });
    await page.locator('.company-ambition').screenshot({ path: path.join(out, `ambition-${label}-${width}.png`), animations: 'disabled' });
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 2));
})();
