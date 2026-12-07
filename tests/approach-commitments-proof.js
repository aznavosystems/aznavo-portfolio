const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const base = 'http://127.0.0.1:4173';
const out = path.resolve('artifacts/home-refinements-proof');

(async () => {
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const failures = [];
  for (const [lang, width, height] of [['fr', 1440, 960], ['en', 1440, 960], ['fr', 390, 844], ['en', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 500 });
    await page.goto(`${base}/?lang=${lang}`, { waitUntil: 'domcontentloaded' });
    await page.locator('.approach-step').first().waitFor({ state: 'attached' });
    await page.locator('.approach-step').first().evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(1350);
    const state = await page.evaluate(() => {
      const steps = [...document.querySelectorAll('.approach-step')];
      const cards = [...document.querySelectorAll('.commitment-item')];
      return {
        language: document.documentElement.lang,
        steps: steps.map(s => ({ title: s.querySelector('h3').innerText, description: s.querySelector('p').innerText, top: Math.round(s.querySelector('.step-node').getBoundingClientRect().top), titleHeight: Math.round(s.querySelector('h3').getBoundingClientRect().height), arrowAnimation: s.querySelector('.approach-connector svg') ? getComputedStyle(s.querySelector('.approach-connector svg')).animationName : null })),
        cards: cards.map(c => ({ title: c.querySelector('h3').innerText, description: c.querySelector('p').innerText, iconWidth: parseFloat(getComputedStyle(c.querySelector('.commitment-icon img')).width), iconHeight: parseFloat(getComputedStyle(c.querySelector('.commitment-icon img')).height), iconLoaded: c.querySelector('.commitment-icon img').naturalWidth > 0 })),
        timelineColumns: getComputedStyle(document.querySelector('.approach-timeline')).gridTemplateColumns,
        tiltTransition: getComputedStyle(cards[0]).transitionDuration
      };
    });
    const expectedLang = lang;
    if ((expectedLang === 'fr' && state.steps.some(s => /\b(?:Discovery|Understand|Shape|Connect|deploy|Accompany|evolution)\b/i.test(s.description))) || (expectedLang === 'en' && state.steps.some(s => /Comprendre vos besoins|Définir une architecture|Connecter les systèmes|Soutenir le changement/i.test(s.description)))) failures.push(`${lang}: mixed-language timeline descriptions`);
    if (state.steps.length !== 4 || state.cards.length !== 4 || state.cards.some(c => !c.iconLoaded || c.iconWidth !== c.iconHeight)) failures.push(`${lang}/${width}: missing, unloaded or inconsistent commitment icons`);
    if (width > 760 && new Set(state.steps.map(s => s.top)).size !== 1) failures.push(`${lang}: timeline node alignment differs (${state.steps.map(s => s.top)})`);
    if (width < 500 && state.timelineColumns.trim().split(/\s+/).length !== 1) failures.push(`${lang}: mobile timeline is not vertical`);
    if (state.steps.slice(0, 3).some(s => !s.arrowAnimation || s.arrowAnimation === 'none') || Number.parseFloat(state.tiltTransition) < .2) failures.push(`${lang}: expected timeline/card interaction animation missing`);
    await page.locator('[data-section="approach"]').screenshot({ path: path.join(out, `approach-final-${width}-${lang}.png`) });
    await page.locator('[data-section="commitments"]').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(1250);
    const cardsVisible = await page.locator('.commitment-item').evaluateAll(cards => cards.every(card => Number(getComputedStyle(card).opacity) >= .98 && getComputedStyle(card).visibility === 'visible'));
    if (!cardsVisible) failures.push(`${lang}/${width}: commitment card entrance did not complete visibly`);
    await page.locator('[data-section="commitments"]').screenshot({ path: path.join(out, `commitments-final-${width}-${lang}.png`) });
    console.log(JSON.stringify({ lang, width, timelineNodesAligned: width > 760 ? new Set(state.steps.map(s => s.top)).size === 1 : true, steps: state.steps.map(s => s.title), iconBoxes: state.cards.map(c => `${c.iconWidth}x${c.iconHeight}`), mobileVertical: width < 500 ? state.timelineColumns.trim().split(/\s+/).length === 1 : undefined }));
    await page.close();
  }
  await browser.close();
  console.log(failures.length ? `FAIL ${failures.join('; ')}` : 'PASS timeline and commitments, FR/EN, desktop/mobile, aligned nodes, uniform icons and motion styles');
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
