const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const { productDetails } = require('../site-content');
const { assertCleanText } = require('../scripts/encoding-guard');

const origin = 'http://127.0.0.1:4173';
const routes = [
  ['home', 'index.html'], ['solutions', 'solutions.html'], ['securecloud', 'securecloud.html'],
  ['software-saas', 'software-saas.html'], ['ia-ocr', 'ia-ocr.html'], ['products', 'products.html'],
  ['industries', 'industries.html'], ['cybersecurity', 'cybersecurity.html'], ['cloud-ai', 'cloud-ai.html'],
  ['company', 'company.html'], ['contact', 'contact.html'],
  ...productDetails.map(product => [product.slug, `product-${product.slug}.html`]),
];

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const failures = [];
  let checks = 0;
  for (const [name, route] of routes) for (const lang of ['fr', 'en']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const runtimeErrors = [];
    page.on('pageerror', error => runtimeErrors.push(error.message));
    await page.goto(`${origin}/${route}?lang=${lang}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => Boolean(document.querySelector('main h1')?.innerText.trim()), null, { timeout: 10000 });
    const state = await page.evaluate(() => {
      const attrs = [...document.querySelectorAll('body *')].flatMap(element =>
        ['aria-label', 'placeholder', 'alt', 'title'].map(name => element.getAttribute(name)).filter(Boolean));
      return {
        lang: document.documentElement.lang,
        title: document.title,
        text: document.body.innerText,
        attrs,
        charset: document.characterSet,
        h1: document.querySelector('main h1')?.innerText.trim() || '',
      };
    });
    checks++;
    if (state.lang !== lang) failures.push(`${name}/${lang}: document language is ${state.lang}`);
    if (state.charset.toLowerCase() !== 'utf-8') failures.push(`${name}/${lang}: browser charset is ${state.charset}`);
    if (!state.h1) failures.push(`${name}/${lang}: page heading is empty`);
    try { assertCleanText(`${state.title}\n${state.text}\n${state.attrs.join('\n')}`, `${name}/${lang} rendered DOM`); }
    catch (error) { failures.push(error.message); }
    if (runtimeErrors.length) failures.push(`${name}/${lang}: ${runtimeErrors.join('; ')}`);
    await page.close();
  }
  await browser.close();
  const report = { pages: routes.length, languages: 2, checks, failures };
  const output = path.resolve('artifacts/encoding-browser-proof.json');
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({ ...report, report: output }, null, 2));
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
