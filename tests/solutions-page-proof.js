const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const base = 'http://127.0.0.1:4173';
const cases = [['1920', 1920, 1080], ['1440', 1440, 900], ['820', 820, 1180], ['390', 390, 844]];
const output = path.resolve('artifacts/solutions-page-proof');
const sectionNames = ['page-hero', 'solutions-intro', 'solutions-grid', 'approach', 'sectors', 'process', 'value', 'solutions-contact-band'];

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const failures = [], results = [];

  for (const [label, width, height] of cases) for (const lang of ['fr', 'en']) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: 'no-preference' });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    const response = await page.goto(`${base}/solutions.html?lang=${lang}`, { waitUntil: 'domcontentloaded' });
    if (!response || response.status() !== 200) failures.push(`${label}/${lang}: Solutions request failed`);
    await page.locator('.solutions-capability-card').first().waitFor({ state: 'attached' });
    await page.waitForTimeout(550);

    const initial = await page.evaluate(expectedLang => {
      const text = selector => document.querySelector(selector)?.innerText.trim() || '';
      const mainText = document.querySelector('main')?.innerText || '';
      const grid = document.querySelector('.solutions-capability-grid');
      const process = document.querySelector('.solutions-process-track');
      const carousel = document.querySelector('.solutions-sector-carousel');
      const hero = document.querySelector('.hero-image');
      const cta = document.querySelector('.solutions-contact-band'), footer = document.querySelector('.site-footer');
      return {
        lang: document.documentElement.lang,
        mainText,
        encodingCorrupt: /(?:\u00c3.|(?:\u00c2[\u00a9\u00b7\u00b0])|\u00e2\u20ac|\u00ef\u00bf\u00bd|\ufffd)/u.test(mainText),
        title: text('.hero-content h1'),
        lead: text('.hero-lead'),
        heroLoaded: hero.complete && hero.naturalWidth > 1500 && hero.currentSrc.includes('solutions-chip-hero-v3.webp'),
        capabilityCount: document.querySelectorAll('.solutions-capability-card').length,
        capabilityImages: [...document.querySelectorAll('.solutions-capability-art img')].map(image => image.complete && image.naturalWidth > 500),
        glassBlur: getComputedStyle(document.querySelector('.solutions-capability-card')).backdropFilter !== 'none',
        capabilityColumns: getComputedStyle(grid).gridTemplateColumns,
        industryCount: carousel.querySelectorAll('.solutions-sector-card').length,
        swiperReady: Boolean(carousel.swiper),
        touchConfigured: Boolean(carousel.swiper?.support.touch && carousel.swiper?.allowTouchMove && getComputedStyle(carousel).touchAction === 'pan-y'),
        solutionIds: ['saas','securecloud','automation'].map(id => Boolean(document.getElementById(id))),
        processCount: document.querySelectorAll('.solutions-process-step').length,
        processColumns: getComputedStyle(process).gridTemplateColumns,
        processIcons: [...document.querySelectorAll('.solutions-process-node svg')].length === 4,
        globeLoaded: document.querySelector('.solutions-globe-art img').complete && document.querySelector('.solutions-globe-art img').naturalWidth > 1000,
        globeThreeReady: document.querySelector('[data-network-globe]').dataset.globeReady === 'true',
        cubeLoaded: document.querySelector('.solutions-value-art img').complete && document.querySelector('.solutions-value-art img').naturalWidth > 1000,
        cubeArtworkFits: (()=>{const img=document.querySelector('.solutions-value-art img'),figure=document.querySelector('.solutions-value-art');return getComputedStyle(img).objectFit==='contain'&&getComputedStyle(img).position==='absolute'&&getComputedStyle(figure).overflow==='hidden'})(),
        valueBenefits: document.querySelectorAll('.solutions-value-benefit').length,
        ctaButtons: [...cta.querySelectorAll('a')].map(a => ({ href: a.getAttribute('href'), text: a.innerText.trim() })),
        footerCtaHidden: getComputedStyle(footer.querySelector('.footer-cta-band')).display === 'none',
        ctaFooterGap: Math.round(footer.getBoundingClientRect().top - cta.getBoundingClientRect().bottom),
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        motion: { orbit: getComputedStyle(document.querySelector('.solutions-globe-orbit')).animationName, connector: getComputedStyle(document.querySelector('.solutions-process-connector')).animationName, waves: getComputedStyle(document.querySelector('.solutions-value-backdrop')).animationName },
        gsap: Boolean(window.gsap && window.ScrollTrigger),
        hrefs: [...document.querySelectorAll('.solutions-capability-card,.solutions-sector-card')].map(a => a.getAttribute('href'))
      };
    }, lang);
    const titleStart = lang === 'fr' ? 'Des solutions technologiques' : 'End-to-end technology';
    if (initial.lang !== lang || !initial.title.startsWith(titleStart) || !initial.heroLoaded) failures.push(`${label}/${lang}: hero/title/image/locale failed`);
    if (initial.encodingCorrupt || (lang === 'fr' && !['solutions technologiques','complète','métiers','sécurisées','cybersécurité','évolutives'].every(part => initial.mainText.includes(part)))) failures.push(`${label}/${lang}: visible French text contains encoding damage or required accents are missing`);
    if (lang === 'en' && !['technology','solutions','business needs'].every(part => initial.mainText.toLowerCase().includes(part))) failures.push(`${label}/${lang}: English page content is incomplete`);
    if (initial.capabilityCount !== 6 || initial.capabilityImages.some(loaded => !loaded)) failures.push(`${label}/${lang}: six commercial solution cards or original 3D icons failed`);
    if (!initial.glassBlur) failures.push(`${label}/${lang}: glass cards lost their translucent blur surface`);
    if (initial.industryCount !== 7 || !initial.swiperReady || initial.solutionIds.some(found => !found)) failures.push(`${label}/${lang}: sector carousel or preserved menu anchors failed`);
    if (width < 500 && !initial.touchConfigured) failures.push(`${label}/${lang}: mobile sector carousel touch handling is not enabled`);
    if (initial.processCount !== 4 || !initial.processIcons || initial.valueBenefits !== 4 || !initial.globeThreeReady) failures.push(`${label}/${lang}: process icons, animated Three.js globe or value benefits are incomplete`);
    if (!initial.cubeArtworkFits) failures.push(`${label}/${lang}: cube artwork or platform extends outside its visual frame`);
    if (width < 500 && initial.processColumns.trim().split(/\s+/).length !== 1) failures.push(`${label}/${lang}: mobile process timeline is not vertical`);
    if (initial.ctaButtons.length !== 2 || initial.ctaButtons.some(button => !button.href.startsWith('contact.html'))) failures.push(`${label}/${lang}: commercial CTA is not routed to AZNAVO contact`);
    if (!initial.footerCtaHidden || Math.abs(initial.ctaFooterGap) > 2) failures.push(`${label}/${lang}: duplicate/footer CTA spacing is incorrect`);
    if (initial.overflow || !initial.gsap || Object.values(initial.motion).some(name => name === 'none')) failures.push(`${label}/${lang}: responsive layout or animation setup failed`);
    if (initial.hrefs.some(href => /demo|\/app(?:\/|$)/i.test(href))) failures.push(`${label}/${lang}: direct demonstration link found`);

    let scrollSteps = 0;
    for (; scrollSteps < 24; scrollSteps++) {
      const position = await page.evaluate(() => ({ y: scrollY, max: document.documentElement.scrollHeight - innerHeight }));
      if (position.y >= position.max - 5) break;
      await page.mouse.wheel(0, width < 500 ? 650 : 920);
      await page.waitForTimeout(165);
    }
    await page.waitForTimeout(2550);
    const afterScroll = await page.evaluate(() => {
      const selectors = ['.solutions-intro h2','.solutions-intro p','.solutions-capability-card','.solutions-approach-copy>*','.solutions-sector-card','.solutions-process-step','.solutions-value-copy>*','.solutions-value-benefit','.solutions-contact-inner>*'];
      const visibility = Object.fromEntries(selectors.map(selector => [selector,[...document.querySelectorAll(selector)].map(el => ({ opacity:Number(getComputedStyle(el).opacity), visibility:getComputedStyle(el).visibility }))]));
      return { visibility, y:scrollY, max:document.documentElement.scrollHeight-innerHeight, headerHidden:document.querySelector('.site-header').classList.contains('header-hidden'), processLine:getComputedStyle(document.querySelector('.solutions-process-line i')).transform, media:{processIcons:document.querySelectorAll('.solutions-process-node svg').length===4,globe:document.querySelector('.solutions-globe-art img').complete&&document.querySelector('.solutions-globe-art img').naturalWidth>1000,cubes:document.querySelector('.solutions-value-art img').complete&&document.querySelector('.solutions-value-art img').naturalWidth>1000} };
    });
    for (const [selector, items] of Object.entries(afterScroll.visibility)) if (!items.length || items.some(item => item.opacity < .98 || item.visibility !== 'visible')) failures.push(`${label}/${lang}: content remained hidden after scroll at ${selector}`);
    if (afterScroll.y < afterScroll.max - 20 || !afterScroll.headerHidden) failures.push(`${label}/${lang}: full scroll or hide-on-scroll header failed`);
    if (Object.values(afterScroll.media).some(loaded=>!loaded)) failures.push(`${label}/${lang}: lazy-loaded process/globe/cube imagery did not load during scrolling`);

    await page.locator('#approach').scrollIntoViewIfNeeded();
    await page.waitForTimeout(280);
    const globeFrames = await page.evaluate(async () => {
      const canvas=document.querySelector('[data-network-globe]');
      const first=canvas.dataset.globeRotation; await new Promise(resolve=>setTimeout(resolve,420)); return {ready:canvas.dataset.globeReady==='true',moving:first!==canvas.dataset.globeRotation&&Boolean(canvas.dataset.globeRotation)};
    });
    if (!globeFrames.ready || !globeFrames.moving) failures.push(`${label}/${lang}: visible Three.js globe did not animate between frames`);

    const carouselResult = await page.evaluate(() => { const swiper=document.querySelector('.solutions-sector-carousel').swiper,before=swiper.activeIndex;swiper.slideNext(0);const after=swiper.activeIndex,slides=swiper.slides.length;swiper.slideTo(0,0,false);return {before,after,slides}; });
    if (carouselResult.slides !== 7 || carouselResult.after === carouselResult.before) failures.push(`${label}/${lang}: sector carousel controls did not advance`);
    if (width >= 700) {
      await page.locator('.solutions-capability-card').first().scrollIntoViewIfNeeded();
      const rect = await page.locator('.solutions-capability-card').first().boundingBox();
      await page.mouse.move(rect.x + rect.width * .8, rect.y + rect.height * .35);
      const tilt = await page.locator('.solutions-capability-card').first().evaluate(el => getComputedStyle(el).getPropertyValue('--tilt-y'));
      if (!tilt || tilt === '0deg') failures.push(`${label}/${lang}: glass card pointer interaction failed`);
    }
    await page.evaluate(() => window.scrollTo(0,0));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(output, `full-${label}-${lang}.png`), fullPage: true, animations: 'disabled' });
    if (lang === 'fr') for (const id of sectionNames) {
      const selector = id === 'solutions-grid' ? '#solutions-grid' : id === 'page-hero' ? '.page-hero' : `#${id}`;
      await page.locator(selector).screenshot({ path: path.join(output, `${id}-${label}-fr.png`), animations: 'disabled' });
    }
    results.push({ viewport: label, language: lang, scrollSteps, capabilityCards: initial.capabilityCount, sectorSlides: initial.industryCount, processSteps: initial.processCount, headerHiddenOnScroll: afterScroll.headerHidden, swiperMoved: carouselResult.after !== carouselResult.before, noOverflow: !initial.overflow, lazyMediaLoaded: Object.values(afterScroll.media).every(Boolean) });
    console.log(JSON.stringify(results.at(-1)));
    if (errors.length) failures.push(`${label}/${lang}: browser errors ${errors.join(' | ')}`);
    await page.close();
  }

  const transition = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await transition.goto(`${base}/index.html?lang=en`, { waitUntil: 'domcontentloaded' });
  await transition.locator('[data-nav="solutions"]').click();
  await transition.waitForURL('**/solutions.html', { timeout: 10000 });
  if (await transition.locator('body').getAttribute('data-page') !== 'solutions') failures.push('Home-to-Solutions route transition did not load the Solutions page');
  await transition.goBack({ waitUntil: 'domcontentloaded' });
  if (await transition.locator('body').getAttribute('data-page') !== 'home') failures.push('Browser back did not return to the Home page');
  await transition.close();
  await browser.close();
  console.log(JSON.stringify({ transitionBackForward: failures.every(item => !item.includes('route transition') && !item.includes('Browser back')), screenshots: output, failures }, null, 2));
  if (failures.length) process.exitCode = 1;
  else console.log('PASS Solutions 1920/1440/820/390, EN/FR, scrolling, animations, cards, sectors, CTA links and navigation');
})().catch(error => { console.error(error); process.exitCode = 1; });
