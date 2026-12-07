const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const base = 'http://127.0.0.1:4173';
const out = path.resolve('artifacts/animation-motion-proof');
fs.mkdirSync(out, { recursive: true });

async function scrollThrough(page, label) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.max(300, Math.round(page.viewportSize().height * 0.68));
  let y = 0;
  const states = [];
  while (y < height) {
    await page.evaluate(pos => window.scrollTo({ top: pos, behavior: 'smooth' }), y);
    await page.waitForTimeout(650);
    const state = await page.evaluate(() => ({
      y: Math.round(scrollY),
      headerHidden: document.querySelector('.site-header')?.classList.contains('header-hidden') || false,
      visibleAnimatedContent: [...document.querySelectorAll('.mission-title,.mission-copy,.expertise-card,.securecloud-copy,.securecloud-object,.securecloud-benefits li,.saas-card,.ai-ocr-copy h2,.industry-card,.approach-step,.commitment-item,.solutions-capability-card,.solutions-globe-art,.solutions-sector-card,.solutions-process-step,.solutions-value-copy,.solutions-value-benefit,.solutions-contact-inner>*')].filter(el => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.bottom > 0 && r.top < innerHeight && s.visibility !== 'hidden' && Number(s.opacity) > .05;
      }).length,
      runningAnimations: document.getAnimations().filter(animation => animation.playState === 'running').length,
      section: [...document.querySelectorAll('main section')].filter(el => {
        const r = el.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4;
      }).map(el => el.id || el.dataset.section || el.className.split(' ')[0]).slice(0, 2)
    }));
    states.push(state);
    y += step;
  }
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }));
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await page.waitForTimeout(900);
  const headerVisibleAfterReturn = await page.locator('.site-header').evaluate(el => !el.classList.contains('header-hidden') && Number(getComputedStyle(el).opacity) > .9);
  return { label, steps: states.length, maxVisibleAnimatedContent: Math.max(0, ...states.map(s => s.visibleAnimatedContent)), maxRunningAnimations: Math.max(0, ...states.map(s => s.runningAnimations)), headerHiddenAtAnyScroll: states.some(s => s.headerHidden), headerVisibleAfterReturn, sampledSections: [...new Set(states.flatMap(s => s.section))] };
}

async function runDevice(name, viewport, isMobile = false) {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const context = await browser.newContext({
    viewport, isMobile, hasTouch: isMobile, deviceScaleFactor: isMobile ? 2 : 1
  });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem('aznavo-lang', 'fr'));
  const consoleErrors = [];
  page.on('pageerror', error => consoleErrors.push(error.message));
  await page.goto(`${base}/index.html?lang=fr`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  const home = await scrollThrough(page, 'Accueil');
  await page.screenshot({ path: path.join(out, `${name}-home-final.png`) });
  if (isMobile) await page.locator('.menu-toggle').click();
  await page.locator('a[data-nav="solutions"]').first().click();
  await page.waitForURL('**/solutions.html**', { timeout: 6000 });
  await page.waitForTimeout(900);
  const solutions = await scrollThrough(page, 'Solutions');
  await page.screenshot({ path: path.join(out, `${name}-solutions-final.png`) });
  if (isMobile) await page.locator('.menu-toggle').click();
  await page.locator('a[data-nav="home"]').first().click();
  await page.waitForURL('**/index.html**', { timeout: 6000 });
  await page.waitForTimeout(900);
  const backTransition = page.url().includes('index.html');
  await context.close();
  await browser.close();
  return { device: name, home, solutions, transitionsBothWays: backTransition, consoleErrors };
}

(async () => {
  const results = [];
  results.push(await runDevice('desktop-1920', { width: 1920, height: 1080 }));
  console.log(JSON.stringify(results.at(-1)));
  results.push(await runDevice('mobile-390', { width: 390, height: 844 }, true));
  console.log(JSON.stringify(results.at(-1)));
  console.log(JSON.stringify(results, null, 2));
  if (results.some(r => r.consoleErrors.length || !r.home.headerHiddenAtAnyScroll || !r.solutions.headerHiddenAtAnyScroll || !r.home.headerVisibleAfterReturn || !r.solutions.headerVisibleAfterReturn || !r.transitionsBothWays)) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
