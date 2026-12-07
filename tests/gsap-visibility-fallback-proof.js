const { chromium } = require('playwright');

const base = 'http://127.0.0.1:4173';
const fail = message => { console.error(`FAIL ${message}`); process.exitCode = 1; };

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const response = await page.goto(`${base}/?lang=en`, { waitUntil: 'domcontentloaded' });
  if (!response || response.status() !== 200) throw new Error('Homepage request failed');
  await page.locator('.commitment-item').first().waitFor({ state: 'attached', timeout: 10000 });
  console.log('CHECK homepage loaded');
  const animationSetup = await page.evaluate(() => ({
    gsapAvailable: Boolean(window.gsap && window.ScrollTrigger),
    cardCount: document.querySelectorAll('.commitment-item').length,
    iconCount: document.querySelectorAll('.commitment-icon.image-ready img').length,
    approachSteps: document.querySelectorAll('.approach-step').length
  }));

  await page.evaluate(() => {
    window.gsap = undefined;
    window.ScrollTrigger = undefined;
    const first = document.querySelector('.commitment-item');
    first.scrollIntoView({ block: 'center', behavior: 'instant' });
    document.querySelectorAll('.commitment-item').forEach(card => {
      card.style.setProperty('opacity', '0', 'important');
      card.style.setProperty('visibility', 'hidden', 'important');
    });
    dispatchEvent(new Event('scroll'));
  });
  console.log('CHECK GSAP removed; hidden cards placed in viewport');
  await page.waitForTimeout(2800);
  const fallback = await page.locator('.commitment-item').evaluateAll(cards => cards.map(card => ({
    opacity: Number(getComputedStyle(card).opacity),
    visibility: getComputedStyle(card).visibility,
    inlineOpacity: card.style.getPropertyValue('opacity'),
    inlineVisibility: card.style.getPropertyValue('visibility')
  })));
  const fallbackPass = fallback.length === 4 && fallback.every(item => item.opacity >= 0.98 && item.visibility === 'visible');
  if (!fallbackPass) fail(`GSAP freeze recovery returned ${JSON.stringify(fallback)}`);
  else console.log('CHECK fallback restored all four cards');

  if (!animationSetup.gsapAvailable || animationSetup.cardCount !== 4 || animationSetup.approachSteps !== 4) fail(`Animation setup incomplete: ${JSON.stringify(animationSetup)}`);
  if (errors.length) fail(`Browser errors: ${errors.join('; ')}`);

  await Promise.race([browser.close(), new Promise(resolve => setTimeout(resolve, 4000))]);
  if (process.exitCode) return;
  console.log(`PASS GSAP-missing visibility fallback; cards=${fallback.length}; all visible after forced hidden state; normal GSAP/ScrollTrigger setup=${JSON.stringify(animationSetup)}`);
})().catch(error => { console.error(`FAIL ${error.stack || error}`); process.exitCode = 1; });
