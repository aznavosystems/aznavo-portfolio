const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const origin = 'http://localhost:4173';
const output = path.join(__dirname, '..', 'artifacts', 'industries-page');
const widths = [1920, 820, 390];

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const checks = [];
  const screenshots = [];
  const failures = [];

  for (const width of widths) for (const lang of ['fr', 'en']) {
    const page = await browser.newPage({ viewport: { width, height: width === 1920 ? 1080 : 900 }, isMobile: width === 390, hasTouch: width === 390, reducedMotion: 'no-preference' });
    try {
      await page.goto(`${origin}/industries.html?lang=${lang}`, { waitUntil: 'domcontentloaded' });
      const band = page.locator('.industry-contact-band');
      await band.scrollIntoViewIfNeeded();
      await page.waitForTimeout(850);
      const data = await page.evaluate(() => {
        const band = document.querySelector('.industry-contact-band');
        const copy = band.firstElementChild.getBoundingClientRect();
        const actions = band.querySelector('.industry-contact-actions').getBoundingClientRect();
        const [primary, secondary] = [...band.querySelectorAll('.industry-contact-actions .button')].map(el => {
          const rect = el.getBoundingClientRect();
          const css = getComputedStyle(el);
          return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, color: css.color, backgroundImage: css.backgroundImage, backgroundColor: css.backgroundColor, borderColor: css.borderTopColor, transition: css.transitionProperty };
        });
        return { title: band.querySelector('h2')?.innerText, waveAnimation: getComputedStyle(band, '::before').animationName, copy: { x: copy.x, y: copy.y, bottom: copy.bottom }, actions: { x: actions.x, y: actions.y, width: actions.width, bottom: actions.bottom }, primary, secondary, viewport: innerWidth, bodyWidth: document.documentElement.scrollWidth };
      });
      if (!data.title || data.bodyWidth > data.viewport + 1 || data.primary.height < 47 || data.secondary.height < 47 || data.primary.color !== 'rgb(6, 69, 134)' || data.secondary.color !== 'rgb(255, 255, 255)' || data.waveAnimation !== 'industry-cta-wave-drift') throw new Error(JSON.stringify(data));
      if (width <= 650 && !(data.actions.y >= data.copy.bottom && data.primary.width >= 250 && data.secondary.width >= 250)) throw new Error(`Mobile action layout failed: ${JSON.stringify(data)}`);
      if (width > 900 && Math.abs(data.actions.y + data.actions.height / 2 - (data.copy.y + (data.copy.bottom - data.copy.y) / 2)) > 100) throw new Error(`Desktop CTA alignment failed: ${JSON.stringify(data)}`);
      const shot = path.join(output, `industries-cta-${lang}-${width}.png`);
      await band.screenshot({ path: shot });
      screenshots.push(shot);
      for (const selector of ['.industry-contact-actions .button-light', '.industry-contact-actions .button-outline']) {
        await band.locator(selector).click();
        await page.waitForURL(url => url.pathname.endsWith('/contact.html'));
        if (!await page.locator('form').count()) throw new Error(`Contact form missing for ${selector}`);
        await page.goto(`${origin}/industries.html?lang=${lang}`, { waitUntil: 'domcontentloaded' });
      }
      checks.push({ width, lang, waveAnimation: data.waveAnimation, primaryHeight: data.primary.height, secondaryHeight: data.secondary.height, mobileButtonsBelowCopy: width <= 650 ? data.actions.y >= data.copy.bottom : null });
    } catch (error) {
      failures.push({ width, lang, error: error.message });
    }
    await page.close();
  }

  const report = { testedAt: new Date().toISOString(), origin, combinations: checks.length, expectedCombinations: widths.length * 2, failures, screenshots };
  fs.writeFileSync(path.join(output, 'industries-cta-proof.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ combinations: checks.length, screenshots: screenshots.length, failed: failures.length, report: path.join(output, 'industries-cta-proof.json') }, null, 2));
  await browser.close();
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exit(1); });
