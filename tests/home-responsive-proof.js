const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const base = 'http://127.0.0.1:4173';
const sizes = [['1920', 1920, 1080], ['1440', 1440, 1000], ['820', 820, 1000], ['390', 390, 844]];
const output = path.resolve('artifacts/final-home-polish');

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const failures = [], checks = [];
  for (const [widthName, width, height] of sizes) for (const lang of ['fr', 'en']) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'no-preference', isMobile: width <= 430, hasTouch: width <= 820 });
    const page = await context.newPage();
    page.on('pageerror', error => failures.push(`${widthName}/${lang} pageerror: ${error.message}`));
    page.on('console', message => { if (message.type() === 'error') failures.push(`${widthName}/${lang} console: ${message.text()}`); });
    const response = await page.goto(`${base}/?lang=${lang}`, { waitUntil: 'networkidle' });
    if (!response || response.status() !== 200) failures.push(`${widthName}/${lang} homepage HTTP error`);
    await page.waitForTimeout(1000);
    for (let scene = 0; scene < 3; scene++) {
      await page.locator(`[data-scene-index="${scene}"]`).click();
      await page.waitForFunction(() => { const image = document.querySelector('.home-hero .hero-image'); return image.complete && image.naturalWidth > 0; });
      await page.waitForTimeout(850);
      const hero = await page.locator('.home-hero').evaluate(el => ({ tone: el.dataset.tone, objectPosition: getComputedStyle(el.querySelector('.hero-image')).objectPosition, title: el.querySelector('h1').innerText }));
      if (!hero.title.trim()) failures.push(`${widthName}/${lang} empty hero scene ${scene}`);
      await page.locator('.home-hero').screenshot({ path: path.join(output, `hero-${widthName}-${lang}-${scene + 1}.png`) });
      checks.push({ width: widthName, lang, scene: hero.tone, position: hero.objectPosition });
    }
    await page.locator('[data-scene-index="0"]').click();
    await page.locator('.securecloud-section').scrollIntoViewIfNeeded();
    await page.waitForTimeout(950);
    await page.locator('.kind-securecloud').screenshot({ path: path.join(output, `securecloud-${widthName}-${lang}.png`) });
    await page.locator('.saas-carousel').scrollIntoViewIfNeeded();
    await page.waitForTimeout(950);
    const cutouts = await page.locator('.saas-card img').evaluateAll(imgs => Promise.all(imgs.map(async source => { const img = new Image(); img.src = source.src; await img.decode(); const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return { loaded: img.complete && img.naturalWidth > 0, alpha: x.getImageData(0, 0, 1, 1).data[3] }; })));
    if (cutouts.length !== 6 || cutouts.some(item => !item.loaded || item.alpha !== 0)) failures.push(`${widthName}/${lang} product cutout alpha/load failed`);
    const carousel = await page.locator('.saas-carousel').evaluate(el => ({ running: el.swiper?.autoplay?.running, index: el.swiper?.activeIndex }));
    if (!carousel.running) failures.push(`${widthName}/${lang} carousel autoplay inactive`);
    await page.locator('.ai-ocr-layout').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.locator('.kind-ai-ocr').screenshot({ path: path.join(output, `ai-ocr-${widthName}-${lang}.png`) });
    await page.locator('.industry-grid').scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    const labels = await page.locator('.industry-card').first().evaluate(el => ({ text: el.querySelector('span').innerText, position: getComputedStyle(el.querySelector('span')).position, background: getComputedStyle(el.querySelector('span')).backgroundColor, contrast: getComputedStyle(el.querySelector('span')).color }));
    if (labels.position !== 'static') failures.push(`${widthName}/${lang} industry title label not beneath image`);
    await page.locator('.home-principles').scrollIntoViewIfNeeded();
    await page.waitForTimeout(950);
    await page.locator('.footer-cta-band').scrollIntoViewIfNeeded();
    await page.waitForTimeout(850);
    const ctaTitle = await page.locator('.footer-callout h2').innerText();
    if (lang === 'fr' && ctaTitle !== 'Donnons vie à votre prochain projet digital.') failures.push(`${widthName} wrong French CTA title: ${ctaTitle}`);
    if (lang === 'en' && ctaTitle !== 'Let’s bring your next digital project to life.') failures.push(`${widthName} wrong English CTA title: ${ctaTitle}`);
    const footer = await page.locator('.footer-wave').evaluate(el => ({ animation: getComputedStyle(el).animationName, image: getComputedStyle(el).backgroundImage }));
    if (!footer.image.includes('cta-digital-wave-v2.webp')) failures.push(`${widthName}/${lang} CTA wave background missing`);
    if (width <= 430) { const before = await page.locator('.saas-carousel').evaluate(el => el.swiper.activeIndex); await page.waitForTimeout(5400); const after = await page.locator('.saas-carousel').evaluate(el => el.swiper.activeIndex); if (before === after) failures.push(`${widthName}/${lang} mobile carousel did not auto-advance`); }
    await page.locator('.content-section').last().scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(output, `full-${widthName}-${lang}.png`), fullPage: true });
    checks.push({ width: widthName, lang, cutouts, carousel, labels, footerAnimation: footer.animation, ctaTitle, overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) });
    await context.close();
  }
  const reduced = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', isMobile: true, hasTouch: true });
  const reducedPage = await reduced.newPage(); await reducedPage.goto(`${base}/?lang=en`, { waitUntil: 'networkidle' }); await reducedPage.waitForTimeout(600);
  const reducedMotion = await reducedPage.evaluate(() => ({ autoplay: document.querySelector('.saas-carousel')?.swiper?.autoplay?.running, securecloud: getComputedStyle(document.querySelector('.securecloud-object')).animationName, footer: getComputedStyle(document.querySelector('.footer-wave')).animationName, lenis: document.documentElement.classList.contains('lenis') }));
  if (reducedMotion.autoplay || reducedMotion.securecloud !== 'none' || reducedMotion.footer !== 'none' || reducedMotion.lenis) failures.push('reduced-motion preferences are not respected');
  await reduced.close(); await browser.close();
  console.log(JSON.stringify({ checks, reducedMotion, screenshots: output, failures }, null, 2));
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });

