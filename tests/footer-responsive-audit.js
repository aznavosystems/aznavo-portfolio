const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'artifacts', 'shared-footer');
const widths = [320,360,390,430,540,600,630,650,768,820,1024,1440,1920];
const pages = fs.readdirSync(root).filter(name => name.endsWith('.html') && fs.readFileSync(path.join(root, name), 'utf8').includes('class="site-footer"'));

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const failures = [];
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });

  for (const file of pages) {
    await page.goto(`http://127.0.0.1:4173/${file}?lang=fr`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('.site-footer')?.dataset.sharedFooter === 'true', null, { timeout: 12000 }).catch(() => failures.push(`${file}: shared footer component did not install`));
    await page.waitForTimeout(120);
    const initial = await page.evaluate(() => ({
      links: [...document.querySelectorAll('.site-footer .footer-link-list')].map(group => group.querySelectorAll(':scope>a').length),
      logoLoaded: (() => { const image=document.querySelector('.site-footer .footer-brand img');return Boolean(image?.complete&&image.naturalWidth>0); })(),
      copy: document.querySelector('.site-footer .footer-brand>p')?.textContent.trim(),
      sections: [...document.querySelectorAll('.site-footer .footer-column h2')].map(node => node.textContent.trim())
    }));
    if (initial.links.join(',') !== '6,5') failures.push(`${file}: unexpected Solutions/Navigation link counts ${initial.links}`);
    if (!initial.logoLoaded) failures.push(`${file}: official footer logo did not load`);
    if (!initial.copy || initial.copy === 'footer') failures.push(`${file}: French footer introduction did not render`);
    if (initial.sections[0] !== 'Solutions' || initial.sections[1] !== 'Navigation') failures.push(`${file}: French footer headings did not render`);

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const metrics = await page.evaluate(() => {
        const footer=document.querySelector('.site-footer'),main=footer.querySelector('.footer-main'),brand=footer.querySelector('.footer-brand'),solutions=footer.querySelector('.footer-solutions'),navigation=footer.querySelector('.footer-navigation'),touch=footer.querySelector('.footer-touch'),input=footer.querySelector('.footer-newsletter input'),button=footer.querySelector('.footer-newsletter button'),bottom=footer.querySelector('.footer-bottom');
        const rect=element=>{const r=element.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,top:r.top,bottom:r.bottom,height:r.height}};
        return {documentWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,footer:rect(footer),main:rect(main),brand:rect(brand),solutions:rect(solutions),navigation:rect(navigation),touch:rect(touch),input:rect(input),button:rect(button),bottom:rect(bottom),inputOverflow:input.scrollWidth>input.clientWidth,groupCount:footer.querySelectorAll('.footer-column .footer-link-list').length};
      });
      if (metrics.documentWidth > metrics.clientWidth) failures.push(`${file} ${width}px: horizontal overflow ${metrics.documentWidth}/${metrics.clientWidth}`);
      if (metrics.footer.right > width + 1 || metrics.main.left < -1 || metrics.main.right > width + 1) failures.push(`${file} ${width}px: footer content escapes viewport bounds`);
      if (metrics.input.width < 150 || metrics.button.height < 44 || metrics.button.height > 52 || metrics.inputOverflow) failures.push(`${file} ${width}px: newsletter field/button sizing failed`);
      if (metrics.groupCount !== 2) failures.push(`${file} ${width}px: expected exactly two link groups`);
      if (width <= 600 && (metrics.solutions.left < metrics.main.left - 1 || metrics.navigation.left < metrics.main.left - 1 || metrics.touch.left < metrics.main.left - 1)) failures.push(`${file} ${width}px: stacked mobile block is out of alignment`);
    }

    const english = page.locator('.language-option[data-lang="en"]');
    if (await english.count()) {
      await english.click();
      await page.waitForTimeout(500);
      const headings = await page.locator('.site-footer .footer-column h2').allTextContents();
      if (headings[0]?.trim() !== 'Solutions' || headings[1]?.trim() !== 'Navigation') failures.push(`${file}: English footer headings did not render (${headings.join(' / ')})`);
      const legal = await page.locator('.site-footer .footer-bottom nav').innerText();
      if (!legal.includes('Legal notice') || !legal.includes('Privacy') || !legal.includes('Cookies')) failures.push(`${file}: English legal links did not render`);
    } else failures.push(`${file}: language switch is missing`);

    if (['index.html','product-erp-crm.html'].includes(file)) {
      for (const [width,height,suffix] of [[390,1700,'mobile'],[768,1450,'tablet'],[1440,1250,'desktop']]) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await page.waitForTimeout(100);
        await page.locator('.site-footer').screenshot({ path: path.join(out, `${file.replace('.html','')}-${suffix}-en.png`), animations: 'disabled' });
      }
    }
  }
  await browser.close();
  if (errors.length) failures.push(...errors.map(error => `browser: ${error}`));
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  } else console.log(JSON.stringify({ pages: pages.length, widths: widths.length, languages: ['fr','en'], mobileTabletDesktopCaptures: 6, browserErrors: 0 }, null, 2));
})();
