const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const base = 'http://127.0.0.1:4173';
const sizes = [['desktop', 1440, 960], ['mobile', 390, 844]];
const output = path.resolve('artifacts/home-refinements-proof');
const revealSelectors = [
  '.mission-title', '.mission-copy', '.expertise-card', '.securecloud-copy', '.securecloud-benefits li',
  '.ai-ocr-copy h2', '.ai-ocr-copy > p:not(.mini-eyebrow)', '.ai-ocr-copy li', '.approach-step', '.commitment-item'
];

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const failures = [], results = [];
  for (const [device, width, height] of sizes) for (const lang of ['fr', 'en']) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: 'no-preference' });
    page.on('pageerror', error => failures.push(`${device}/${lang} pageerror: ${error.message}`));
    page.on('console', message => { if (message.type() === 'error') failures.push(`${device}/${lang} console: ${message.text()}`); });
    const response = await page.goto(`${base}/?lang=${lang}`, { waitUntil: 'domcontentloaded' });
    if (!response || response.status() !== 200) failures.push(`${device}/${lang}: homepage unavailable`);
    await page.waitForTimeout(650);

    let steps = 0;
    for (; steps < 16; steps++) {
      const pos = await page.evaluate(() => ({ y: scrollY, max: document.documentElement.scrollHeight - innerHeight }));
      if (pos.y >= pos.max - 4) break;
      await page.mouse.wheel(0, width < 500 ? 640 : 800);
      await page.waitForTimeout(230);
    }
    await page.waitForTimeout(700);

    const state = await page.evaluate(selectors => {
      const visible = selector => [...document.querySelectorAll(selector)].map(el => {
        const css = getComputedStyle(el);
        return { opacity: Number(css.opacity), visibility: css.visibility, text: el.innerText?.trim() || '' };
      });
      const section = name => document.querySelector(`[data-section="${name}"]`);
      const ai = section('ai-ocr'), aiArt = ai.querySelector('.ai-ocr-art');
      const missionRule = getComputedStyle(section('mission').querySelector('.mission-rule'));
      const approach = section('approach'), timeline = approach.querySelector('.approach-timeline');
      const commitments = section('commitments');
      return {
        visible: Object.fromEntries(selectors.map(selector => [selector, visible(selector)])),
        mission: { textSize: parseFloat(getComputedStyle(section('mission').querySelector('.mission-copy')).fontSize), lineHeight: parseFloat(getComputedStyle(section('mission').querySelector('.mission-copy')).lineHeight), rule: { width: missionRule.width, height: missionRule.height } },
        ai: { heading: ai.querySelector('h2').innerText, featureCount: ai.querySelectorAll('li').length, featureIcons: ai.querySelectorAll('.ai-feature-icon svg').length, image: getComputedStyle(aiArt).backgroundImage, scanner: getComputedStyle(aiArt, '::after').animationName, glass: getComputedStyle(ai.querySelector('.ai-ocr-copy')).backdropFilter, titleSize: parseFloat(getComputedStyle(ai.querySelector('h2')).fontSize) },
        approach: { steps: approach.querySelectorAll('.approach-step').length, icons: approach.querySelectorAll('.step-icon svg').length, connectors: approach.querySelectorAll('.approach-connector').length, orientation: getComputedStyle(timeline).gridTemplateColumns, line: getComputedStyle(approach.querySelector('.approach-track i')).transform },
        commitments: { cards: commitments.querySelectorAll('.commitment-item').length, images: [...commitments.querySelectorAll('.commitment-icon img')].map(img => ({ width: img.naturalWidth, loaded: img.complete })), glass: getComputedStyle(commitments.querySelector('.commitment-item')).backdropFilter },
        headerHidden: document.querySelector('.site-header').classList.contains('header-hidden'),
        y: scrollY, max: document.documentElement.scrollHeight - innerHeight
      };
    }, revealSelectors);

    for (const [selector, items] of Object.entries(state.visible)) if (!items.length || items.some(item => item.opacity < .98 || item.visibility !== 'visible')) failures.push(`${device}/${lang}: incomplete or hidden reveal at ${selector}`);
    if (state.y < state.max - 20 || !state.headerHidden) failures.push(`${device}/${lang}: progressive scroll did not reach footer or header did not hide`);
    if (state.mission.textSize < (width < 760 ? 14 : 16) || state.mission.lineHeight / state.mission.textSize < 1.55) failures.push(`${device}/${lang}: mission copy is too small or tightly spaced`);
    if (state.ai.featureCount !== 3 || state.ai.featureIcons !== 3 || !state.ai.image.includes('ai-ocr-banner.webp') || state.ai.scanner === 'none' || !state.ai.glass.includes('blur') || state.ai.titleSize < 30) failures.push(`${device}/${lang}: AI/OCR composition, icons, background or scanner failed`);
    if (state.approach.steps !== 4 || state.approach.icons !== 4 || state.approach.connectors !== 3) failures.push(`${device}/${lang}: approach timeline is incomplete`);
    if (width < 760 && state.approach.orientation.trim().split(/\s+/).length !== 1) failures.push(`${device}/${lang}: mobile approach did not switch to a vertical timeline`);
    if (state.commitments.cards !== 4 || state.commitments.images.some(image => !image.loaded || image.width < 300) || !state.commitments.glass.includes('blur')) failures.push(`${device}/${lang}: commitment card images or glass treatment failed`);

    if (width > 700) {
      await page.evaluate(() => { const item = document.querySelector('.commitment-item'); window.scrollTo(0, window.scrollY + item.getBoundingClientRect().top - innerHeight / 2); });
      await page.waitForTimeout(180);
      const rect = await page.locator('.commitment-item').first().boundingBox();
      await page.mouse.move(rect.x + rect.width * .76, rect.y + rect.height * .3);
      const tilt = await page.locator('.commitment-item').first().evaluate(el => getComputedStyle(el).getPropertyValue('--tilt-y').trim());
      if (!tilt || tilt === '0deg') failures.push(`${device}/${lang}: commitment card pointer tilt did not react`);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(output, `full-${device}-${lang}.png`), fullPage: true });
    results.push({ device, lang, scrollSteps: steps, missionSize: state.mission.textSize, aiFeatures: state.ai.featureIcons, timeline: state.approach.steps, commitments: state.commitments.cards, headerHidden: state.headerHidden });
    console.log(JSON.stringify(results.at(-1)));
    await page.close();
  }

  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', isMobile: true, hasTouch: true });
  await reduced.goto(`${base}/?lang=fr`, { waitUntil: 'domcontentloaded' });
  await reduced.waitForTimeout(400);
  const reducedState = await reduced.evaluate(() => ({ revealOpacity: getComputedStyle(document.querySelector('.approach-step')).opacity, scan: getComputedStyle(document.querySelector('.ai-ocr-art'), '::after').animationDuration, iconFloat: getComputedStyle(document.querySelector('.commitment-icon')).animationName }));
  if (reducedState.revealOpacity !== '1' || reducedState.scan !== '0s' || reducedState.iconFloat !== 'none') failures.push(`reduced-motion behavior failed: ${JSON.stringify(reducedState)}`);
  await reduced.close();
  console.log(JSON.stringify({ results, reducedMotion: reducedState, screenshots: output, failures }, null, 2));
  await Promise.race([browser.close(), new Promise(resolve => setTimeout(resolve, 4000))]);
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
