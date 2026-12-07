const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const origin = 'http://localhost:4173';
const pages = [
  'cloud-ai.html', 'company.html', 'contact.html', 'cybersecurity.html', 'ia-ocr.html',
  'index.html', 'industries.html', 'product-accounting.html', 'product-ai-hotel.html',
  'product-aznavo-one-ai.html', 'product-cybertwin.html', 'product-dental-suite.html',
  'product-erp-crm.html', 'product-formapilot.html', 'product-legal-management.html',
  'product-logistics-platform.html', 'product-medical-practice.html',
  'product-newmedica-suite.html', 'product-newmedica.html', 'product-pharmacy.html',
  'product-real-estate.html', 'product-vehicle-rental.html', 'products.html',
  'securecloud.html', 'software-saas.html', 'solutions.html'
];
const widths = [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }];
const languages = ['fr', 'en'];

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const results = [];
  const failures = [];
  try {
    for (const viewport of widths) {
      const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, isMobile: viewport.name === 'mobile', hasTouch: viewport.name === 'mobile' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      for (const lang of languages) {
        for (const source of pages) {
          const sourceUrl = `${origin}/${source}?lang=${lang}`;
          try {
            await page.goto(sourceUrl, { waitUntil: 'domcontentloaded' });
            const solutionsGroup = page.locator('.nav-group').filter({ has: page.locator('.nav-link[data-nav="solutions"]') });
            const disclosure = solutionsGroup.locator('.nav-disclosure');
            const menuLink = solutionsGroup.locator('.nav-popover [data-copy="menuAutomation"]');
            await menuLink.waitFor({ state: 'attached', timeout: 5000 });
            const href = await menuLink.getAttribute('href');
            if (href !== 'ia-ocr.html') throw new Error(`unexpected href: ${href}`);
            const label = (await menuLink.textContent()).trim();
            if (label !== (lang === 'fr' ? 'IA & OCR' : 'AI & OCR')) throw new Error(`wrong ${lang} label: ${label}`);
            if (viewport.name === 'mobile') await page.locator('.menu-toggle').click();
            await disclosure.click();
            await menuLink.waitFor({ state: 'visible', timeout: 3000 });
            await page.evaluate(() => {
              window.__transitionSeen = new Promise(resolve => {
                const check = () => document.body.classList.contains('leaving') && resolve(true);
                new MutationObserver(check).observe(document.body, { attributes: true, attributeFilter: ['class'] });
                check();
              });
            });
            const transitionPromise = page.evaluate(() => window.__transitionSeen);
            const [transition] = await Promise.all([
              transitionPromise,
              page.waitForURL(url => url.pathname.endsWith('/ia-ocr.html'), { timeout: 7000 }),
              menuLink.click()
            ]);
            if (!transition) throw new Error('page exit transition did not run');
            await page.waitForFunction(() => document.body.dataset.page === 'ia-ocr', null, { timeout: 5000 });
            const landingTitle = await page.locator('.hero-content h1').textContent();
            if (!landingTitle?.trim()) throw new Error('IA & OCR route loaded without a page title');
            results.push({ source, viewport: viewport.name, lang, href, label, destination: new URL(page.url()).pathname, transition, landingTitle: landingTitle.trim() });
          } catch (error) {
            failures.push({ source, viewport: viewport.name, lang, error: error.message, pageErrors: [...errors] });
          }
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  const proof = { testedAt: new Date().toISOString(), origin, routeCount: pages.length, combinations: results.length + failures.length, passed: results.length, failed: failures.length, results, failures };
  const output = path.join(__dirname, '..', 'artifacts', 'ia-ocr-proof', 'menu-navigation-proof.json');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(proof, null, 2));
  console.log(JSON.stringify({ output, routes: pages.length, combinations: proof.combinations, passed: proof.passed, failed: proof.failed }, null, 2));
  if (failures.length) {
    console.error(JSON.stringify(failures.slice(0, 12), null, 2));
    process.exitCode = 1;
  }
})();
