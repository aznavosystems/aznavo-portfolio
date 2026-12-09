const fs = require('node:fs/promises');
const fsSync = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
let origin = process.env.AZNAVO_PRERENDER_BASE_URL || '';
const chromePath = process.env.CHROME_PATH;
let chromeArgs = ['--no-sandbox'];
let ownedServer;
if (process.env.AZNAVO_CHROME_ARGS) {
  try {
    const parsedArgs = JSON.parse(process.env.AZNAVO_CHROME_ARGS);
    if (!Array.isArray(parsedArgs) || parsedArgs.some(argument => typeof argument !== 'string')) {
      throw new Error('AZNAVO_CHROME_ARGS must be a JSON array of strings.');
    }
    chromeArgs = [...new Set([...parsedArgs, '--no-sandbox'])];
  } catch (error) {
    throw new Error('Invalid AZNAVO_CHROME_ARGS configuration.', { cause: error });
  }
}
const mimeTypes = {
  '.avif': 'image/avif', '.css': 'text/css; charset=utf-8', '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.woff': 'font/woff', '.woff2': 'font/woff2'
};
const mainPages = new Set([
  'index.html', 'solutions.html', 'securecloud.html', 'software-saas.html',
  'ia-ocr.html', 'products.html', 'industries.html', 'cybersecurity.html',
  'cloud-ai.html', 'company.html', 'contact.html'
]);

function getContentRange(html) {
  const startTag = /<div\b(?=[^>]*\bid=["']page-content["'])[^>]*>/i.exec(html);
  if (!startTag) return null;
  const tags = /<\/?div\b[^>]*>/gi;
  tags.lastIndex = startTag.index;
  let depth = 0;
  let match;
  while ((match = tags.exec(html))) {
    if (/^<\//.test(match[0])) depth--;
    else if (!/\/\s*>$/.test(match[0])) depth++;
    if (depth === 0) return { start: startTag.index, end: tags.lastIndex };
  }
  throw new Error('Could not find the closing page-content element.');
}

function getHeroRange(html) {
  const match = /<section\b(?=[^>]*\bclass=["'][^"']*\bpage-hero\b[^"']*["'])[^>]*>[\s\S]*?<\/section>/i.exec(html);
  return match ? { start: match.index, end: match.index + match[0].length } : null;
}

async function getPageFiles() {
  const files = [];
  const targetName = process.env.AZNAVO_PRERENDER_TARGET || '';
  if (targetName && targetName !== 'software-saas.html') {
    throw new Error('AZNAVO_PRERENDER_TARGET only supports software-saas.html.');
  }
  for (const folder of ['', 'en', 'fr']) {
    const dir = path.join(root, folder);
    let entries;
    try { entries = await fs.readdir(dir, { withFileTypes: true }); }
    catch { continue; }
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
      if (targetName && entry.name !== targetName) continue;
      if (!mainPages.has(entry.name) && !/^product-[\w-]+\.html$/.test(entry.name)) continue;
      files.push(path.join(dir, entry.name));
    }
  }
  return files;
}

async function startStaticPreview() {
  ownedServer = http.createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405); res.end(); return; }
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
    catch { res.writeHead(400); res.end(); return; }
    if (pathname === '/') pathname = '/index.html';
    const file = path.resolve(root, `.${pathname}`);
    const relative = path.relative(root, file);
    if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative) || relative.split(path.sep).some(part => part.startsWith('.') || ['api', 'node_modules', 'scripts', 'tests', 'artifacts'].includes(part))) {
      res.writeHead(404); res.end(); return;
    }
    fsSync.stat(file, (error, stat) => {
      if (error || !stat.isFile()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      if (req.method === 'HEAD') res.end();
      else fsSync.createReadStream(file).pipe(res);
    });
  });
  await new Promise((resolve, reject) => {
    ownedServer.once('error', reject);
    ownedServer.listen(0, '127.0.0.1', resolve);
  });
  const address = ownedServer.address();
  origin = `http://127.0.0.1:${address.port}`;
}

async function main() {
  if (!origin) await startStaticPreview();
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      ...(chromePath ? { executablePath: chromePath } : {}),
      args: chromeArgs
    });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const response = await page.goto(`${origin}/contact.html?lang=en`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    if (!response?.ok()) throw new Error(`Cannot load shared footer source at ${origin} (HTTP ${response?.status()})`);
    await page.waitForFunction(() => document.body.classList.contains('site-ready') && document.querySelector('.site-footer[data-shared-footer="true"]'), null, { timeout: 30000 });
    const canonicalParts = await page.locator('.site-footer').evaluate(footer => {
      const parts = [...footer.children].filter(node => node.matches('.footer-bottom, .footer-legal-dialog'));
      for (const part of parts) {
        part.querySelectorAll('[data-copy], [data-nav]').forEach(node => { node.textContent = ''; });
        part.querySelectorAll('[data-copy-placeholder]').forEach(node => { node.setAttribute('placeholder', ''); });
        part.querySelectorAll('[data-copy-aria-label]').forEach(node => node.removeAttribute('aria-label'));
        part.querySelectorAll('[aria-current]').forEach(node => node.removeAttribute('aria-current'));
        part.querySelectorAll('.active').forEach(node => node.classList.remove('active'));
        part.querySelectorAll('[style]').forEach(node => node.removeAttribute('style'));
        part.removeAttribute('style');
      }
      return parts.map(node => node.outerHTML).join('');
    });
    if (!canonicalParts.includes('footer-bottom') || !canonicalParts.includes('footer-legal-dialog')) {
      throw new Error('The shared footer source did not expose its canonical legal sections.');
    }

    const files = await getPageFiles();
    let updated = 0;
    for (const file of files) {
      const original = await fs.readFile(file, 'utf8');
      const relative = path.relative(root, file).split(path.sep).join('/');
      const lang = relative.startsWith('fr/') ? 'fr' : 'en';
      const url = new URL(relative, `${origin}/`);
      url.searchParams.set('lang', lang);
      // Vercel's shared 2-core build workers can take longer to execute the
      // full page scripts during localized pre-rendering than a local browser.
      const pageResponse = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 90000 });
      if (!pageResponse?.ok()) throw new Error(`Cannot render ${relative} (HTTP ${pageResponse?.status()})`);
      await page.waitForFunction(() => document.body.classList.contains('site-ready') && document.querySelector('#page-content'), null, { timeout: 30000 });
      await page.waitForFunction(() => [...document.querySelectorAll('script[type="application/ld+json"]')].some(node => node.textContent.includes('BreadcrumbList')), null, { timeout: 15000 });
      const renderedSchemaText = await page.locator('script[type="application/ld+json"]').first().textContent();
      let renderedSchema;
      try { renderedSchema = JSON.parse(renderedSchemaText); }
      catch { throw new Error(`Invalid rendered JSON-LD in ${relative}`); }
      if (!renderedSchema['@graph']?.some(item => item['@type'] === 'BreadcrumbList')) {
        throw new Error(`Missing breadcrumb schema in ${relative}`);
      }
      const rendered = await page.locator('#page-content').evaluate((container, stableIdPrefix) => {
        const clone = container.cloneNode(true);
        // Swiper generates random wrapper IDs and notification nodes at runtime.
        // Keep the accessible carousel structure deterministic in checked-in HTML.
        clone.querySelectorAll('.swiper-notification').forEach(node => node.remove());
        clone.querySelectorAll('.swiper-wrapper').forEach((wrapper, index) => {
          const previousId = wrapper.id;
          const stableId = `${stableIdPrefix}-swiper-wrapper-${index + 1}`;
          if (previousId) {
            clone.querySelectorAll('*').forEach(node => {
              for (const attribute of [...node.attributes]) {
                if (attribute.value.includes(previousId)) {
                  node.setAttribute(attribute.name, attribute.value.split(previousId).join(stableId));
                }
              }
            });
          }
          wrapper.id = stableId;
        });
        // Width and spacing on slides depend on the browser's current viewport.
        clone.querySelectorAll('.swiper-wrapper, .swiper-slide').forEach(node => node.removeAttribute('style'));
        clone.querySelectorAll('[style]').forEach(node => {
          ['opacity', 'transform', 'translate', 'rotate', 'scale', 'visibility', 'clip-path', 'filter', 'animation-play-state', 'cursor'].forEach(property => node.style.removeProperty(property));
          if (!node.getAttribute('style')?.trim()) node.removeAttribute('style');
        });
        clone.dataset.staticContent = 'true';
        clone.dataset.staticContentLang = document.documentElement.lang;
        return { html: clone.outerHTML, lang: document.documentElement.lang };
      }, `${lang}-${path.basename(relative, '.html')}`);
      if (path.basename(relative) === 'software-saas.html') {
        const capabilityCards = [...rendered.html.matchAll(/<article\b(?=[^>]*class="[^"]*\bsoftware-capability\b)[^>]*>([\s\S]*?)<\/article>/g)];
        if (capabilityCards.length !== 8) throw new Error(`Expected 8 pre-rendered capability cards in ${relative}, found ${capabilityCards.length}`);
        const artworkChecks = capabilityCards.map(([, card], index) => {
          const desktopFrame = /<figure class="software-capability-art software-capability-art--desktop">[\s\S]*?<img\b(?=[^>]*\bwidth="58")(?=[^>]*\bheight="58")[^>]*>/.test(card);
          const mobileFrame = /<div class="software-capability-mobile-art" aria-hidden="true"><img\b(?=[^>]*\bwidth="320")(?=[^>]*\bheight="320")(?=[^>]*\bsrc="assets\/software-saas\/mobile-capabilities\/[\w-]+-320\.webp")[^>]*>/.test(card);
          const hasStaticArtworkStyles = /<(?:figure|img|div)\b[^>]*class="software-capability-(?:art software-capability-art--desktop|mobile-art)"[^>]*\sstyle=|<(?:figure|img|div)\b(?=[^>]*class="software-capability-(?:art software-capability-art--desktop|mobile-art)")[^>]*\sstyle=/i.test(card);
          return { index: index + 1, desktopFrame, mobileFrame, hasStaticArtworkStyles };
        });
        const invalidArtwork = artworkChecks.filter(check => !check.desktopFrame || !check.mobileFrame || check.hasStaticArtworkStyles);
        if (invalidArtwork.length) throw new Error(`Capability artwork frames or intrinsic dimensions are invalid in ${relative}: ${JSON.stringify(invalidArtwork)}`);
        for (const [, card] of capabilityCards) {
          const mobileSource = /class="software-capability-mobile-art"[^>]*><img\b[^>]*src="([^"]+)"/.exec(card)?.[1];
          if (!mobileSource) throw new Error(`Missing dedicated mobile artwork source in ${relative}`);
          const mobileAsset = path.resolve(root, mobileSource);
          const assetRelative = path.relative(root, mobileAsset);
          if (assetRelative.startsWith(`..${path.sep}`) || path.isAbsolute(assetRelative)) throw new Error(`Invalid capability mobile artwork path in ${relative}`);
          const asset = await fs.stat(mobileAsset).catch(() => null);
          if (!asset?.isFile() || asset.size < 1000) throw new Error(`Missing or invalid capability mobile artwork ${mobileSource}`);
        }
      }
      const renderedHero = await page.locator('.page-hero').evaluate(hero => {
        const clone = hero.cloneNode(true);
        if (document.body.dataset.page === 'home') {
          const title = clone.querySelector('.hero-content h1');
          if (title) {
            const words = title.textContent.trim().split(/\s+/);
            title.replaceChildren(...words.flatMap((word, index) => {
              const span = document.createElement('span');
              span.className = 'hero-word';
              span.textContent = word;
              return index < words.length - 1 ? [span, document.createTextNode(' ')] : [span];
            }));
          }
        }
        clone.querySelectorAll('[style]').forEach(node => {
          ['opacity', 'transform', 'translate', 'rotate', 'scale', 'visibility', 'clip-path', 'filter', 'animation-play-state'].forEach(property => node.style.removeProperty(property));
          if (!node.getAttribute('style')?.trim()) node.removeAttribute('style');
        });
        return clone.outerHTML;
      });
      if (!renderedHero) throw new Error(`Missing .page-hero in ${relative}`);
      const contentRange = getContentRange(original);
      if (!contentRange) throw new Error(`Missing #page-content in ${relative}`);
      const localizedBody = original.match(/<body\b[^>]*>/i);
      if (!localizedBody) throw new Error(`Missing body tag in ${relative}`);
      const oldBodyTag = localizedBody[0];
      const newBodyTag = /\bdata-static-lang=/.test(oldBodyTag)
        ? oldBodyTag.replace(/\bdata-static-lang=(?:"[^"]*"|'[^']*')/i, `data-static-lang="${rendered.lang}"`)
        : oldBodyTag.replace(/>$/, ` data-static-lang="${rendered.lang}">`);
      let next = original.slice(0, localizedBody.index) + newBodyTag + original.slice(localizedBody.index + oldBodyTag.length);
      const staticSchemaMarkup = `<script type="application/ld+json" data-aznavo-seo-schema>${JSON.stringify(renderedSchema).replace(/</g, '\\u003c')}</script>`;
      const schemaScriptPattern = /<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script>/i;
      if (!schemaScriptPattern.test(next)) throw new Error(`Missing static JSON-LD script in ${relative}`);
      next = next.replace(schemaScriptPattern, staticSchemaMarkup);
      const heroRange = getHeroRange(next);
      if (!heroRange) throw new Error(`Missing .page-hero source in ${relative}`);
      next = next.slice(0, heroRange.start) + renderedHero + next.slice(heroRange.end);
      const adjustedRange = getContentRange(next);
      next = next.slice(0, adjustedRange.start) + rendered.html + next.slice(adjustedRange.end);
      const footerMatch = original.match(/<footer\b(?=[^>]*\bclass=(?:"[^"]*\bsite-footer\b[^"]*"|'[^']*\bsite-footer\b[^']*'))[^>]*>[\s\S]*?<\/footer>/i);
      if (!footerMatch) continue;
      const replacement = await page.evaluate(({ oldFooter, sharedParts }) => {
        const parsed = new DOMParser().parseFromString(oldFooter, 'text/html');
        const footer = parsed.querySelector('footer.site-footer');
        if (!footer) throw new Error('Could not parse a site footer.');
        const retained = [...footer.children].filter(node => !node.matches('.footer-bottom, .footer-legal-dialog'));
        footer.replaceChildren(...retained);
        footer.insertAdjacentHTML('beforeend', sharedParts);
        footer.dataset.sharedFooter = 'true';
        footer.dataset.legalLinks = 'v1';
        return footer.outerHTML;
      }, { oldFooter: footerMatch[0], sharedParts: canonicalParts });
      const footerRange = /<footer\b(?=[^>]*\bclass=(?:"[^"]*\bsite-footer\b[^"]*"|'[^']*\bsite-footer\b[^']*'))[^>]*>[\s\S]*?<\/footer>/i.exec(next);
      const withFooter = next.slice(0, footerRange.index) + replacement + next.slice(footerRange.index + footerRange[0].length);
      if (withFooter !== original) {
        await fs.writeFile(file, withFooter, 'utf8');
        updated++;
      }
    }
    console.log(`Pre-render processed ${files.length} canonical FR/EN pages; rewrote ${updated} changed files.`);
  } finally {
    await browser?.close();
    if (ownedServer) await new Promise(resolve => ownedServer.close(resolve));
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
