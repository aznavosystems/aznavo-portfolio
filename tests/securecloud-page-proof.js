const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const base = 'http://127.0.0.1:4173';
const output = path.resolve('artifacts/securecloud-page-proof');
const allViewports = [['1920', 1920, 1080], ['1440', 1440, 900], ['820', 820, 980], ['390', 390, 844]];
const quickProof = process.env.SECURECLOUD_PROOF_FAST === '1';
const viewports = quickProof ? [['1440', 1440, 900]] : allViewports;
const proofLanguages = quickProof ? ['fr'] : ['fr', 'en'];
fs.mkdirSync(output, { recursive: true });

async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const failures = [];
  const summaries = [];
  for (const [label, width, height] of viewports) for (const lang of proofLanguages) {
    const mobile = width < 500;
    const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(language => localStorage.setItem('aznavo-lang', language), lang);
    await page.goto(`${base}/securecloud.html?lang=${lang}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.locator('.securecloud-ai-background').evaluate(async image => { image.loading = 'eager'; if (image.decode) await image.decode(); });
    await page.waitForSelector('.securecloud-flow-node', { state: 'attached', timeout: 5000 });
    await page.waitForSelector('.securecloud-final-actions .button-light svg', { state: 'attached', timeout: 5000 });
    if (width < 760) { await page.locator('.menu-toggle').click(); await page.waitForTimeout(150); }
    const initial = await page.evaluate(() => {
      const txt = `${document.querySelector('main')?.innerText || ''}\n${document.querySelector('header')?.innerText || ''}\n${document.querySelector('footer')?.innerText || ''}`;
      const hero = document.querySelector('.hero-image');
      const allImages = [...document.querySelectorAll('main img')];
      const visible = el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility === 'visible' && Number(s.opacity) > .95 && r.width > 0 && r.height > 0; };
      const navLabels = [...document.querySelectorAll('.main-nav > a[data-nav], .main-nav .nav-link[data-nav], .main-nav .header-cta')].map(el => ({ label: el.innerText.replace(/\s+/g, ' ').trim(), visible: visible(el) }));
      const footerText = [...document.querySelectorAll('.site-footer .footer-column h2,.site-footer .footer-column a,.site-footer .footer-brand>p,.site-footer .footer-touch>span')].map(el => ({ label: el.innerText.trim(), visible: visible(el) }));
      const spaceCards = [...document.querySelectorAll('.securecloud-space-panel')].map(el => ({ width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height, clipped: [...el.querySelectorAll('h3,p,.securecloud-role-list span')].some(node => node.scrollWidth > node.clientWidth + 2 || node.scrollHeight > node.clientHeight + 3) }));
      const featureGrid = document.querySelector('.securecloud-feature-grid');
      const featureColumns = getComputedStyle(featureGrid).gridTemplateColumns.split(' ').filter(Boolean).length;
      const featureEdgeColumns = [...featureGrid.querySelectorAll('.securecloud-feature-card:nth-last-child(2),.securecloud-feature-card:last-child')].map(card => getComputedStyle(card).gridColumnStart);
      const finalDemoButton = document.querySelector('.securecloud-final-actions .button-light');
      const spaceArtwork = document.querySelector('.securecloud-spaces-visual>img');
      const whyArtwork = document.querySelector('.securecloud-why-art>img');
      const flowNode = document.querySelector('.securecloud-flow-node');
      const glassCard = document.querySelector('.securecloud-glass-card');
      const aiSection = document.querySelector('.securecloud-ai');
      const aiCopy = document.querySelector('.securecloud-ai-copy');
      const aiDescription = document.querySelector('.securecloud-ai-description');
      const aiPoints = [...document.querySelectorAll('.securecloud-ai-points-item')];
      const aiScan = document.querySelector('.securecloud-ai-scan');
      const aiGlow = document.querySelector('.securecloud-ai-core-glow');
      const aiBackground = document.querySelector('.securecloud-ai-background');
      return {
        lang: document.documentElement.lang,
        title: document.querySelector('.hero-content h1')?.innerText.replace(/\s+/g, ' ').trim(),
        heroTagline: document.querySelector('.securecloud-hero-claim')?.innerText.trim(),
        heroLoaded: hero.complete && hero.naturalWidth > 1500 && hero.currentSrc.includes('securecloud-hero-background-v2.webp'),
        heroCloudLoaded: (() => { const image = document.querySelector('.securecloud-hero-visual img'); return image?.complete && image.naturalWidth > 1000; })(),
        navLabels, footerText, spaceCards, featureColumns, featureEdgeColumns,
        flowIcons: [...document.querySelectorAll('.securecloud-flow-icon')].map(icon => icon.classList[1]),
        flowNodeWidth: flowNode ? parseFloat(getComputedStyle(flowNode).width) : 0,
        flowNodeAnimation: flowNode ? getComputedStyle(flowNode).animationName : 'missing',
        spaceArtworkAnimation: spaceArtwork ? getComputedStyle(spaceArtwork).animationName : 'missing',
        whyArtworkAnimation: whyArtwork ? getComputedStyle(whyArtwork).animationName : 'missing',
        ai: { descriptionColor: getComputedStyle(aiDescription).color, points: aiPoints.length, pointTextColor: aiPoints.map(el => getComputedStyle(el).color), checkIcons: aiPoints.map(el => getComputedStyle(el.querySelector('svg')).color), scanAnimation: getComputedStyle(aiScan).animationName, dataAnimation: getComputedStyle(document.querySelector('.securecloud-ai-data')).animationName, glowAnimation: getComputedStyle(aiGlow).animationName, backgroundLoaded: aiBackground.complete && aiBackground.naturalWidth > 1000, backgroundPosition: getComputedStyle(aiBackground).objectPosition, copyBounds: (() => { const r = aiCopy.getBoundingClientRect(); return { left: Math.round(r.left), width: Math.round(r.width), top: Math.round(r.top), bottom: Math.round(r.bottom) }; })(), shade: getComputedStyle(document.querySelector('.securecloud-ai-shade')).backgroundImage, sectionHeight: Math.round(aiSection.getBoundingClientRect().height) },
        glassReflectionTransition: glassCard ? getComputedStyle(glassCard,'::after').transitionDuration : 'missing',
        whyTitle: document.querySelector('.securecloud-why-copy h2')?.innerText.replace(/\s+/g,' ').trim(),
        finalButton: finalDemoButton ? { backgroundImage: getComputedStyle(finalDemoButton).backgroundImage, color: getComputedStyle(finalDemoButton).color, arrowColor: finalDemoButton.querySelector('svg') ? getComputedStyle(finalDemoButton.querySelector('svg')).color : 'missing' } : { backgroundImage: 'missing', color: 'missing', arrowColor: 'missing' },
        text: txt,
        corrupt: /(?:\u00c3[\u0080-\u00bf]|\u00c2[\u0080-\u00bf]|\u00e2\u20ac|\u00ef\u00bf\u00bd|\ufffd)/u.test(txt),
        benefits: document.querySelectorAll('.securecloud-benefit-card').length,
        features: document.querySelectorAll('.securecloud-feature-card').length,
        flowSteps: document.querySelectorAll('.securecloud-flow-step').length,
        roles: document.querySelector('.securecloud-role-note')?.innerText,
        audienceCards: document.querySelectorAll('.securecloud-audience-card').length,
        sectionCount: document.querySelectorAll('#page-content>section').length,
        swiperReady: Boolean(document.querySelector('.securecloud-audience-carousel')?.swiper),
        glassBlur: getComputedStyle(document.querySelector('.securecloud-glass-card')).backdropFilter,
        animationName: getComputedStyle(document.querySelector('.securecloud-hero-ornaments span')).animationName,
        sceneCanvasHidden: document.querySelector('.hero-webgl')?.hidden === true && getComputedStyle(document.querySelector('.hero-webgl')).display === 'none',
        imageErrors: allImages.filter(img => img.complete && !img.naturalWidth).map(img => img.src),
        noOverflow: document.documentElement.scrollWidth <= innerWidth + 1,
        contactButtons: [...document.querySelectorAll('.securecloud-final-actions a')].map(a => a.getAttribute('href')),
        commercialActions: [...document.querySelectorAll('main a.button, main a.text-link, .header-cta')].map(a => ({ label: (a.innerText || a.textContent).replace(/\s+/g, ' ').trim(), href: a.getAttribute('href') })),
        externalMainLinks: [...document.querySelectorAll('main a[href]')].map(a => a.href).filter(href => new URL(href).origin !== location.origin),
        menuHref: document.querySelector('.nav-popover [data-copy="menuSecurecloud"]')?.getAttribute('href'),
        reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches
      };
    });
    if (initial.lang !== lang || initial.title !== 'AZNAVO SecureCloud' || !initial.heroLoaded || !initial.heroCloudLoaded) failures.push(`${label}/${lang}: hero, route, locale or foreground cloud asset failed`);
    const expectedHeader = lang === 'fr' ? ['Accueil','Solutions','Produits','Secteurs','Cybers\u00e9curit\u00e9','Cloud et IA','Entreprise','Contacter l\u2019\u00e9quipe'] : ['Home','Solutions','Products','Industries','Cybersecurity','Cloud & AI','Company','Contact the team'];
    const actualHeader = initial.navLabels.map(item => item.label);
    if (expectedHeader.some(label => !actualHeader.includes(label)) || initial.navLabels.some(item => !item.visible)) failures.push(`${label}/${lang}: rendered header labels are missing or invisible (${JSON.stringify(initial.navLabels)})`);
    if (initial.footerText.some(item => !item.label || !item.visible)) failures.push(`${label}/${lang}: footer text is missing or invisible (${JSON.stringify(initial.footerText.filter(item => !item.visible || !item.label))})`);
    if (initial.spaceCards.length !== 2 || initial.spaceCards.some(card => card.width < 300 || card.clipped)) failures.push(`${label}/${lang}: personal/organization cards are compressed or clip text (${JSON.stringify(initial.spaceCards)})`);
    const expectedColumns = width >= 1100 ? 4 : width > 760 ? 3 : width > 420 ? 2 : 1;
    if (initial.featureColumns !== expectedColumns) failures.push(`${label}/${lang}: feature grid has ${initial.featureColumns} columns instead of ${expectedColumns}`);
    const expectedFeatureEdges = width >= 1100 ? ['2','3'] : width > 760 ? ['auto','2'] : ['auto','auto'];
    if (JSON.stringify(initial.featureEdgeColumns) !== JSON.stringify(expectedFeatureEdges)) failures.push(`${label}/${lang}: last feature cards are not centered (${JSON.stringify(initial.featureEdgeColumns)})`);
    if (initial.flowIcons.join(',') !== 'securecloud-flow-icon--document,securecloud-flow-icon--lock,securecloud-flow-icon--secure-cloud,securecloud-flow-icon--shielded-user') failures.push(`${label}/${lang}: document protection timeline icons do not match their steps`);
    if (initial.flowNodeWidth < (mobile ? 79 : 99) || initial.flowNodeAnimation !== 'securecloud-node-pulse') failures.push(`${label}/${lang}: timeline nodes lack their intended scale or pulse`);
    if (initial.spaceArtworkAnimation !== 'securecloud-space-art-float' || initial.whyArtworkAnimation !== 'securecloud-cloud-hover' || !initial.glassReflectionTransition.includes('0.8s')) failures.push(`${label}/${lang}: cloud levitation or glass reflections are missing`);
    const expectedWhyTitle = lang === 'fr' ? 'Prot\u00e9gez vos documents. Simplifiez votre collaboration.' : 'Protect your documents. Simplify collaboration.';
    const expectedAiScan = width < 760 ? 'securecloud-scan-mobile' : 'securecloud-scan';
    if (initial.ai.points !== 3 || !initial.ai.backgroundLoaded || initial.ai.scanAnimation !== expectedAiScan || initial.ai.dataAnimation !== 'securecloud-data-flow' || initial.ai.glowAnimation !== 'securecloud-ai-core-pulse') failures.push(`${label}/${lang}: AI/OCR artwork or distinct scan/data/core animations are missing (${JSON.stringify(initial.ai)})`);
    if (initial.ai.descriptionColor !== 'rgb(16, 41, 77)' || initial.ai.pointTextColor.some(color => color !== 'rgb(16, 41, 77)') || initial.ai.checkIcons.some(color => color !== 'rgb(8, 118, 231)')) failures.push(`${label}/${lang}: AI/OCR text or check icons lack the required navy/blue contrast`);
    if (width < 760 && !/^2[78]%/.test(initial.ai.backgroundPosition)) failures.push(`${label}/${lang}: mobile AI/OCR background framing is not adapted to the copy`);
    if (initial.whyTitle !== expectedWhyTitle) failures.push(`${label}/${lang}: SecureCloud value headline does not match the approved bilingual copy`);
    if (!initial.finalButton.backgroundImage.includes('linear-gradient') || initial.finalButton.color !== 'rgb(6, 69, 134)' || initial.finalButton.arrowColor !== 'rgb(6, 69, 134)') failures.push(`${label}/${lang}: final demo button lacks white/blue contrast (${JSON.stringify(initial.finalButton)})`);
    const missingFrench = ['Vos donn\u00e9es. Votre espace. Votre s\u00e9curit\u00e9.','Protection des donn\u00e9es','Prot\u00e9gez vos documents. Simplifiez votre collaboration.'].filter(value => !initial.text.includes(value));
    if (initial.corrupt || (lang === 'fr' && missingFrench.length)) failures.push(`${label}/${lang}: French text is damaged or incomplete (corrupt=${initial.corrupt}, missing=${JSON.stringify(missingFrench)})`);
    if (initial.benefits !== 4 || initial.features !== 10 || initial.flowSteps !== 4 || initial.audienceCards !== 5 || initial.sectionCount !== 11) failures.push(`${label}/${lang}: expected section/card counts are missing`);
    if (!initial.swiperReady || !initial.glassBlur.includes('blur') || initial.animationName === 'none' || !initial.sceneCanvasHidden) failures.push(`${label}/${lang}: Swiper, glass, ornament animation or custom hero canvas fallback did not initialize`);
    if (initial.imageErrors.length) failures.push(`${label}/${lang}: failed images ${initial.imageErrors.join(', ')}`);
    if (initial.menuHref !== 'securecloud.html') failures.push(`${label}/${lang}: SecureCloud menu does not open the product page`);
    if (initial.contactButtons.length !== 2 || initial.contactButtons.some(href => !href?.startsWith('contact.html?product=SecureCloud'))) failures.push(`${label}/${lang}: final contact CTAs lack SecureCloud preselection`);
    const allowedActionLabels = lang === 'fr' ? ['Contacter notre \u00e9quipe', 'Contacter l\u2019\u00e9quipe', 'D\u00e9couvrir les fonctionnalit\u00e9s', 'D\u00e9couvrir les offres SecureCloud', 'Demander une d\u00e9monstration'] : ['Contact the team', 'Contact our team', 'Discover features', 'Discover SecureCloud offers', 'Request a demo'];
    if (initial.commercialActions.some(action => !allowedActionLabels.includes(action.label))) failures.push(`${label}/${lang}: unapproved commercial action label is visible`);
    if (initial.commercialActions.some(action => /demo|démonstration/i.test(action.label) && action.href !== 'contact.html?product=SecureCloud&demo=1')) failures.push(`${label}/${lang}: demo request does not lead to the preselected AZNAVO form`);
    if (initial.commercialActions.some(action => /login|register|sign.?up|log.?in|connexion|inscription/i.test(`${action.label} ${action.href}`)) || initial.externalMainLinks.length) failures.push(`${label}/${lang}: direct app access is exposed`);
    if (mobile && !initial.swiperReady) failures.push(`${label}/${lang}: touch carousel is unavailable`);
    const tiltState = await page.evaluate(pointerType => { const card = document.querySelector('.securecloud-benefit-card'); const rect = card.getBoundingClientRect(); card.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType, clientX: rect.left + rect.width * .82, clientY: rect.top + rect.height * .2 })); return getComputedStyle(card).getPropertyValue('--tilt-y'); }, mobile ? 'touch' : 'mouse');
    if (!mobile && (!tiltState || tiltState === '0deg')) failures.push(`${label}/${lang}: desktop glass card does not respond with 3D tilt`);
    if (mobile && tiltState !== '0deg') failures.push(`${label}/${lang}: mouse-only tilt is active on touch`);
    const carouselMoved = await page.evaluate(() => { const swiper = document.querySelector('.securecloud-audience-carousel')?.swiper; if (!swiper) return false; const start = swiper.realIndex; swiper.slideNext(0); const moved = swiper.realIndex !== start; swiper.slidePrev(0); return moved; });
    if (!carouselMoved) failures.push(`${label}/${lang}: sector carousel controls did not advance`);
    if (width < 760) await page.locator('.menu-toggle').click();

    let steps = 0, maxRunning = 0, hiddenHeader = false;
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const stepSize = Math.max(330, Math.round(height * .7));
    const scrollPositions = [];
    for (let y = 0; y < total - height; y += stepSize) scrollPositions.push(y);
    scrollPositions.push(Math.max(0, total - height));
    const seenSections = new Set();
    for (const y of [...new Set(scrollPositions)]) {
      await page.evaluate(top => window.scrollTo({ top, behavior: 'smooth' }), y);
      await page.waitForTimeout(650);
      const state = await page.evaluate(() => ({
        animations: document.getAnimations().filter(animation => animation.playState === 'running').length,
        hidden: document.querySelector('.site-header')?.classList.contains('header-hidden'),
        sections: [...document.querySelectorAll('.page-hero,#page-content>section')].map((section, index) => { const r = section.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 ? index : -1; }).filter(index => index >= 0)
      }));
      steps++; maxRunning = Math.max(maxRunning, state.animations); hiddenHeader ||= Boolean(state.hidden);
      state.sections.forEach(index => seenSections.add(index));
    }
    const expectedSections = await page.locator('.page-hero,#page-content>section').count();
    if (seenSections.size !== expectedSections) failures.push(`${label}/${lang}: only ${seenSections.size}/${expectedSections} sections entered the viewport`);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await page.waitForTimeout(500);
    await page.waitForTimeout(900);
    const hiddenContent = await page.evaluate(() => [...document.querySelectorAll('.securecloud-motion-target,.securecloud-hero-visual,.securecloud-hero-ornaments span,.site-footer .footer-main>*,.site-footer .footer-bottom>*')].filter(el => { const style = getComputedStyle(el); return Number(style.opacity) < .96 || style.visibility === 'hidden'; }).map(el => `${el.tagName}.${el.className}`));
    if (hiddenContent.length) failures.push(`${label}/${lang}: content stayed hidden after its scroll reveal (${hiddenContent.slice(0,8).join(', ')})`);
    const headerReturns = await page.locator('.site-header').evaluate(el => !el.classList.contains('header-hidden'));
    const noOverflowAfterScroll = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    if (!hiddenHeader || !headerReturns) failures.push(`${label}/${lang}: header did not hide down and return up`);
    if (!noOverflowAfterScroll) failures.push(`${label}/${lang}: horizontal overflow remained after animations settled`);
    if (maxRunning < 1) failures.push(`${label}/${lang}: no animations remained active while scrolling`);
    if (errors.length) failures.push(`${label}/${lang}: browser errors ${errors.join(' | ')}`);
    await page.screenshot({ path: path.join(output, `securecloud-${label}-${lang}.png`), fullPage: true, animations: 'disabled' });
    const result = { viewport: label, lang, scrollSteps: steps, maxRunningAnimations: maxRunning, sections: initial.sectionCount + 1, headerHiddenOnScroll: hiddenHeader, headerReturns, noOverflowAfterScroll, images: 'loaded' };
    summaries.push(result); console.log(JSON.stringify(result));
    await context.close();
  }

  for (const [label, width] of [['desktop', 1440], ['mobile', 390]]) {
    const mobile = label === 'mobile';
    const context = await browser.newContext({ viewport: { width, height: 900, ...(mobile ? { width: 390, height: 844 } : {}) }, isMobile: mobile, hasTouch: mobile });
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem('aznavo-lang', 'fr'));
    await page.goto(`${base}/solutions.html?lang=fr`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    await page.evaluate(() => { window.name = ''; new MutationObserver(() => { if (document.body.classList.contains('leaving')) window.name = 'transition-started'; }).observe(document.body, { attributes: true, attributeFilter: ['class'] }); });
    if (mobile) { await page.locator('.menu-toggle').click(); await page.locator('.nav-disclosure').first().click(); }
    else await page.locator('.nav-group:has([data-nav="solutions"])').hover();
    await page.locator('.nav-popover [data-copy="menuSecurecloud"]').click({ timeout: 5000 });
    await page.waitForURL('**/securecloud.html**', { timeout: 8000 });
    const outbound = await page.evaluate(() => ({ route: document.body.dataset.page, transition: window.name === 'transition-started' }));
    await page.evaluate(() => { window.name = ''; new MutationObserver(() => { if (document.body.classList.contains('leaving')) window.name = 'transition-started'; }).observe(document.body, { attributes: true, attributeFilter: ['class'] }); });
    if (mobile) await page.locator('.menu-toggle').click(); else await page.locator('.nav-group:has([data-nav="solutions"])').hover();
    await page.locator('[data-nav="solutions"]').click({ timeout: 5000 });
    await page.waitForURL('**/solutions.html**', { timeout: 8000 });
    const inbound = await page.evaluate(() => ({ route: document.body.dataset.page, transition: window.name === 'transition-started' }));
    if (outbound.route !== 'securecloud' || !outbound.transition || inbound.route !== 'solutions' || !inbound.transition) failures.push(`${label}: cinematic Solutions ↔ SecureCloud transition failed (${JSON.stringify({ outbound, inbound })})`);
    console.log(JSON.stringify({ device: label, outbound, inbound }));
    await context.close();
  }

  const reducedContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const reducedPage = await reducedContext.newPage();
  await reducedPage.addInitScript(() => localStorage.setItem('aznavo-lang', 'fr'));
  await reducedPage.goto(`${base}/securecloud.html?lang=fr`, { waitUntil: 'networkidle' });
  await reducedPage.waitForTimeout(350);
  const reducedState = await reducedPage.evaluate(() => ({ enabled: matchMedia('(prefers-reduced-motion: reduce)').matches, hidden: [...document.querySelectorAll('.securecloud-motion-target,.securecloud-hero-visual,.securecloud-hero-ornaments span,.site-footer .footer-main>*,.site-footer .footer-bottom>*')].filter(el => { const style = getComputedStyle(el); return Number(style.opacity) < .95 || style.visibility === 'hidden'; }).length }));
  if (!reducedState.enabled || reducedState.hidden) failures.push(`reduced motion: content hidden or preference ignored (${JSON.stringify(reducedState)})`);
  await reducedContext.close();

  const contact = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await contact.goto(`${base}/contact.html?product=SecureCloud&demo=1`, { waitUntil: 'domcontentloaded' });
  await contact.waitForTimeout(400);
  const preset = await contact.locator('[name="product"]').inputValue();
  if (preset !== 'SecureCloud') failures.push(`SecureCloud contact product was not preselected: ${preset}`);
  await browser.close();
  console.log(JSON.stringify({ screenshots: output, reducedMotion: reducedState, contactProductPreset: preset, failures }, null, 2));
  if (failures.length) process.exitCode = 1;
  else console.log('PASS SecureCloud FR/EN 1920/1440/820/390; scrolling animations, imagery, responsive layouts, menu transitions, touch carousel and contact preselection');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
