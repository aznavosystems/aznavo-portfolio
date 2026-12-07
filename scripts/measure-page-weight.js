const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const base = process.env.AZNAVO_PREVIEW_URL || 'http://127.0.0.1:4175';
const output = process.argv[2] || 'artifacts/phase15-1-weight.json';
const pages = [
  'index.html', 'solutions.html', 'securecloud.html', 'software-saas.html', 'ia-ocr.html',
  'products.html', 'industries.html', 'cybersecurity.html', 'cloud-ai.html', 'company.html', 'contact.html',
  ...fs.readdirSync('.').filter(file => /^product-.*\.html$/.test(file)).sort()
];

async function measure(context, file, width) {
  const page = await context.newPage();
  await page.setViewportSize({ width, height: 900 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${base}/${file}`, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForTimeout(250);
  const initial = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => ({
    url: entry.name, initiator: entry.initiatorType, bytes: entry.transferSize || entry.encodedBodySize || 0
  })));
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 700) {
    await page.evaluate(position => scrollTo(0, position), y);
    await page.waitForTimeout(70);
  }
  await page.waitForTimeout(250);
  const all = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => ({
    url: entry.name, initiator: entry.initiatorType, bytes: entry.transferSize || entry.encodedBodySize || 0
  })));
  await page.close();
  const total = rows => rows.reduce((sum, row) => sum + row.bytes, 0);
  const images = rows => rows.filter(row => /\.(png|jpe?g|webp|avif|gif)(?:[?#]|$)/i.test(row.url));
  return {
    page: file, width, initialBytes: total(initial), fullPageBytes: total(all),
    initialImageBytes: total(images(initial)), fullPageImageBytes: total(images(all)),
    imageResources: images(all), requestCount: all.length, jsErrors: errors
  };
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const rows = [];
  for (const file of pages) {
    const result = await measure(context, file, 1440);
    rows.push(result);
    process.stdout.write(`${file}: initial ${(result.initialBytes / 1024).toFixed(0)} KB; full ${(result.fullPageBytes / 1024).toFixed(0)} KB\n`);
  }
  for (const file of ['index.html', 'solutions.html', 'securecloud.html', 'software-saas.html', 'ia-ocr.html', 'products.html', 'industries.html', 'cybersecurity.html', 'cloud-ai.html', 'company.html', 'contact.html']) {
    rows.push(await measure(context, file, 390));
  }
  await browser.close();
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, JSON.stringify({ base, generatedAt: new Date().toISOString(), rows }, null, 2));
  const summary = rows.reduce((state, row) => {
    state.initial += row.initialBytes; state.full += row.fullPageBytes;
    state.initialImages += row.initialImageBytes; state.fullImages += row.fullPageImageBytes;
    return state;
  }, { initial: 0, full: 0, initialImages: 0, fullImages: 0 });
  process.stdout.write(`saved ${output}; aggregate ${JSON.stringify(summary)}\n`);
})().catch(error => { console.error(error); process.exitCode = 1; });


