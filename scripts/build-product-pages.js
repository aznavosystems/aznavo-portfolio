const fs = require('node:fs');
const path = require('node:path');
const { productDetails } = require('../site-content');
const { assertCleanText } = require('./encoding-guard');

const root = path.join(__dirname, '..');
const template = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const header = template.match(/<header class="site-header">[\s\S]*?<\/header>/)[0];
const footer = template.match(/<section class="footer-cta-band"[\s\S]*?<\/footer>/)[0];

for (const product of productDetails) {
  const arrow = '<span class="button-arrow" aria-hidden="true"><svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-7-7 7 7-7 7"/></svg></span>';
  const hero = `<main id="main"><section class="page-hero product-hero" data-tone="${product.scene}" data-product-art="${product.artStyle||'cutout'}"><img class="hero-image" src="${product.heroImage}" alt="" fetchpriority="high"><div class="hero-image-shade"></div><div class="hero-graphic-grid" aria-hidden="true"></div><div class="hero-content wrap"><p class="hero-eyebrow"><span class="eyebrow-dot"></span><span class="eyebrow-text"></span></p><h1></h1><p class="hero-lead"></p><div class="hero-actions"><a class="button button-primary" href="#product-overview"><span data-copy="discoverSolution"></span>${arrow}</a><a class="button button-glass" href="contact.html?product=${encodeURIComponent(product.name)}&amp;demo=1"><span data-copy="requestProductDemo"></span>${arrow}</a></div></div><div class="hero-meta wrap"><span>AZ / PRODUCT</span><a href="#product-overview"><span class="scroll-line"></span><span data-copy="scroll"></span></a></div><div class="hero-annotation" aria-hidden="true"><span>AZNAVO SYSTEMS</span><i></i><span>PRODUCT</span></div></section><div id="page-content"></div></main>`;
  const page = template
    .replace(/<body data-page="home">/, `<body data-page="product" data-product="${product.slug}">`)
    .replace(/<main id="main">[\s\S]*?<\/main>/, hero)
    .replace(/<header class="site-header">[\s\S]*?<\/header>/, header)
    .replace(/<section class="footer-cta-band"[\s\S]*?<\/footer>/, footer.replace('href="contact.html?demo=1"', `href="contact.html?product=${encodeURIComponent(product.name)}&amp;demo=1"`))
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${product.name} | AZNAVO Systems</title>`)
    .replace(/<link rel="preload" as="image" href="[^"]*" fetchpriority="high">/, `<link rel="preload" as="image" href="${product.heroImage}" fetchpriority="high">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${product.heroImage}">`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${product.description[0]}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${product.name} | AZNAVO Systems">`);
  const outputPath = path.join(root, `product-${product.slug}.html`);
  assertCleanText(page, outputPath);
  fs.writeFileSync(outputPath, page, 'utf8');
}
console.log(`Generated ${productDetails.length} AZNAVO product overview pages.`);
