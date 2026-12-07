const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const base = 'http://127.0.0.1:4173';
const cases = [['desktop', 1440, 960], ['mobile', 390, 844]];
const output = path.resolve('artifacts/home-scroll-proof');

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const failures = [], results = [];
  const visibleSelectors = [
    '.mission-title', '.mission-copy', '.expertise-card', '.securecloud-copy', '.securecloud-benefits li',
    '.saas-card', '.ai-ocr-copy > *', '.industry-card', '.approach-step', '.commitment-item',
    '.footer-callout', '.footer-cta-band > .button', '.footer-main > *'
  ];
  for (const [device, width, height] of cases) for (const lang of ['fr', 'en']) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 900, reducedMotion: 'no-preference' });
    page.on('pageerror', error => failures.push(`${device}/${lang} pageerror: ${error.message}`));
    page.on('console', message => { if (message.type() === 'error') failures.push(`${device}/${lang} console: ${message.text()}`); });
    const response = await page.goto(`${base}/?lang=${lang}`, { waitUntil: 'networkidle' });
    if (!response || response.status() !== 200) failures.push(`${device}/${lang}: homepage unavailable`);
    await page.waitForTimeout(1100);
    let steps = 0;
    while (steps < 24) {
      const position = await page.evaluate(() => ({ y: scrollY, max: document.documentElement.scrollHeight - innerHeight }));
      if (position.y >= position.max - 3) break;
      await page.mouse.wheel(0, width < 500 ? 520 : 620);
      await page.waitForTimeout(260);
      steps++;
    }
    await page.waitForTimeout(1500);
    const down = await page.evaluate(selectors => ({
      y: scrollY,
      max: document.documentElement.scrollHeight - innerHeight,
      headerHidden: document.querySelector('.site-header').classList.contains('header-hidden'),
      elements: selectors.map(selector => {
        const element = document.querySelector(selector);
        if (!element) return { selector, missing: true };
        const style = getComputedStyle(element);
        return { selector, opacity: Number(style.opacity), visibility: style.visibility, text: element.innerText?.trim().slice(0, 40) };
      })
    }), visibleSelectors);
    if (down.y < down.max - 25) failures.push(`${device}/${lang}: progressive wheel scroll did not reach the footer (${down.y}/${down.max})`);
    if (!down.headerHidden) failures.push(`${device}/${lang}: header did not hide during downward scroll`);
    for (const item of down.elements) if (item.missing || item.opacity < .98 || item.visibility !== 'visible') failures.push(`${device}/${lang}: content not visible after scroll: ${JSON.stringify(item)}`);

    await page.mouse.wheel(0, -850);
    await page.waitForTimeout(750);
    const top = await page.evaluate(() => ({ y: scrollY, headerHidden: document.querySelector('.site-header').classList.contains('header-hidden') }));
    if (top.headerHidden) failures.push(`${device}/${lang}: header did not reappear on upward scrolling: ${JSON.stringify(top)}`);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(output, `full-${device}-${lang}.png`), fullPage: true, animations: 'disabled' });
    results.push({ device, lang, progressiveWheelSteps: steps, down, upward: top });
    console.log(JSON.stringify({ device, lang, progressiveWheelSteps: steps, headerHidden: down.headerHidden, allRevealsVisible: !down.elements.some(item => item.missing || item.opacity < .98 || item.visibility !== 'visible'), headerReturnsOnUpwardScroll: !top.headerHidden }));
    await page.close();
  }

  // Freeze GSAP after load to exercise the visibility watchdog when a reveal stalls.
  const fallback = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  await fallback.goto(`${base}/?lang=en`, { waitUntil: 'domcontentloaded' });
  await fallback.waitForTimeout(900);
  await fallback.evaluate(() => window.gsap.globalTimeline.pause());
  await fallback.evaluate(() => { const element = document.querySelector('.approach-step'); window.scrollTo(0, window.scrollY + element.getBoundingClientRect().top - innerHeight / 2); });
  await fallback.waitForTimeout(2700);
  const recoveredApproach = await fallback.locator('.approach-step').first().evaluate(el => ({ opacity: Number(getComputedStyle(el).opacity), visibility: getComputedStyle(el).visibility }));
  if (recoveredApproach.opacity < .98 || recoveredApproach.visibility !== 'visible') failures.push(`visibility fallback did not recover a stalled approach reveal: ${JSON.stringify(recoveredApproach)}`);
  await fallback.close();
  await browser.close();
  console.log(JSON.stringify({ results, stalledAnimationFallback: recoveredApproach, screenshots: output, failures }, null, 2));
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
