const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const names = ['legal', 'accounting', 'medical', 'dental', 'rental', 'training'];

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage();
  await page.setContent('<!doctype html><meta charset="utf-8">');
  for (const name of names) {
    const input = await fs.readFile(path.join(root, 'assets/brand-home/source', `saas-${name}-cutout.png`));
    const result = await page.evaluate(async encoded => {
      const image = new Image(); image.src = `data:image/png;base64,${encoded}`; await image.decode();
      const scan = document.createElement('canvas'); scan.width = image.naturalWidth; scan.height = image.naturalHeight;
      const scanContext = scan.getContext('2d', { willReadFrequently: true }); scanContext.drawImage(image, 0, 0);
      const pixels = scanContext.getImageData(0, 0, scan.width, scan.height).data;
      let left = scan.width, top = scan.height, right = 0, bottom = 0, alphaSamples = 0;
      for (let y = 0; y < scan.height; y += 3) for (let x = 0; x < scan.width; x += 3) {
        const alpha = pixels[(y * scan.width + x) * 4 + 3];
        if (alpha < 18) continue;
        alphaSamples++;
        left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
      }
      if (!alphaSamples || left >= right || top >= bottom) throw new Error('Cutout has no visible alpha content');
      const padX = Math.round((right - left) * .045), padY = Math.round((bottom - top) * .055);
      left = Math.max(0, left - padX); right = Math.min(scan.width, right + padX);
      top = Math.max(0, top - padY); bottom = Math.min(scan.height, bottom + padY);
      const canvas = document.createElement('canvas'); canvas.width = 1000; canvas.height = 680;
      const scale = Math.min(canvas.width * .97 / (right - left), canvas.height * .88 / (bottom - top));
      const width = (right - left) * scale, height = (bottom - top) * scale;
      canvas.getContext('2d').drawImage(image, left, top, right - left, bottom - top, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .9));
      const bytes = new Uint8Array(await blob.arrayBuffer()); let binary = '';
      for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
      return { data: btoa(binary), alpha: pixels[3], bounds: { left, top, right, bottom } };
    }, input.toString('base64'));
    await fs.writeFile(path.join(root, 'assets/brand-home', `saas-${name}-cutout.webp`), Buffer.from(result.data, 'base64'));
    console.log(`saas-${name}: alpha=${result.alpha}, bounds=${JSON.stringify(result.bounds)}`);
  }

  const cta = await fs.readFile(path.join(root, 'assets/brand-home/source', 'cta-digital-wave-v2.png'));
  const encoded = await page.evaluate(async source => {
    const image = new Image(); image.src = `data:image/png;base64,${source}`; await image.decode();
    const width = 1680, height = Math.round(width * image.naturalHeight / image.naturalWidth);
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    canvas.getContext('2d').drawImage(image, 0, 0, width, height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .86));
    const bytes = new Uint8Array(await blob.arrayBuffer()); let binary = '';
    for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(binary);
  }, cta.toString('base64'));
  await fs.writeFile(path.join(root, 'assets/brand-home/cta-digital-wave-v2.webp'), Buffer.from(encoded, 'base64'));
  const backdrop = await fs.readFile(path.join(root, 'assets/brand-home/source', 'securecloud-wave-backdrop.png'));
  const backdropEncoded = await page.evaluate(async source => {
    const image = new Image(); image.src = `data:image/png;base64,${source}`; await image.decode();
    const width = 1680, height = Math.round(width * image.naturalHeight / image.naturalWidth);
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    canvas.getContext('2d').drawImage(image, 0, 0, width, height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .86));
    const bytes = new Uint8Array(await blob.arrayBuffer()); let binary = '';
    for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(binary);
  }, backdrop.toString('base64'));
  await fs.writeFile(path.join(root, 'assets/brand-home/securecloud-wave-backdrop.webp'), Buffer.from(backdropEncoded, 'base64'));
  const heroSource = await fs.readFile(path.join(root, 'assets/brand-home/source', 'hero-data-center-v3.png'));
  const heroEncoded = await page.evaluate(async source => {
    const image = new Image(); image.src = `data:image/png;base64,${source}`; await image.decode();
    const width = 1680, height = Math.round(width * image.naturalHeight / image.naturalWidth);
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    canvas.getContext('2d').drawImage(image, 0, 0, width, height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .86));
    const bytes = new Uint8Array(await blob.arrayBuffer()); let binary = '';
    for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(binary);
  }, heroSource.toString('base64'));
  await fs.writeFile(path.join(root, 'assets/brand-home/hero-data-center.webp'), Buffer.from(heroEncoded, 'base64'));
  await browser.close();
})().catch(error => { console.error(error); process.exitCode = 1; });
