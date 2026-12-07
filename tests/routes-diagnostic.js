const { chromium } = require('playwright');
const base = 'http://127.0.0.1:4173';
const routes = [
  ['home', '/'], ['solutions', '/solutions.html'], ['products', '/products.html'],
  ['industries', '/industries.html'], ['cybersecurity', '/cybersecurity.html'],
  ['cloud', '/cloud-ai.html'], ['company', '/company.html'], ['contact', '/contact.html']
];

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const failures = [], checked = [];
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
  const page = await desktop.newPage();
  page.on('pageerror', e => failures.push(`pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') failures.push(`console: ${m.text()}`); });
  page.on('response', r => { if (r.status() >= 400 && !r.url().includes('/api/contact')) failures.push(`HTTP ${r.status()} ${r.url()}`); });

  for (const [name, path] of routes) {
    const response = await page.goto(`${base}${path}?lang=en`, { waitUntil: 'networkidle' });
    if (!response || response.status() !== 200) failures.push(`${name}: route did not return HTTP 200`);
    await page.waitForTimeout(500);
    const initial = await page.evaluate(() => ({
      route: document.body.dataset.page,
      lang: document.documentElement.lang,
      title: document.title,
      h1: document.querySelector('main h1')?.innerText.trim(),
      active: document.querySelector('.main-nav [aria-current="page"]')?.dataset.nav || (document.querySelector('.header-cta[aria-current="page"]') ? 'contact' : undefined),
      main: !!document.querySelector('#main'),
      overflow: document.documentElement.scrollWidth > innerWidth
    }));
    if (initial.route !== name || initial.lang !== 'en' || !initial.title || !initial.h1 || !initial.main) failures.push(`${name}: missing page content or metadata ${JSON.stringify(initial)}`);
    if (initial.active !== name) failures.push(`${name}: active navigation points to ${initial.active || 'nothing'}`);
    if (initial.overflow) failures.push(`${name}: desktop horizontal overflow`);

    for (const selector of ['.nav-group:nth-of-type(1) .nav-disclosure', '.nav-group:nth-of-type(2) .nav-disclosure']) {
      const button = page.locator(selector).first();
      await button.click();
      const group = button.locator('xpath=../..');
      if (!(await group.evaluate(el => el.classList.contains('menu-open')))) failures.push(`${name}: dropdown did not open (${selector})`);
      await page.evaluate(() => document.body.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    }

    await page.locator('[data-lang="fr"]').click();
    if (new URL(page.url()).pathname !== path || await page.locator('html').getAttribute('lang') !== 'fr') failures.push(`${name}: French switch changed the route or failed`);
    const frenchText = await page.locator('main').innerText();
    if (/\u00ef\u00bf\u00bd|\u00c3\u0192|\u00e2\u2020/.test(frenchText)) failures.push(`${name}: text encoding looks corrupt`);
    await page.locator('[data-lang="en"]').click();
    if (new URL(page.url()).pathname !== path || await page.locator('html').getAttribute('lang') !== 'en') failures.push(`${name}: English switch changed the route or failed`);

    const links = await page.locator('.site-header a[href$=".html"],.site-footer a[href$=".html"],.site-header a[href*=".html#"],.site-footer a[href*=".html#"]').evaluateAll(as => [...new Set(as.map(a => a.getAttribute('href').split(/[?#]/)[0]))]);
    for (const href of links) {
      const local = await fetch(`${base}/${href}`);
      if (!local.ok) failures.push(`${name}: broken relative link ${href} returned ${local.status}`);
    }
    const broken = await page.locator('img').evaluateAll(images => images.filter(img => img.complete && img.naturalWidth === 0).map(img => img.getAttribute('src')));
    if (broken.length) failures.push(`${name}: broken image assets ${broken.join(', ')}`);
    checked.push({ page: name, path, title: initial.title, languageRoundTrip: true, dropdowns: 2, relativeLinks: links.length, brokenImages: broken.length });
  }

  await page.goto(`${base}/?lang=en`, { waitUntil: 'networkidle' });
  await page.locator('.nav-parent a[href="products.html"]').click();
  await page.waitForURL('**/products.html');
  await page.goBack({ waitUntil: 'networkidle' });
  if (!new URL(page.url()).pathname.endsWith('/')) failures.push('browser back did not restore Home');
  await page.goForward({ waitUntil: 'networkidle' });
  if (!new URL(page.url()).pathname.endsWith('/products.html')) failures.push('browser forward did not restore Products');

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference', isMobile: true, hasTouch: true });
  const mobilePage = await mobile.newPage();
  mobilePage.on('pageerror', e => failures.push(`mobile pageerror: ${e.message}`));
  mobilePage.on('console', m => { if (m.type() === 'error') failures.push(`mobile console: ${m.text()}`); });
  await mobilePage.goto(`${base}/?lang=en`, { waitUntil: 'networkidle' });
  await mobilePage.locator('.menu-toggle').click();
  if (!(await mobilePage.locator('.main-nav').evaluate(el => el.classList.contains('open')))) failures.push('mobile menu failed to open');
  await mobilePage.locator('.main-nav [data-nav="cloud"]').click();
  await mobilePage.waitForURL('**/cloud-ai.html');
  await mobilePage.goBack({ waitUntil: 'networkidle' });
  if (!new URL(mobilePage.url()).pathname.endsWith('/')) failures.push('mobile browser back did not restore Home');
  checked.push({ page: 'mobile navigation', path: '/', menuAndHistory: true });

  await mobile.close(); await desktop.close(); await browser.close();
  console.log(JSON.stringify({ checked, failures }, null, 2));
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
