const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const files = ['solutions-chip-hero-v3', 'solutions-network-panorama-v2', 'solutions-value-panorama-clean-v2'];

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  const optimized = await page.evaluate(async files => {
    const results = [];
    for (const name of files) {
      const image = new Image();
      image.src = `/assets/solutions/${name}.png`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(image, 0, 0);
      const corner = context.getImageData(0, 0, 1, 1).data[3];
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', name.includes('hero') ? .91 : .94));
      const buffer = await blob.arrayBuffer();
      let binary = '';
      for (const byte of new Uint8Array(buffer)) binary += String.fromCharCode(byte);
      results.push({ name, width: canvas.width, height: canvas.height, cornerAlpha: corner, data: btoa(binary) });
    }
    return results;
  }, files);
  await browser.close();
  for (const image of optimized) {
    const destination = path.resolve('assets/solutions', `${image.name}.webp`);
    await fs.writeFile(destination, Buffer.from(image.data, 'base64'));
    console.log(`${image.name}: ${image.width}x${image.height}, alpha-corner=${image.cornerAlpha}, ${ (await fs.stat(destination)).size } bytes`);
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
