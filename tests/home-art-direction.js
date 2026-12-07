const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const base = 'http://127.0.0.1:4173';
const output = path.resolve('artifacts/home-reference');

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'no-preference' });
  const failures = [], errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
  const response = await page.goto(`${base}/?lang=fr`, { waitUntil: 'networkidle' });
  if (!response || response.status() !== 200) failures.push('Homepage did not return HTTP 200');
  await page.waitForTimeout(900);
  for (const section of await page.locator('#page-content .content-section').all()) {
    await section.evaluate(element => window.scrollTo({ top: element.offsetTop - innerHeight * .35, behavior: 'instant' }));
    await page.waitForTimeout(750);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(output, 'home-full-1024-fr.png'), fullPage: true });
  const targets = [
    ['hero', '.home-hero'], ['securecloud', '.kind-securecloud'], ['ai-ocr', '.kind-ai-ocr'],
    ['final-cta', '.footer-cta-band'], ['footer', '.footer-main']
  ];
  for (const [name, selector] of targets) await page.locator(selector).screenshot({ path: path.join(output, `${name}-1024-fr.png`) });
  const geometry = await page.evaluate(() => ({
    viewport: innerWidth,
    sections: [...document.querySelectorAll('.home-hero,#page-content>.content-section,.home-principles,.footer-cta-band,.footer-main,.footer-bottom')].map(el => ({ name: el.dataset.section || el.className, top: Math.round(el.offsetTop), height: Math.round(el.offsetHeight) })),
    fullWidthBackgrounds: ['.home-hero .hero-image', '.securecloud-banner-art', '.ai-ocr-art', '.footer-cta-band'].map(selector => ({ selector, background: getComputedStyle(document.querySelector(selector)).backgroundImage, width: Math.round(document.querySelector(selector).getBoundingClientRect().width) })),
    loadedSaaSImages: [...document.querySelectorAll('.saas-card img')].filter(img => img.complete && img.naturalWidth > 0).length,
    noOverflow: document.documentElement.scrollWidth === innerWidth
  }));
  if (!geometry.noOverflow) failures.push('1024px layout has horizontal overflow');
  if (geometry.loadedSaaSImages < 6) failures.push(`Only ${geometry.loadedSaaSImages}/6 SaaS visuals loaded`);
  await browser.close();
  console.log(JSON.stringify({ geometry, errors, failures, screenshots: output }, null, 2));
  if (errors.length || failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
