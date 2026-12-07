import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:4173/assets/software-saas/';
const root = path.resolve('assets/software-saas');
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4173/software-saas.html', { waitUntil: 'domcontentloaded' });
const results = [];
for (const name of fs.readdirSync(root).filter(name => name.endsWith('.png'))) {
  const source = name.replace(/\.png$/, '');
  const result = await page.evaluate(async ({ url }) => {
    const response = await fetch(url);
    const blob = await response.blob();
    const image = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d').drawImage(image, 0, 0);
    const webp = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .88));
    const bytes = new Uint8Array(await webp.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return { data: btoa(binary), width: image.width, height: image.height, type: webp.type };
  }, { url: base + name });
  if (result.type !== 'image/webp') throw new Error(`WebP encoding failed: ${name} (${result.type})`);
  fs.writeFileSync(path.join(root, `${source}.webp`), Buffer.from(result.data, 'base64'));
  results.push({ name: `${source}.webp`, width: result.width, height: result.height });
}
await browser.close();
console.log(JSON.stringify(results, null, 2));
