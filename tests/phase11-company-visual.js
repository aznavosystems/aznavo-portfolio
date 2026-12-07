const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'artifacts', 'phase11-company');
const widths = [320,360,375,390,414,430,540,600,630,650,768,820,1024,1280,1366,1440,1920,2560];

(async () => {
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('http://127.0.0.1:4173/company.html?lang=fr', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  const failures = [];
  const revealPage = async target => {
    const height = await target.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 700) {
      await target.evaluate(value => window.scrollTo(0, value), y);
      await target.waitForTimeout(180);
    }
    await target.evaluate(() => window.scrollTo(0, 0));
    await target.waitForTimeout(420);
  };
  for (const width of widths) {
    await page.setViewportSize({ width, height: width <= 640 ? 844 : 950 });
    await page.waitForTimeout(80);
    const state = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      title: document.querySelector('.hero-content h1')?.textContent,
      sections: document.querySelectorAll('#page-content > section').length,
      images: [...document.querySelectorAll('#page-content img')].map(image => ({ src: image.getAttribute('src'), loaded: image.complete && image.naturalWidth > 0 })),
      cta: [...document.querySelectorAll('.site-footer>.footer-cta-band>.button')].map(button => ({ width: button.getBoundingClientRect().width, height: button.getBoundingClientRect().height, labelWidth: button.querySelector('span:first-child').clientWidth, labelScrollWidth: button.querySelector('span:first-child').scrollWidth, whiteSpace: getComputedStyle(button.querySelector('span:first-child')).whiteSpace })),
      ctaBandWidth: document.querySelector('.site-footer>.footer-cta-band')?.getBoundingClientRect().width,
      responsiveSections: (() => {
        const rect = selector => { const element=document.querySelector(selector); if(!element)return null; const box=element.getBoundingClientRect(); return {left:box.left,right:box.right,top:box.top,bottom:box.bottom,width:box.width,height:box.height}; };
        const secure=rect('.company-secure'), title=rect('.company-secure-copy>h2'), desc=rect('.company-secure-copy>p:not(.company-eyebrow)'), art=rect('.company-secure-art'), features=rect('.company-secure-copy ul'), actions=rect('.company-actions');
        const ambition=rect('.company-ambition'), globe=rect('.company-globe');
        const ambitionInner=rect('.company-ambition-inner');
        const globeElement=document.querySelector('.company-globe'),globeStyle=getComputedStyle(globeElement);
        return {secure,title,desc,art,features,actions,secureBottomGap:secure&&actions?secure.bottom-actions.bottom:null,ambition,ambitionInner,globe,globeCentered:globeStyle.justifySelf==='center'&&globe.width<=ambitionInner.width+1?0:Infinity,globeBottomGap:ambition&&globe?ambition.bottom-globe.bottom:null};
      })()
    }));
    if (state.scrollWidth > state.clientWidth) failures.push(`${width}px horizontal overflow (${state.scrollWidth}/${state.clientWidth})`);
    if (state.sections !== 7) failures.push(`${width}px expected 7 company sections, got ${state.sections}`);
    const broken = state.images.filter(image => !image.loaded);
    if (broken.length) failures.push(`${width}px broken images: ${broken.map(image => image.src).join(', ')}`);
    if (width <= 1100) {
      await page.evaluate(() => { const section=document.querySelector('.company-secure');window.scrollTo(0,section.getBoundingClientRect().top+scrollY-90); });
      await page.waitForTimeout(1150);
      state.responsiveSections = await page.evaluate(() => {
        const rect = selector => { const element=document.querySelector(selector); if(!element)return null; const box=element.getBoundingClientRect(); return {left:box.left,right:box.right,top:box.top,bottom:box.bottom,width:box.width,height:box.height}; };
        const secure=rect('.company-secure'),secureInner=rect('.company-secure-inner'),title=rect('.company-secure-copy>h2'),desc=rect('.company-secure-copy>p:not(.company-eyebrow)'),art=rect('.company-secure-art'),features=rect('.company-secure-copy ul'),actions=rect('.company-actions');
        return {secure,secureInner,title,desc,art,features,actions,secureBottomGap:secure&&actions?secure.bottom-actions.bottom:null};
      });
      const layout=state.responsiveSections;
      if (layout.title.width < layout.secureInner.width-2 || layout.desc.width < layout.secureInner.width-2) failures.push(`${width}px SecureCloud title or description is not using the available row width`);
      if (layout.art.top < layout.desc.bottom-2 || layout.features.top < layout.art.bottom-2 || layout.actions.top < layout.features.bottom-2) failures.push(`${width}px SecureCloud order should be text, art, features, then buttons`);
      if (layout.secureBottomGap > 72) failures.push(`${width}px SecureCloud has excessive empty space below its CTA`);
      await page.evaluate(() => { const section=document.querySelector('.company-ambition');window.scrollTo(0,section.getBoundingClientRect().top+scrollY-innerHeight*.24); });
      await page.waitForTimeout(1200);
      const globeMetrics=await page.evaluate(() => {
        const box=selector=>{const r=document.querySelector(selector).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
        const section=box('.company-ambition'),inner=box('.company-ambition-inner'),globe=box('.company-globe'),image=box('.company-globe>img'),orbits=[...document.querySelectorAll('.company-globe-orbit')].map(node=>box(`.${node.classList[0]}.${node.classList[1]}`));
        return {section,inner,globe,image,orbits,globeCentered:Math.abs((inner.left+inner.right)/2-(globe.left+globe.right)/2),globeBottomGap:section.bottom-globe.bottom,globeWithinSection:globe.left>=section.left-1&&globe.right<=section.right+1,imageWithinSection:image.left>=section.left-1&&image.right<=section.right+1&&image.top>=section.top-1&&image.bottom<=section.bottom-24,orbitsWithinSection:orbits.every(orbit=>orbit.left>=section.left-1&&orbit.right<=section.right+1&&orbit.top>=section.top-1&&orbit.bottom<=section.bottom+1)};
      });
      if (globeMetrics.globeCentered > 2) failures.push(`${width}px international globe is not visually centered (${globeMetrics.globeCentered.toFixed(1)}px)`);
      if (globeMetrics.globeBottomGap < 25 || !globeMetrics.globeWithinSection || !globeMetrics.imageWithinSection || !globeMetrics.orbitsWithinSection) failures.push(`${width}px international globe or its connections are clipped`);
      await page.evaluate(() => window.scrollTo(0,0));
    }
    if ([320,360,390,430,768,1024].includes(width)) {
      if (state.cta.length !== 2) failures.push(`${width}px expected two final CTA buttons`);
      if (state.cta.some(button => button.height < 44 || button.height > 50) || Math.abs(state.cta[0].height - state.cta[1].height) > 1) failures.push(`${width}px CTA buttons have inconsistent or insufficient height`);
      if (state.cta.some(button => button.labelScrollWidth > button.labelWidth + 1)) failures.push(`${width}px CTA label wraps or is clipped`);
      if (width <= 820 && state.cta.some(button => button.width < (state.ctaBandWidth || width) - 64)) failures.push(`${width}px stacked CTA buttons do not fill the available width`);
      if (width <= 820 && Math.abs(state.cta[0].width - state.cta[1].width) > 1) failures.push(`${width}px stacked CTA button widths do not match`);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(180);
      await page.locator('.site-footer>.footer-cta-band').screenshot({ path: path.join(out, `company-cta-${width}px.png`), animations: 'disabled' });
      await page.evaluate(() => window.scrollTo(0, 0));
    }
  }
  const heroFr = await page.locator('.hero-content h1').innerText();
  await page.locator('.language-option[data-lang="en"]').click();
  await page.waitForTimeout(650);
  const heroEn = await page.locator('.hero-content h1').innerText();
  if (heroFr !== 'AZNAVO Systems' || heroEn !== 'AZNAVO Systems') failures.push(`hero text mismatch: ${heroFr} / ${heroEn}`);
  if (!(await page.locator('#company-securecloud').innerText()).includes('End-to-end encryption')) failures.push('English SecureCloud copy did not switch');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await revealPage(page);
  await page.screenshot({ path: path.join(out, 'company-11.1-desktop-en.png'), fullPage: true, animations: 'disabled' });
  await page.locator('.company-direction-grid').screenshot({ path: path.join(out, 'company-11.2-vision-mission-desktop-en.png'), animations: 'disabled' });
  await page.locator('.company-secure').screenshot({ path: path.join(out, 'company-11.1-securecloud-desktop-en.png'), animations: 'disabled' });
  await page.locator('.company-ambition').screenshot({ path: path.join(out, 'company-11.1-ambition-desktop-en.png'), animations: 'disabled' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.locator('.language-option[data-lang="fr"]').click();
  await page.waitForTimeout(450);
  await page.setViewportSize({ width: 820, height: 1000 });
  await revealPage(page);
  await page.screenshot({ path: path.join(out, 'company-11.1-tablet-fr.png'), fullPage: true, animations: 'disabled' });
  await page.locator('.company-direction-grid').screenshot({ path: path.join(out, 'company-11.2-vision-mission-tablet-fr.png'), animations: 'disabled' });
  await page.locator('.company-secure').screenshot({ path: path.join(out, 'company-11.1-securecloud-tablet-fr.png'), animations: 'disabled' });
  await page.locator('.company-ambition').screenshot({ path: path.join(out, 'company-11.1-ambition-tablet-fr.png'), animations: 'disabled' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  await revealPage(page);
  await page.screenshot({ path: path.join(out, 'company-11.1-mobile-fr.png'), fullPage: true, animations: 'disabled' });
  await page.locator('.company-direction-grid').screenshot({ path: path.join(out, 'company-11.2-vision-mission-mobile-fr.png'), animations: 'disabled' });
  await page.locator('.company-secure').screenshot({ path: path.join(out, 'company-11.1-securecloud-mobile-fr.png'), animations: 'disabled' });
  await page.locator('.company-ambition').screenshot({ path: path.join(out, 'company-11.1-ambition-mobile-fr.png'), animations: 'disabled' });
  const touchContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const touchPage = await touchContext.newPage();
  touchPage.on('pageerror', error => errors.push(error.message));
  await touchPage.goto('http://127.0.0.1:4173/company.html?lang=fr', { waitUntil: 'networkidle' });
  await touchPage.waitForTimeout(250);
  const reducedMotionState = await touchPage.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    hidden: [...document.querySelectorAll('#page-content [data-reveal]')].filter(node => getComputedStyle(node).opacity === '0').length
  }));
  if (reducedMotionState.overflow) failures.push('touch viewport has horizontal overflow');
  if (reducedMotionState.hidden) failures.push(`reduced-motion mode leaves ${reducedMotionState.hidden} content elements hidden`);
  await touchContext.close();
  const videoContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, recordVideo: { dir: out, size: { width: 390, height: 844 } }, reducedMotion: 'no-preference' });
  const videoPage = await videoContext.newPage();
  await videoPage.goto('http://127.0.0.1:4173/company.html?lang=fr', { waitUntil: 'networkidle' });
  await videoPage.waitForTimeout(900);
  const height = await videoPage.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 420) {
    await videoPage.evaluate(value => window.scrollTo({ top: value, behavior: 'smooth' }), y);
    await videoPage.waitForTimeout(500);
  }
  await videoPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await videoPage.waitForTimeout(800);
  const video = videoPage.video();
  await videoContext.close();
  await fs.rename(await video.path(), path.join(out, 'company-mobile-scroll.webm'));
  await browser.close();
  if (errors.length) failures.push(...errors.map(error => `browser: ${error}`));
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  } else console.log(JSON.stringify({ widths: widths.length, ctaWidths: [320,360,390,430,768,1024], languages: ['fr','en'], screenshots: ['company-11.2-vision-mission-desktop-en.png','company-11.2-vision-mission-tablet-fr.png','company-11.2-vision-mission-mobile-fr.png'], sectionScreenshots: 6, ctaScreenshots: 6, video: 'recorded company scroll (webm)', browserErrors: 0 }, null, 2));
})();
