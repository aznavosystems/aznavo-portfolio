const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const origin = 'http://localhost:4173';
const corporatePages = [
  'cloud-ai.html', 'company.html', 'contact.html', 'cybersecurity.html', 'ia-ocr.html', 'index.html',
  'industries.html', 'product-accounting.html', 'product-ai-hotel.html', 'product-aznavo-one-ai.html',
  'product-cybertwin.html', 'product-dental-suite.html', 'product-erp-crm.html', 'product-formapilot.html',
  'product-legal-management.html', 'product-logistics-platform.html', 'product-medical-practice.html',
  'product-newmedica-suite.html', 'product-newmedica.html', 'product-pharmacy.html',
  'product-real-estate.html', 'product-vehicle-rental.html', 'products.html', 'securecloud.html',
  'software-saas.html', 'solutions.html'
];
const links = [
  { key: 'menuSecurecloud', href: 'securecloud.html', labels: ['SecureCloud', 'SecureCloud'], target: 'securecloud' },
  { key: 'menuSaas', href: 'software-saas.html', labels: ['Software & SaaS', 'Software & SaaS'], target: 'software-saas' },
  { key: 'menuAutomation', href: 'ia-ocr.html', labels: ['IA & OCR', 'AI & OCR'], target: 'ia-ocr' }
];
const viewports = [
  { name: 'desktop', width: 1440, height: 1000, mobile: false },
  { name: 'mobile', width: 390, height: 844, mobile: true }
];
const languages = ['fr', 'en'];

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const shellChecks = [];
  const clickChecks = [];
  const failures = [];
  try {
    for (const viewport of viewports) {
      for (const lang of languages) {
        const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, isMobile: viewport.mobile, hasTouch: viewport.mobile });
        const page = await context.newPage();
        for (const source of corporatePages) {
          try {
            await page.goto(`${origin}/${source}?lang=${lang}`, { waitUntil: 'domcontentloaded' });
            const group = page.locator('.nav-group').filter({ has: page.locator('.nav-link[data-nav="solutions"]') });
            const menuLinks = group.locator('.nav-popover a');
            await page.waitForFunction(() => document.querySelector('.nav-group .nav-link[data-nav="solutions"]')?.closest('.nav-group')?.querySelector('.nav-popover a[data-copy="menuAutomation"]')?.textContent.trim() === (document.documentElement.lang === 'fr' ? 'IA & OCR' : 'AI & OCR'), null, { timeout: 5000 });
            const items = await menuLinks.evaluateAll(nodes => nodes.map(node => ({ key: node.dataset.copy, href: node.getAttribute('href') })));
            const expected = links.map(link => ({ key: link.key, href: link.href }));
            if (JSON.stringify(items) !== JSON.stringify(expected)) throw new Error(`Solutions dropdown mismatch: ${JSON.stringify(items)}`);
            const productsLink = page.locator('.main-nav > a[data-nav="products"]');
            if (await productsLink.count() !== 1 || await productsLink.getAttribute('href') !== 'products.html') throw new Error('Products is not a single direct products.html link');
            if (await page.locator('.nav-group .nav-link[data-nav="products"], .nav-group[aria-label="Toggle products menu"], .nav-group .nav-disclosure[aria-label="Toggle products menu"]').count()) throw new Error('Products dropdown is still present');
            shellChecks.push({ source, viewport: viewport.name, lang, entries: items.length });
          } catch (error) {
            failures.push({ phase: 'shell-audit', source, viewport: viewport.name, lang, error: error.message });
          }
        }

        for (const item of links) {
          try {
            await page.goto(`${origin}/index.html?lang=${lang}`, { waitUntil: 'domcontentloaded' });
            const group = page.locator('.nav-group').filter({ has: page.locator('.nav-link[data-nav="solutions"]') });
            if (viewport.mobile) await page.locator('.menu-toggle').click();
            await group.locator('.nav-disclosure').click();
            const link = group.locator(`.nav-popover a[data-copy="${item.key}"]`);
            await link.waitFor({ state: 'visible', timeout: 4000 });
            const actualHref = await link.getAttribute('href');
            const actualLabel = (await link.textContent()).trim();
            if (actualHref !== item.href) throw new Error(`Wrong href: ${actualHref}`);
            if (actualLabel !== item.labels[lang === 'fr' ? 0 : 1]) throw new Error(`Wrong ${lang} label: ${actualLabel}`);
            await page.evaluate(() => {
              window.__leavingSeen = new Promise(resolve => {
                const observer = new MutationObserver(() => {
                  if (document.body.classList.contains('leaving')) { observer.disconnect(); resolve(true); }
                });
                observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
              });
            });
            const leaving = page.evaluate(() => window.__leavingSeen);
            const [transition] = await Promise.all([
              leaving,
              page.waitForURL(url => url.pathname.endsWith(`/${item.href}`), { timeout: 7000 }),
              link.click()
            ]);
            await page.waitForFunction(target => document.body.dataset.page === target, item.target, { timeout: 5000 });
            if (!transition) throw new Error('Exit transition was not triggered');
            clickChecks.push({ source: 'index.html', viewport: viewport.name, lang, label: actualLabel, href: actualHref, transition, destination: item.target });
          } catch (error) {
            failures.push({ phase: 'real-click', source: 'index.html', viewport: viewport.name, lang, link: item.key, error: error.message });
          }
        }

        try {
          await page.goto(`${origin}/index.html?lang=${lang}`, { waitUntil: 'domcontentloaded' });
          if (viewport.mobile) await page.locator('.menu-toggle').click();
          const productsLink = page.locator('.main-nav > a[data-nav="products"]');
          await productsLink.waitFor({ state: 'visible', timeout: 4000 });
          const href = await productsLink.getAttribute('href');
          if (href !== 'products.html') throw new Error(`Wrong Products href: ${href}`);
          await page.evaluate(() => {
            window.__leavingSeen = new Promise(resolve => {
              const observer = new MutationObserver(() => {
                if (document.body.classList.contains('leaving')) { observer.disconnect(); resolve(true); }
              });
              observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
            });
          });
          const leaving = page.evaluate(() => window.__leavingSeen);
          const [transition] = await Promise.all([
            leaving,
            page.waitForURL(url => url.pathname.endsWith('/products.html'), { timeout: 7000 }),
            productsLink.click()
          ]);
          await page.waitForFunction(() => document.body.dataset.page === 'products', null, { timeout: 5000 });
          if (!transition) throw new Error('Products exit transition was not triggered');
          clickChecks.push({ source: 'index.html', viewport: viewport.name, lang, label: 'Products', href, transition, destination: 'products' });
        } catch (error) {
          failures.push({ phase: 'direct-products-click', source: 'index.html', viewport: viewport.name, lang, error: error.message });
        }
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }

  const proof = {
    testedAt: new Date().toISOString(), origin,
    pagesAudited: corporatePages.length,
    shellChecks: shellChecks.length,
    clickChecks: clickChecks.length,
    expectedClicks: viewports.length * languages.length * (links.length + 1),
    failed: failures.length,
    failures,
    shellResults: shellChecks,
    clickResults: clickChecks
  };
  const output = path.join(__dirname, '..', 'artifacts', 'ia-ocr-proof', 'solutions-menu-proof.json');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(proof, null, 2));
  console.log(JSON.stringify({ output, pagesAudited: proof.pagesAudited, shellChecks: proof.shellChecks, clickChecks: proof.clickChecks, failed: proof.failed }, null, 2));
  if (failures.length) process.exitCode = 1;
})();
