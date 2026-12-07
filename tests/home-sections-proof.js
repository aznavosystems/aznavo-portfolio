const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const base = 'http://127.0.0.1:4173';
const viewports = [['desktop', 1440, 1000], ['tablet', 820, 1000], ['mobile', 390, 844]];
const output = path.resolve('artifacts/home-sections-proof');

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const failures = [], results = [];
  for (const [device, width, height] of viewports) for (const lang of ['fr', 'en']) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: width <= 430, hasTouch: width <= 820, reducedMotion: 'no-preference' });
    const page = await context.newPage();
    page.on('pageerror', error => failures.push(`${device}/${lang}: ${error.message}`));
    page.on('console', message => { if (message.type() === 'error') failures.push(`${device}/${lang} console: ${message.text()}`); });
    const response = await page.goto(`${base}/?lang=${lang}`, { waitUntil: 'networkidle' });
    if (!response || response.status() !== 200) failures.push(`${device}/${lang}: homepage request failed`);
    await page.locator('.expertise-card').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(850);
    const expertise = await page.locator('.expertise-card').evaluateAll(cards => cards.map(card => ({ heading: card.querySelector('h3')?.textContent.trim(), description: card.querySelector(':scope > p')?.textContent.trim(), features: [...card.querySelectorAll('.expertise-features li')].map(x => x.textContent.trim()), cta: card.querySelector('.expertise-more')?.textContent.trim(), href: card.querySelector('.expertise-more')?.getAttribute('href'), icon: getComputedStyle(card.querySelector('.expertise-icon')).transitionDuration })));
    if (expertise.length !== 6 || expertise.some(card => !card.description || card.features.length !== 2 || !card.cta || !card.href || /demo|app\//i.test(card.href))) failures.push(`${device}/${lang}: incomplete or public-demo expertise link`);
    await page.locator('.industry-carousel').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await page.locator('.industry-card img').evaluateAll(images => Promise.all(images.map(image => { image.loading = 'eager'; return image.decode().catch(() => {}); })));
    const industry = await page.locator('.industry-card').evaluateAll(cards => cards.map(card => ({ heading: card.querySelector('h3')?.textContent.trim(), description: card.querySelector('.industry-card-copy > p')?.textContent.trim(), solutions: [...card.querySelectorAll('.industry-solutions li')].map(x => x.textContent.trim()), cta: card.querySelector('.industry-discover')?.textContent.trim(), href: card.getAttribute('href'), image: card.querySelector('img')?.naturalWidth, revealOpacity: getComputedStyle(card).opacity })));
    const swiper = await page.locator('.industry-carousel').evaluate(el => ({ exists: !!el.swiper, slides: el.swiper?.slides.length, perView: el.swiper?.params.slidesPerView, overflow: el.scrollWidth > el.clientWidth }));
    if (industry.length !== 7 || industry.some(card => !card.heading || !card.description || card.solutions.length !== 2 || !card.cta || !card.href || card.image < 100)) failures.push(`${device}/${lang}: incomplete sector card`);
    if (!swiper.exists || swiper.slides !== 7 || !swiper.overflow) failures.push(`${device}/${lang}: sector carousel missing or not responsive`);
    const viewportOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    if (viewportOverflow) failures.push(`${device}/${lang}: horizontal page overflow`);
    if (width <= 430) {
      const before = await page.locator('.industry-carousel').evaluate(el => el.swiper.activeIndex);
      await page.locator('.industry-carousel').evaluate(el => { el.swiper.slideNext(0); });
      const after = await page.locator('.industry-carousel').evaluate(el => el.swiper.activeIndex);
      if (after <= before) failures.push(`${device}/${lang}: touch carousel navigation did not advance`);
    }
    await page.screenshot({ path: path.join(output, `${device}-${lang}.png`), fullPage: true });
    await page.locator('.industry-carousel').screenshot({ path: path.join(output, `${device}-${lang}-industries.png`) });
    await page.locator('[data-section="capabilities"]').screenshot({ path: path.join(output, `${device}-${lang}-expertise.png`) });
    results.push({ device, lang, expertise: expertise.length, expertiseSample: expertise[0], industries: industry.length, industrySample: industry[0], swiper, viewportOverflow });
    await context.close();
  }
  await browser.close();
  console.log(JSON.stringify({ results, screenshots: output, failures }, null, 2));
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
