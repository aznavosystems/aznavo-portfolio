const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { catalogProducts } = require('../site-content');

const origin = 'http://localhost:4173';
const viewports = [
  { name: '1920', width: 1920, height: 1080, mobile: false },
  { name: '1440', width: 1440, height: 1000, mobile: false },
  { name: '1024', width: 1024, height: 900, mobile: false },
  { name: '820', width: 820, height: 900, mobile: false },
  { name: '390', width: 390, height: 844, mobile: true }
];
const languages = ['fr', 'en'];
const outputDir = path.join(__dirname, '..', 'artifacts', 'products-catalog');

(async () => {
  fs.mkdirSync(outputDir, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const summaries = [];
  const failures = [];
  const screenshots = [];
  let imageClicks = 0;
  let demoSelections = 0;
  try {
    for (const viewport of viewports) {
      for (const lang of languages) {
        const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, isMobile: viewport.mobile, hasTouch: viewport.mobile, reducedMotion: 'no-preference' });
        const page = await context.newPage();
        const pageErrors = [];
        page.on('pageerror', error => pageErrors.push(error.message));
        const url = `${origin}/products.html?lang=${lang}`;
        try {
          await page.goto(url, { waitUntil: 'domcontentloaded' });
          await page.locator('.product-catalog-card').first().waitFor({ state: 'visible', timeout: 12000 });
          await page.waitForFunction(() => document.querySelectorAll('.product-catalog-card').length === 16 && document.querySelectorAll('.products-filter').length === 6);
          await page.evaluate(async () => {
            const images = [...document.querySelectorAll('.product-catalog-art img')];
            await Promise.all(images.map(async image => { image.loading = 'eager'; try { await image.decode(); } catch {} }));
          });
          const facts = await page.evaluate(() => {
            const cards = [...document.querySelectorAll('.product-catalog-card')];
            const filters = [...document.querySelectorAll('.products-filter')].map(button => ({ key: button.dataset.filter, label: button.querySelector('span').textContent.trim(), count: Number(button.querySelector('b').textContent) }));
            return {
              title: document.querySelector('.hero-content h1').textContent.trim(),
              catalogTitle: document.querySelector('#products-catalog-title').textContent.trim(),
              visibleResultCount: document.querySelector('.products-result-count').textContent.trim(),
              breadcrumb: document.querySelector('.products-breadcrumb').innerText.replace(/\s+/g, ' ').trim(),
              imageCount: cards.filter(card => card.querySelector('img').naturalWidth > 0).length,
              imageSources: cards.map(card => card.querySelector('img').getAttribute('src')),
              productRoutes: cards.map(card => card.querySelector('.product-catalog-main').getAttribute('href')),
              demoHrefs: cards.map(card => card.querySelector('.product-demo-button').getAttribute('href')),
              filters,
              directProductNav: [...document.querySelectorAll('.main-nav > a[data-nav="products"]')].map(link => link.getAttribute('href')),
              productDropdowns: document.querySelectorAll('.nav-group .nav-link[data-nav="products"],.nav-disclosure[aria-label*="products menu"],.nav-disclosure[aria-label*="menu des produits"]').length,
              pageWidth: document.documentElement.scrollWidth,
              windowWidth: innerWidth,
              cssAnimations: getComputedStyle(document.querySelector('.products-hero-logo')).animationName,
              heroHeight: document.querySelector('.products-hero').getBoundingClientRect().height,
              heroImage: document.querySelector('.products-hero .hero-image').getAttribute('src'),
              heroImageLoaded: document.querySelector('.products-hero .hero-image').naturalWidth > 0,
              heroTileCount: document.querySelectorAll('.products-hero-tile').length,
              breadcrumbHasQuestionMark: document.querySelector('.products-breadcrumb').textContent.includes('?'),
              decorativeHeroMarks: document.querySelector('.hero-meta,.hero-annotation') !== null,
              gsap: Boolean(window.gsap),
              scrollTrigger: Boolean(window.ScrollTrigger)
            };
          });
          if (facts.imageCount !== 16 || new Set(facts.imageSources).size !== 16) throw new Error(`Illustrations incomplete or repeated: ${facts.imageCount}/16 loaded, ${new Set(facts.imageSources).size}/16 unique`);
          if (facts.productRoutes.length !== 16 || facts.productRoutes.some((route, index) => route !== (catalogProducts[index].catalogHref||`product-${catalogProducts[index].slug}.html`))) throw new Error('A product card route does not match its commercial product page');
          if (facts.demoHrefs.some((href, index) => !href.startsWith(`contact.html?product=${encodeURIComponent(catalogProducts[index].name)}&demo=1`))) throw new Error('A demo button does not preselect its corresponding product');
          if (facts.directProductNav.length !== 1 || facts.directProductNav[0] !== 'products.html' || facts.productDropdowns !== 0) throw new Error('Products header item is not a direct link');
          if (facts.pageWidth > facts.windowWidth + 1) throw new Error(`Horizontal page overflow: ${facts.pageWidth} > ${facts.windowWidth}`);
          const expectedHeroHeight = viewport.width >= 1200 ? 460 : viewport.width >= 901 ? Math.min(520, Math.max(460, 661.87 - 14.778 * viewport.width / 100)) : viewport.width >= 601 ? 520 : Math.min(580, Math.max(520, 691.43 - 28.571 * viewport.width / 100));
          if (Math.abs(facts.heroHeight - expectedHeroHeight) > 1) throw new Error(`Shared hero height mismatch: ${facts.heroHeight}px, expected ${expectedHeroHeight}px`);
          if (!facts.heroImageLoaded || !facts.heroImage.endsWith('products-catalog-hero-v3.webp') && !facts.heroImage.endsWith('products-catalog-hero-mobile-v3.webp')) throw new Error(`Product hero artwork did not load: ${facts.heroImage}`);
          if (facts.heroTileCount !== 6 || facts.breadcrumbHasQuestionMark || facts.decorativeHeroMarks) throw new Error('Product hero tiles, breadcrumb separator, or decorative labels are incorrect');
          if (facts.filters[0].count !== 16 || facts.filters.slice(1).reduce((sum, item) => sum + item.count, 0) !== 16) throw new Error('Filter totals do not match the product inventory');
          if (!facts.productRoutes.includes('securecloud.html') || !facts.demoHrefs.includes('contact.html?product=SecureCloud&demo=1')) throw new Error('SecureCloud catalogue entry is missing or its commercial links are incorrect');
          if (facts.productRoutes[0] !== 'securecloud.html' || !facts.imageSources[0].includes('securecloud-premium.webp')) throw new Error('SecureCloud is not the first catalogue product');
          if (facts.visibleResultCount !== (lang === 'fr' ? '16 produits' : '16 products')) throw new Error(`Visible result count does not match the product inventory: ${facts.visibleResultCount}`);

          const expectedHero = lang === 'fr' ? 'Nos Produits' : 'Our Products';
          const expectedTitle = lang === 'fr' ? 'Découvrez nos 16 solutions.' : 'Discover our 16 solutions.';
          if (facts.title !== expectedHero || !await page.locator('#products-catalog-title').textContent().then(text => text.trim() === expectedTitle)) throw new Error(`Unexpected ${lang} product page copy`);

          const search = page.locator('.products-search-input');
          await search.fill(lang === 'fr' ? 'Comptabilite' : 'ACCOUNTING');
          if (await page.locator('.product-catalog-card:not([hidden])').count() !== 1) throw new Error('Accent-insensitive, case-insensitive product search failed');
          await page.locator('.products-search-clear').click();
          if (await page.locator('.product-catalog-card:not([hidden])').count() !== 16) throw new Error('Clear search did not restore all products');
          for (const filter of facts.filters) {
            await page.locator(`.products-filter[data-filter="${filter.key}"]`).click();
            const actual = await page.locator('.product-catalog-card:not([hidden])').count();
            if (actual !== filter.count) throw new Error(`Filter ${filter.key} yielded ${actual}, expected ${filter.count}`);
          }
          await page.locator('.products-filter[data-filter="management"]').click();
          await search.fill(lang === 'fr' ? 'FormaPilot' : 'FormaPilot');
          if (await page.locator('.product-catalog-card:not([hidden])').count() !== 0 || await page.locator('.products-empty').isHidden()) throw new Error('Search and filter combination or empty state failed');
          await search.fill('');
          await page.locator('.products-filter[data-filter="all"]').click();
          await page.locator('.products-catalog').scrollIntoViewIfNeeded();

          // Scroll through the rendered sections so the reveal sequence runs before final screenshots.
          for (let y = 0; y < await page.evaluate(() => document.body.scrollHeight); y += Math.max(420, Math.floor(viewport.height * 0.72))) {
            await page.evaluate(nextY => window.scrollTo(0, nextY), y);
            await page.waitForTimeout(120);
          }
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(550);
          const visibleAfterScroll = await page.locator('.product-catalog-card:not([hidden])').count();
          if (visibleAfterScroll !== 16) throw new Error(`Cards not accessible after scroll: ${visibleAfterScroll}/16`);
          if (pageErrors.length) throw new Error(`Browser JavaScript errors: ${pageErrors.join(' | ')}`);

          summaries.push({ viewport: viewport.name, lang, products: 16, uniqueImages: 16, heroHeight: facts.heroHeight, heroImage: facts.heroImage, workingFilters: facts.filters.length, noOverflow: true, browserErrors: pageErrors.length, title: facts.title });
          if ((viewport.name === '1920' && lang === 'fr') || (viewport.name === '1440' && lang === 'en') || (viewport.name === '390' && lang === 'fr') || (viewport.name === '390' && lang === 'en')) {
            const full = path.join(outputDir, `products-${lang}-${viewport.name}-full.png`);
            await page.screenshot({ path: full, fullPage: true });
            screenshots.push(full);
          }
          if ((viewport.name === '1920' && lang === 'fr') || (viewport.name === '1440' && lang === 'en') || (viewport.name === '1024' && lang === 'fr') || (viewport.name === '820' && lang === 'en') || (viewport.name === '390' && lang === 'fr') || (viewport.name === '390' && lang === 'en')) {
            const heroShot = path.join(outputDir, `products-${lang}-${viewport.name}-hero.png`);
            await page.locator('.products-hero').screenshot({ path: heroShot }); screenshots.push(heroShot);
          }
        } catch (error) {
          failures.push({ phase: 'responsive-and-catalog', viewport: viewport.name, lang, error: error.message, pageErrors });
        }
        await context.close();
      }
    }

    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    for (const product of catalogProducts) {
      try {
        await page.goto(`${origin}/products.html?lang=en`, { waitUntil: 'domcontentloaded' });
        const productRoute=product.catalogHref||`product-${product.slug}.html`;
        const mainImage = page.locator(`.product-catalog-card[data-category] a.product-catalog-main[href="${productRoute}"] .product-catalog-art img`);
        await mainImage.click();
        await page.waitForURL(url => url.pathname.endsWith(`/${productRoute}`), { timeout: 7000 });
        if (product.catalogHref) await page.waitForFunction(() => document.body.dataset.page === 'securecloud', null, { timeout: 5000 });
        else await page.waitForFunction(slug => document.body.dataset.product === slug, product.slug, { timeout: 5000 });
        imageClicks++;

        await page.goto(`${origin}/products.html?lang=fr`, { waitUntil: 'domcontentloaded' });
        const demoButton = page.locator(`.product-catalog-card a.product-demo-button[href="contact.html?product=${encodeURIComponent(product.name)}&demo=1"]`);
        await demoButton.click();
        await page.waitForURL(url => url.pathname.endsWith('/contact.html'), { timeout: 7000 });
        await page.waitForFunction(expected => document.querySelector('.contact-form [name="product"]')?.value === expected, product.name, { timeout: 5000 });
        demoSelections++;
      } catch (error) {
        failures.push({ phase: 'real-product-clicks', product: product.name, slug: product.slug, error: error.message });
      }
    }
    await context.close();

    const keyboardContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const keyboardPage = await keyboardContext.newPage();
    await keyboardPage.goto(`${origin}/products.html?lang=en`, { waitUntil: 'domcontentloaded' });
    const keyboardLink = keyboardPage.locator('.product-catalog-main').first();
    await keyboardLink.focus();
    await keyboardLink.press('Enter');
    const firstProductRoute=catalogProducts[0].catalogHref||`product-${catalogProducts[0].slug}.html`;
    await keyboardPage.waitForURL(url => url.pathname.endsWith(`/${firstProductRoute}`), { timeout: 7000 }).catch(error => failures.push({ phase: 'keyboard-navigation', error: error.message }));
    await keyboardContext.close();
    await browser.close();
  } catch (error) {
    failures.push({ phase: 'test-runner', error: error.message });
    await browser.close();
  }

  const proof = { testedAt: new Date().toISOString(), origin, viewportChecks: summaries.length, expectedViewportChecks: viewports.length * languages.length, imageClicks, expectedImageClicks: catalogProducts.length, demoSelections, expectedDemoSelections: catalogProducts.length, failed: failures.length, failures, summaries, screenshots };
  const proofPath = path.join(outputDir, 'products-catalog-proof.json');
  fs.writeFileSync(proofPath, JSON.stringify(proof, null, 2));
  console.log(JSON.stringify({ proofPath, viewportChecks: proof.viewportChecks, imageClicks, demoSelections, screenshots: screenshots.length, failed: proof.failed }, null, 2));
  if (failures.length) process.exitCode = 1;
})();
