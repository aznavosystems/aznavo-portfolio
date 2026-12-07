const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const origin = 'http://127.0.0.1:4173';
const pages = ['index.html', 'solutions.html', 'securecloud.html', 'software-saas.html', 'ia-ocr.html', 'products.html', 'industries.html', 'cybersecurity.html', 'cloud-ai.html'];
const widths = [320, 360, 375, 390, 414, 430, 540, 600, 630, 650, 768, 820, 1024, 1440, 1920, 2560];
const output = path.resolve('artifacts/typography-responsive-proof.json');

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const failures = [], results = [];
  for (const route of pages) for (const lang of ['fr', 'en']) for (const touch of [false, true]) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: touch, hasTouch: touch, reducedMotion: 'no-preference' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${origin}/${route}?lang=${lang}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(280);
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 960 });
      const state = await page.evaluate(() => {
        const hero = document.querySelector('.home-hero,.page-hero,.securecloud-hero');
        const title = hero?.querySelector('h1');
        const titleStyle = title && getComputedStyle(title);
        const paragraphs = [...document.querySelectorAll('main p')].filter(p => p.getClientRects().length);
        const headings = [...document.querySelectorAll('main h1,main h2,main h3')].filter(h => h.getClientRects().length);
        const cardParagraphs = paragraphs.filter(p => p.closest('[class*="card"]') && p.innerText.trim());
        return {
          width: innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          lang: document.documentElement.lang,
          titleWrap: titleStyle?.textWrap,
          titleWhiteSpace: titleStyle?.whiteSpace,
          headingsBalanced: headings.every(h => getComputedStyle(h).textWrap === 'balance'),
          paragraphsJustified: paragraphs.every(p => getComputedStyle(p).textAlign === 'justify' && getComputedStyle(p).textAlignLast === 'left' && getComputedStyle(p).textJustify === 'inter-word'),
          cardsUnconstrained: cardParagraphs.every(p => ['none', '100%'].includes(getComputedStyle(p).maxWidth)),
          titleFits: !title || !hero || title.getBoundingClientRect().right <= hero.getBoundingClientRect().right + 1,
          homeWordAnimations: document.body.dataset.page !== 'home' || [...document.querySelectorAll('.hero-word')].every(word => getComputedStyle(word).display === 'inline-block')
        };
      });
      if (state.scrollWidth > width + 1) failures.push(`${route}/${lang}/${touch ? 'touch' : 'desktop'}/${width}: page overflow ${state.scrollWidth}`);
      if (state.lang !== lang || state.titleWrap !== 'balance' || state.titleWhiteSpace === 'nowrap' || !state.headingsBalanced || !state.paragraphsJustified || !state.cardsUnconstrained || !state.titleFits || !state.homeWordAnimations) failures.push(`${route}/${lang}/${touch ? 'touch' : 'desktop'}/${width}: typography or responsive composition mismatch`);
      results.push({ route, lang, touch, ...state });
    }
    if (errors.length) failures.push(`${route}/${lang}/${touch ? 'touch' : 'desktop'}: ${errors.join('; ')}`);
    await context.close();
  }
  await browser.close();
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, JSON.stringify({ pages: pages.length, languages: 2, touchModes: 2, widths, checks: results.length, failures, results }, null, 2));
  console.log(JSON.stringify({ pages: pages.length, languages: 2, touchModes: 2, widths: widths.length, checks: results.length, failures: failures.length, report: output }, null, 2));
  if (failures.length) process.exitCode = 1;
})();
