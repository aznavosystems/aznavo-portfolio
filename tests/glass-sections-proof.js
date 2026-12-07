const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const base = 'http://127.0.0.1:4173';
const viewports = [['desktop', 1440, 960], ['mobile', 390, 844]];
const output = path.resolve('artifacts/glass-sections-proof');

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const failures = [], results = [];
  for (const [device, width, height] of viewports) for (const lang of ['fr', 'en']) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: 'no-preference' });
    page.on('pageerror', error => failures.push(`${device}/${lang}: ${error.message}`));
    page.on('console', message => { if (message.type() === 'error') failures.push(`${device}/${lang} console: ${message.text()}`); });
    await page.goto(`${base}/?lang=${lang}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(900);
    for (let i = 0; i < 24; i++) {
      const y = await page.evaluate(() => scrollY), max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      if (y >= max - 4) break;
      await page.mouse.wheel(0, 680);
      await page.waitForTimeout(270);
    }
    await page.waitForTimeout(1250);
    const state = await page.evaluate(() => {
      const expertise = [...document.querySelectorAll('.expertise-card')];
      const benefits = [...document.querySelectorAll('.securecloud-benefits li')];
      const style = element => { const css = getComputedStyle(element); return { opacity: Number(css.opacity), visibility: css.visibility, transform: css.transform }; };
      return {
        expertise: expertise.map(card => ({ ...style(card), title: card.querySelector('h3').textContent.trim(), image: card.querySelector('.expertise-icon img').naturalWidth, imageReady: card.querySelector('.expertise-icon').classList.contains('image-ready'), glass: getComputedStyle(card).backdropFilter, link: card.querySelector('.expertise-more').getAttribute('href') })),
        benefits: benefits.map(card => ({ ...style(card), title: card.querySelector('strong').textContent.trim(), arrow: !!card.querySelector('.securecloud-benefit-arrow'), glass: getComputedStyle(card).backdropFilter })),
        cloud: { image: getComputedStyle(document.querySelector('.securecloud-object')).backgroundImage, float: getComputedStyle(document.querySelector('.securecloud-object')).animationName, ring: getComputedStyle(document.querySelector('.securecloud-object'), '::before').animationName, data: getComputedStyle(document.querySelector('.securecloud-object'), '::after').animationName, waves: getComputedStyle(document.querySelector('.securecloud-banner-art')).animationName },
        headerHidden: document.querySelector('.site-header').classList.contains('header-hidden'),
        y: scrollY, max: document.documentElement.scrollHeight - innerHeight
      };
    });
    if (state.expertise.length !== 6 || state.expertise.some(card => card.opacity < .98 || card.visibility !== 'visible' || card.image < 500 || !card.imageReady || !card.glass.includes('blur') || /demo|app\//i.test(card.link))) failures.push(`${device}/${lang}: expertise glass, art or visibility check failed`);
    if (state.benefits.length !== 5 || state.benefits.some(card => card.opacity < .98 || card.visibility !== 'visible' || !card.arrow || !card.glass.includes('blur'))) failures.push(`${device}/${lang}: SecureCloud glass or visibility check failed`);
    if (!state.cloud.image.includes('securecloud-premium.webp') || state.cloud.float === 'none' || state.cloud.ring !== 'securecloud-ring-orbit' || state.cloud.data !== 'securecloud-data-flow' || state.cloud.waves !== 'securecloud-wave-drift') failures.push(`${device}/${lang}: SecureCloud visual motion check failed`);
    if (state.y < state.max - 20 || !state.headerHidden) failures.push(`${device}/${lang}: progressive scroll or dynamic header failed`);
    if (width >= 700) {
      await page.evaluate(() => { const card = document.querySelector('.expertise-card'); window.scrollTo(0, window.scrollY + card.getBoundingClientRect().top - innerHeight / 2); });
      await page.waitForTimeout(400);
      const box = await page.locator('.expertise-card').first().boundingBox();
      await page.mouse.move(box.x + box.width * .8, box.y + box.height * .35);
      const reflection = await page.locator('.expertise-card').first().evaluate(el => ({ x: getComputedStyle(el).getPropertyValue('--spot-x').trim(), tilt: getComputedStyle(el).getPropertyValue('--tilt-y').trim() }));
      if (!reflection.tilt || reflection.tilt === '0deg') failures.push(`${device}/${lang}: pointer reflection/3D tilt did not react`);
      state.reflection = reflection;
    } else {
      await page.locator('.securecloud-benefits li').last().dispatchEvent('pointermove', { pointerType: 'touch', clientX: 28, clientY: 24 });
      const tactile = await page.locator('.securecloud-benefits li').last().evaluate(el => getComputedStyle(el).getPropertyValue('--spot-x').trim());
      if (!tactile || tactile === '50%') failures.push(`${device}/${lang}: touch reflection did not react`);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(output, `home-${device}-${lang}.png`), fullPage: true, animations: 'disabled' });
    await page.locator('[data-section="capabilities"]').screenshot({ path: path.join(output, `expertise-${device}-${lang}.png`) });
    await page.locator('[data-section="securecloud"]').screenshot({ path: path.join(output, `securecloud-${device}-${lang}.png`) });
    results.push({ device, lang, expertiseCards: state.expertise.length, expertiseLoaded: state.expertise.filter(x => x.imageReady).length, benefitCards: state.benefits.length, cloud: state.cloud, headerHiddenOnDownScroll: state.headerHidden, pointerOrTouchChecked: true });
    console.log(JSON.stringify({ device, lang, expertise: state.expertise.length, loadedIcons: state.expertise.filter(x => x.imageReady).length, benefits: state.benefits.length, cloudMotion: state.cloud.ring + '/' + state.cloud.data, headerHidden: state.headerHidden }));
    await page.close();
  }

  const fallbackPage = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  await fallbackPage.goto(`${base}/?lang=en`, { waitUntil: 'domcontentloaded' });
  await fallbackPage.locator('.expertise-card').first().waitFor({ state: 'attached' });
  const gsapInitiallyAvailable = await fallbackPage.evaluate(() => Boolean(window.gsap && window.ScrollTrigger));
  await fallbackPage.evaluate(() => {
    window.gsap = undefined; window.ScrollTrigger = undefined;
    const element = document.querySelector('.expertise-card');
    element.scrollIntoView({ block: 'center', behavior: 'instant' });
    element.style.setProperty('opacity', '0', 'important'); element.style.setProperty('visibility', 'hidden', 'important');
    dispatchEvent(new Event('scroll'));
  });
  await fallbackPage.waitForTimeout(2700);
  const expertiseRecovery = await fallbackPage.locator('.expertise-card').first().evaluate(el => ({ opacity: Number(getComputedStyle(el).opacity), visibility: getComputedStyle(el).visibility }));
  await fallbackPage.evaluate(() => {
    const element = document.querySelector('.securecloud-benefits li');
    element.scrollIntoView({ block: 'center', behavior: 'instant' });
    element.style.setProperty('opacity', '0', 'important'); element.style.setProperty('visibility', 'hidden', 'important');
    dispatchEvent(new Event('scroll'));
  });
  await fallbackPage.waitForTimeout(2700);
  const cloudRecovery = await fallbackPage.locator('.securecloud-benefits li').first().evaluate(el => ({ opacity: Number(getComputedStyle(el).opacity), visibility: getComputedStyle(el).visibility }));
  if (expertiseRecovery.opacity < .98 || expertiseRecovery.visibility !== 'visible' || cloudRecovery.opacity < .98 || cloudRecovery.visibility !== 'visible') failures.push('visibility safety did not recover a frozen section reveal');
  await fallbackPage.close();
  await browser.close();
  console.log(JSON.stringify({ results, gsapInitiallyAvailable, gsapMissingFallback: { expertiseRecovery, cloudRecovery }, screenshots: output, failures }, null, 2));
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
