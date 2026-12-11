import { installSharedFooter } from './footer-component.js';

let THREE, Swiper;
let threeModulePromise, swiperModulePromise;
const loadThree = () => threeModulePromise ||= import('./assets/vendor/three/three.module.js').then(module => (THREE = module));
const loadSwiper = () => swiperModulePromise ||= import('./assets/vendor/swiper/swiper-bundle.mjs').then(module => (Swiper = module.default));
const mobileImageVariants = {
  'assets/brand-home/securecloud-premium.webp':['assets/responsive/securecloud-premium-mobile.webp',960],
  'assets/brand-home/expertise-artificial-intelligence-3d.webp':['assets/responsive/expertise-artificial-intelligence-3d-mobile.webp',700],
  'assets/brand-home/expertise-cybersecurity-3d.webp':['assets/responsive/expertise-cybersecurity-3d-mobile.webp',700],
  'assets/brand-home/expertise-software-saas-3d.webp':['assets/responsive/expertise-software-saas-3d-mobile.webp',700],
  'assets/brand-home/saas-legal-cutout.webp':['assets/responsive/saas-legal-cutout-mobile.webp',960],
  'assets/brand-home/saas-accounting-cutout.webp':['assets/responsive/saas-accounting-cutout-mobile.webp',960],
  'assets/brand-home/saas-medical-cutout.webp':['assets/responsive/saas-medical-cutout-mobile.webp',960],
  'assets/brand-home/saas-dental-cutout.webp':['assets/responsive/saas-dental-cutout-mobile.webp',960],
  'assets/brand-home/saas-rental-cutout.webp':['assets/responsive/saas-rental-cutout-mobile.webp',960],
  'assets/brand-home/saas-training-cutout.webp':['assets/responsive/saas-training-cutout-mobile.webp',960],
  'assets/software-saas/saas-pharmacy-3d.webp':['assets/responsive/saas-pharmacy-3d-mobile.webp',960],
  'assets/software-saas/saas-real-estate-3d.webp':['assets/responsive/saas-real-estate-3d-mobile.webp',960],
  'assets/software-saas/saas-logistics-3d.webp':['assets/responsive/saas-logistics-3d-mobile.webp',960],
  'assets/software-saas/saas-ai-hotel-3d.webp':['assets/responsive/saas-ai-hotel-3d-mobile.webp',960],
  'assets/software-saas/saas-newmedica-3d.webp':['assets/responsive/saas-newmedica-3d-mobile.webp',960],
  'assets/software-saas/saas-newmedica-suite-3d.webp':['assets/responsive/saas-newmedica-suite-3d-mobile.webp',960],
  'assets/brand-home/expertise-cloud-infrastructure-3d.webp':['assets/responsive/expertise-cloud-infrastructure-3d-mobile.webp',700],
  'assets/brand-home/expertise-ocr-automation-3d.webp':['assets/responsive/expertise-ocr-automation-3d-mobile.webp',700],
  'assets/brand-home/expertise-network-engineering-3d.webp':['assets/responsive/expertise-network-engineering-3d-mobile.webp',700],
  'assets/brand-home/commitment-data-protection.webp':['assets/responsive/commitment-data-protection-mobile.webp',520],
  'assets/brand-home/commitment-software-quality.webp':['assets/responsive/commitment-software-quality-mobile.webp',520],
  'assets/brand-home/commitment-continuous-innovation.webp':['assets/responsive/commitment-continuous-innovation-mobile.webp',520],
  'assets/brand-home/commitment-scalability.webp':['assets/responsive/commitment-scalability-mobile.webp',520],
  'assets/software-saas/software-benefit-rocket.webp':['assets/responsive/software-benefit-rocket-mobile.webp',960],
  'assets/brand-v5/contact-architecture-v3.webp':['assets/responsive/contact-architecture-v3-mobile.webp',960]
};
function addMobileImageSources(root=document){
  root.querySelectorAll('img[src]').forEach(img=>{
    if(img.closest('.software-capability-mobile-art'))return;
    const original=(img.getAttribute('src')||'').replace(/^\//,'');
    const variant=mobileImageVariants[original];
    if(!variant||img.closest('picture[data-responsive-image]'))return;
    const picture=document.createElement('picture');picture.dataset.responsiveImage='true';picture.style.display='contents';
    const source=document.createElement('source');source.media='(max-width: 760px)';source.srcset=variant[0];
    img.before(picture);picture.append(source,img);
  });
}

(() => {
  installSharedFooter();
  const { pages, translations, demos, productDetails, catalogProducts = productDetails, industryCatalog = [] } = window.SITE_DATA;
  const route = document.body.dataset.page;
  const phaseTenPages=new Set(['home','solutions','securecloud','software-saas','ia-ocr','products','industries','cybersecurity','cloud','company']);
  const product = productDetails.find(item => item.slug === document.body.dataset.product) || null;
  const isProductPage = route === 'product' && Boolean(product);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pathLanguage = location.pathname.match(/^\/(en|fr)\//)?.[1];
  const requestedLang = new URLSearchParams(location.search).get('lang') || pathLanguage;
  let lang = requestedLang || localStorage.getItem('aznavo-lang') || 'en';
  if (!translations[lang]) lang = 'en';
  if (requestedLang && translations[requestedLang]) localStorage.setItem('aznavo-lang', requestedLang);
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const tx = key => translations[lang][key] || key;
  const dual = value => Array.isArray(value) ? value[lang === 'en' ? 0 : 1] : value;
  const arrowSvg = direction => `<svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${direction==='left'?'M19 12H5m7 7-7-7 7-7':'M5 12h14m-7-7 7 7-7 7'}"/></svg>`;
  const checkSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isHome = route === 'home';
  const homeScenes = ['cloud','ai','security'];
  let activeHomeScene = 0;
  const headlineMarkup=text=>text.split(/\s+/).map(word=>`<span class="hero-word">${escape(word)}</span>`).join(' ');
  const scrollTop = () => window.scrollY || window.pageYOffset;
  const afterFirstPaint = callback => {
    const schedule = () => ('requestIdleCallback' in window
      ? requestIdleCallback(callback, { timeout: 900 })
      : setTimeout(callback, 120));
    requestAnimationFrame(() => requestAnimationFrame(schedule));
  };
  const nav = $('nav.main-nav'), menu = $('.menu-toggle'), header = $('.site-header');
  const setCopy = () => {
    document.documentElement.lang = lang;
    const cyberCopy=window.CYBERSECURITY_CONTENT?.[lang];
    const cloudPage=window.CLOUD_AI_CONTENT?.page;
    const productDisplayName=isProductPage?dual(product.catalogName||[product.name,product.name]):'';
    const page = isProductPage ? {title:[productDisplayName,productDisplayName],desc:product.description,image:product.heroImage||product.image,tone:product.scene,position:product.heroPosition,eyebrow:['BUSINESS SOFTWARE · AZNAVO SYSTEMS','LOGICIEL MÉTIER · AZNAVO SYSTEMS']} : route==='cybersecurity'&&cyberCopy ? {title:[cyberCopy.title,cyberCopy.title],desc:[cyberCopy.lead,cyberCopy.lead],image:'cybersecurity',tone:'cybersecurity',eyebrow:[cyberCopy.eyebrow,cyberCopy.eyebrow]} : route==='cloud'&&cloudPage ? cloudPage : route==='solutions'&&window.SOLUTIONS_CONTENT ? {title:window.SOLUTIONS_CONTENT.hero.lines.map(lines=>lines.join(' ')),desc:window.SOLUTIONS_CONTENT.hero.description,image:'solutions-chip-hero',tone:'solutions',eyebrow:window.SOLUTIONS_CONTENT.hero.eyebrow} : pages[route];
    document.title = `${dual(page.title).replace(/[.!?]$/, '')} | AZNAVO Systems`;
    const desc = $('meta[name="description"]'); if (desc) desc.content = dual(page.desc);
    const og = $('meta[property="og:title"]'); if (og) og.content = document.title;
    const solutionsGroup = $$('.nav-group').find(group => group.querySelector('.nav-link[data-nav="solutions"]'));
    const solutionsPopover = solutionsGroup?.querySelector('.nav-popover');
    if (solutionsPopover) {
      const entries = [['menuSecurecloud', 'securecloud.html'], ['menuSaas', 'software-saas.html'], ['menuAutomation', 'ia-ocr.html']];
      const retained = new Map();
      solutionsPopover.querySelectorAll('a').forEach(link => {
        const key = link.dataset.copy === 'menuAiOcr' ? 'menuAutomation' : link.dataset.copy;
        if (!entries.some(([entryKey]) => entryKey === key) || retained.has(key)) { link.remove(); return; }
        link.dataset.copy = key;
        retained.set(key, link);
      });
      entries.forEach(([key, href]) => {
        const link = retained.get(key) || document.createElement('a');
        link.dataset.copy = key;
        link.href = href;
        solutionsPopover.append(link);
      });
    }
    let pricingNav=nav?.querySelector('[data-nav="pricing"]');
    if(nav&&!pricingNav){pricingNav=document.createElement('a');pricingNav.dataset.nav='pricing';pricingNav.href='pricing.html';const companyNav=nav.querySelector('[data-nav="company"]');if(companyNav)nav.insertBefore(pricingNav,companyNav);else nav.append(pricingNav);}
    let pricingFooter=$('.footer-navigation [data-nav="pricing"]');
    const footerList=$('.footer-navigation .footer-link-list');
    if(footerList&&!pricingFooter){pricingFooter=document.createElement('a');pricingFooter.dataset.nav='pricing';pricingFooter.href='pricing.html';const companyFooter=footerList.querySelector('[data-nav="company"]');if(companyFooter)footerList.insertBefore(pricingFooter,companyFooter);else footerList.append(pricingFooter);}
    $$('.site-footer .footer-column [data-copy="menuSaas"]').forEach(link=>link.setAttribute('href','software-saas.html'));
    $$('[data-nav]').forEach(a => { const label=a.querySelector('[data-nav-label]'); if(label)label.textContent=tx(a.dataset.nav);else a.textContent=tx(a.dataset.nav); const active = a.dataset.nav === route || (['software-saas','ia-ocr'].includes(route)&&a.dataset.nav==='solutions') || (isProductPage && a.dataset.nav==='products'); a.classList.toggle('active', active); if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const contactCta=$('.header-cta');if(contactCta){if(route==='contact')contactCta.setAttribute('aria-current','page');else contactCta.removeAttribute('aria-current');}
    $$('[data-copy]').forEach(el => { el.textContent = tx(el.dataset.copy); });
    if(route==='company'){
      let note=$('.company-hero-note');if(!note){note=document.createElement('span');note.className='company-hero-note';$('.page-hero')?.append(note);}note.textContent=lang==='en'?'Concept illustration · AZNAVO technology universe':'Illustration conceptuelle · univers technologique AZNAVO';
      const callout=$('.site-footer .footer-callout');
      if(callout){const copy=window.COMPANY_COPY?.[lang];if(copy){$('p:first-child',callout).textContent=copy.footerEyebrow;$('h2',callout).textContent=copy.footerTitle;$('p:last-child',callout).textContent=copy.footerBody;}}
      const cta=$$('.site-footer .footer-cta-band>.button');if(cta.length>1){cta[0].href='contact.html';cta[0].querySelector('span').textContent=lang==='en'?'Talk to our team':'Parler à notre équipe';cta[1].href='solutions.html';cta[1].querySelector('span').textContent=lang==='en'?'Explore our solutions':'Découvrir nos solutions';}
    }
    $$('[data-copy-placeholder]').forEach(el=>{el.placeholder=tx(el.dataset.copyPlaceholder);});
    $$('[data-copy-aria-label]').forEach(el=>el.setAttribute('aria-label',tx(el.dataset.copyAriaLabel)));
    const companyFooter=$$('.site-footer .footer-column').find(column=>$('.footerCompany',column)||$('h2[data-copy="footerCompany"]',column));if(companyFooter&&!$('.industry-footer-link',companyFooter)){const link=document.createElement('a');link.className='industry-footer-link';link.href='industries.html';link.textContent=tx('industries');companyFooter.append(link);}
    $$('.language-option').forEach(button=>{const active=button.dataset.lang===lang;button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));button.setAttribute('aria-label',tx(button.dataset.lang==='fr'?'switchToFrench':'switchToEnglish'));});
    menu.setAttribute('aria-label',tx(nav.classList.contains('open')?'closeNavigation':'openNavigation'));
    $$('.nav-disclosure').forEach(button=>button.setAttribute('aria-label',tx(button.closest('.nav-group').querySelector('.nav-link').dataset.nav==='solutions'?'toggleSolutions':'toggleProducts')));
    $$('.saas-prev').forEach(button=>button.setAttribute('aria-label',tx('previousSolutions')));$$('.saas-next').forEach(button=>button.setAttribute('aria-label',tx('nextSolutions')));
    $$('.industry-prev').forEach(button=>button.setAttribute('aria-label',tx('previousIndustries')));$$('.industry-next').forEach(button=>button.setAttribute('aria-label',tx('nextIndustries')));
    const sceneKey=isHome?homeScenes[activeHomeScene]:null;
    const scene=isHome?page.scenes[sceneKey]:page;
    const hero = $('.page-hero'); hero.dataset.tone = isHome?sceneKey:page.tone;
    if(route==='company'||route==='contact'||isProductPage)hero.querySelector('.hero-webgl')?.remove();
    if(route==='company'||route==='contact')hero.querySelector('.hero-graphic-grid')?.remove();
    if(route==='industries'){hero.querySelector('.hero-webgl')?.remove();hero.querySelector('.hero-graphic-grid')?.remove();hero.querySelector('.hero-meta')?.remove();hero.querySelector('.hero-annotation')?.remove();if(!hero.querySelector('.industry-breadcrumb'))hero.insertAdjacentHTML('afterbegin',`<nav class="industry-breadcrumb" aria-label="Breadcrumb"><a href="index.html">${escape(tx('home'))}</a><span aria-hidden="true">›</span><span>${escape(tx('industries'))}</span></nav>`);else hero.querySelector('.industry-breadcrumb span:last-child').textContent=tx('industries');}
    if(route==='cybersecurity'){hero.querySelector('.hero-webgl')?.remove();hero.querySelector('.hero-graphic-grid')?.remove();hero.querySelector('.hero-meta')?.remove();hero.querySelector('.hero-annotation')?.remove();if(!hero.querySelector('.cybersecurity-breadcrumb'))hero.insertAdjacentHTML('afterbegin',`<nav class="cybersecurity-breadcrumb" aria-label="Breadcrumb"><a href="index.html">${escape(tx('home'))}</a><span aria-hidden="true">›</span><span>${escape(tx('cybersecurity'))}</span></nav>`);else hero.querySelector('.cybersecurity-breadcrumb span:last-child').textContent=tx('cybersecurity');if(!hero.querySelector('.cybersecurity-hero-brand'))hero.insertAdjacentHTML('beforeend','<span class="cybersecurity-hero-brand" aria-hidden="true"><img src="assets/brand-home/aznavo-logo.png" alt=""></span>');if(!hero.querySelector('.cyber-hero-dynamics'))hero.insertAdjacentHTML('beforeend','<div class="cyber-hero-dynamics" aria-hidden="true"><span class="cyber-hero-orbit"></span><span class="cyber-hero-orbit cyber-hero-orbit-inner"></span><i class="cyber-hero-tile cyber-hero-tile-1"></i><i class="cyber-hero-tile cyber-hero-tile-2"></i><i class="cyber-hero-tile cyber-hero-tile-3"></i><i class="cyber-hero-tile cyber-hero-tile-4"></i><i class="cyber-hero-tile cyber-hero-tile-5"></i><i class="cyber-hero-tile cyber-hero-tile-6"></i></div>');}
    if(route==='cloud'){hero.querySelector('.hero-webgl')?.remove();hero.querySelector('.hero-graphic-grid')?.remove();hero.querySelector('.hero-meta')?.remove();hero.querySelector('.hero-annotation')?.remove();if(!hero.querySelector('.cloud-breadcrumb'))hero.insertAdjacentHTML('afterbegin',`<nav class="cloud-breadcrumb" aria-label="Breadcrumb"><a href="index.html">${escape(tx('home'))}</a><span aria-hidden="true">›</span><span>${escape(tx('cloud'))}</span></nav>`);else hero.querySelector('.cloud-breadcrumb span:last-child').textContent=tx('cloud');}
    const eyebrow=$('.hero-eyebrow .eyebrow-text'),eyebrowText=dual(scene.eyebrow);if(eyebrow.textContent!==eyebrowText)eyebrow.textContent=eyebrowText;
    const heroTitle=$('.hero-content h1');
    if(route==='solutions'&&window.SOLUTIONS_CONTENT)heroTitle.innerHTML=window.SOLUTIONS_CONTENT.hero.lines[lang==='en'?0:1].map(line=>`<span class="solution-hero-line"><span>${escape(line)}</span></span>`).join('');
    else if(route==='software-saas'&&window.SOFTWARE_SAAS_CONTENT)heroTitle.innerHTML=window.SOFTWARE_SAAS_CONTENT.hero.lines[lang==='en'?0:1].map(line=>`<span class="software-hero-line"><span>${escape(line)}</span></span>`).join('');
    else{const titleText=dual(scene.title);if(heroTitle.textContent!==titleText)heroTitle.textContent=titleText;}
    const heroLead=$('.hero-lead'),leadText=dual(scene.desc);if(heroLead.textContent!==leadText)heroLead.textContent=leadText;
    const softwareClaim=$('.software-hero-claim');if(softwareClaim)softwareClaim.textContent=lang==='en'?'Powerful and scalable business applications.':'Des applications métiers performantes et évolutives.';
    const aiClaim=$('.ia-ocr-hero-claim');if(aiClaim)aiClaim.textContent=lang==='en'?'Unlock new possibilities for your documents.':'Donnez une nouvelle dimension à vos documents.';
    const heroImage=$('.hero-image');
    heroImage.src=isProductPage?product.heroImage:route==='contact'?(matchMedia('(max-width: 600px)').matches?'assets/brand-v5/contact-hero-mobile-v5.webp':matchMedia('(max-width: 900px)').matches?'assets/brand-v5/contact-hero-tablet-v5.webp':'assets/brand-v5/contact-hero-desktop-v5.webp'):route==='cybersecurity'?`assets/brand-v5/cybersecurity-hero${matchMedia('(max-width: 760px)').matches?'-mobile-original.webp':'-panorama-final.webp'}`:route==='cloud'?(matchMedia('(max-width: 760px)').matches?'assets/brand-v5/cloud-ai-hero-mobile-phase10-2.webp':'assets/brand-v5/cloud-ai-hero-panorama.webp'):route==='industries'?`assets/brand-v5/industries-sector-hero${matchMedia('(max-width: 760px)').matches?'-mobile-phase10-1':'-phase10-1'}.webp`:route==='ia-ocr'?'assets/ia-ocr/ai-ocr-hero.webp':route==='software-saas'?'assets/software-saas/software-saas-hero-v2.webp':route==='solutions'?'assets/solutions/solutions-chip-hero-v3.webp':route==='products'?`assets/brand-v5/products-catalog-hero-${matchMedia('(max-width: 900px)').matches?'mobile-v3':'v3'}.webp`:isHome?(activeHomeScene===0?'assets/brand-home/hero-data-center.webp':`assets/brand-v5/${scene.image}.webp`):`assets/brand-v5/${page.image}.webp`;
    heroImage.style.setProperty('--scene-position',scene.position||'center');
    if(isProductPage){hero.dataset.productArt=product.artStyle||'cutout';heroImage.style.setProperty('--product-hero-position',product.heroPosition||'right center');heroImage.style.setProperty('--product-hero-mobile-position',product.heroPositionMobile||'72% bottom');}
    const webgl=$('.hero-webgl');if(webgl){webgl.dataset.scene=isHome?sceneKey:page.tone;if(webgl._setScene)webgl._setScene(webgl.dataset.scene);}
    $$('.hero-scene-button').forEach((button,i)=>{button.classList.toggle('is-active',i===activeHomeScene);button.setAttribute('aria-pressed',String(i===activeHomeScene));button.setAttribute('aria-label',tx(['showCloudScene','showAiScene','showSecurityScene'][i]));});
    const sceneCopy=$('.hero-scene-copy');if(sceneCopy){sceneCopy.querySelector('.hero-scene-number').textContent=`0${activeHomeScene+1}`;sceneCopy.querySelector('.hero-scene-name').textContent=tx(`scene${sceneKey}`);}
    $('.hero-actions .button-primary').href = isProductPage ? '#product-overview' : isHome ? 'solutions.html' : route==='solutions' ? '#solutions-grid' : route==='contact' ? '#contact-form' : 'products.html';
    const heroGlass=$('.hero-actions .button-glass');if(heroGlass)heroGlass.href = isProductPage ? `contact.html?product=${encodeURIComponent(product.name)}&demo=1` : route === 'contact' ? '#contact-form' : 'contact.html?demo=1';
    if(route==='products'){$('.hero-actions .button-primary').href='#product-catalog';$('.hero-actions .button-primary>span').textContent=tx('catalogExplore');$('.hero-actions .button-glass').href='contact.html?demo=1';$('.hero-actions .button-glass>span').textContent=tx('catalogRequestDemo');}
    if(route==='industries'){$('.hero-actions .button-primary').href='securecloud.html';$('.hero-actions .button-primary>span').textContent=tx('industrySecure');$('.hero-actions .button-glass').href='#industry-catalog';$('.hero-actions .button-glass>span').textContent=tx('industryExplore');}
    if(route==='cloud'&&window.CLOUD_AI_CONTENT){const copy=window.CLOUD_AI_CONTENT[lang];$('.hero-actions .button-primary').href='securecloud.html';$('.hero-actions .button-primary>span').textContent=copy.heroPrimary;$('.hero-actions .button-glass').href='#cloud-expertise';$('.hero-actions .button-glass>span').textContent=copy.heroSecondary;if(!hero.querySelector('.cloud-hero-brand'))hero.insertAdjacentHTML('beforeend','<span class="cloud-hero-brand" aria-hidden="true"><img src="assets/brand-home/aznavo-logo.png" alt=""></span>');if(!hero.querySelector('.cloud-hero-orbit'))hero.insertAdjacentHTML('beforeend','<span class="cloud-hero-orbit" aria-hidden="true"></span>');}
    if(route==='cybersecurity'&&cyberCopy){$('.hero-actions .button-primary').href='securecloud.html';$('.hero-actions .button-primary>span').textContent=cyberCopy.discover;$('.hero-actions .button-glass').href='#cyber-expertise';$('.hero-actions .button-glass>span').textContent=cyberCopy.expertiseLink;}
    if(route==='software-saas'&&window.SOFTWARE_SAAS_CONTENT){const content=window.SOFTWARE_SAAS_CONTENT;$('.hero-actions .button-primary').href='#software-categories';$('.hero-actions .button-primary>span').textContent=dual(content.hero.primary);$('.hero-actions .button-glass').href='contact.html?product=Software%20%26%20SaaS&demo=1';$('.hero-actions .button-glass>span').textContent=dual(content.hero.secondary);}
    if(route==='ia-ocr'){$('.hero-actions .button-primary').href='#ia-ocr-features';$('.hero-actions .button-primary>span').textContent=lang==='en'?'Explore features':'Découvrir les fonctionnalités';$('.hero-actions .button-glass').href='contact.html?product=OCR%20%2F%20document%20processing&demo=1';$('.hero-actions .button-glass>span').textContent=lang==='en'?'Request a demo':'Demander une démonstration';}
    if(route==='solutions'&&window.SOLUTIONS_CONTENT){$('.hero-actions .button-primary').querySelector('span').textContent=dual(window.SOLUTIONS_CONTENT.hero.primary);$('.hero-actions .button-glass').querySelector('span').textContent=dual(window.SOLUTIONS_CONTENT.hero.secondary);$('.hero-actions .button-primary').setAttribute('href','#solutions-grid');$('.hero-actions .button-glass').setAttribute('href','contact.html?demo=1');}
    if(route==='company'){$('.hero-actions .button-primary').href='#company-vision';$('.hero-actions .button-primary>span').textContent=lang==='en'?'Our vision':'Notre vision';$('.hero-actions .button-glass').href='#company-about';$('.hero-actions .button-glass>span').textContent=lang==='en'?'Discover AZNAVO':'Découvrir AZNAVO';}
    if(isProductPage){$('.hero-actions .button-primary').querySelector('span').textContent=tx('discoverSolution');$('.hero-actions .button-glass').querySelector('span').textContent=tx('requestProductDemo');}
    const contact = $('.contact-panel');
    if (contact) {
      $$('[data-copy]', contact).forEach(el => { el.textContent = tx(el.dataset.copy); });
      const inquiry = $('[name="inquiry"]', contact); inquiry.innerHTML = `<option value="">${lang === 'en' ? 'Choose a request type' : 'Choisissez un type de demande'}</option>` + translations[lang].formTypes.map((x,index) => `<option value="${escape(x)}" data-intent-index="${index}">${escape(x)}</option>`).join('');
      const product = $('[name="product"]', contact); const selected = new URLSearchParams(location.search).get('product');
      product.innerHTML = `<option value="">${lang === 'en' ? 'Choose a product or solution' : 'Choisissez un produit ou une solution'}</option>` + catalogProducts.map(item => { const name=dual(item.catalogName||[item.name,item.name]); return `<option value="${escape(item.name)}">${escape(name)}</option>`; }).join('');
      if (selected && [...product.options].some(o => o.value === selected)) product.value = selected;
      const pricingParams = new URLSearchParams(location.search);
      const pricingPlan = pricingParams.get('pricingPlan');
      const pricingCurrency = pricingParams.get('currency');
      const pricingBilling = pricingParams.get('billing');
      const pricingAmount = pricingParams.get('amount');
      if (pricingParams.get('product') === 'SecureCloud' && ['standard','silver','gold','platinum','enterprise'].includes(pricingPlan) && ['TND','EUR','USD'].includes(pricingCurrency) && ['monthly','yearly'].includes(pricingBilling)) {
        const secureCloudOption = [...product.options].find(option => /securecloud/i.test(option.value));
        if (secureCloudOption) product.value = secureCloudOption.value;
        if (inquiry) inquiry.value = translations[lang].formTypes[6];
        const message = $('[name="message"]', contact);
        if (message) {
          const planName = pricingPlan.charAt(0).toUpperCase() + pricingPlan.slice(1);
          const billingLabel = pricingBilling === 'yearly' ? (lang === 'en' ? 'annual billing' : 'facturation annuelle') : (lang === 'en' ? 'monthly billing' : 'facturation mensuelle');
          const amountLabel = pricingAmount ? `${pricingAmount} ${pricingCurrency}` : (lang === 'en' ? 'custom quote' : 'sur devis');
          message.value = lang === 'en' ? `Pricing request — SecureCloud ${planName}, ${billingLabel}, ${amountLabel}.` : `Demande tarifaire — SecureCloud ${planName}, ${billingLabel}, ${amountLabel}.`;
        }
      }
      if (new URLSearchParams(location.search).has('demo')) inquiry.value=translations[lang].formTypes[0];
      const email = new URLSearchParams(location.search).get('email'); if(email && $('[name="email"]',contact)) $('[name="email"]',contact).value=email;
    }
  };

  const catalogIconPaths={
    'securecloud':'<path d="M7.5 18.5h10a4.5 4.5 0 0 0 .7-8.94A6.5 6.5 0 0 0 6 11.3a3.6 3.6 0 0 0 1.5 7.2Z"/><path d="m12 12.5 3 1.2v2.1c0 1.9-1.2 3.3-3 4.2-1.8-.9-3-2.3-3-4.2v-2.1l3-1.2Z"/>',
    'aznavo-one-ai':'<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 2v5m6-5v5M9 17v5m6-5v5M2 9h5m10 0h5M2 15h5m10 0h5"/>',
    cybertwin:'<path d="M12 3 20 6v5c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    'erp-crm':'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    'legal-management':'<path d="M12 4v15M5 7h14M5 7l-3 7h6L5 7Zm14 0-3 7h6l-3-7ZM8 21h8"/>',
    accounting:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2m4 0h2m-8 4h2m4 0h2m-8 3h2m4 0h2"/>',
    'medical-practice':'<path d="M7 3v5a5 5 0 0 0 10 0V3M5 3h4m6 0h4M12 13v2a4 4 0 0 0 8 0v-1"/><circle cx="20" cy="12" r="1"/>',
    'dental-suite':'<path d="M7 4c2-1 3 1 5 1s3-2 5-1c3 1 3 4 2 7l-2 8c-.5 2-2.5 2-3 0l-1-4c-.3-1-1.7-1-2 0l-1 4c-.5 2-2.5 2-3 0l-2-8C4 8 4 5 7 4Z"/>',
    'vehicle-rental':'<path d="m4 13 2-5h12l2 5v6h-2v-2H6v2H4v-6Z"/><path d="M6 13h12M7 16h.01M17 16h.01"/><circle cx="7" cy="13" r="1"/><circle cx="17" cy="13" r="1"/>',
    formapilot:'<path d="m2 8 10-5 10 5-10 5L2 8Z"/><path d="M6 10v5c4 3 8 3 12 0v-5M22 8v7"/>',
    pharmacy:'<path d="M8 3h8v4H8zM6 7h12v14H6z"/><path d="M9 13h6m-3-3v6"/>',
    'real-estate':'<path d="m3 11 9-8 9 8M5 10v11h14V10M9 21v-7h6v7"/>',
    'logistics-platform':'<path d="M3 6h11v11H3zM14 10h4l3 4v3h-7z"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
    'ai-hotel':'<path d="M4 19V7m0 8h16v4M8 11h3a3 3 0 0 1 3 3v1H4m16 0v-4a3 3 0 0 0-3-3h-3"/>',
    newmedica:'<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="9"/>',
    'newmedica-suite':'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 7v10M7 12h10"/>'
  };
  function catalogIcon(product){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${catalogIconPaths[product.slug]||catalogIconPaths['erp-crm']}</svg>`;}
  function catalogCategoryKey(key){return ({management:'Management',sector:'Sector',security:'Security',cloudSecurity:'CloudSecurity',ai:'Ai',training:'Training'})[key]||'Management';}
  function renderProductsCatalog(){
    const categories=[{key:'management',label:tx('catalogManagement')},{key:'sector',label:tx('catalogSector')},{key:'cloudSecurity',label:tx('catalogCloudSecurity')},{key:'ai',label:tx('catalogAi')},{key:'training',label:tx('catalogTraining')}];
    const counts=Object.fromEntries(categories.map(item=>[item.key,catalogProducts.filter(product=>product.category===item.key).length]));
    const filters=[{key:'all',label:tx('catalogAll'),count:catalogProducts.length},...categories.filter(item=>counts[item.key]>0).map(item=>({...item,count:counts[item.key]}))];
    const cards=catalogProducts.map((product,index)=>{
      const name=dual(product.catalogName||[product.name,product.name]),category=tx(`catalog${catalogCategoryKey(product.category)}`),description=dual(product.description);
      const productHref=product.catalogHref||`product-${encodeURIComponent(product.slug)}.html`,demoHref=`contact.html?product=${encodeURIComponent(product.name)}&demo=1`;
      const searchable=[name,product.name,...product.description,...product.sectors,category].join(' ');
      return `<article class="product-catalog-card" data-reveal role="group" tabindex="0" aria-label="${escape(name)}" data-category="${escape(product.category)}" data-search="${escape(searchable)}">
        <a class="product-catalog-main" href="${productHref}" aria-label="${escape(tx('catalogDiscover'))} ${escape(name)}">
          <figure class="product-catalog-art"><img src="${escape(product.catalogImage)}" alt="${escape(name)} — 3D product illustration" loading="lazy" decoding="async"><span class="product-catalog-number">AZ / ${String(index+1).padStart(2,'0')}</span></figure>
          <div class="product-catalog-copy"><div class="product-catalog-title-row"><span class="product-catalog-icon">${catalogIcon(product)}</span><h3>${escape(name)}</h3></div><span class="product-catalog-category">${escape(category)}</span><p>${escape(description)}</p></div>
        </a>
        <div class="product-catalog-actions"><a class="product-discover-button" href="${productHref}"><span>${escape(tx('catalogDiscover'))}</span>${arrowSvg('right')}</a><a class="product-demo-button" href="${demoHref}" aria-label="${escape(tx('catalogDemo'))}: ${escape(name)}"><span class="demo-play" aria-hidden="true">▶</span><span>${escape(tx('catalogDemo'))}</span></a></div>${product.slug === 'securecloud' ? `<a class="product-compare-link" href="securecloud.html#securecloud-comparison">${escape(tx('catalogCompareFeatures'))}<span aria-hidden="true">${arrowSvg('right')}</span></a>` : ''}
      </article>`;
    }).join('');
    const benefits=[
      ['software-saas','expertise-software-saas-3d','workflow'],
      ['expertise-software-saas-3d','expertise-artificial-intelligence-3d','modern'],
      ['commitment-data-protection','expertise-cybersecurity-3d','security'],
      ['expertise-cloud-infrastructure-3d','expertise-cloud-infrastructure-3d','cloud']
    ];
    const benefitLabels=translations[lang].catalogAdvantageLabels;
    const benefitImages=['assets/software-saas/software-benefit-rocket.webp','assets/brand-home/expertise-software-saas-3d.webp','assets/brand-home/commitment-data-protection.webp','assets/brand-home/expertise-cloud-infrastructure-3d.webp'];
    const benefitMarkup=benefits.map((item,index)=>`<article class="products-benefit" style="--benefit-index:${index}"><img src="${benefitImages[index]}" alt="" loading="lazy"><p>${escape(benefitLabels[index])}</p></article>`).join('');
    const filterMarkup=filters.map((item,index)=>`<button class="products-filter${index===0?' is-active':''}" type="button" data-filter="${item.key}" aria-pressed="${index===0}"><span>${escape(item.label)}</span><b>${item.count}</b></button>`).join('');
    $('#page-content').innerHTML=`
      <section class="products-benefit-band" aria-label="${escape(lang==='en'?'Portfolio advantages':'Atouts du portefeuille')}"><div class="products-benefit-inner">${benefitMarkup}</div></section>
      <section class="products-catalog" id="product-catalog" aria-labelledby="products-catalog-title">
        <div class="products-catalog-wrap">
          <header class="products-catalog-heading"><div><p class="mini-eyebrow">${escape(tx('catalogEyebrow'))}</p><h2 id="products-catalog-title">${escape(tx('catalogTitle'))}</h2></div><label class="products-search"><span class="search-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.3 4.3"/></svg></span><input type="search" class="products-search-input" placeholder="${escape(tx('catalogSearch'))}" aria-label="${escape(tx('catalogSearchLabel'))}" autocomplete="off"><button class="products-search-clear" type="button" aria-label="${escape(tx('catalogClearSearch'))}" hidden>×</button></label></header>
          <div class="products-filters" role="group" aria-label="${escape(tx('catalogFilterLabel'))}">${filterMarkup}</div>
          <p class="products-result-count" aria-live="polite">${catalogProducts.length} ${escape(tx('catalogResults'))}</p>
          <div class="products-grid">${cards}</div>
          <p class="products-empty" hidden>${escape(tx('catalogNoResults'))}</p>
        </div>
      </section>
      <section class="products-contact-band"><div class="products-contact-inner"><h2>${escape(tx('catalogCtaTitle'))}</h2><div class="products-contact-actions"><a class="button button-light" href="contact.html">${escape(tx('catalogDiscuss'))}${arrowSvg('right')}</a><a class="button button-outline" href="contact.html?demo=1">${escape(tx('catalogRequestDemoCta'))}${arrowSvg('right')}</a></div></div></section>`;
    initProductsCatalogInteractions();
  }
  function initProductsCatalogInteractions(){
    $('.site-footer .footer-cta-band')?.remove();
    const grid=$('.products-grid'),search=$('.products-search-input'),clear=$('.products-search-clear'),resultCount=$('.products-result-count'),empty=$('.products-empty'),buttons=$$('.products-filter'),cardsEls=$$('.product-catalog-card');
    let selected='all';
    const normalize=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    const updateResults=animate=>{
      const query=normalize(search.value);let visible=0;
      cardsEls.forEach(card=>{const matchesCategory=selected==='all'||card.dataset.category===selected;const matchesText=!query||normalize(card.dataset.search).includes(query);const show=matchesCategory&&matchesText;card.hidden=!show;if(show)visible++;});
      resultCount.textContent=`${visible} ${tx('catalogResults')}`;empty.hidden=visible>0;clear.hidden=!search.value;
      if(animate&&window.gsap&&!reducedMotion){const shown=cardsEls.filter(card=>!card.hidden);window.gsap.fromTo(shown,{opacity:0,y:14,scale:.985},{opacity:1,y:0,scale:1,duration:.38,stagger:.025,ease:'power2.out',overwrite:true});}
      return visible;
    };
    buttons.forEach(button=>button.addEventListener('click',()=>{selected=button.dataset.filter;buttons.forEach(item=>{const active=item===button;item.classList.toggle('is-active',active);item.setAttribute('aria-pressed',String(active));});updateResults(true);}));
    search.addEventListener('input',()=>updateResults(true));
    clear.addEventListener('click',()=>{search.value='';search.focus();updateResults(true);});
    cardsEls.forEach(card=>{
      card.addEventListener('click',event=>{if(event.target.closest('a,button'))return;card.querySelector('.product-catalog-main').click();});
      card.addEventListener('keydown',event=>{if(event.target===card&&(event.key==='Enter'||event.key===' ')){event.preventDefault();card.querySelector('.product-catalog-main').click();}});
      if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reducedMotion){card.addEventListener('pointermove',event=>{const rect=card.getBoundingClientRect();card.style.setProperty('--spot-x',`${event.clientX-rect.left}px`);card.style.setProperty('--spot-y',`${event.clientY-rect.top}px`);},{passive:true});card.addEventListener('pointerleave',()=>{card.style.setProperty('--spot-x','50%');card.style.setProperty('--spot-y','50%');},{passive:true});}
    });
    if(window.gsap&&!reducedMotion){requestAnimationFrame(()=>{
      if(!grid.isConnected)return;
      const reveal=window.gsap.utils.toArray('.product-catalog-card',grid);
      const rows=new Map();reveal.forEach(card=>{const top=Math.round(card.getBoundingClientRect().top+window.scrollY);const key=Math.round(top/12)*12;if(!rows.has(key))rows.set(key,[]);rows.get(key).push(card);});
      [...rows.values()].forEach(row=>window.gsap.fromTo(row,{opacity:0,y:26,scale:.985,rotateX:2},{opacity:1,y:0,scale:1,rotateX:0,duration:.58,stagger:.075,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:window.ScrollTrigger?{trigger:row[0],start:'top 92%',once:true}:undefined}));
      window.gsap.fromTo('.products-breadcrumb',{autoAlpha:0,y:-8},{autoAlpha:1,y:0,duration:.45,ease:'power2.out'});
      const heroParts=route==='products'?$$('.hero-eyebrow,.hero-content h1,.hero-lead,.hero-actions>.button'):$$('.hero-content > *');
      window.gsap.fromTo(heroParts,{autoAlpha:0,x:route==='products'?-28:0,y:route==='products'?8:20},{autoAlpha:1,x:0,y:0,duration:.68,stagger:.09,ease:'power3.out',delay:.12});
      const heroTiles=$$('.products-hero-tile');
      window.gsap.fromTo(heroTiles,{autoAlpha:0,y:16,scale:.84},{autoAlpha:1,y:0,scale:1,duration:.62,stagger:.09,delay:.22,ease:'back.out(1.5)'});
      heroTiles.forEach((tile,index)=>window.gsap.to(tile,{y:index%2?-8:7,rotate:index%2?2:-2,duration:2.5+index*.18,repeat:-1,yoyo:true,ease:'sine.inOut',delay:index*.12}));
      window.gsap.to('.products-hero-logo',{y:-5,duration:2.8,repeat:-1,yoyo:true,ease:'sine.inOut'});
      window.setTimeout(()=>heroTiles.forEach(tile=>{if(!tile.isConnected)return;const style=getComputedStyle(tile);if(style.visibility==='hidden'||Number(style.opacity)<.98)window.gsap.set(tile,{autoAlpha:1,y:0,scale:1});}),2400);
      window.setTimeout(()=>reveal.forEach(card=>{if(!card.isConnected)return;const style=getComputedStyle(card);if(style.visibility==='hidden'||Number(style.opacity)<.98)window.gsap.set(card,{autoAlpha:1,y:0,scale:1});}),2800);
    });}
    const footerBand=$('.products-contact-band');
    if(window.gsap&&!reducedMotion&&footerBand)window.gsap.fromTo(footerBand.querySelectorAll('.products-contact-inner>*'),{autoAlpha:0,y:18},{autoAlpha:1,y:0,duration:.55,stagger:.1,ease:'power2.out',scrollTrigger:window.ScrollTrigger?{trigger:footerBand,start:'top 88%',once:true}:undefined});
  }
  function productCards(limit) {
    const entries = limit ? demos.slice(0, limit) : demos;
    const art = ['products','cybersecurity','cloud','company','ai-ocr','industries','network','solutions','contact','home'];
    return `<div class="portfolio-swiper swiper"><div class="swiper-wrapper">${entries.map((d, i) => `<article class="product-card swiper-slide" data-reveal><figure class="product-card-art"><img src="assets/brand-v5/${art[i % art.length]}.webp" alt="" loading="lazy"><span>AZ / ${String(i + 1).padStart(2, '0')}</span></figure><div class="product-card-copy"><span class="product-status">${tx('productStatus')}</span><h3>${escape(d[0])}</h3><p>${escape(d[lang === 'en' ? 2 : 3])}</p><div class="product-actions"><a class="product-overview-link" href="product-${encodeURIComponent(d[1])}.html">${tx('discoverSolution')} ${arrowSvg('right')}</a><a class="product-contact-link" href="contact.html?product=${encodeURIComponent(d[0])}&demo=1">${tx('requestProductDemo')}</a></div></div></article>`).join('')}</div><div class="carousel-controls"><button class="carousel-prev" type="button" aria-label="Previous products">${arrowSvg('left')}</button><div class="swiper-pagination"></div><button class="carousel-next" type="button" aria-label="Next products">${arrowSvg('right')}</button></div></div>`;
  }
  function expertiseIcon(index){
    const icons=[
      '<path d="M4 8.5 12 4l8 4.5-8 4.5-8-4.5Z"/><path d="m4 12.5 8 4.5 8-4.5M4 16.5l8 4.5 8-4.5"/>',
      '<path d="M6 17.5h11a4 4 0 0 0 .3-8 5.8 5.8 0 0 0-11.2-.7A4.4 4.4 0 0 0 6 17.5Z"/>',
      '<path d="M12 3 20 6v5c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V6l8-3Z"/>',
      '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m12 0h4M2 15h4m12 0h4"/>',
      '<path d="M7 4H4v3m13-3h3v3M4 17v3h3m13-3v3h-3"/><path d="M8 12h8m-4-4v8"/>',
      '<circle cx="5" cy="7" r="2"/><circle cx="19" cy="7" r="2"/><circle cx="12" cy="18" r="2"/><path d="m7 8 4 8m6-8-4 8m-6-9h10"/>'
    ];
    const html=icons[index%icons.length];return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${html}</svg>`;
  }
  function processStepIcon(index){
    const icons=['<path d="M4 5h16M4 12h10M4 19h7"/><circle cx="17" cy="12" r="3"/><path d="m15 12 1.4 1.4L19.5 10"/>','<path d="M4 5h16v14H4z"/><path d="m8 14 2.4-2.5L13 14l2-2 2 2"/><circle cx="9" cy="9" r="1"/>','<rect x="8" y="8" width="8" height="8" rx="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l2.8 2.8m8.4 8.4L19 19M19 5l-2.8 2.8m-8.4 8.4L5 19"/>','<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5"/><path d="M4 4v4.5h4.5M12 8v4l3 2"/>'];
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[index%icons.length]}</svg>`;
  }
  function softwareProcessStepArt(index){
    const images=['process-discovery-3d.webp','process-architecture-3d.webp','process-deployment-3d.webp','process-support-3d.webp'];
    return `<img src="assets/software-saas/${images[index%images.length]}" alt="" loading="lazy">`;
  }
  function aiOcrIcon(index){
    const icons=['<path d="M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z"/><path d="M8 12h8m-4-4v8"/>','<path d="M4 6h11l5 5v7H4z"/><path d="M15 6v5h5M7 14h10m-10 3h7"/>','<circle cx="6" cy="6" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><path d="M8 6h5a3 3 0 0 1 3 3v1m-8 8h5a3 3 0 0 0 3-3v-1"/>'];
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[index%icons.length]}</svg>`;
  }
  function saasCarousel(items){
    const names=['saas-legal','saas-accounting','saas-medical','saas-dental','saas-rental','saas-training'];
    const links=['product-legal-management.html','product-accounting.html','product-medical-practice.html','product-dental-suite.html','product-vehicle-rental.html','product-formapilot.html'];
    return `<div class="saas-carousel swiper"><div class="swiper-wrapper">${items.map((item,i)=>`<a class="saas-card swiper-slide" href="${encodeURI(links[i])}"><figure><img src="assets/brand-home/${names[i]}-cutout.webp" alt="" loading="lazy"></figure><h3>${escape(item[lang==='en'?0:2])}</h3></a>`).join('')}</div><div class="saas-carousel-arrows"><button class="saas-prev" type="button" aria-label="Previous solutions">${arrowSvg('left')}</button><button class="saas-next" type="button" aria-label="Next solutions">${arrowSvg('right')}</button></div></div>`;
  }
  function cards(items) {
    return `<div class="capability-grid">${(items || []).map((item, i) => `<article class="capability" data-reveal><span class="cap-number">${String(i + 1).padStart(2, '0')}</span><span class="cap-orbit" aria-hidden="true"></span><h3>${escape(item[lang === 'en' ? 0 : 2])}</h3><p>${escape(item[lang === 'en' ? 1 : 3])}</p></article>`).join('')}</div>`;
  }
  const sectionScenes = { capabilities: 'network', industries: 'industry', process: 'layers', feature: 'cloud', architecture: 'secure', statement: 'orbit' };
  function sceneMark(scene) { return `<div class="scene-mark" aria-hidden="true" data-scene-mark="${escape(scene)}"><canvas class="scene-canvas"></canvas><i></i><b></b><span></span></div>`; }
  function renderSection(s, i) {
    const kind = s.kind;
    const section = document.createElement('section');
    section.className = `content-section theme-${s.theme || 'paper'} kind-${kind} ${i % 2 ? 'section-reverse' : ''}`;
    section.dataset.section = kind;
    section.dataset.scene = s.scene || sectionScenes[kind] || 'orbit';
    const top = `<div class="section-topline"><span>${escape(dual(s.eyebrow || s.k || 'AZNAVO SYSTEMS'))}</span><span>${String(i + 1).padStart(2, '0')} / ${String(pages[route].sections.length).padStart(2, '0')}</span></div>`;
    const heading = `<div class="section-heading"><h2>${escape(dual(s.h))}</h2>${s.p ? `<p>${escape(dual(s.p))}</p>` : ''}${s.link ? `<a class="text-link" href="${escape(s.link)}">${escape(dual(s.linkText))}<span>${arrowSvg('right')}</span></a>` : ''}</div>`;
    let body = '';
    if (kind === 'mission') body = `<div class="mission-layout"><div class="mission-title"><p class="mini-eyebrow">${escape(dual(s.eyebrow))}</p><h2>${escape(dual(s.h))}</h2></div><span class="mission-rule" aria-hidden="true"></span><p class="mission-copy">${escape(dual(s.p))}</p></div>`;
    else if (kind === 'statement') body = `<div class="statement-layout">${heading}${sceneMark(s.scene || 'orbit')}</div>`;
    else if (kind === 'capabilities' && route==='home') body = `<div class="home-section-heading"><p class="mini-eyebrow">${escape(dual(s.eyebrow))}</p><h2>${escape(dual(s.h))}</h2></div><div class="expertise-grid">${s.cards.map((card,j)=>`<article class="expertise-card"><span class="expertise-icon" aria-hidden="true"><img src="assets/brand-home/expertise-${['software-saas','cloud-infrastructure','cybersecurity','artificial-intelligence','ocr-automation','network-engineering'][j]}-3d.webp" alt="" loading="lazy">${expertiseIcon(j)}</span><h3>${escape(card[lang==='en'?0:2])}</h3><p>${escape(card[lang==='en'?1:3])}</p><ul class="expertise-features"><li>${escape(expertiseDetails[j].features[lang==='en'?0:1][0])}</li><li>${escape(expertiseDetails[j].features[lang==='en'?0:1][1])}</li></ul><a class="expertise-more" href="${['software-saas.html','cloud-ai.html','cybersecurity.html','ia-ocr.html','ia-ocr.html','solutions.html'][j]}">${escape(tx('expertiseLearnMore'))}<span class="visually-hidden"> ${escape(card[lang==='en'?0:2])}</span><span aria-hidden="true">${arrowSvg('right')}</span></a></article>`).join('')}</div>`;
    else if (kind === 'securecloud') body = `<div class="securecloud-section"><div class="securecloud-copy"><p class="mini-eyebrow">${escape(dual(s.eyebrow))}</p><h2>${escape(dual(s.h))}</h2><h3>${escape(dual(s.claim))}</h3><p>${escape(dual(s.p))}</p><div class="home-securecloud-actions"><a class="button button-light" href="securecloud.html">${escape(dual(s.linkText))}<span>${arrowSvg('right')}</span></a><a class="button button-primary home-securecloud-compare" href="securecloud.html#securecloud-comparison"><span>${lang==='en'?'Compare SecureCloud':'Comparer SecureCloud'}</span><span>${arrowSvg('right')}</span></a></div></div><div class="securecloud-object" aria-hidden="true"></div><ul class="securecloud-benefits">${s.benefits.map((b,j)=>`<li><span class="securecloud-benefit-icon">${expertiseIcon(j+6)}</span><strong>${escape(dual(b))}</strong><i class="securecloud-benefit-arrow" aria-hidden="true">${arrowSvg('right')}</i></li>`).join('')}</ul></div>`;
    else if (kind === 'saas') body = `<div class="home-section-heading home-heading-row"><div><p class="mini-eyebrow">${escape(dual(s.eyebrow))}</p><h2>${escape(dual(s.h))}</h2></div><a href="products.html" class="text-link">${escape(dual(s.linkText))}<span>${arrowSvg('right')}</span></a></div>${saasCarousel(s.cards)}`;
    else if (kind === 'ai-ocr') body = `<div class="ai-ocr-layout"><figure class="ai-ocr-image" aria-hidden="true"></figure><div class="ai-ocr-copy"><p class="mini-eyebrow">${escape(dual(s.eyebrow))}</p><h2>${escape(dual(s.h))}</h2><p>${escape(dual(s.p))}</p><ul>${s.checks.map((x,j)=>`<li><span class="ai-feature-icon" aria-hidden="true">${aiOcrIcon(j)}</span>${escape(dual(x))}</li>`).join('')}</ul></div></div>`;
    else if (kind === 'industries' && route==='home') body = `<div class="home-section-heading home-heading-row"><div><p class="mini-eyebrow">${escape(dual(s.eyebrow))}</p><h2>${escape(dual(s.h))}</h2></div><div class="industry-heading-actions"><a href="industries.html" class="text-link">${escape(dual(s.linkText))}<span>${arrowSvg('right')}</span></a><div class="industry-carousel-controls"><button class="industry-prev" type="button" aria-label="Previous industries">${arrowSvg('left')}</button><button class="industry-next" type="button" aria-label="Next industries">${arrowSvg('right')}</button></div></div></div><div class="industry-carousel swiper"><div class="swiper-wrapper">${s.cards.map((c,j)=>{const detail=industryDetails[j];return `<a class="industry-card swiper-slide" href="industries.html"><figure class="industry-image"><img src="assets/brand-home/industry-${['enterprise','legal','accounting','healthcare','training','logistics','mobility'][j]}.webp" alt="" loading="lazy"></figure><div class="industry-card-copy"><h3>${escape(c[lang==='en'?0:2])}</h3><p>${escape(detail.description[lang==='en'?0:1])}</p><ul class="industry-solutions">${detail.solutions[lang==='en'?0:1].map(solution=>`<li>${escape(solution)}</li>`).join('')}</ul><span class="industry-discover">${escape(tx('discoverIndustry'))}<i aria-hidden="true">${arrowSvg('right')}</i></span></div></a>`;}).join('')}</div></div>`;
    else if (kind === 'approach') body = `<div class="approach-panel"><p class="mini-eyebrow">${escape(dual(s.eyebrow))}</p><h2>${escape(dual(s.h))}</h2><div class="approach-timeline"><span class="approach-track" aria-hidden="true"><i></i></span>${s.cards.map((c,j)=>`<article class="approach-step"><span class="step-node"><span class="step-number">0${j+1}</span><span class="step-icon">${processStepIcon(j)}</span></span><h3>${escape(c[lang==='en'?0:2])}</h3><p>${escape(c[lang==='en'?1:3])}</p>${j<3?'<span class="approach-connector" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></span>':''}</article>`).join('')}</div></div>`;
    else if (kind === 'commitments') body = `<div class="commitments-panel"><p class="mini-eyebrow">${escape(dual(s.eyebrow))}</p><h2>${escape(dual(s.h))}</h2><div class="commitment-grid">${s.cards.map((c,j)=>`<article class="commitment-item"><span class="commitment-icon"><img src="assets/brand-home/commitment-${['data-protection','software-quality','continuous-innovation','scalability'][j]}.webp" alt="" loading="lazy">${expertiseIcon(j+1)}</span><div><h3>${escape(c[lang==='en'?0:2])}</h3><p>${escape(c[lang==='en'?1:3])}</p></div></article>`).join('')}</div></div>`;
    else if (['capabilities', 'industries', 'process'].includes(kind)) body = `${heading}${cards(s.cards)}`;
    else if (kind === 'feature') { const featureImage = s.image || (route === 'home' ? 'network' : route === 'cybersecurity' ? 'contact' : route); body = `<div class="feature-layout">${heading}<figure class="section-image" data-depth><img src="assets/brand-v5/${featureImage}.webp" alt="${escape(dual(s.alt || pages[route].eyebrow))}" loading="lazy"><figcaption>${escape(dual(s.caption || s.eyebrow || 'AZNAVO Systems'))}</figcaption></figure></div>`; }
    else if (kind === 'products') body = `${heading}${productCards(s.all ? undefined : s.limit)}`;
    else if (kind === 'cta') body = `<div class="cta-layout">${heading}${s.link ? `<a class="button button-primary" href="${escape(s.link)}">${escape(dual(s.linkText))}<span>↗</span></a>` : ''}</div>`;
    else body = `${heading}${sceneMark(s.scene || 'orbit')}`;
    const homeArt = isHome && kind === 'securecloud' ? '<div class="securecloud-banner-art" aria-hidden="true"></div>' : isHome && kind === 'ai-ocr' ? '<div class="ai-ocr-art" aria-hidden="true"></div>' : '';
    section.innerHTML = `${top}${homeArt}<div class="section-body">${body}</div>`;
    return section;
  }
  function renderProductContent(){
    const entry=product;
    const bullets=items=>`<ul class="product-detail-list">${items.map(text=>`<li><span aria-hidden="true">${checkSvg}</span>${escape(text)}</li>`).join('')}</ul>`;
    const sectors=entry.sectors[lang==='en'?0:1].split(/, | and | et /).map(x=>x.trim()).filter(Boolean);
    const layout=entry.layout||'balanced',detailImage=entry.catalogImage||'assets/brand-home/expertise-software-saas-3d.webp';
    $('#page-content').innerHTML=`<section class="product-detail content-section theme-paper product-layout-${escape(layout)}" id="product-overview" style="--product-accent:${escape(entry.accent||'#087cf0')}"><div class="section-body"><p class="mini-eyebrow">${tx('productOverview')}</p><div class="product-detail-intro"><div class="product-detail-copy"><h2>${escape(dual(entry.catalogName||[entry.name,entry.name]))}</h2><p>${escape(dual(entry.description))}</p></div><figure class="product-detail-art" aria-hidden="true"><span class="product-detail-art-glow"></span><img src="${escape(detailImage)}" alt="" loading="lazy" decoding="async"><span class="product-detail-art-orbit"></span></figure></div><div class="product-detail-grid"><article class="product-detail-panel product-features-panel"><p class="mini-eyebrow">${tx('productFeatures')}</p>${bullets(entry.features[lang==='en'?0:1])}</article><article class="product-detail-panel product-benefits-panel"><p class="mini-eyebrow">${tx('productBenefits')}</p>${bullets(entry.benefits[lang==='en'?0:1])}</article></div><div class="product-sector-panel"><p class="mini-eyebrow">${tx('productSectors')}</p><div class="product-sector-tags">${sectors.map(x=>`<span>${escape(x)}</span>`).join('')}</div></div><div class="product-tech-panel"><p class="mini-eyebrow">${tx('productTechnology')}</p><p>${tx('productTechnologyNote')}</p></div><div class="product-detail-cta"><p>${tx('requestDemoIntro')}</p><a class="button button-primary" href="contact.html?product=${encodeURIComponent(entry.name)}&demo=1">${tx('requestProductDemo')} ${arrowSvg('right')}</a><a class="button button-outline" href="contact.html?product=${encodeURIComponent(entry.name)}">${tx('contactProductTeam')} ${arrowSvg('right')}</a></div></div></section>`;
  }
  function renderSolutionsContent(){
    const content=window.SOLUTIONS_CONTENT,langIndex=lang==='en'?0:1,capabilityImages=['software-saas','cloud-infrastructure','cybersecurity','artificial-intelligence','ocr-automation','network-engineering'];
    const cards=content.expertise.cards.map((card,index)=>`<a class="solutions-capability-card" href="${escape(card.href)}" id="${escape(card.id==='network'?'solution-network':card.id)}" aria-label="${escape(card.title[langIndex])} — ${escape(lang==='en'?'Discover solution':'Découvrir la solution')}"><span class="solutions-capability-art"><img src="assets/brand-home/expertise-${capabilityImages[index]}-3d.webp" alt="" ${index<3?'fetchpriority="high"':''}></span><span class="solutions-capability-copy"><strong>${escape(card.title[langIndex])}</strong><span>${escape(card.description[langIndex])}</span></span><span class="solutions-card-arrow" aria-hidden="true">${arrowSvg('right')}</span></a>`).join('');
    const sectors=content.sectors.cards.map(card=>`<a class="solutions-sector-card swiper-slide" href="${escape(card.href)}"><figure><img src="assets/brand-home/industry-${escape(card.image)}.webp" alt="" loading="lazy"><span class="sector-photo-shade"></span></figure><div class="solutions-sector-copy"><h3>${escape(card.name[langIndex])}</h3><p>${escape(card.description[langIndex])}</p><span>${escape(card.offers[0][langIndex])}</span><i aria-hidden="true">${arrowSvg('right')}</i></div></a>`).join('');
    const processIcons=[`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="21" cy="21" r="12"/><path d="m30 30 10 10"/><path d="M16 21h10M21 16v10" opacity=".45"/></svg>`,`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="m24 7 17 9-17 9-17-9 17-9Z"/><path d="m7 24 17 9 17-9M7 32l17 9 17-9"/></svg>`,`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7h10l1.4 4.1 3.6 1.5 4-1.8 5 8.6-3.2 3.1v4l3.2 3.2-5 8.6-4-1.8-3.6 1.5L29 42H19l-1.4-4.1-3.6-1.5-4 1.8-5-8.6 3.2-3.2v-4L5 19.2l5-8.6 4 1.8 3.6-1.5L19 7Z"/><circle cx="24" cy="24" r="6"/></svg>`,`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 25v-4a16 16 0 0 1 32 0v4"/><rect x="6" y="23" width="8" height="13" rx="3"/><rect x="34" y="23" width="8" height="13" rx="3"/><path d="M38 36c-2 4-6 6-12 6h-3"/><rect x="18" y="39" width="7" height="4" rx="2"/></svg>`];
    const steps=content.process.steps.map((step,index)=>`<article class="solutions-process-step"><span class="solutions-process-node"><span>0${index+1}</span>${processIcons[index]}</span><h3>${escape(step.title[langIndex])}</h3><p>${escape(step.description[langIndex])}</p>${index<3?`<span class="solutions-process-connector" aria-hidden="true">${arrowSvg('right')}</span>`:''}</article>`).join('');
    const benefits=content.value.benefits.map(item=>`<li class="solutions-value-benefit"><span aria-hidden="true">${checkSvg}</span>${escape(item[langIndex])}</li>`).join('');
    $('#page-content').innerHTML=`
      <section class="solutions-intro" id="solutions-intro"><div class="solutions-intro-inner"><h2>${escape(content.intro.title[langIndex])}</h2><span class="solutions-intro-rule" aria-hidden="true"></span><p>${escape(content.intro.description[langIndex])}</p></div></section>
      <section class="solutions-offer" id="solutions-grid"><div class="solutions-wrap"><div class="solutions-section-heading"><div><p class="mini-eyebrow">${escape(content.expertise.eyebrow[langIndex])}</p><h2>${escape(content.expertise.title[langIndex])}</h2></div><a href="products.html" class="solutions-heading-link">${escape(content.expertise.all[langIndex])}${arrowSvg('right')}</a></div><div class="solutions-capability-grid">${cards}</div></div></section>
      <section class="solutions-approach-band" id="approach"><div class="solutions-approach-inner"><figure class="solutions-globe-art" aria-hidden="true"><img src="assets/solutions/solutions-network-globe.webp" alt="" loading="lazy"><canvas data-network-globe></canvas><span class="solutions-globe-orbit solutions-globe-orbit-one"></span><span class="solutions-globe-orbit solutions-globe-orbit-two"></span></figure><div class="solutions-approach-copy"><p class="mini-eyebrow">${escape(content.approach.eyebrow[langIndex])}</p><h2>${escape(content.approach.title[langIndex])}</h2><p>${escape(content.approach.description[langIndex])}</p><ul>${content.approach.benefits.map((item,index)=>`<li><img src="assets/brand-home/${['expertise-software-saas-3d','expertise-cloud-infrastructure-3d','expertise-network-engineering-3d'][index]}.webp" alt="" loading="lazy"><strong>${escape(item[langIndex])}</strong></li>`).join('')}</ul></div></div></section>
      <section class="solutions-sectors" id="sectors"><div class="solutions-wrap"><div class="solutions-section-heading"><div><p class="mini-eyebrow">${escape(content.sectors.eyebrow[langIndex])}</p><h2>${escape(content.sectors.title[langIndex])}</h2></div><a href="industries.html" class="solutions-heading-link">${escape(content.sectors.link[langIndex])}${arrowSvg('right')}</a></div><div class="solutions-sector-carousel swiper"><div class="swiper-wrapper">${sectors}</div><div class="solutions-sector-controls"><button class="solutions-sector-prev" type="button" aria-label="Previous sectors">${arrowSvg('left')}</button><button class="solutions-sector-next" type="button" aria-label="Next sectors">${arrowSvg('right')}</button></div></div></div></section>
      <section class="solutions-process" id="process"><div class="solutions-wrap"><p class="mini-eyebrow">${escape(content.process.eyebrow[langIndex])}</p><h2>${escape(content.process.title[langIndex])}</h2><div class="solutions-process-track"><span class="solutions-process-line"><i></i></span>${steps}</div></div></section>
      <section class="solutions-value" id="value"><div class="solutions-value-backdrop" aria-hidden="true"></div><div class="solutions-value-inner"><div class="solutions-value-copy"><p class="mini-eyebrow">${escape(content.value.eyebrow[langIndex])}</p><h2>${escape(content.value.title[langIndex])}</h2><p>${escape(content.value.description[langIndex])}</p></div><figure class="solutions-value-art" aria-hidden="true"><img src="assets/solutions/solutions-value-cubes.webp" alt="" loading="lazy"><span></span></figure><ul class="solutions-value-list">${benefits}</ul></div></section>
      <section class="solutions-contact-band" id="solutions-contact-band"><div class="solutions-contact-wave" aria-hidden="true"></div><div class="solutions-contact-inner"><div><h2>${escape(content.cta.title[langIndex])}</h2><p>${escape(content.cta.description[langIndex])}</p></div><div class="solutions-contact-actions"><a class="button button-light" href="contact.html?demo=1">${escape(content.cta.demo[langIndex])}${arrowSvg('right')}</a><a class="button button-outline" href="contact.html">${escape(content.cta.contact[langIndex])}${arrowSvg('right')}</a></div></div></section>`;
  }
  function renderSoftwareSaasContent(){
    const content=window.SOFTWARE_SAAS_CONTENT,li=lang==='en'?0:1;
    const benefits=content.benefits.cards.map((item,index)=>`<article class="software-benefit-card software-glass-card software-reveal"><img src="assets/brand-home/${item.image}.webp" alt="" loading="lazy"><h3>${escape(dual(item.title))}</h3><p>${escape(dual(item.copy))}</p></article>`).join('');
    const categories=content.portfolio.categories.map((item,index)=>`<article class="software-category software-reveal"><img src="assets/brand-home/${item.image}.webp" alt="" loading="lazy"><div><h3>${escape(dual(item.title))}</h3><p>${escape(dual(item.copy))}</p></div></article>`).join('');
    const capabilities=content.capabilities.cards.map((item,index)=>`<article class="software-capability software-glass-card software-reveal" style="--card-index:${index}"><figure class="software-capability-art software-capability-art--desktop"><img src="assets/brand-home/${item.image}.webp" alt="" width="58" height="58" loading="lazy" decoding="async"></figure><div class="software-capability-mobile-art" aria-hidden="true"><img src="assets/software-saas/mobile-capabilities/${item.image}-320.webp" alt="" width="320" height="320" loading="lazy" decoding="async"></div><div class="software-capability-copy"><h3>${escape(dual(item.title))}</h3><p>${escape(dual(item.copy))}</p></div><span class="software-capability-index">${String(index+1).padStart(2,'0')}</span></article>`).join('');
    const appCards=demos.map((entry,index)=>{
      const src=content.productImages[entry[1]]||'assets/brand-home/expertise-software-saas-3d.webp';
      const name=content.productNames[entry[1]]||[entry[0],entry[0]];
      const description=entry[lang==='en'?2:3];
      const feature=productDetails[index]?.features?.[li]?.[0]||'';
      const demoHref=`contact.html?product=${encodeURIComponent(entry[0])}&demo=1`;
      return `<article class="software-app-card swiper-slide software-glass-card"><figure><img src="${src}" alt="" loading="lazy"><span>AZ / ${String(index+1).padStart(2,'0')}</span></figure><div class="software-app-copy"><p class="software-app-type">${escape(feature)}</p><h3>${escape(dual(name))}</h3><p>${escape(description)}</p><div class="software-app-actions"><a href="product-${encodeURIComponent(entry[1])}.html">${escape(dual(content.apps.discover))}${arrowSvg('right')}</a><a href="${demoHref}">${escape(dual(content.apps.demo))}</a></div></div></article>`;
    }).join('');
    const sectors=content.sectors.cards.map(item=>`<article class="software-sector-card swiper-slide"><figure><img src="assets/brand-home/${item.image}.webp" alt="" loading="lazy"></figure><div><h3>${escape(dual(item.title))}</h3><p>${escape(dual(item.copy))}</p><a href="industries.html">${escape(dual(content.apps.discover))}${arrowSvg('right')}</a></div></article>`).join('');
    const steps=content.process.steps.map((item,index)=>`<article class="software-process-step software-reveal"><span class="software-process-node"><b>0${index+1}</b>${softwareProcessStepArt(index)}</span><h3>${escape(dual(item.title))}</h3><p>${escape(dual(item.copy))}</p>${index<3?`<span class="software-process-connector" aria-hidden="true">${arrowSvg('right')}</span>`:''}</article>`).join('');
    $('#page-content').innerHTML=`
      <section class="software-intro" id="software-overview"><div class="software-wrap software-intro-inner"><h2 class="software-reveal">${escape(dual(content.intro.title))}</h2><span class="software-intro-rule" aria-hidden="true"></span><p class="software-reveal">${escape(dual(content.intro.copy))}</p></div></section>
      <section class="software-benefits" aria-labelledby="software-benefits-title"><div class="software-wrap"><div class="software-section-heading software-reveal"><p class="mini-eyebrow">${escape(dual(content.benefits.eyebrow))}</p><h2 id="software-benefits-title">${escape(dual(content.benefits.title))}</h2></div><div class="software-benefit-grid">${benefits}</div></div></section>
      <section class="software-portfolio-scene" id="software-categories"><div class="software-portfolio-art" aria-hidden="true"><img src="assets/solutions/solutions-value-cubes.webp" alt="" loading="lazy"><span class="software-platform-ring"></span><span class="software-platform-ring software-platform-ring--inner"></span></div><div class="software-wrap software-portfolio-inner"><div class="software-portfolio-copy software-reveal"><p class="mini-eyebrow">${escape(dual(content.portfolio.eyebrow))}</p><h2>${escape(dual(content.portfolio.title))}</h2><div class="software-category-grid">${categories}</div></div></div></section>
      <section class="software-capabilities" id="software-capabilities"><div class="software-wrap"><div class="software-section-heading software-reveal"><p class="mini-eyebrow">${escape(dual(content.capabilities.eyebrow))}</p><h2>${escape(dual(content.capabilities.title))}</h2></div><div class="software-capability-grid">${capabilities}</div></div></section>
      <section class="software-apps" id="software-apps"><div class="software-wrap"><div class="software-apps-heading software-reveal"><div><p class="mini-eyebrow">${escape(dual(content.apps.eyebrow))}</p><h2>${escape(dual(content.apps.title))}</h2><p>${escape(dual(content.apps.copy))}</p></div><div class="software-carousel-controls"><button class="software-app-prev" type="button" aria-label="${escape(lang==='en'?'Previous applications':'Applications précédentes')}">${arrowSvg('left')}</button><button class="software-app-next" type="button" aria-label="${escape(lang==='en'?'Next applications':'Applications suivantes')}">${arrowSvg('right')}</button></div></div><div class="software-app-carousel swiper"><div class="swiper-wrapper">${appCards}</div><div class="software-app-pagination"></div></div></div></section>
      <section class="software-sectors" id="software-sectors"><div class="software-wrap"><div class="software-apps-heading software-reveal"><div><p class="mini-eyebrow">${escape(dual(content.sectors.eyebrow))}</p><h2>${escape(dual(content.sectors.title))}</h2></div><div class="software-carousel-controls"><button class="software-sector-prev" type="button" aria-label="${escape(lang==='en'?'Previous industries':'Secteurs précédents')}">${arrowSvg('left')}</button><button class="software-sector-next" type="button" aria-label="${escape(lang==='en'?'Next industries':'Secteurs suivants')}">${arrowSvg('right')}</button></div></div><div class="software-sector-carousel swiper"><div class="swiper-wrapper">${sectors}</div></div></div></section>
      <section class="software-process" id="software-process"><div class="software-wrap"><div class="software-section-heading software-reveal"><p class="mini-eyebrow">${escape(dual(content.process.eyebrow))}</p><h2>${escape(dual(content.process.title))}</h2></div><div class="software-process-track"><span class="software-process-line" aria-hidden="true"><i></i></span>${steps}</div></div></section>
      <section class="software-contact-band" id="software-contact"><div class="software-contact-wave" aria-hidden="true"></div><div class="software-wrap software-contact-inner"><div class="software-reveal"><p class="mini-eyebrow">${escape(dual(content.cta.eyebrow))}</p><h2>${escape(dual(content.cta.title))}</h2></div><div class="software-contact-actions software-reveal"><a class="button button-light" href="contact.html?product=Software%20%26%20SaaS">${escape(dual(content.cta.discuss))}${arrowSvg('right')}</a><a class="button button-outline" href="contact.html?product=Software%20%26%20SaaS&demo=1">${escape(dual(content.cta.demo))}${arrowSvg('right')}</a></div></div></section>`;
  }
  const industryGlyphs=['<path d="M4 20V7l8-4 8 4v13M8 20v-6h8v6M8 9h.01M16 9h.01"/>','<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>','<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5m-18 4 9 5 9-5"/>','<path d="M7 11a5 5 0 0 1 10 0v2a5 5 0 0 1-10 0v-2Zm-4 2v-2a9 9 0 0 1 18 0v2m-18 0v3h4m14-3v3h-4"/>','<path d="M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6"/>','<path d="M3 7h18v13H3zM7 4v6m10-6v6M8 14h8m-8 3h5"/>'];
  const secureGlyphs=['<path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M12 14v3"/>','<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.6-6 6-6 2 0 3.7.8 4.8 2.2M17 11l2 2 3-4"/>','<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>','<circle cx="12" cy="4" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 6v5M5 17v-2h14v2"/>','<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 1v4m6-4v4M9 19v4m6-4v4M1 9h4m14 0h4M1 15h4m14 0h4"/><path d="M10 13h1.5l1-2 1 4 1-2H16"/>','<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 12h6m-6 3h6"/><path d="m4 10-2 2 2 2"/>'];
  function renderIndustriesPage(){
    const features=[['industryAdv1','industryAdv1Body'],['industryAdv2','industryAdv2Body'],['industryAdv3','industryAdv3Body'],['industryAdv4','industryAdv4Body']];
    const securePoints=lang==='en'?['Advanced encryption','Data confidentiality','Secure collaboration','Multi-site organizations','Artificial intelligence','Document OCR']:['Chiffrement avancé','Confidentialité des données','Collaboration sécurisée','Organisations multisites','Intelligence artificielle','OCR documentaire'];
    const categories=['business','business','professional','professional','finance','health','education','industry','finance','industry','mobility','mobility','mobility','health','professional','technology'];
    const cards=industryCatalog.map((item,index)=>{const image=item.image.startsWith('assets/')?item.image:item.image.includes('/')?`assets/${item.image}`:`assets/brand-home/${item.image}.webp`;const solutions=dual(item.solutions);const searchable=[dual(item.title),dual(item.description),...solutions].join(' ').toLowerCase();return `<a class="industry-page-card" data-reveal data-industry-category="${categories[index]}" data-search="${escape(searchable)}" href="industries.html?sector=${encodeURIComponent(item.slug)}&lang=${lang}#sector-details"><figure><img src="${image}" alt="" loading="lazy"><span class="industry-page-glyph" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${industryGlyphs[index%industryGlyphs.length]}</svg></span></figure><div class="industry-page-card-copy"><h3>${escape(dual(item.title))}</h3><p>${escape(dual(item.description))}</p><ul>${solutions.map(value=>`<li>${escape(value)}</li>`).join('')}</ul><span class="industry-page-discover">${escape(tx('industryDiscover'))}<i>${arrowSvg('right')}</i></span></div></a>`;}).join('');
    const selectedSector=new URLSearchParams(location.search).get('sector');const selected=industryCatalog.find(item=>item.slug===selectedSector);
    const detail=selected?`<section class="industry-detail-panel" id="sector-details"><div><p class="mini-eyebrow">${escape(tx('industryNeeds'))}</p><h2>${escape(dual(selected.title))}</h2><p>${escape(dual(selected.description))}</p></div><div><p class="mini-eyebrow">${escape(tx('industrySolutions'))}</p><ul>${dual(selected.solutions).map(value=>`<li>${escape(value)}</li>`).join('')}</ul><a class="button button-primary" href="contact.html?sector=${encodeURIComponent(selected.slug)}">${escape(tx('industryDiscuss'))}${arrowSvg('right')}</a></div></section>`:'';
    const benefitHtml=features.map((entry,index)=>`<article class="industry-benefit" data-reveal><span class="industry-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${industryGlyphs[index]}</svg></span><div><h3>${escape(tx(entry[0]))}</h3><p>${escape(tx(entry[1]))}</p></div></article>`).join('');
    $('#page-content').innerHTML=`<section class="industry-secure-feature" id="industry-securecloud"><div class="industry-secure-art" aria-hidden="true"></div><div class="industry-secure-copy"><a class="industry-secure-brand" href="securecloud.html"><span class="industry-secure-mark">☁</span><strong>AZNAVO SecureCloud</strong></a><span class="industry-flagship">${escape(tx('industryFlagship'))}</span><h2>${escape(tx('industrySecureTitle'))}</h2><p>${escape(tx('industrySecureBody'))}</p></div><div class="industry-secure-points">${securePoints.map((point,index)=>`<div data-reveal><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${secureGlyphs[index]}</svg></span>${escape(point)}</div>`).join('')}</div><div class="industry-secure-actions"><a class="button button-primary" href="securecloud.html">${escape(tx('industrySecure'))}${arrowSvg('right')}</a><a class="button button-glass" href="contact.html?product=SecureCloud&demo=1">${escape(tx('industryRequest'))}${arrowSvg('right')}</a></div></section><section class="industry-benefits" aria-label="${escape(tx('industryAdvantages'))}">${benefitHtml}</section><section class="industry-catalog" id="industry-catalog"><header class="industry-catalog-heading"><div><p class="mini-eyebrow">${escape(tx('industryCatalogEyebrow'))}</p><h2>${escape(tx('industryCatalogTitle'))}</h2></div><label class="industry-search"><span class="industry-search-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.3 4.3"/></svg></span><input type="search" class="industry-search-input" placeholder="${escape(tx('industrySearch'))}" aria-label="${escape(tx('industrySearch'))}"><button type="button" class="industry-search-clear" aria-label="${escape(tx('industrySearchClear'))}" hidden>×</button></label></header><div class="industry-filter-list" role="group" aria-label="${escape(tx('industryFilter'))}">${tx('industryFilters').map((label,index)=>`<button class="industry-filter${index===0?' is-active':''}" type="button" data-category="${['all','business','professional','finance','health','education','industry','mobility','technology'][index]}" aria-pressed="${index===0}">${escape(label)}<b>${index===0?industryCatalog.length:industryCatalog.filter((_,itemIndex)=>categories[itemIndex]===['all','business','professional','finance','health','education','industry','mobility','technology'][index]).length}</b></button>`).join('')}</div><p class="industry-result-count" aria-live="polite">${industryCatalog.length} ${lang==='en'?'industries':'secteurs'}</p><div class="industry-page-grid">${cards}</div><p class="industry-no-results" hidden>${escape(tx('industryNoResults'))}</p></section>${detail}<section class="industry-contact-band"><div><p class="mini-eyebrow">${escape(tx('industryCtaEyebrow'))}</p><h2>${escape(tx('industryCtaTitle'))}</h2></div><div class="industry-contact-actions"><a class="button button-light" href="contact.html">${escape(tx('industryDiscuss'))}${arrowSvg('right')}</a><a class="button button-outline" href="contact.html?demo=1">${escape(tx('industryRequest'))}${arrowSvg('right')}</a></div></section>`;
    initIndustriesPageInteractions();
  }
  function initIndustriesPageInteractions(){
    $('.site-footer .footer-cta-band')?.remove();
    const input=$('.industry-search-input'),clear=$('.industry-search-clear'),count=$('.industry-result-count'),empty=$('.industry-no-results'),filterButtons=$$('.industry-filter'),cardsEls=$$('.industry-page-card');let selectedCategory='all';const normalize=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    const applyFilters=animate=>{let visible=0;const query=normalize(input.value);cardsEls.forEach(card=>{const show=(selectedCategory==='all'||card.dataset.industryCategory===selectedCategory)&&(!query||normalize(card.dataset.search).includes(query));card.hidden=!show;if(show)visible++;});count.textContent=`${visible} ${lang==='en'?'industries':'secteurs'}`;clear.hidden=!input.value;empty.hidden=visible>0;if(animate&&window.gsap&&!reducedMotion)window.gsap.fromTo(cardsEls.filter(card=>!card.hidden),{opacity:0,y:15},{opacity:1,y:0,duration:.34,stagger:.025,ease:'power2.out',overwrite:true});};
    input.addEventListener('input',()=>applyFilters(true));clear.addEventListener('click',()=>{input.value='';applyFilters(true);input.focus();});filterButtons.forEach(button=>button.addEventListener('click',()=>{selectedCategory=button.dataset.category;filterButtons.forEach(item=>{const active=item===button;item.classList.toggle('is-active',active);item.setAttribute('aria-pressed',String(active));});applyFilters(true);}));
    if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reducedMotion)cardsEls.forEach(card=>{card.addEventListener('pointermove',event=>{const rect=card.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;card.style.setProperty('--spot-x',`${x}px`);card.style.setProperty('--spot-y',`${y}px`);card.style.setProperty('--tilt-x',`${-(y/rect.height-.5)*2.2}deg`);card.style.setProperty('--tilt-y',`${(x/rect.width-.5)*2.8}deg`);},{passive:true});card.addEventListener('pointerleave',()=>{card.style.setProperty('--spot-x','50%');card.style.setProperty('--spot-y','50%');card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');},{passive:true});});
  }
  const cyberGlyphs=[
    '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    '<path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M12 14v3"/>',
    '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.4 2.7-6 6-6 1.3 0 2.6.4 3.6 1.2M15 8h6m-3-3v6"/>',
    '<path d="M3 12a9 9 0 0 1 18 0v5a3 3 0 0 1-3 3h-2v-7h5M3 13h5v7H6a3 3 0 0 1-3-3z"/>',
    '<path d="m12 2 8 4v6c0 5-3.4 8-8 10-4.6-2-8-5-8-10V6z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1m0-14.2L17 7M7 17l-2.1 2.1"/>'
  ];
  const secureFeatureGlyphs=[
    '<path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M12 14v3"/>',
    '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.6-6 6-6 2 0 3.7.8 4.8 2.2M17 11l2 2 3-4"/>',
    '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    '<circle cx="12" cy="4" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 6v5M5 17v-2h14v2"/>',
    '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 1v4m6-4v4M9 19v4m6-4v4M1 9h4m14 0h4M1 15h4m14 0h4"/><path d="M10 13h1.5l1-2 1 4 1-2H16"/>',
    '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 12h6m-6 3h6"/><path d="m4 10-2 2 2 2"/>'
  ];
  const cyberExpertiseGlyphs=[
    '<path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M12 14v3"/>',
    '<path d="m12 2 8 4v6c0 5-3.4 8-8 10-4.6-2-8-5-8-10V6z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.6-6 6-6 2.2 0 4.1 1.1 5.2 2.8M17 11l2 2 3-4"/>',
    '<path d="M7 18h11a4 4 0 0 0 .3-8 6.5 6.5 0 0 0-12.2-1.2A4.7 4.7 0 0 0 7 18Z"/><path d="m12 11 4 2v3c0 2-1.7 3.2-4 4-2.3-.8-4-2-4-4v-3z"/>',
    '<path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5m0 3v.1"/>',
    '<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2 21c0-4 2.3-7 6-7s6 3 6 7M13 15c4-1 8 1.5 8 6"/>'
  ];
  const cyberCommitmentGlyphs=[
    '<path d="m12 2 8 4v6c0 5-3.4 8-8 10-4.6-2-8-5-8-10V6z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1m0-14.2L17 7M7 17l-2.1 2.1"/>',
    '<path d="M3 19h18M5 16l4-5 4 2 6-8"/><path d="M15 5h4v4"/>',
    '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 20c0-3.4 2.6-6 6.5-6s6.5 2.6 6.5 6M14 15c3.8-.8 7.5 1.4 7.5 5"/>'
  ];
  function renderCybersecurityPage(){
    const c=window.CYBERSECURITY_CONTENT?.[lang]; if(!c)return;
    const securePoints=c.securePoints.map((label,i)=>`<li data-reveal><span class="cyber-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${secureFeatureGlyphs[i]}</svg></span>${escape(label)}</li>`).join('');
    const cards=c.expertise.map((item,i)=>`<article class="cyber-expertise-card" data-reveal><div class="cyber-expertise-image cyber-atlas-${i+1}" role="img" aria-label="${escape(item[0])}"></div><div class="cyber-expertise-copy"><div class="cyber-expertise-title"><span class="cyber-expertise-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${cyberExpertiseGlyphs[i]}</svg></span><h3>${escape(item[0])}</h3></div><p>${escape(item[1])}</p><a class="cyber-card-link" href="${item[2]==='CyberTwin'?'product-cybertwin.html':'securecloud.html'}" aria-label="${escape(lang==='en'?'Explore the solution':'Découvrir la solution')} — ${escape(item[0])}"><span>${escape(lang==='en'?'Explore the solution':'Découvrir la solution')}</span><i aria-hidden="true">${arrowSvg('right')}</i></a></div></article>`).join('');
    const commitments=c.commitments.map((item,i)=>`<article class="cyber-commitment" data-reveal><span class="cyber-commitment-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${cyberCommitmentGlyphs[i]}</svg></span><div><h3>${escape(item[0])}</h3><p>${escape(item[1])}</p></div></article>`).join('');
    const twinPoints=c.twinPoints.map((point,i)=>`<li data-reveal><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg></span>${escape(point)}</li>`).join('');
    $('#page-content').innerHTML=`<section class="cyber-secure-feature" id="cyber-securecloud"><div class="cyber-secure-copy" data-reveal><a class="cyber-product-name" href="securecloud.html"><span class="cyber-product-cloud" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 18h11a4 4 0 0 0 .3-8 6.5 6.5 0 0 0-12.2-1.2A4.7 4.7 0 0 0 7 18Z"/></svg></span><strong>AZNAVO SecureCloud</strong></a><span class="cyber-flagship">${escape(c.flagship)}</span><h2>${escape(c.secureTitle)}</h2><p>${escape(c.secureBody)}</p><div class="cyber-secure-actions"><a class="button button-primary" href="securecloud.html">${escape(c.discover)}${arrowSvg('right')}</a><a class="button button-light" href="contact.html?product=SecureCloud&demo=1">${escape(c.demo)}${arrowSvg('right')}</a></div><a class="cyber-security-link" href="securecloud.html#securecloud-security">${escape(c.securityLink)}<span aria-hidden="true">${arrowSvg('right')}</span></a></div><div class="cyber-secure-art" role="img" aria-label="AZNAVO SecureCloud, holographic secure cloud"><img class="cyber-secure-logo" src="assets/brand-home/aznavo-logo.png" alt="" aria-hidden="true"><span class="cyber-secure-lock" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M12 14v3"/></svg></span><span class="cyber-art-orbit"><i></i></span></div><ul class="cyber-secure-points">${securePoints}</ul></section><section class="cyber-expertise-section" id="cyber-expertise"><header class="cyber-section-heading" data-reveal><p class="mini-eyebrow">${escape(c.expertiseEyebrow)}</p><h2>${escape(c.expertiseTitle)}</h2><p>${escape(c.expertiseIntro)}</p></header><div class="cyber-expertise-grid">${cards}</div></section><section class="cyber-twin-panel"><div class="cyber-twin-copy" data-reveal><p class="mini-eyebrow">${escape(c.twinEyebrow)}</p><h2>CyberTwin</h2><p>${escape(c.twinBody)}</p><a class="button button-light" href="product-cybertwin.html">${escape(c.twinLink)}${arrowSvg('right')}</a></div><div class="cyber-twin-art" role="img" aria-label="CyberTwin — cube holographique de cybersécurité"><span class="cyber-twin-orbit cyber-twin-orbit-one"></span><span class="cyber-twin-orbit cyber-twin-orbit-two"></span></div><ul class="cyber-twin-points">${twinPoints}</ul></section><section class="cyber-commitments"><div class="cyber-commitments-inner">${commitments}</div></section><section class="cyber-contact-band"><div class="cyber-contact-wave" aria-hidden="true"></div><div class="cyber-contact-inner"><h2 data-reveal>${escape(c.ctaTitle)}</h2><div class="cyber-contact-actions" data-reveal><a class="button button-light" href="contact.html?product=Cybersecurity">${escape(c.discuss)}${arrowSvg('right')}</a><a class="button button-outline" href="contact.html?product=Cybersecurity&demo=1">${escape(c.ctaDemo)}${arrowSvg('right')}</a></div></div></section>`;
    initCybersecurityInteractions();
  }
  function initCybersecurityInteractions(){
    $('.site-footer .footer-cta-band')?.remove();
    if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reducedMotion)$$('.cyber-expertise-card').forEach(card=>card.addEventListener('pointermove',event=>{const r=card.getBoundingClientRect();card.style.setProperty('--spot-x',`${event.clientX-r.left}px`);card.style.setProperty('--spot-y',`${event.clientY-r.top}px`);card.style.setProperty('--tilt-x',`${-(event.clientY-r.top)/r.height*2.2}deg`);card.style.setProperty('--tilt-y',`${(event.clientX-r.left)/r.width*2.8}deg`);},{passive:true}));
  }
  const cloudGlyphs=[
    '<path d="M7 18h10.5a4.5 4.5 0 0 0 .4-9A6 6 0 0 0 6 8a4.5 4.5 0 0 0 1 10Z"/>',
    '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 2v5m6-5v5M9 17v5m6-5v5M2 9h5m10 0h5M2 15h5m10 0h5"/>',
    '<path d="M5 3h9l5 5v13H5z"/><path d="M14 3v6h5M8 13h8m-8 3h8"/>',
    '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h5a4 4 0 0 1 4 4v4a4 4 0 0 0 3 4"/><path d="m13 10 3 3 3-3"/>',
    '<path d="m12 2 8 4v6c0 5-3.4 8-8 10-4.6-2-8-5-8-10V6z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    '<path d="m3 8 9-5 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5m-18 4 9 5 9-5"/>'
  ];
  function renderCloudAiPage(){
    const c=window.CLOUD_AI_CONTENT?.[lang];if(!c)return;
    const securePoints=c.securePoints.map((label,i)=>`<li data-reveal><span class="cloud-ai-point-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${secureFeatureGlyphs[i]}</svg></span><strong>${escape(label)}</strong></li>`).join('');
    const aiPoints=c.aiPoints.map((label,i)=>`<li data-reveal><span>${checkSvg}</span>${escape(label)}</li>`).join('');
    const cards=c.cards.map((item,i)=>`<a class="cloud-ai-card" data-reveal href="${escape(item[3])}" aria-label="${escape(item[4])}: ${escape(item[0])}"><figure><img src="assets/${escape(item[2])}" alt="" loading="lazy" decoding="async"><span class="cloud-ai-card-number">0${i+1}</span></figure><div class="cloud-ai-card-copy"><span class="cloud-ai-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${cloudGlyphs[i]}</svg></span><h3>${escape(item[0])}</h3><p>${escape(item[1])}</p><span class="cloud-ai-card-link">${escape(item[4])}<i>${arrowSvg('right')}</i></span></div></a>`).join('');
    const benefits=c.benefits.map((item,i)=>`<article class="cloud-ai-benefit" data-reveal><span class="cloud-ai-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${cloudGlyphs[[0,4,1,5][i]]}</svg></span><div><h3>${escape(item[0])}</h3><p>${escape(item[1])}</p></div></article>`).join('');
    $('#page-content').innerHTML=`
      <section class="cloud-ai-secure" id="cloud-securecloud"><div class="cloud-ai-secure-copy" data-reveal><a class="cloud-ai-brand" href="securecloud.html"><span class="cloud-ai-brand-symbol" aria-hidden="true">☁</span><strong>AZNAVO SecureCloud</strong></a><span class="cloud-ai-flagship">${escape(c.flagship)}</span><h2>${escape(c.secureTitle)}</h2><p>${escape(c.secureBody)}</p><div class="cloud-ai-actions"><a class="button button-primary" href="securecloud.html">${escape(c.secureDiscover)}${arrowSvg('right')}</a><a class="button button-light" href="contact.html?product=SecureCloud&demo=1">${escape(c.demo)}${arrowSvg('right')}</a></div></div><div class="cloud-ai-secure-art" role="img" aria-label="AZNAVO SecureCloud holographic cloud and servers"><img class="cloud-ai-secure-logo" src="assets/brand-home/aznavo-logo.png" alt="" aria-hidden="true"><span class="cloud-ai-lock" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M12 14v3"/></svg></span><i class="cloud-ai-secure-ring"></i></div><ul class="cloud-ai-secure-points">${securePoints}</ul></section>
      <section class="cloud-ai-one" id="aznavo-one-ai"><div class="cloud-ai-one-copy" data-reveal><p class="mini-eyebrow">${escape(lang==='en'?'CONTROLLED ARTIFICIAL INTELLIGENCE':'INTELLIGENCE ARTIFICIELLE MAÎTRISÉE')}</p><h2>${escape(c.aiTitle)}</h2><p>${escape(c.aiBody)}</p><a class="button button-light" href="product-aznavo-one-ai.html">${escape(c.aiDiscover)}${arrowSvg('right')}</a></div><div class="cloud-ai-chip-scene" aria-hidden="true"><i class="cloud-ai-chip-ring cloud-ai-chip-ring-a"></i><i class="cloud-ai-chip-ring cloud-ai-chip-ring-b"></i></div><ul class="cloud-ai-one-points">${aiPoints}</ul></section>
      <section class="cloud-ai-expertise" id="cloud-expertise"><header class="cloud-ai-heading" data-reveal><p class="mini-eyebrow">${escape(c.expertiseEyebrow)}</p><h2>${escape(c.expertiseTitle)}</h2><p>${escape(c.expertiseLead)}</p></header><div class="cloud-ai-grid">${cards}</div></section>
      <section class="cloud-ai-benefits"><div class="cloud-ai-benefits-inner">${benefits}</div></section>
      <section class="cloud-ai-cta"><div class="cloud-ai-cta-wave" aria-hidden="true"></div><div class="cloud-ai-cta-inner"><h2 data-reveal>${escape(c.ctaTitle)}</h2><div class="cloud-ai-cta-actions" data-reveal><a class="button button-light" href="contact.html?product=Cloud%20%26%20AI">${escape(c.discuss)}${arrowSvg('right')}</a><a class="button button-outline" href="contact.html?product=Cloud%20%26%20AI&demo=1">${escape(c.demoCta)}${arrowSvg('right')}</a></div></div></section>`;
    initCloudAiInteractions();
  }
  function initCloudAiInteractions(){
    $('.site-footer .footer-cta-band')?.remove();
    if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reducedMotion)$$('.cloud-ai-card').forEach(card=>card.addEventListener('pointermove',event=>{const r=card.getBoundingClientRect();card.style.setProperty('--spot-x',`${event.clientX-r.left}px`);card.style.setProperty('--spot-y',`${event.clientY-r.top}px`);card.style.setProperty('--tilt-x',`${-(event.clientY-r.top)/r.height*1.7}deg`);card.style.setProperty('--tilt-y',`${(event.clientX-r.left)/r.width*2}deg`);},{passive:true}));
  }
  function renderContent(force = false) {
    const pageContent = $('#page-content');
    if (!pageContent) return;
    if (!force && pageContent.dataset.staticContent === 'true' && pageContent.dataset.staticContentLang === lang) {
      if(route==='products')initProductsCatalogInteractions();
      else if(route==='industries')initIndustriesPageInteractions();
      else if(route==='cybersecurity')initCybersecurityInteractions();
      else if(route==='cloud')initCloudAiInteractions();
      document.body.dataset.staticLang = lang;
      return;
    }
    if(isProductPage){renderProductContent();pageContent.dataset.staticContentLang=lang;document.body.dataset.staticLang=lang;return;}
    const page = pages[route];
    if(route==='cybersecurity'){renderCybersecurityPage();}
    else if(route==='cloud'&&window.CLOUD_AI_CONTENT){renderCloudAiPage();}
    else if(route==='products'){renderProductsCatalog();}
    else if(route==='industries'){renderIndustriesPage();}
    else if(route==='solutions'&&window.SOLUTIONS_CONTENT){renderSolutionsContent();}
    else if(route==='software-saas'&&window.SOFTWARE_SAAS_CONTENT){renderSoftwareSaasContent();}
    else if(route==='company'&&window.renderCompanyPage){$('#page-content').innerHTML=window.renderCompanyPage(lang);}
    else if(route==='home'){
      const nodes=page.sections.filter(s=>s.kind!=='cta').map(renderSection), pair=document.createElement('div');pair.className='home-principles';
      const rest=[];for(const node of nodes){if(['approach','commitments'].includes(node.dataset.section))pair.append(node);else rest.push(node);}if(pair.children.length)rest.push(pair);$('#page-content').replaceChildren(...rest);
    }else $('#page-content').replaceChildren(...page.sections.filter(s=>s.kind!=='cta').map(renderSection));
    const panel = $('.contact-panel'); if (panel) panel.hidden = route !== 'contact';
    pageContent.dataset.staticContentLang = lang;
    document.body.dataset.staticLang = lang;
  }
  let companyRevealObserver;
  function installCompanyReveals(){
    if(route!=='company')return;
    companyRevealObserver?.disconnect();
    const targets=$$('[data-page="company"] [data-reveal],.site-footer .footer-callout,.site-footer .footer-cta-band>.button');
    if(reducedMotion||!('IntersectionObserver'in window)){targets.forEach(node=>node.classList.add('is-visible'));return;}
    companyRevealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');companyRevealObserver.unobserve(entry.target);}}),{rootMargin:'0px 0px -7% 0px',threshold:.08});
    targets.forEach(node=>companyRevealObserver.observe(node));
  }
  let contactRevealObserver;
  function installContactReveals(){
    if(route!=='contact')return;
    contactRevealObserver?.disconnect();
    const targets=$$('.contact-form,.contact-detail-card,.contact-expert-card,.contact-architecture');
    if(reducedMotion||!('IntersectionObserver'in window))return;
    document.body.classList.add('contact-motion-ready');
    $$('.contact-detail-card,.contact-expert-card').forEach((node,index)=>node.style.setProperty('--contact-delay',`${index%3*75}ms`));
    contactRevealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('is-visible');contactRevealObserver.unobserve(entry.target);}
    }),{rootMargin:'0px 0px -6% 0px',threshold:.08});
    targets.forEach(node=>contactRevealObserver.observe(node));
  }
  // Dynamic sections render through tx()/dual(), so repeating the full-page
  // translation pass only forces an unnecessary style/layout pass.
  setCopy(); renderContent(); addMobileImageSources(document); document.body.classList.add('site-ready'); installCompanyReveals(); installContactReveals();
  // Pause decorative CSS loops when a page section is well outside the viewport.
  // ScrollTrigger continues to own the scroll-linked motion and reduced-motion
  // users never receive the continuous loops in the first place.
  if ((route === 'cybersecurity' || route === 'cloud') && !reducedMotion && 'IntersectionObserver' in window) {
    const motionSections = $$('#page-content > section, .page-hero');
    const motionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle('motion-paused', !entry.isIntersecting);
    }), { rootMargin: '120px 0px', threshold: 0 });
    motionSections.forEach(section => motionObserver.observe(section));
  }
  if(route==='products'){const image=$('.page-hero .hero-image'),media=matchMedia('(max-width: 900px)');media.addEventListener('change',event=>{image.src=`assets/brand-v5/products-catalog-hero-${event.matches?'mobile-v3':'v3'}.webp`;});}
  if(route==='industries'){const image=$('.page-hero .hero-image'),media=matchMedia('(max-width: 760px)');media.addEventListener('change',event=>{image.src=`assets/brand-v5/industries-sector-hero${event.matches?'-mobile-phase10-1':'-phase10-1'}.webp`;});}
  if(route==='cloud'){const image=$('.page-hero .hero-image'),media=matchMedia('(max-width: 760px)');media.addEventListener('change',event=>{image.src=event.matches?'assets/brand-v5/cloud-ai-hero-mobile-phase10-2.webp':'assets/brand-v5/cloud-ai-hero-panorama.webp';});}
  if(route==='cybersecurity'){const image=$('.page-hero .hero-image'),media=matchMedia('(max-width: 760px)');media.addEventListener('change',event=>{image.src=`assets/brand-v5/cybersecurity-hero${event.matches?'-mobile-original.webp':'-panorama-final.webp'}`;});}
  if(route==='contact'){
    const image=$('.page-hero .hero-image');
    const mobile=matchMedia('(max-width: 600px)'),tablet=matchMedia('(min-width: 601px) and (max-width: 900px)');
    const selectContactHero=()=>{image.src=mobile.matches?'assets/brand-v5/contact-hero-mobile-v5.webp':tablet.matches?'assets/brand-v5/contact-hero-tablet-v5.webp':'assets/brand-v5/contact-hero-desktop-v5.webp';};
    mobile.addEventListener('change',selectContactHero);tablet.addEventListener('change',selectContactHero);
  }
  for (const code of ['en', 'fr']) { let alt = $(`link[rel="alternate"][hreflang="${code}"]`); if (!alt) { alt = document.createElement('link'); alt.rel = 'alternate'; alt.hreflang = code; document.head.append(alt); } const u = new URL(location.href); u.searchParams.set('lang', code); alt.href = u.href; }

  const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  function installHomeVisibilityFallback(){
    if(!isHome&&route!=='solutions'&&route!=='software-saas'&&route!=='industries'&&route!=='cybersecurity'&&route!=='cloud')return;
    const selectors=isHome?'.mission-title,.mission-copy,.mission-rule,.expertise-card,.securecloud-copy,.securecloud-benefits li,.ai-ocr-copy>*,.ai-ocr-art,.approach-step,.commitment-item,.footer-callout,.footer-cta-band>.button,.footer-main>*':route==='solutions'?'.hero-eyebrow,.hero-content h1,.hero-lead,.hero-actions>.button,.solutions-intro h2,.solutions-intro p,.solutions-intro-rule,.solutions-capability-card,.solutions-globe-art,.solutions-approach-copy>*,.solutions-sector-card,.solutions-process-step,.solutions-value-copy>*,.solutions-value-art,.solutions-value-benefit,.solutions-contact-inner>*':route==='industries'?'.hero-eyebrow,.hero-content h1,.hero-lead,.hero-actions>.button,.industry-benefit,.industry-page-card,.industry-secure-copy>*,.industry-secure-points>*,.industry-secure-actions>*,.industry-contact-band>*,.industry-contact-actions>.button':route==='cybersecurity'?'.cybersecurity-breadcrumb,.hero-eyebrow,.hero-content h1,.hero-lead,.hero-actions>.button,.cyber-secure-copy>*,.cyber-secure-art,.cyber-secure-points>*,.cyber-section-heading>*,.cyber-expertise-card,.cyber-twin-copy>*,.cyber-twin-panel,.cyber-twin-art,.cyber-twin-points>*,.cyber-commitment,.cyber-contact-inner>*':route==='cloud'?'.hero-eyebrow,.hero-content h1,.hero-lead,.hero-actions>.button,.cloud-ai-secure-copy>*,.cloud-ai-secure-art,.cloud-ai-secure-points>*,.cloud-ai-one-copy>*,.cloud-ai-one-points>*,.cloud-ai-chip-scene,.cloud-ai-heading>*,.cloud-ai-card,.cloud-ai-benefit,.cloud-ai-cta-inner>*':'.hero-eyebrow,.hero-content h1,.hero-lead,.hero-actions>.button,.software-reveal,.software-benefit-card,.software-category,.software-capability,.software-app-card,.software-sector-card,.software-process-step,.software-process-line i,.software-contact-inner>*';
    const targets=$$(selectors);
    const armed=new WeakSet(),pending=new Set();let fallbackTimer=0;
    const forceVisible=element=>{if(!element.isConnected)return;element.style.setProperty('opacity','1','important');element.style.setProperty('visibility','visible','important');element.style.setProperty('transform','none','important');element.style.setProperty('clip-path','none','important');};
    const flushFallback=()=>{
      fallbackTimer=0;const reveal=[];
      pending.forEach(element=>{if(!element.isConnected)return;const style=getComputedStyle(element);if(Number(style.opacity)<.98||style.visibility==='hidden')reveal.push(element);});
      pending.clear();if(reveal.length)requestAnimationFrame(()=>reveal.forEach(forceVisible));
    };
    const arm=(element,immediate=false)=>{
      if(armed.has(element))return;
      armed.add(element);
      if(immediate){forceVisible(element);return;}
      pending.add(element);if(!fallbackTimer)fallbackTimer=window.setTimeout(flushFallback,route==='cybersecurity'||route==='cloud'?850:2400);
    };
    const inspect=()=>targets.forEach(element=>{const rect=element.getBoundingClientRect();if(rect.bottom<0)arm(element,true);else if(rect.top<innerHeight&&rect.bottom>0)arm(element);});
    if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){observer.unobserve(entry.target);arm(entry.target);}}),{threshold:.01});targets.forEach(element=>observer.observe(element));}
    addEventListener('scroll',inspect,{passive:true});
    inspect();
  }
  function initPremiumSectionInteractions(){
    if(!isHome){
      if(route==='software-saas')$$('.software-glass-card').forEach(card=>{
        card.addEventListener('pointermove',event=>{const rect=card.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;card.style.setProperty('--spot-x',`${x}px`);card.style.setProperty('--spot-y',`${y}px`);if(event.pointerType==='mouse'){card.style.setProperty('--tilt-x',`${-(y/rect.height-.5)*2.6}deg`);card.style.setProperty('--tilt-y',`${(x/rect.width-.5)*3.2}deg`);}}, {passive:true});
        card.addEventListener('pointerleave',()=>{card.style.setProperty('--spot-x','50%');card.style.setProperty('--spot-y','50%');card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');},{passive:true});
      });
      if(route==='solutions')$$('.solutions-capability-card').forEach(card=>{
        const arrow=$('.solutions-card-arrow',card);
        card.addEventListener('pointermove',event=>{const rect=card.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;card.style.setProperty('--spot-x',`${x}px`);card.style.setProperty('--spot-y',`${y}px`);if(event.pointerType==='mouse'){card.style.setProperty('--tilt-x',`${-(y/rect.height-.5)*3}deg`);card.style.setProperty('--tilt-y',`${(x/rect.width-.5)*3.5}deg`);if(gsap&&!reducedMotion)gsap.to(arrow,{x:4,duration:.24,ease:'power2.out',overwrite:true});}},{passive:true});
        card.addEventListener('pointerleave',()=>{card.style.setProperty('--spot-x','50%');card.style.setProperty('--spot-y','50%');card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');if(gsap&&!reducedMotion)gsap.to(arrow,{x:0,duration:.35,ease:'power2.out',overwrite:true});},{passive:true});
      });
      return;
    }
    const bindGlass=(card,arrow)=>{
      card.addEventListener('pointermove',event=>{
        const rect=card.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
        card.style.setProperty('--spot-x',`${x}px`);card.style.setProperty('--spot-y',`${y}px`);
        if(event.pointerType==='mouse'){
          const dx=(x/rect.width-.5),dy=(y/rect.height-.5);
          card.style.setProperty('--tilt-x',`${-dy*3.5}deg`);card.style.setProperty('--tilt-y',`${dx*4}deg`);
          if(arrow&&gsap&&!reducedMotion)gsap.to(arrow,{x:dx*5,y:dy*4,duration:.24,ease:'power2.out',overwrite:true});
        }
      },{passive:true});
      card.addEventListener('pointerleave',()=>{
        card.style.setProperty('--spot-x','50%');card.style.setProperty('--spot-y','50%');card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');
        if(arrow&&gsap&&!reducedMotion)gsap.to(arrow,{x:0,y:0,duration:.45,ease:'elastic.out(1,.55)',overwrite:true});
      },{passive:true});
    };
    $$('.expertise-card').forEach(card=>{
      const image=$('.expertise-icon img',card),icon=$('.expertise-icon',card);
      if(image){const ready=()=>icon.classList.add('image-ready');if(image.complete&&image.naturalWidth)ready();else{image.addEventListener('load',ready,{once:true});image.addEventListener('error',()=>image.remove(),{once:true});}}
      bindGlass(card,$('.expertise-more>span',card));
    });
    $$('.securecloud-benefits li').forEach(card=>bindGlass(card,$('.securecloud-benefit-arrow',card)));
    $$('.commitment-item').forEach(card=>{const image=$('.commitment-icon img',card),icon=$('.commitment-icon',card);if(image){const ready=()=>icon.classList.add('image-ready');if(image.complete&&image.naturalWidth)ready();else{image.addEventListener('load',ready,{once:true});image.addEventListener('error',()=>image.remove(),{once:true});}}bindGlass(card,icon);});
  }
  function splitHeadingLines(heading, className){
    if(!heading||heading.dataset.motionLines)return [];
    const words=heading.textContent.trim().split(/\s+/),measure=document.createElement('span');
    Object.assign(measure.style,{position:'absolute',visibility:'hidden',width:`${heading.clientWidth}px`,font:getComputedStyle(heading).font,letterSpacing:getComputedStyle(heading).letterSpacing,lineHeight:getComputedStyle(heading).lineHeight});
    const wordNodes=words.map((word,index)=>{const span=document.createElement('span');span.textContent=word;span.style.display='inline-block';measure.append(span);if(index<words.length-1)measure.append(document.createTextNode(' '));return span;});
    heading.append(measure);const lines=[];let previousTop=-Infinity;
    wordNodes.forEach(word=>{const top=Math.round(word.getBoundingClientRect().top);if(!lines.length||top!==previousTop)lines.push([]);lines.at(-1).push(word.textContent);previousTop=top;});measure.remove();
    heading.textContent='';heading.dataset.motionLines='true';
    const wrappers=lines.map(line=>{const outer=document.createElement('span'),inner=document.createElement('span');outer.className=`${className}-line`;inner.textContent=line.join(' ');outer.append(inner);heading.append(outer);return inner;});
    return wrappers;
  }
  function initEditorialMotion(){
    if(!gsap||!ScrollTrigger||reducedMotion)return;
    gsap.registerPlugin(ScrollTrigger);gsap.defaults({force3D:false,autoRound:true});
    if(isHome){
      const rules={
        mission(section){const rule=$('.mission-rule',section),mobile=matchMedia('(max-width:760px)').matches,trigger={trigger:section,start:mobile?'top 90%':'top 80%',once:true};gsap.fromTo($('.mission-title',section),{x:-42,y:14,opacity:0},{x:0,y:0,opacity:1,duration:.82,ease:'power3.out',scrollTrigger:trigger,onComplete(){gsap.set($('.mission-title',section),{clearProps:'transform,opacity'});}});gsap.fromTo($('.mission-copy',section),{x:42,y:12,opacity:0},{x:0,y:0,opacity:1,duration:.82,delay:.12,ease:'power3.out',scrollTrigger:trigger,onComplete(){gsap.set($('.mission-copy',section),{clearProps:'transform,opacity'});}});const lineFrom=mobile?{scaleX:0}:{scaleY:0},lineTo=mobile?{scaleX:1}:{scaleY:1};gsap.fromTo(rule,lineFrom,{...lineTo,duration:.78,delay:.18,transformOrigin:mobile?'left center':'top',ease:'power2.inOut',scrollTrigger:trigger,onComplete(){gsap.set(rule,{clearProps:'transform'});}});},
        capabilities(section){const grid=$('.expertise-grid',section),cards=$$('.expertise-card',section),cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length,tl=gsap.timeline({scrollTrigger:{trigger:section,start:'top 78%',once:true}});cards.forEach((card,i)=>{const col=i%cols,x=col===0?-62:col===cols-1?62:0,y=col>0&&col<cols-1?44:24,icon=$('.expertise-icon img',card);tl.fromTo(card,{x,y,opacity:0,rotateX:4,transformPerspective:900},{x:0,y:0,opacity:1,rotateX:0,duration:.76,ease:'power3.out',onComplete:()=>gsap.set(card,{clearProps:'transform,opacity'})},i*.12);if(icon)tl.fromTo(icon,{scale:.78,rotateY:-14,y:8},{scale:1,rotateY:0,y:0,duration:.62,ease:'back.out(1.7)',onComplete:()=>gsap.set(icon,{clearProps:'transform'})},i*.12+.12);});},
        securecloud(section){const art=$('.securecloud-banner-art',section),object=$('.securecloud-object',section),benefits=$$('.securecloud-benefits li',section),tl=gsap.timeline({scrollTrigger:{trigger:section,start:'top 83%',once:true}});tl.fromTo($('.securecloud-copy',section),{opacity:0},{opacity:1,duration:.85,ease:'power3.out',onComplete:()=>gsap.set($('.securecloud-copy',section),{clearProps:'transform,opacity'})},0);tl.fromTo(object,{scale:.82,y:26,filter:'blur(8px)'},{scale:1,y:0,filter:'blur(0px)',duration:1.05,ease:'power3.out',onComplete:()=>gsap.set(object,{clearProps:'transform,filter'})},.12);tl.fromTo(benefits,{x:38,opacity:0},{x:0,opacity:1,duration:.62,stagger:.12,ease:'power2.out',onComplete:()=>gsap.set(benefits,{clearProps:'transform,opacity'})},.2);benefits.forEach((item,i)=>{const icon=$('.securecloud-benefit-icon',item);gsap.fromTo(icon,{scale:.74,rotate:-12},{scale:1,rotate:0,duration:.58,delay:.18+i*.11,ease:'back.out(1.7)',scrollTrigger:{trigger:section,start:'top 78%',once:true},onComplete:()=>gsap.set(icon,{clearProps:'transform'})});});gsap.fromTo(art,{yPercent:-3,scale:1.08},{yPercent:3,scale:1.08,ease:'none',scrollTrigger:{trigger:section,start:'top bottom',end:'bottom top',scrub:true}});},
        saas(section){gsap.fromTo($$('.saas-card',section),{y:26,opacity:0},{y:0,opacity:1,duration:.62,stagger:.1,ease:'power2.out',scrollTrigger:{trigger:section,start:'top 82%',once:true},onComplete:()=>gsap.set($$('.saas-card',section),{clearProps:'transform,opacity'})});},
        'ai-ocr'(section){const art=$('.ai-ocr-art',section),trigger={trigger:section,start:'top 78%',once:true};gsap.fromTo(art,{clipPath:'inset(0 100% 0 0)',scale:1.06},{clipPath:'inset(0 0% 0 0)',scale:1,duration:1.15,ease:'power3.out',scrollTrigger:trigger,onComplete(){gsap.set(art,{clearProps:'clipPath,transform'});}});gsap.fromTo($$('.ai-ocr-copy>*',section),{x:34,opacity:0},{x:0,opacity:1,duration:.68,stagger:.13,delay:.12,ease:'power3.out',scrollTrigger:trigger,onComplete(){gsap.set($$('.ai-ocr-copy>*',section),{clearProps:'transform,opacity'});}});gsap.fromTo($$('.ai-feature-icon',section),{scale:.72,rotate:-12},{scale:1,rotate:0,duration:.55,stagger:.12,delay:.3,ease:'back.out(1.7)',scrollTrigger:trigger,onComplete(){gsap.set($$('.ai-feature-icon',section),{clearProps:'transform'});}});gsap.to(art,{yPercent:-3,ease:'none',scrollTrigger:{trigger:section,start:'top bottom',end:'bottom top',scrub:true}});},
        industries(section){gsap.fromTo($$('.industry-card',section),{y:36,clipPath:'inset(15% 0 0 0)',opacity:0},{y:0,clipPath:'inset(0 0 0 0)',opacity:1,duration:.72,stagger:.085,ease:'power2.out',scrollTrigger:{trigger:section,start:'top 82%',once:true},onComplete:()=>gsap.set($$('.industry-card',section),{clearProps:'transform,opacity,clipPath'})});gsap.to($('.industry-card img',section),{yPercent:-5,ease:'none',stagger:.025,scrollTrigger:{trigger:section,start:'top bottom',end:'bottom top',scrub:true}});},
        approach(section){const line=$('.approach-track i',section),steps=$$('.approach-step',section),vertical=matchMedia('(max-width:760px)').matches;gsap.fromTo(line,vertical?{scaleY:0}:{scaleX:0},vertical?{scaleY:1,ease:'none',scrollTrigger:{trigger:section,start:'top 70%',end:'bottom 72%',scrub:true}}:{scaleX:1,ease:'none',scrollTrigger:{trigger:section,start:'top 70%',end:'bottom 72%',scrub:true}});gsap.fromTo(steps,{x:vertical?-18:0,y:vertical?0:18,opacity:0},{x:0,y:0,opacity:1,duration:.64,stagger:.14,ease:'power3.out',scrollTrigger:{trigger:section,start:'top 75%',once:true},onComplete(){gsap.set(steps,{clearProps:'transform,opacity'});}});gsap.fromTo($$('.approach-connector',section),{scale:.6,opacity:.35},{scale:1,opacity:1,duration:.44,stagger:.14,delay:.2,ease:'back.out(1.8)',scrollTrigger:{trigger:section,start:'top 73%',once:true}});},
        commitments(section){const cards=$$('.commitment-item',section),icons=$$('.commitment-icon img',section),trigger={trigger:section,start:'top 78%',once:true};cards.forEach((card,i)=>gsap.fromTo(card,{x:i%2?-24:24,y:18,opacity:0,rotateX:3,transformPerspective:850},{x:0,y:0,opacity:1,rotateX:0,duration:.7,delay:i*.13,ease:'power3.out',scrollTrigger:trigger,onComplete(){gsap.set(card,{clearProps:'transform,opacity'});}}));icons.forEach((icon,i)=>gsap.fromTo(icon,{scale:.76,rotateY:-15,y:8},{scale:1,rotateY:0,y:0,duration:.6,delay:.14+i*.13,ease:'back.out(1.7)',scrollTrigger:trigger,onComplete(){gsap.set(icon,{clearProps:'transform'});}}));}
      };
      const sections=$$('.content-section').filter(section=>rules[section.dataset.section]);
      if('IntersectionObserver'in window){
        const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;observer.unobserve(entry.target);rules[entry.target.dataset.section](entry.target);}),{rootMargin:'320px 0px'});
        sections.forEach(section=>observer.observe(section));
        const callout=$('.footer-cta-band');if(callout){const footerObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;footerObserver.disconnect();gsap.fromTo('.footer-cta-band > *:not(.footer-wave)',{y:24,opacity:0},{y:0,opacity:1,duration:.72,stagger:.09,scrollTrigger:{trigger:'.footer-cta-band',start:'top 82%',once:true},onComplete:()=>gsap.set('.footer-cta-band > *:not(.footer-wave)',{clearProps:'transform,opacity'})});}),{rootMargin:'320px 0px'});footerObserver.observe(callout);}
      }else{sections.forEach(section=>rules[section.dataset.section](section));}
    }else if(route==='cybersecurity'){
      const cyberTrigger=(selector,start='top 82%')=>({trigger:selector,start,once:true}),cyberMobile=matchMedia('(max-width:1000px)').matches;
      const heroParts=$('.hero-content>*');gsap.fromTo(heroParts,{x:(i)=>i<2?-28:0,y:(i)=>i>1?12:0,opacity:0},{x:0,y:0,opacity:1,duration:.72,stagger:.1,ease:'power3.out',onComplete:()=>gsap.set(heroParts,{clearProps:'transform,opacity'})});
      const secure=$('.cyber-secure-feature'),cyberTitleLines=splitHeadingLines($('.cyber-secure-copy h2',secure),'cyber-title');gsap.fromTo($('.cyber-secure-copy',secure),{x:-40,opacity:0},{x:0,opacity:1,duration:.72,ease:'power3.out',scrollTrigger:cyberTrigger(secure,'top 84%'),onComplete:()=>gsap.set($('.cyber-secure-copy',secure),{clearProps:'transform,opacity'})});gsap.fromTo(cyberTitleLines,{yPercent:110,opacity:0},{yPercent:0,opacity:1,duration:.62,stagger:.11,ease:'power3.out',scrollTrigger:cyberTrigger(secure,'top 84%'),onComplete:()=>gsap.set(cyberTitleLines,{clearProps:'transform,opacity'})});gsap.fromTo($('.cyber-secure-art',secure),{scale:.82,y:20,opacity:.45},{scale:1,y:0,opacity:1,duration:.9,ease:'power3.out',scrollTrigger:cyberTrigger(secure,'top 82%')});gsap.fromTo($('.cyber-secure-logo, .cyber-secure-lock',secure),{scale:.72,opacity:0},{scale:1,opacity:1,duration:.55,stagger:.14,ease:'back.out(1.7)',scrollTrigger:cyberTrigger(secure,'top 78%')});gsap.fromTo($('.cyber-secure-actions>.button',secure),{y:12,opacity:0},{y:0,opacity:1,duration:.48,stagger:.1,ease:'power2.out',scrollTrigger:cyberTrigger(secure,'top 76%')});gsap.fromTo($('.cyber-secure-points li',secure),{x:cyberMobile?0:32,y:cyberMobile?12:0,opacity:0},{x:0,y:0,opacity:1,duration:.5,stagger:.09,ease:'power2.out',scrollTrigger:cyberTrigger(secure,'top 76%'),onComplete:()=>gsap.set($('.cyber-secure-points li',secure),{clearProps:'transform,opacity'})});gsap.fromTo($('.cyber-check',secure),{scale:.72,rotate:-12},{scale:1,rotate:0,duration:.48,stagger:.08,ease:'back.out(1.7)',scrollTrigger:cyberTrigger(secure,'top 72%')});gsap.to($('.cyber-secure-art',secure),{y:-8,ease:'none',scrollTrigger:{trigger:secure,start:'top bottom',end:'bottom top',scrub:true}});
      gsap.fromTo('.cyber-section-heading>*',{y:18,opacity:0},{y:0,opacity:1,duration:.6,stagger:.1,ease:'power2.out',scrollTrigger:cyberTrigger('.cyber-expertise-section','top 84%'),onComplete:()=>gsap.set('.cyber-section-heading>*',{clearProps:'transform,opacity'})});const cyberCards=$$('.cyber-expertise-card');cyberCards.forEach((card,i)=>gsap.fromTo(card,{x:cyberMobile?0:(i%3===0?-24:i%3===2?24:0),y:cyberMobile?18:(i%3===1?24:12),opacity:0,rotateY:cyberMobile?0:(i%2?5:-5)},{x:0,y:0,opacity:1,rotateY:0,duration:.66,delay:(i%3)*.09,ease:'power3.out',scrollTrigger:cyberTrigger(card,'top 91%'),onComplete:()=>gsap.set(card,{clearProps:'transform,opacity'})}));gsap.fromTo('.cyber-expertise-image',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)',duration:.7,stagger:.06,ease:'power2.out',scrollTrigger:cyberTrigger('.cyber-expertise-section','top 72%'),onComplete:()=>gsap.set('.cyber-expertise-image',{clearProps:'clipPath'})});cyberCards.forEach((card)=>gsap.fromTo($('.cyber-expertise-title, .cyber-expertise-copy>p, .cyber-card-link',card),{y:12,opacity:0},{y:0,opacity:1,duration:.42,stagger:.08,ease:'power2.out',scrollTrigger:cyberTrigger(card,'top 86%'),onComplete:()=>gsap.set($('.cyber-expertise-title, .cyber-expertise-copy>p, .cyber-card-link',card),{clearProps:'transform,opacity'})}));
      gsap.fromTo('.cyber-twin-copy>*',{x:cyberMobile?0:-24,y:cyberMobile?14:0,opacity:0},{x:0,y:0,opacity:1,duration:.42,stagger:.055,ease:'power3.out',scrollTrigger:cyberTrigger('.cyber-twin-panel','top 82%'),onComplete:()=>gsap.set('.cyber-twin-copy>*',{clearProps:'transform,opacity'})});gsap.fromTo('.cyber-twin-panel',{opacity:.82},{opacity:1,duration:.52,ease:'power3.out',scrollTrigger:cyberTrigger('.cyber-twin-panel','top 82%')});gsap.to('.cyber-twin-art',{yPercent:-3,rotateY:2,ease:'none',scrollTrigger:{trigger:'.cyber-twin-panel',start:'top bottom',end:'bottom top',scrub:true}});gsap.fromTo('.cyber-twin-art',{scale:.9,opacity:.65,rotateY:-8},{scale:1,opacity:1,rotateY:0,duration:1,ease:'power3.out',scrollTrigger:cyberTrigger('.cyber-twin-panel','top 82%')});gsap.fromTo('.cyber-twin-points li',{x:cyberMobile?0:26,y:cyberMobile?12:0,opacity:0},{x:0,y:0,opacity:1,duration:.48,stagger:.1,ease:'power2.out',scrollTrigger:cyberTrigger('.cyber-twin-panel','top 78%'),onComplete:()=>gsap.set('.cyber-twin-points li',{clearProps:'transform,opacity'})});gsap.fromTo('.cyber-commitment',{y:18,opacity:0,rotateX:4},{y:0,opacity:1,rotateX:0,duration:.58,stagger:.1,ease:'power3.out',scrollTrigger:cyberTrigger('.cyber-commitments','top 84%'),onComplete:()=>gsap.set('.cyber-commitment',{clearProps:'transform,opacity'})});gsap.fromTo('.cyber-contact-inner>*',{x:(i)=>cyberMobile?0:(i===0?-28:28),y:cyberMobile?14:0,opacity:0},{x:0,y:0,opacity:1,duration:.48,stagger:.07,ease:'power3.out',scrollTrigger:cyberTrigger('.cyber-contact-band','top 86%'),onComplete:()=>gsap.set('.cyber-contact-inner>*',{clearProps:'transform,opacity'})});gsap.to('.cyber-contact-wave',{backgroundPosition:'center 66%, 6% 72%',ease:'none',scrollTrigger:{trigger:'.cyber-contact-band',start:'top bottom',end:'bottom top',scrub:true}});
    }else if(route==='cloud'){
      const trigger=(selector,start='top 84%')=>({trigger:selector,start,once:true}),mobile=matchMedia('(max-width:760px)').matches;
      gsap.fromTo('.hero-eyebrow,.hero-content h1,.hero-lead,.hero-actions>.button',{x:i=>i<2?-32:0,y:i=>i>1?12:0,opacity:0},{x:0,y:0,opacity:1,duration:.72,stagger:.09,ease:'power3.out',onComplete:()=>gsap.set('.hero-eyebrow,.hero-content h1,.hero-lead,.hero-actions>.button',{clearProps:'transform,opacity'})});
      const cloudSecure=$('.cloud-ai-secure'),cloudTitleLines=splitHeadingLines($('.cloud-ai-secure-copy h2',cloudSecure),'cloud-title');
      gsap.fromTo('.cloud-ai-secure-copy>*',{x:mobile?0:-36,y:mobile?12:0,opacity:0},{x:0,y:0,opacity:1,duration:.62,stagger:.08,ease:'power3.out',scrollTrigger:trigger('.cloud-ai-secure','top 82%'),onComplete:()=>gsap.set('.cloud-ai-secure-copy>*',{clearProps:'transform,opacity'})});
      gsap.fromTo(cloudTitleLines,{yPercent:110,opacity:0},{yPercent:0,opacity:1,duration:.6,stagger:.1,ease:'power3.out',scrollTrigger:trigger('.cloud-ai-secure','top 82%'),onComplete:()=>gsap.set(cloudTitleLines,{clearProps:'transform,opacity'})});
      gsap.fromTo('.cloud-ai-secure-art',{scale:.82,y:20,rotateY:-9,opacity:.45},{scale:1,y:0,rotateY:0,opacity:1,duration:.95,ease:'power3.out',scrollTrigger:trigger('.cloud-ai-secure','top 82%'),onComplete:()=>gsap.set('.cloud-ai-secure-art',{clearProps:'transform,opacity'})});
      gsap.fromTo('.cloud-ai-secure-points li',{x:mobile?0:34,y:mobile?12:0,opacity:0},{x:0,y:0,opacity:1,duration:.48,stagger:.085,ease:'power2.out',scrollTrigger:trigger('.cloud-ai-secure','top 76%'),onComplete:()=>gsap.set('.cloud-ai-secure-points li',{clearProps:'transform,opacity'})});
      gsap.fromTo('.cloud-ai-brand-symbol,.cloud-ai-secure-logo,.cloud-ai-lock',{scale:.72,opacity:0},{scale:1,opacity:1,duration:.54,stagger:.12,ease:'back.out(1.7)',scrollTrigger:trigger('.cloud-ai-secure','top 78%')});
      gsap.fromTo('.cloud-ai-actions>.button',{y:12,opacity:0},{y:0,opacity:1,duration:.48,stagger:.1,ease:'power2.out',scrollTrigger:trigger('.cloud-ai-secure','top 76%')});
      gsap.fromTo('.cloud-ai-point-icon',{scale:.72,rotate:-10},{scale:1,rotate:0,duration:.46,stagger:.08,ease:'back.out(1.7)',scrollTrigger:trigger('.cloud-ai-secure','top 72%')});
      gsap.to('.cloud-ai-secure-art',{yPercent:-3,ease:'none',scrollTrigger:{trigger:'.cloud-ai-secure',start:'top bottom',end:'bottom top',scrub:true}});
      gsap.fromTo('.cloud-ai-one-copy>*',{x:mobile?0:-30,y:mobile?10:0,opacity:0},{x:0,y:0,opacity:1,duration:.56,stagger:.08,ease:'power3.out',scrollTrigger:trigger('.cloud-ai-one','top 82%'),onComplete:()=>gsap.set('.cloud-ai-one-copy>*',{clearProps:'transform,opacity'})});
      gsap.fromTo('.cloud-ai-chip-scene',{scale:.7,rotateY:-22,opacity:.3},{scale:1,rotateY:0,opacity:1,duration:.9,ease:'power3.out',scrollTrigger:trigger('.cloud-ai-one','top 80%'),onComplete:()=>gsap.set('.cloud-ai-chip-scene',{clearProps:'transform,opacity'})});
      gsap.fromTo('.cloud-ai-one-points li',{x:mobile?0:28,y:mobile?10:0,opacity:0},{x:0,y:0,opacity:1,duration:.46,stagger:.1,ease:'power2.out',scrollTrigger:trigger('.cloud-ai-one','top 75%'),onComplete:()=>gsap.set('.cloud-ai-one-points li',{clearProps:'transform,opacity'})});
      gsap.fromTo('.cloud-ai-heading>*',{y:20,opacity:0},{y:0,opacity:1,duration:.58,stagger:.09,ease:'power2.out',scrollTrigger:trigger('.cloud-ai-expertise','top 82%'),onComplete:()=>gsap.set('.cloud-ai-heading>*',{clearProps:'transform,opacity'})});
      $$('.cloud-ai-card').forEach((card,i)=>{gsap.fromTo(card,{x:mobile?0:(i%3===0?-16:i%3===2?16:0),y:mobile?19:15,rotateY:mobile?0:(i%2?4:-4),opacity:0,clipPath:'inset(8% 0 0 0)'},{x:0,y:0,rotateY:0,opacity:1,clipPath:'inset(0 0 0 0)',duration:.7,delay:(i%3)*.08,ease:'power3.out',scrollTrigger:trigger(card,'top 92%'),onComplete:()=>gsap.set(card,{clearProps:'transform,opacity,clipPath'})});const parts=$$('.cloud-ai-card-icon,h3,p,.cloud-ai-card-link',card);gsap.fromTo(parts,{y:10,opacity:0},{y:0,opacity:1,duration:.4,stagger:.07,ease:'power2.out',scrollTrigger:trigger(card,'top 84%'),onComplete:()=>gsap.set(parts,{clearProps:'transform,opacity'})});gsap.fromTo($('.cloud-ai-card-icon svg',card),{scale:.7,rotate:-12},{scale:1,rotate:0,duration:.5,delay:.1,ease:'back.out(1.7)',scrollTrigger:trigger(card,'top 82%')});});
      gsap.to('.cloud-ai-card figure img',{yPercent:-4,ease:'none',stagger:.02,scrollTrigger:{trigger:'.cloud-ai-expertise',start:'top bottom',end:'bottom top',scrub:true}});
      gsap.fromTo('.cloud-ai-benefit',{x:i=>i<2?-25:25,y:15,opacity:0,rotateY:i=>i%2?4:-4},{x:0,y:0,opacity:1,rotateY:0,duration:.58,stagger:.1,ease:'power3.out',scrollTrigger:trigger('.cloud-ai-benefits','top 86%'),onComplete:()=>gsap.set('.cloud-ai-benefit',{clearProps:'transform,opacity'})});
      gsap.fromTo('.cloud-ai-cta-inner>*',{x:i=>mobile?0:(i===0?-24:24),y:mobile?12:0,opacity:0},{x:0,y:0,opacity:1,duration:.55,stagger:.09,ease:'power3.out',scrollTrigger:trigger('.cloud-ai-cta','top 86%'),onComplete:()=>gsap.set('.cloud-ai-cta-inner>*',{clearProps:'transform,opacity'})});
      gsap.to('.cloud-ai-cta-wave',{backgroundPosition:'4% 78%',ease:'none',scrollTrigger:{trigger:'.cloud-ai-cta',start:'top bottom',end:'bottom top',scrub:true}});
    }else if(route==='software-saas'){
      const travel=16,mobile=matchMedia('(max-width:760px)').matches,trigger=(selector,start='top 82%')=>({trigger:selector,start,once:true});
      gsap.fromTo('.software-intro h2',{x:-travel,opacity:0},{x:0,opacity:1,duration:.78,ease:'power3.out',scrollTrigger:trigger('.software-intro')});
      gsap.fromTo('.software-intro>div>p',{x:travel,opacity:0},{x:0,opacity:1,duration:.78,delay:.12,ease:'power3.out',scrollTrigger:trigger('.software-intro')});
      gsap.fromTo('.software-intro-rule',{scaleY:0},{scaleY:1,duration:.82,delay:.12,transformOrigin:'top',ease:'power2.inOut',scrollTrigger:trigger('.software-intro')});
      gsap.fromTo('.software-benefit-card',{x:index=>index<2?-travel:travel,y:20,opacity:0,rotateY:index=>index<2?-6:6},{x:0,y:0,opacity:1,rotateY:0,duration:.7,stagger:.12,ease:'power3.out',scrollTrigger:trigger('.software-benefits','top 80%')});
      gsap.fromTo('.software-benefit-card img',{scale:.72,rotateY:-18,y:10},{scale:1,rotateY:0,y:0,duration:.62,stagger:.11,ease:'back.out(1.7)',scrollTrigger:trigger('.software-benefits','top 80%')});
      gsap.fromTo('.software-portfolio-art',{x:-travel,opacity:0,scale:.88,rotateY:12},{x:0,opacity:1,scale:1,rotateY:0,duration:1,ease:'power3.out',scrollTrigger:trigger('.software-portfolio-scene','top 82%')});
      gsap.to('.software-portfolio-art>img',{yPercent:-5,ease:'none',scrollTrigger:{trigger:'.software-portfolio-scene',start:'top bottom',end:'bottom top',scrub:true}});
      gsap.fromTo('.software-portfolio-copy>*',{x:travel,opacity:0},{x:0,opacity:1,duration:.7,stagger:.1,ease:'power3.out',scrollTrigger:trigger('.software-portfolio-scene','top 80%')});
      gsap.fromTo('.software-category',{x:travel*.6,opacity:0},{x:0,opacity:1,duration:.56,stagger:.1,ease:'power2.out',scrollTrigger:trigger('.software-portfolio-scene','top 72%')});
      gsap.fromTo('.software-category',{'--divider-progress':0},{'--divider-progress':1,duration:.62,stagger:.13,ease:'power2.out',scrollTrigger:trigger('.software-portfolio-scene','top 72%')});
      gsap.fromTo('.software-capability',{x:index=>mobile?0:index%4<2?-travel:travel,y:20,opacity:0,rotateY:index=>mobile?0:index%2?5:-5},{x:0,y:0,opacity:1,rotateY:0,duration:.66,stagger:.065,ease:'power3.out',scrollTrigger:trigger('.software-capabilities','top 82%'),onComplete:()=>gsap.set('.software-capability',{clearProps:'transform,opacity'})});
      gsap.fromTo('.software-app-card',{opacity:0},{opacity:1,duration:.62,stagger:.075,ease:'power2.out',scrollTrigger:trigger('.software-apps','top 82%'),onComplete:()=>gsap.set('.software-app-card',{clearProps:'transform,opacity'})});
      gsap.fromTo('.software-sector-card',{y:30,clipPath:'inset(14% 0 0)',opacity:0},{y:0,clipPath:'inset(0 0 0)',opacity:1,duration:.7,stagger:.09,ease:'power2.out',scrollTrigger:trigger('.software-sectors','top 82%'),onComplete:()=>gsap.set('.software-sector-card',{clearProps:'transform,opacity,clipPath'})});
      gsap.to('.software-sector-card img',{yPercent:-5,ease:'none',stagger:.025,scrollTrigger:{trigger:'.software-sectors',start:'top bottom',end:'bottom top',scrub:true}});
      const vertical=matchMedia('(max-width:760px)').matches,line=$('.software-process-line i');
      gsap.fromTo(line,vertical?{scaleY:0}:{scaleX:0},vertical?{scaleY:1,ease:'none',scrollTrigger:{trigger:'.software-process',start:'top 72%',end:'bottom 70%',scrub:true}}:{scaleX:1,ease:'none',scrollTrigger:{trigger:'.software-process',start:'top 72%',end:'bottom 70%',scrub:true}});
      gsap.fromTo('.software-process-step',{x:vertical?-20:0,y:vertical?0:22,opacity:0,scale:.95},{x:0,y:0,opacity:1,scale:1,duration:.62,stagger:.14,ease:'back.out(1.25)',scrollTrigger:trigger('.software-process','top 80%')});
      gsap.fromTo('.software-contact-inner>div',{x:-travel,opacity:0},{x:0,opacity:1,duration:.7,ease:'power3.out',scrollTrigger:trigger('.software-contact-band','top 86%')});
      gsap.fromTo('.software-contact-actions .button',{y:18,opacity:0},{y:0,opacity:1,duration:.62,stagger:.13,delay:.12,ease:'power2.out',scrollTrigger:trigger('.software-contact-band','top 86%')});
    }else if(route==='industries'){
      const travel=innerWidth<=1200?16:46,heroParts=$$('.hero-content>*');gsap.fromTo(heroParts,{x:(i)=>i<2?-30:0,y:(i)=>i>1?12:0,opacity:0},{x:0,y:0,opacity:1,duration:.68,stagger:.1,ease:'power3.out',onComplete:()=>gsap.set(heroParts,{clearProps:'transform,opacity'})});
      const feature=$('.industry-secure-feature');gsap.fromTo($('.industry-secure-copy',feature),{x:-travel,opacity:0},{x:0,opacity:1,duration:.8,ease:'power3.out',scrollTrigger:{trigger:feature,start:'top 82%',once:true},onComplete:()=>gsap.set($('.industry-secure-copy',feature),{clearProps:'transform,opacity'})});gsap.fromTo($('.industry-secure-art',feature),{scale:.88,x:14,opacity:.25},{scale:1,x:0,opacity:1,duration:1,ease:'power3.out',scrollTrigger:{trigger:feature,start:'top 82%',once:true}});gsap.fromTo($$('.industry-secure-points>div',feature),{x:30,opacity:0},{x:0,opacity:1,duration:.5,stagger:.09,ease:'power2.out',scrollTrigger:{trigger:feature,start:'top 78%',once:true},onComplete(){gsap.set($$('.industry-secure-points>div',feature),{clearProps:'transform,opacity'});}});gsap.fromTo($$('.industry-secure-actions>.button',feature),{y:14,opacity:0},{y:0,opacity:1,duration:.5,stagger:.1,ease:'power2.out',scrollTrigger:{trigger:feature,start:'top 72%',once:true},onComplete(){gsap.set($$('.industry-secure-actions>.button',feature),{clearProps:'transform,opacity'});}});
      gsap.fromTo($$('.industry-benefit'),{y:22,opacity:0},{y:0,opacity:1,duration:.58,stagger:.12,ease:'power2.out',scrollTrigger:{trigger:'.industry-benefits',start:'top 84%',once:true},onComplete(){gsap.set($$('.industry-benefit'),{clearProps:'transform,opacity'});}});
      const sectorCards=$$('.industry-page-card');sectorCards.forEach((card,index)=>gsap.fromTo(card,{y:26,opacity:0,clipPath:'inset(10% 0 0)'},{y:0,opacity:1,clipPath:'inset(0 0 0)',duration:.58,delay:(index%5)*.055,ease:'power2.out',scrollTrigger:{trigger:card,start:'top 91%',once:true},onComplete:()=>gsap.set(card,{clearProps:'transform,opacity,clipPath'})}));gsap.fromTo('.industry-contact-band>div:first-child',{y:20,opacity:0},{y:0,opacity:1,duration:.58,ease:'power2.out',scrollTrigger:{trigger:'.industry-contact-band',start:'top 88%',once:true},onComplete(){gsap.set('.industry-contact-band>div:first-child',{clearProps:'transform,opacity'});}});gsap.fromTo('.industry-contact-actions .button',{y:18,opacity:0},{y:0,opacity:1,duration:.58,stagger:.13,delay:.08,ease:'power2.out',scrollTrigger:{trigger:'.industry-contact-band',start:'top 88%',once:true},onComplete(){gsap.set('.industry-contact-actions .button',{clearProps:'transform,opacity'});}});
    }else if(route==='solutions'){
      const travel=16,intro=$('.solutions-intro'),introRule=$('.solutions-intro-rule');
      gsap.fromTo(intro.querySelector('h2'),{x:-travel,opacity:0},{x:0,opacity:1,duration:.78,ease:'power3.out',scrollTrigger:{trigger:intro,start:'top 82%',once:true},onComplete:()=>gsap.set(intro.querySelector('h2'),{clearProps:'transform,opacity'})});
      gsap.fromTo(intro.querySelector('p'),{x:travel,opacity:0},{x:0,opacity:1,duration:.78,delay:.12,ease:'power3.out',scrollTrigger:{trigger:intro,start:'top 82%',once:true},onComplete:()=>gsap.set(intro.querySelector('p'),{clearProps:'transform,opacity'})});
      gsap.fromTo(introRule,{scaleY:0},{scaleY:1,duration:.85,delay:.12,transformOrigin:'top',ease:'power2.inOut',scrollTrigger:{trigger:intro,start:'top 82%',once:true}});
      const capCards=$$('.solutions-capability-card'),capCols=()=>matchMedia('(max-width:760px)').matches?2:3;
      capCards.forEach((card,i)=>{const col=i%capCols(),x=col===0?-travel:col===capCols()-1?travel:0,y=col===1?34:16;gsap.fromTo(card,{x,y,opacity:0,rotateX:4,transformPerspective:900},{x:0,y:0,opacity:1,rotateX:0,duration:.72,delay:(i%3)*.09,ease:'power3.out',scrollTrigger:{trigger:card,start:'top 90%',once:true},onComplete:()=>gsap.set(card,{clearProps:'transform,opacity'})});const image=$('img',card);gsap.fromTo(image,{scale:.78,rotateY:-18},{scale:1,rotateY:0,duration:.62,delay:.1+(i%3)*.09,ease:'back.out(1.6)',scrollTrigger:{trigger:card,start:'top 90%',once:true},onComplete:()=>gsap.set(image,{clearProps:'transform'})});});
      const globe=$('.solutions-globe-art img');gsap.fromTo('.solutions-globe-art',{x:-travel,opacity:0,rotateY:14},{x:0,opacity:1,rotateY:0,duration:.95,ease:'power3.out',scrollTrigger:{trigger:'.solutions-approach-band',start:'top 82%',once:true},onComplete:()=>gsap.set('.solutions-globe-art',{clearProps:'transform,opacity'})});gsap.to(globe,{y:-10,ease:'none',scrollTrigger:{trigger:'.solutions-approach-band',start:'top bottom',end:'bottom top',scrub:true}});gsap.fromTo($$('.solutions-approach-copy>*'),{x:travel,opacity:0},{x:0,opacity:1,duration:.72,stagger:.11,ease:'power3.out',scrollTrigger:{trigger:'.solutions-approach-band',start:'top 82%',once:true},onComplete:()=>gsap.set($$('.solutions-approach-copy>*'),{clearProps:'transform,opacity'})});gsap.fromTo($$('.solutions-approach-copy li'),{y:15,opacity:0,scale:.94},{y:0,opacity:1,scale:1,duration:.56,stagger:.12,delay:.24,ease:'power2.out',scrollTrigger:{trigger:'.solutions-approach-band',start:'top 82%',once:true},onComplete:()=>gsap.set($$('.solutions-approach-copy li'),{clearProps:'transform,opacity'})});
      const sectorCards=$$('.solutions-sector-card');gsap.fromTo(sectorCards,{y:26,clipPath:'inset(12% 0 0 0)',opacity:0},{y:0,clipPath:'inset(0 0 0 0)',opacity:1,duration:.65,stagger:.065,ease:'power2.out',scrollTrigger:{trigger:'.solutions-sectors',start:'top 84%',once:true}});gsap.to($$('.solutions-sector-card img'),{yPercent:-5,ease:'none',stagger:.025,scrollTrigger:{trigger:'.solutions-sectors',start:'top bottom',end:'bottom top',scrub:true}});
      const steps=$$('.solutions-process-step'),track=$('.solutions-process-line i'),vertical=matchMedia('(max-width:760px)').matches;gsap.fromTo(track,vertical?{scaleY:0}:{scaleX:0},vertical?{scaleY:1,ease:'none',scrollTrigger:{trigger:'.solutions-process',start:'top 72%',end:'bottom 70%',scrub:true}}:{scaleX:1,ease:'none',scrollTrigger:{trigger:'.solutions-process',start:'top 72%',end:'bottom 70%',scrub:true}});gsap.fromTo(steps,{y:24,opacity:0},{y:0,opacity:1,duration:.62,stagger:.13,ease:'power3.out',scrollTrigger:{trigger:'.solutions-process',start:'top 78%',once:true}});steps.forEach((step,i)=>gsap.fromTo($('.solutions-process-node img',step),{scale:.78,rotateY:-18},{scale:1,rotateY:0,duration:.6,delay:.12+i*.12,ease:'back.out(1.7)',scrollTrigger:{trigger:'.solutions-process',start:'top 78%',once:true}}));
      gsap.fromTo('.solutions-value-copy>*',{x:-travel,opacity:0},{x:0,opacity:1,duration:.72,stagger:.11,ease:'power3.out',scrollTrigger:{trigger:'.solutions-value',start:'top 82%',once:true}});gsap.fromTo('.solutions-value-art',{scale:.78,y:28,opacity:0,rotateY:-12},{scale:1,y:0,opacity:1,rotateY:0,duration:.95,ease:'power3.out',scrollTrigger:{trigger:'.solutions-value',start:'top 82%',once:true}});gsap.to('.solutions-value-art img',{y:-8,ease:'none',scrollTrigger:{trigger:'.solutions-value',start:'top bottom',end:'bottom top',scrub:true}});gsap.fromTo($$('.solutions-value-benefit'),{x:travel,opacity:0},{x:0,opacity:1,duration:.54,stagger:.11,ease:'power2.out',scrollTrigger:{trigger:'.solutions-value',start:'top 80%',once:true}});
      gsap.fromTo('.solutions-contact-inner>*',{y:22,opacity:0},{y:0,opacity:1,duration:.62,stagger:.12,ease:'power2.out',scrollTrigger:{trigger:'.solutions-contact-band',start:'top 88%',once:true}});
    }else if(route==='company'){
      const travel=innerWidth<=760?18:40;
      $$('.company-about-copy>*').forEach((node,index)=>gsap.fromTo(node,{x:index%2?-travel:travel,opacity:0},{x:0,opacity:1,duration:.7,delay:index*.09,ease:'power3.out',scrollTrigger:{trigger:'.company-about',start:'top 82%',once:true},onComplete:()=>gsap.set(node,{clearProps:'transform,opacity'})}));
      gsap.fromTo('.company-cloud-scene',{x:travel,scale:.9,opacity:0},{x:0,scale:1,opacity:1,duration:1.05,ease:'power3.out',scrollTrigger:{trigger:'.company-about',start:'top 78%',once:true},onComplete:()=>gsap.set('.company-cloud-scene',{clearProps:'transform,opacity'})});
      gsap.to('.company-cloud-scene>img',{yPercent:-3,ease:'none',scrollTrigger:{trigger:'.company-about',start:'top bottom',end:'bottom top',scrub:true}});
      $$('.company-metric,.company-founder,.company-direction-card,.company-value-card').forEach((node,index)=>gsap.fromTo(node,{y:24,x:index%2?travel*.35:-travel*.35,opacity:0},{y:0,x:0,opacity:1,duration:.68,delay:(index%4)*.07,ease:'power3.out',scrollTrigger:{trigger:node,start:'top 92%',once:true},onComplete:()=>gsap.set(node,{clearProps:'transform,opacity'})}));
      $$('.company-direction-image').forEach(figure=>{const image=$('img',figure),card=figure.closest('.company-direction-card');gsap.fromTo(image,{scale:1.1,opacity:.55},{scale:1,opacity:1,duration:1.05,ease:'power3.out',scrollTrigger:{trigger:card,start:'top 86%',once:true}});gsap.to(image,{yPercent:innerWidth<=640?0:-4,ease:'none',scrollTrigger:{trigger:card,start:'top bottom',end:'bottom top',scrub:true}});});
      gsap.fromTo('.company-secure-copy>*',{x:-travel,opacity:0},{x:0,opacity:1,duration:.68,stagger:.085,ease:'power3.out',scrollTrigger:{trigger:'.company-secure',start:'top 80%',once:true},onComplete:()=>gsap.set('.company-secure-copy>*',{clearProps:'transform,opacity'})});
      gsap.fromTo('.company-secure-art',{x:travel,scale:.88,opacity:0},{x:0,scale:1,opacity:1,duration:.95,ease:'power3.out',scrollTrigger:{trigger:'.company-secure',start:'top 78%',once:true},onComplete:()=>gsap.set('.company-secure-art',{clearProps:'transform,opacity'})});
      gsap.fromTo('.company-globe',{x:travel,scale:.9,opacity:0},{x:0,scale:1,opacity:1,duration:.95,ease:'power3.out',scrollTrigger:{trigger:'.company-ambition',start:'top 78%',once:true},onComplete:()=>gsap.set('.company-globe',{clearProps:'transform,opacity'})});
      gsap.to('.company-globe>img',{yPercent:-4,ease:'none',scrollTrigger:{trigger:'.company-ambition',start:'top bottom',end:'bottom top',scrub:true}});
    }else{
      gsap.utils.toArray('.content-section').forEach((section,i)=>{const targets=section.querySelectorAll('.section-topline,.section-heading,.capability,.section-image,.scene-mark,.product-card,.product-detail-intro,.product-detail-art,.product-detail-panel,.product-detail-list li,.product-sector-panel,.product-tech-panel,.product-detail-cta,.button');gsap.fromTo(targets,{y:30,opacity:.08},{y:0,opacity:1,duration:.82,stagger:.07,ease:'power2.out',scrollTrigger:{trigger:section,start:'top 78%',once:true}});if(section.matches('.product-detail'))gsap.to('.product-detail-art img',{yPercent:-3,ease:'none',scrollTrigger:{trigger:section,start:'top bottom',end:'bottom top',scrub:true}});const mark=section.querySelector('.scene-mark');if(mark)gsap.to(mark,{rotate:i%2?-12:12,y:-16,ease:'none',scrollTrigger:{trigger:section,start:'top bottom',end:'bottom top',scrub:true}});});
    }
  function initFooterMotion(){
    if(!$('.site-footer'))return;
    const compact=matchMedia('(max-width:760px)').matches,travel=compact?10:16,trigger={trigger:'.site-footer',start:'top 94%',once:true};
    const reveal=(selector,options={})=>{const nodes=$$(selector);if(!nodes.length)return;gsap.fromTo(nodes,{y:travel,opacity:0,...options.from},{y:0,x:0,scale:1,opacity:1,duration:options.duration??(compact?.48:.58),stagger:options.stagger??(compact?.055:.075),ease:'power3.out',scrollTrigger:trigger,onComplete:()=>gsap.set(nodes,{clearProps:'transform,opacity'})});};
    reveal('.footer-brand .brand-lockup',{from:{y:8,scale:.96}});
    reveal('.footer-brand>p',{from:{x:compact?-12:-20}});
    reveal('.footer-social>a',{from:{scale:.82},duration:.42});
    reveal('.footer-solutions h2,.footer-navigation h2',{from:{y:12}});
    reveal('.footer-solutions>a,.footer-navigation>a',{from:{x:compact?-8:-14},duration:compact?.42:.5,stagger:.04});
    reveal('.footer-touch>h2,.footer-touch>span',{from:{x:compact?-12:-20}});
    reveal('.footer-newsletter input,.footer-newsletter button',{from:{y:8,scale:.97},duration:.48,stagger:.08});
    reveal('.footer-bottom>span,.footer-bottom nav',{from:{y:8},duration:.42,stagger:.08});
  }
    const footer=$('.site-footer');
    if(footer&&'IntersectionObserver'in window){
      const footerObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;footerObserver.disconnect();initFooterMotion();}),{rootMargin:'320px 0px'});
      footerObserver.observe(footer);
    }else initFooterMotion();
  }
  let responsiveHeroMotion;
  function initHeroMotion(){
    if(!gsap||!ScrollTrigger||reducedMotion)return;
    responsiveHeroMotion?.revert();
    responsiveHeroMotion=gsap.matchMedia();
    responsiveHeroMotion.add({compact:'(max-width:760px)',tablet:'(min-width:761px) and (max-width:1200px)',wide:'(min-width:1201px)'},context=>{
      gsap.registerPlugin(ScrollTrigger);
      const compact=context.conditions.compact,title=$('.hero-content h1');
      if(isHome){if(!title.querySelector('.hero-word'))title.innerHTML=headlineMarkup(title.innerText);gsap.fromTo('.hero-word',{yPercent:115,opacity:0},{yPercent:0,opacity:1,duration:.78,stagger:.055,ease:'power3.out',delay:.12});}
      else if(route==='solutions'){gsap.fromTo('.solution-hero-line>span',{yPercent:110,opacity:0},{yPercent:0,opacity:1,duration:.78,stagger:.12,ease:'power3.out',delay:.13});gsap.fromTo('.hero-content',{x:-18,opacity:0},{x:0,opacity:1,duration:.7,delay:.16,ease:'power2.out'});}
      else if(route==='software-saas'){gsap.fromTo('.software-hero-line>span',{yPercent:115,opacity:0},{yPercent:0,opacity:1,duration:.88,stagger:.13,ease:'power3.out',delay:.16});gsap.fromTo('.hero-content',{x:-26,opacity:0},{x:0,opacity:1,duration:.82,delay:.16,ease:'power3.out'});gsap.fromTo('.software-hero-orbit',{scale:.68,opacity:0,rotate:-14},{scale:1,opacity:1,rotate:0,duration:.9,stagger:.12,delay:.36,ease:'back.out(1.3)'});}
      if(route==='contact'){
        gsap.fromTo('.hero-eyebrow',{y:compact?12:18,opacity:0},{y:0,opacity:1,duration:.58,ease:'power2.out',delay:.08});
        gsap.fromTo('.hero-content h1',{y:20,opacity:0},{y:0,opacity:1,duration:.72,ease:'power3.out',delay:.16});
        gsap.fromTo('.hero-lead',{x:compact?-14:-26,y:compact?6:0,opacity:0},{x:0,y:0,opacity:1,duration:.68,ease:'power2.out',delay:.28});
      }else if(route!=='products')gsap.fromTo('.hero-eyebrow,.hero-lead',{y:compact?16:24,opacity:0},{y:0,opacity:1,duration:.72,stagger:.16,ease:'power2.out',delay:.12});
      if(route!=='products')gsap.fromTo('.hero-actions .button',{y:compact?12:18,opacity:0},{y:0,opacity:1,duration:.68,stagger:.12,ease:'power3.out',delay:route==='contact' ? .42 : .34});
      if(isHome)gsap.fromTo('.hero-carousel',{y:12,opacity:0},{y:0,opacity:1,duration:.58,delay:.55});
      const heroImage=$('.hero-image'),heroScale=route==='products'?1.02:route==='cybersecurity'||route==='cloud'?1.012:1.018;
      gsap.fromTo(heroImage,{scale:heroScale*1.018},{scale:heroScale,duration:1.35,ease:'power2.out',clearProps:'scale'});
      if(!compact||route==='contact')gsap.to(heroImage,{yPercent:compact?1.2:route==='products'?1.2:route==='cybersecurity'?1.7:3.2,ease:'none',scrollTrigger:{trigger:'.page-hero',start:'top top',end:'bottom top',scrub:true}});
      initEditorialMotion();
    });
  }
  if(gsap&&ScrollTrigger&&!reducedMotion)afterFirstPaint(initHeroMotion);
  let viewportRefreshTimer=0;const refreshViewportGeometry=()=>{clearTimeout(viewportRefreshTimer);viewportRefreshTimer=setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{if(window.ScrollTrigger)ScrollTrigger.refresh();document.querySelectorAll('.swiper').forEach(node=>node.swiper?.update());})),120);};
  addEventListener('resize',refreshViewportGeometry,{passive:true});addEventListener('orientationchange',refreshViewportGeometry,{passive:true});addEventListener('load',refreshViewportGeometry,{once:true});document.fonts?.ready.then(refreshViewportGeometry);
  if('ResizeObserver'in window){const layoutObserver=new ResizeObserver(refreshViewportGeometry);[...document.querySelectorAll('.page-hero,.home-hero,.securecloud-hero,.site-footer,.cloud-ai-secure')].forEach(node=>layoutObserver.observe(node));}
  // Native scrolling is available immediately. Hydrate Lenis after first paint.
  if (!reducedMotion) {
    const initLenis = async () => {
      try {
        const { default: Lenis } = await import('./assets/vendor/lenis/lenis.mjs');
        if (document.hidden || reducedMotion) return;
        const lenis = new Lenis({ duration: 1.12, smoothWheel: true, touchMultiplier: 1.15 });
        if (gsap) gsap.ticker.add(time => lenis.raf(time * 1000));
        else { const tick = t => { lenis.raf(t); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
        if (gsap) gsap.ticker.lagSmoothing(0);
        if (ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
        window.__aznavoLenis = lenis;
      } catch (error) { console.warn('Smooth scrolling module unavailable; native scrolling remains active.', error); }
    };
    const scheduleLenis = () => ('requestIdleCallback' in window ? requestIdleCallback(initLenis, { timeout: 1800 }) : setTimeout(initLenis, 350));
    if (document.readyState === 'complete') scheduleLenis(); else addEventListener('load', scheduleLenis, { once: true });
  }

  function webgl(canvas, initialScene) {
    if (!canvas || reducedMotion || !THREE.WebGLRenderer) return;
    let renderer, raf = 0, current = initialScene;
    try {
      const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,0,8);
      renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.4));
      scene.add(new THREE.AmbientLight(0x9bcaff,2.35));const light=new THREE.PointLight(0x168cff,38,35);light.position.set(-2,2,5);scene.add(light);
      const group=new THREE.Group();scene.add(group);
      const blue=new THREE.MeshPhysicalMaterial({color:0x168cff,metalness:.24,roughness:.18,transparent:true,opacity:.9,emissive:0x063e9a,emissiveIntensity:.6});
      const cloudMaterial=blue.clone();cloudMaterial.opacity=.28;cloudMaterial.emissiveIntensity=.3;
      const silver=new THREE.MeshStandardMaterial({color:0xc9e6ff,metalness:.62,roughness:.24,wireframe:true,transparent:true,opacity:.72});
      const bright=new THREE.MeshBasicMaterial({color:0x62d5ff});
      const add=(geometry,material,x,y,z,scale=1)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.scale.setScalar(scale);group.add(m);return m;};
      const clear=()=>{for(const child of [...group.children]){group.remove(child);child.geometry?.dispose();}};
      const make=kind=>{
        clear();current=kind;
        if(kind==='cloud'||kind==='home'){
          if(canvas.closest('.securecloud-object')){
            const orbit=add(new THREE.TorusGeometry(2.45,.012,8,144),bright,0,-.08,-.25,.98);orbit.rotation.x=1.28;orbit.rotation.z=-.18;
            for(let i=0;i<18;i++){const point=add(new THREE.SphereGeometry(.026,10,8),bright,0,0,.08);point.userData.orbitIndex=i;}
          }else{
            [[-1.18,-.05,0,.76],[.8,-.02,0,.78],[-.38,.45,0,.82],[.42,.48,0,.9],[0,.06,.05,1.03]].forEach(([x,y,z,s])=>add(new THREE.SphereGeometry(.7,32,22),cloudMaterial,x,y,z,s));
            const orbit=add(new THREE.TorusGeometry(2.05,.018,8,120),bright,0,-.23,-.4,.84);orbit.rotation.x=1.28;orbit.rotation.z=-.22;
            for(let i=0;i<4;i++){const server=add(new THREE.BoxGeometry(.37,.78,.44),i%2?silver:blue,(i-1.5)*.48,-1.06,.16);server.userData.serverIndex=i;}
            add(new THREE.CylinderGeometry(1.45,1.55,.14,64),blue,0,-1.52,0,.92);
          }
        } else if(kind==='ai'){
          add(new THREE.BoxGeometry(1.7,.28,1.7),blue,0,0,0);add(new THREE.BoxGeometry(1.28,.13,1.28),silver,0,.2,0);
          for(let i=0;i<8;i++){const a=i*Math.PI/4;const pin=add(new THREE.BoxGeometry(.16,.07,.44),bright,Math.cos(a)*.96,0,Math.sin(a)*.96);pin.rotation.y=-a;}
          add(new THREE.TorusGeometry(2.1,.018,8,128),bright,0,0,-.45);add(new THREE.IcosahedronGeometry(.3,1),silver,0,.55,0,1.2);
          for(let i=0;i<8;i++){const p=add(new THREE.SphereGeometry(.04,8,8),bright,Math.sin(i*2.4)*2.3,Math.cos(i*1.7)*1.4,(i%3)*.18);p.userData.float=i;}
        } else if(kind==='security'||kind==='cybersecurity'||kind==='secure'){
          const shape=new THREE.Shape();shape.moveTo(0,1.65);shape.lineTo(1.28,1.12);shape.lineTo(1.08,-.32);shape.quadraticCurveTo(.8,-1.05,0,-1.55);shape.quadraticCurveTo(-.8,-1.05,-1.08,-.32);shape.lineTo(-1.28,1.12);shape.closePath();
          add(new THREE.ExtrudeGeometry(shape,{depth:.25,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:.11,bevelThickness:.12}),blue,0,0,0,.87);
          const shield=add(new THREE.ShapeGeometry(shape),silver,0,0,.3,.84);shield.material.side=THREE.DoubleSide;
          const ring=add(new THREE.TorusGeometry(1.95,.016,8,120),bright,0,0,-.2);ring.rotation.x=1.15;
        } else if(kind==='industry'){
          for(let i=0;i<9;i++)add(new THREE.BoxGeometry(.42,.55+(i%4)*.28,.45),i%2?blue:silver,(i%3-1)*.62,-.55+Math.floor(i/3)*.62,0);
        } else if(kind==='layers'||kind==='products'){
          for(let i=0;i<5;i++){const slab=add(new THREE.BoxGeometry(2.5,.18,1.05),i%2?blue:silver,0,(i-2)*.42,0);slab.rotation.y=.18;}
        } else if(kind==='software'){
          const glass=new THREE.MeshPhysicalMaterial({color:0x1a9cff,metalness:.36,roughness:.14,transparent:true,opacity:.38,emissive:0x064cbb,emissiveIntensity:.58,clearcoat:1,clearcoatRoughness:.12});
          const edge=new THREE.MeshBasicMaterial({color:0x6edfff,wireframe:true,transparent:true,opacity:.86});
          const cubes=[[-1.45,.62,.08,.82],[.9,.7,-.16,.9],[-.86,-.45,.32,.72],[1.48,-.4,.18,.72],[0,.12,.62,1.02]];
          cubes.forEach(([x,y,z,size],i)=>{const cube=add(new THREE.BoxGeometry(1,1,1),glass,x,y,z,size);cube.userData.float=i;cube.userData.rotate=1;const frame=add(new THREE.BoxGeometry(1.015,1.015,1.015),edge,x,y,z,size);frame.userData.float=i;frame.userData.rotate=1;});
          const platform=add(new THREE.TorusGeometry(2.35,.018,8,150),bright,0,-1.25,-.12);platform.rotation.x=1.4;
          const inner=add(new THREE.TorusGeometry(1.86,.01,8,128),bright,0,-1.27,-.08);inner.rotation.x=1.43;inner.rotation.z=.08;
          for(let i=0;i<24;i++){const bead=add(new THREE.SphereGeometry(.025,8,8),bright,0,0,.1);bead.userData.orbitIndex=i;}
        } else if(kind.startsWith('product-')){
          const seed=[...kind].reduce((sum,char)=>(sum*31+char.charCodeAt(0))>>>0,17),form=seed%4;
          const core=form===0?new THREE.OctahedronGeometry(.86,2):form===1?new THREE.DodecahedronGeometry(.88,1):form===2?new THREE.IcosahedronGeometry(.9,1):new THREE.TorusKnotGeometry(.72,.2,100,12);
          add(core,blue,0,0,0,1.05);add(new THREE.IcosahedronGeometry(1.2,1),silver,0,0,-.2,.9);
          const orbit=add(new THREE.TorusGeometry(1.95,.014,8,144),bright,0,0,-.3);orbit.rotation.x=.9+(form*.12);orbit.rotation.y=.2+(form*.16);
          const nodes=5+(seed%5);for(let i=0;i<nodes;i++){const a=i*Math.PI*2/nodes;const node=add(new THREE.SphereGeometry(.045+(i%3)*.012,10,8),bright,Math.cos(a)*2.12,Math.sin(a)*1.18,(i%3-.9)*.2);node.userData.float=i;}
        } else {add(new THREE.TorusKnotGeometry(1.1,.29,160,18),blue,0,0,0);add(new THREE.IcosahedronGeometry(1.55,1),silver,0,0,-.2);}
        renderer.render(scene,camera);
      };
      canvas._setScene=make;make(initialScene);
      const resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w<600?9:8;camera.updateProjectionMatrix();renderer.render(scene,camera);};
      const sizeObserver=new ResizeObserver(resize);sizeObserver.observe(canvas);resize();
      const animate=t=>{group.rotation.y=Math.sin(t*.00022)*.16;group.rotation.x=Math.sin(t*.00031)*.06;group.children.forEach(mesh=>{if(mesh.userData.serverIndex!==undefined)mesh.position.y=-1.06+Math.sin(t*.001+mesh.userData.serverIndex)*.025;if(mesh.userData.float!==undefined)mesh.position.y+=Math.sin(t*.001+mesh.userData.float)*.0008;if(mesh.userData.orbitIndex!==undefined){const a=t*.00018+mesh.userData.orbitIndex*Math.PI*2/18;mesh.position.set(Math.cos(a)*2.4,Math.sin(a*1.4)*.52,Math.sin(a)*.35);}});camera.position.x=Math.sin(t*.00014)*.16;camera.lookAt(0,0,0);renderer.render(scene,camera);raf=requestAnimationFrame(animate);};
      const visibility=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){if(!raf)raf=requestAnimationFrame(animate);}else{cancelAnimationFrame(raf);raf=0;}});visibility.observe(canvas);
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);},{once:true});
      canvas._destroy=()=>{cancelAnimationFrame(raf);visibility.disconnect();sizeObserver.disconnect();renderer.dispose();clear();};
    }catch(e){console.warn('Decorative 3D scene unavailable',e);if(renderer)renderer.dispose();}
  }
  function networkGlobe(canvas){
    if(!canvas||reducedMotion)return;
    let renderer,raf=0;
    try{
      renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0x000000,0);
      const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,30);camera.position.z=4.4;
      const globe=new THREE.Group();globe.position.x=-1.2;globe.rotation.x=.16;globe.rotation.z=-.07;scene.add(globe);
      const points=[];const count=26,golden=Math.PI*(3-Math.sqrt(5));
      for(let i=0;i<count;i++){
        const y=1-(i/(count-1))*2,r=Math.sqrt(1-y*y),theta=golden*i;
        points.push(new THREE.Vector3(Math.cos(theta)*r*1.34,y*1.34,Math.sin(theta)*r*1.34));
      }
      const pointGeometry=new THREE.SphereGeometry(.023,10,8);
      points.forEach((point,index)=>{const material=new THREE.MeshBasicMaterial({color:index%4===0?0xbaf5ff:0x24bfff,transparent:true,opacity:.62});const node=new THREE.Mesh(pointGeometry,material);node.position.copy(point);node.userData.pulse=index*.57;globe.add(node);});
      const lineMaterial=new THREE.LineBasicMaterial({color:0x27baff,transparent:true,opacity:.24});
      for(let i=0;i<points.length;i++)for(const step of [4,9]){const j=(i+step)%points.length;if(i>=j&&step!==4)continue;const from=points[i],to=points[j],mid=from.clone().add(to).normalize().multiplyScalar(1.4),curve=new THREE.QuadraticBezierCurve3(from,mid,to),line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(22)),lineMaterial);globe.add(line);}
      const resize=()=>{const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;renderer.setSize(width,height,false);camera.aspect=width/height;camera.position.z=width<500?4.85:4.45;camera.updateProjectionMatrix();renderer.render(scene,camera);};
      const size=new ResizeObserver(resize);size.observe(canvas);resize();canvas.dataset.globeReady='true';
      let motionProbe=0;const animate=time=>{globe.rotation.y=time*.000055;if(time-motionProbe>240){canvas.dataset.globeRotation=globe.rotation.y.toFixed(4);motionProbe=time;}globe.children.forEach(child=>{if(child.userData.pulse!==undefined)child.material.opacity=.42+Math.sin(time*.0016+child.userData.pulse)*.25;});renderer.render(scene,camera);raf=requestAnimationFrame(animate);};
      const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){if(!raf)raf=requestAnimationFrame(animate);}else{cancelAnimationFrame(raf);raf=0;}});observer.observe(canvas);
      canvas._destroy=()=>{cancelAnimationFrame(raf);observer.disconnect();size.disconnect();scene.traverse(object=>{object.geometry?.dispose();if(object.material){if(Array.isArray(object.material))object.material.forEach(material=>material.dispose());else object.material.dispose();}});renderer.dispose();};
    }catch(error){console.warn('Solutions globe unavailable; showing its photorealistic fallback image.',error);renderer?.dispose();}
  }
  let offscreenMotionObserver;const observedAmbientMotions=new WeakSet();
  function installOffscreenMotionPause(){
    if(!phaseTenPages.has(route)||reducedMotion||!('IntersectionObserver'in window))return;
    offscreenMotionObserver??=new IntersectionObserver(entries=>entries.forEach(entry=>{entry.target.style.animationPlayState=entry.isIntersecting?'running':'paused';}),{rootMargin:'140px 0px'});
    const nodes=[...document.querySelectorAll('main *')];let cursor=0;
    const scan=deadline=>{
      const animated=[];let checked=0;
      while(cursor<nodes.length&&(deadline.timeRemaining()>4||checked===0)&&checked<36){
        const el=nodes[cursor++];checked++;
        if(observedAmbientMotions.has(el))continue;
        const style=getComputedStyle(el);
        if(style.animationName==='none'||!style.animationIterationCount.split(',').some(value=>value.trim()==='infinite'))continue;
        observedAmbientMotions.add(el);animated.push(el);
      }
      animated.forEach(el=>{el.style.animationPlayState='paused';offscreenMotionObserver.observe(el);});
      if(cursor<nodes.length){if('requestIdleCallback'in window)requestIdleCallback(scan,{timeout:700});else setTimeout(()=>scan({timeRemaining:()=>8}),40);}
    };
    if('requestIdleCallback'in window)requestIdleCallback(scan,{timeout:700});else setTimeout(()=>scan({timeRemaining:()=>8}),40);
  }
  function initScenes(){
    const hasScenes=$$('.hero-webgl,[data-scene-mark],[data-network-globe]').length>0;
    if(!hasScenes||reducedMotion)return;
    const start=async()=>{
      try{await loadThree();}
      catch(error){console.warn('3D scene module unavailable; the supplied artwork remains visible.',error);return;}
      $$('.hero-webgl').forEach(el=>el.isConnected&&webgl(el,el.dataset.scene));
      $$('[data-scene-mark]').forEach(el=>el.isConnected&&webgl($('.scene-canvas',el),el.dataset.sceneMark));
      if(route==='solutions')$$('[data-network-globe]').forEach(el=>el.isConnected&&networkGlobe(el));
    };
    if(matchMedia('(max-width: 760px)').matches&&'requestIdleCallback'in window)requestIdleCallback(start,{timeout:2200});
    else start();
  }
  async function initSwipers(){
  if(!document.querySelector('.portfolio-swiper,.saas-carousel,.industry-carousel,.solutions-sector-carousel,.software-app-carousel,.software-sector-carousel'))return;
  try{await loadSwiper();}catch(error){console.warn('Carousel module unavailable; content remains accessible.',error);return;}
  $$('.portfolio-swiper').forEach(el => new Swiper(el,{roundLengths:true, slidesPerView:1.08, spaceBetween:16, speed:700, grabCursor:true, pagination:{el:$('.swiper-pagination',el),clickable:true}, navigation:{nextEl:$('.carousel-next',el),prevEl:$('.carousel-prev',el)}, breakpoints:{700:{slidesPerView:2.05,spaceBetween:22},1100:{slidesPerView:3.05,spaceBetween:24}} }));
    $$('.saas-carousel').forEach(el=>new Swiper(el,{roundLengths:true,slidesPerView:1.35,spaceBetween:12,speed:750,grabCursor:true,loop:false,rewind:true,autoplay:reducedMotion?false:{delay:5200,disableOnInteraction:false,pauseOnMouseEnter:true},navigation:{nextEl:$('.saas-next',el),prevEl:$('.saas-prev',el)},breakpoints:{540:{slidesPerView:2.4,spaceBetween:15},760:{slidesPerView:4.4,spaceBetween:13},920:{slidesPerView:5,spaceBetween:12},1100:{slidesPerView:5,spaceBetween:16}}}));
    $$('.industry-carousel').forEach(el=>new Swiper(el,{roundLengths:true,slidesPerView:1.12,spaceBetween:14,speed:720,grabCursor:true,rewind:true,navigation:{nextEl:$('.industry-next'),prevEl:$('.industry-prev')},breakpoints:{540:{slidesPerView:2.05,spaceBetween:15},760:{slidesPerView:2.6,spaceBetween:17},1100:{slidesPerView:3.35,spaceBetween:20},1500:{slidesPerView:4,spaceBetween:22}}}));
    $$('.solutions-sector-carousel').forEach(el=>new Swiper(el,{roundLengths:true,slidesPerView:1.08,spaceBetween:14,speed:820,grabCursor:true,rewind:true,watchOverflow:true,navigation:{nextEl:$('.solutions-sector-next',el),prevEl:$('.solutions-sector-prev',el)},breakpoints:{540:{slidesPerView:1.65,spaceBetween:14},760:{slidesPerView:2.25,spaceBetween:15},1000:{slidesPerView:2.8,spaceBetween:16},1250:{slidesPerView:3.65,spaceBetween:18},1500:{slidesPerView:4,spaceBetween:20}}}));
    $$('.software-app-carousel').forEach(el=>new Swiper(el,{roundLengths:true,slidesPerView:1.08,spaceBetween:14,speed:760,roundLengths:true,grabCursor:true,rewind:true,watchOverflow:true,autoplay:reducedMotion?false:{delay:5600,disableOnInteraction:false,pauseOnMouseEnter:true},pagination:{el:$('.software-app-pagination',el),clickable:true},navigation:{nextEl:$('.software-app-next'),prevEl:$('.software-app-prev')},breakpoints:{540:{slidesPerView:1.55,spaceBetween:16},760:{slidesPerView:2.1,spaceBetween:18},1100:{slidesPerView:3,spaceBetween:20},1440:{slidesPerView:3.15,spaceBetween:24}}}));
    $$('.software-sector-carousel').forEach(el=>new Swiper(el,{roundLengths:true,slidesPerView:1.08,spaceBetween:14,speed:780,grabCursor:true,rewind:true,watchOverflow:true,navigation:{nextEl:$('.software-sector-next'),prevEl:$('.software-sector-prev')},breakpoints:{540:{slidesPerView:1.7,spaceBetween:15},760:{slidesPerView:2.4,spaceBetween:18},1100:{slidesPerView:3.4,spaceBetween:20},1500:{slidesPerView:4,spaceBetween:22}}}));
  }
  initScenes();initSwipers();
  afterFirstPaint(()=>{installHomeVisibilityFallback();initPremiumSectionInteractions();installOffscreenMotionPause();});
  function refreshHome(){
    if(window.ScrollTrigger)ScrollTrigger.getAll().forEach(t=>t.kill());
    $$('.hero-webgl,[data-scene-mark] canvas,[data-network-globe]').forEach(canvas=>canvas._destroy?.());
    $$('.portfolio-swiper,.saas-carousel,.industry-carousel,.solutions-sector-carousel,.software-app-carousel,.software-sector-carousel').forEach(el=>el.swiper?.destroy(true,true));
    renderContent(true);setCopy();addMobileImageSources(document);installCompanyReveals();initPremiumSectionInteractions();initScenes();initSwipers();installOffscreenMotionPause();if(!reducedMotion)initHeroMotion();
    if(window.ScrollTrigger)ScrollTrigger.refresh();
  }
  $$('.language-option').forEach(button=>button.addEventListener('click',()=>{lang=button.dataset.lang;localStorage.setItem('aznavo-lang',lang);const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState({},'',u);refreshHome();}));
  if(isHome){
    const heroImage=$('.hero-image'), title=$('.hero-content h1');let sceneTimer;
    const showScene=(index,animate=true)=>{activeHomeScene=(index+homeScenes.length)%homeScenes.length;const paint=()=>{setCopy();if(gsap&&!reducedMotion){title.innerHTML=headlineMarkup(title.innerText);gsap.fromTo('.hero-word',{yPercent:100,opacity:0},{yPercent:0,opacity:1,duration:.56,stagger:.035,ease:'power3.out'});gsap.fromTo('.hero-actions .button',{y:10,opacity:.65},{y:0,opacity:1,duration:.4,stagger:.08});}};
      if(animate&&gsap&&!reducedMotion){gsap.to(heroImage,{opacity:.35,scale:1.035,duration:.22,onComplete:()=>{paint();gsap.to(heroImage,{opacity:1,scale:1,duration:.55,ease:'power2.out'});}});}else paint();
    };
    $$('.hero-scene-button').forEach(button=>button.addEventListener('click',()=>{showScene(Number(button.dataset.sceneIndex));clearInterval(sceneTimer);sceneTimer=setInterval(()=>showScene(activeHomeScene+1),8500);}));
    sceneTimer=setInterval(()=>{if(!document.hidden&&scrollTop()<innerHeight*.5&&!$('.home-hero:hover')&&!$('.home-hero :focus-within'))showScene(activeHomeScene+1);},8500);
  }

  const progress = $('.scroll-progress span'); let previousY = scrollTop();
  const updateScroll = () => { const y=scrollTop(), delta=y-previousY, max=document.documentElement.scrollHeight-innerHeight; progress.style.transform=`scaleX(${max>0?y/max:0})`; header.classList.toggle('scrolled',y>36); if(y<64||delta<-3)header.classList.remove('header-hidden');else if(y>140&&delta>3)header.classList.add('header-hidden'); previousY=y; };
  addEventListener('scroll',updateScroll,{passive:true}); updateScroll();
  menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',tx(open?'closeNavigation':'openNavigation'));menu.classList.toggle('active',open);});
  $$('.nav-disclosure').forEach(button=>button.addEventListener('click',()=>{const open=button.closest('.nav-group').classList.toggle('menu-open');button.setAttribute('aria-expanded',String(open));}));
  const closeNavigation=({restoreFocus=false}={})=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.classList.remove('active');$$('.nav-group.menu-open').forEach(group=>{group.classList.remove('menu-open');$('.nav-disclosure',group).setAttribute('aria-expanded','false');});if(restoreFocus)menu.focus();};
  document.addEventListener('click',e=>{if(!e.target.closest('.nav-group'))$$('.nav-group.menu-open').forEach(group=>{group.classList.remove('menu-open');$('.nav-disclosure',group).setAttribute('aria-expanded','false');});if(nav.classList.contains('open')&&!header.contains(e.target))closeNavigation();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(nav.classList.contains('open')||$('.nav-group.menu-open'))){closeNavigation({restoreFocus:true});}});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>closeNavigation()));
  document.addEventListener('click',e=>{const a=e.target.closest('a[href$=".html"],a[href*=".html?"],a[href*=".html#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0||a.target==='_blank')return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname&&u.hash)return;e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=u.href,220);});
  const form=$('.contact-form');
  if(form)form.addEventListener('submit',async e=>{e.preventDefault();const status=$('.form-message',form),button=$('.submit-button',form),label=$('[data-copy="send"]',button);if(button.disabled)return;if(!form.reportValidity()){status.textContent=tx('required');status.className='form-message error';return;}const data=Object.fromEntries(new FormData(form));if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){status.textContent=tx('emailError');status.className='form-message error';return;}data.lang=lang;button.disabled=true;button.setAttribute('aria-busy','true');if(label)label.textContent=tx('busy');status.textContent='';try{const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await response.json().catch(()=>({}));if(!response.ok){const messageKey=result.error==='service_not_configured'?'serviceUnavailable':result.error==='rate_limited'?'rateLimited':'error';status.textContent=tx(messageKey);status.className='form-message error';return;}status.textContent=tx('success');status.className='form-message success';form.reset();form.dispatchEvent(new CustomEvent('contact:reset'));}catch{status.textContent=tx('network');status.className='form-message error';}finally{button.disabled=false;button.removeAttribute('aria-busy');if(label)label.textContent=tx('send');}});
  const emailForm=$('.footer-newsletter');if(emailForm)emailForm.addEventListener('submit',e=>{e.preventDefault();const input=$('input[type=email]',emailForm),status=$('.footer-newsletter-status',emailForm);if(!input.reportValidity())return;const u=new URL('contact.html',location.href);u.searchParams.set('email',input.value.trim());u.searchParams.set('lang',lang);location.href=u.href;});
  if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reducedMotion){const core=document.createElement('span'),ring=document.createElement('span');core.className='cursor-core';ring.className='cursor-ring';core.setAttribute('aria-hidden','true');ring.setAttribute('aria-hidden','true');document.body.append(core,ring);document.documentElement.classList.add('has-custom-cursor');const moveX=gsap?.quickTo(ring,'x',{duration:.34,ease:'power3'}),moveY=gsap?.quickTo(ring,'y',{duration:.34,ease:'power3'});addEventListener('pointermove',e=>{core.style.left=`${e.clientX}px`;core.style.top=`${e.clientY}px`;if(moveX){moveX(e.clientX);moveY(e.clientY);}else{ring.style.left=`${e.clientX}px`;ring.style.top=`${e.clientY}px`;}core.classList.add('visible');ring.classList.add('visible');const target=e.target.closest('a,button'),contactCard=route==='contact'&&target?.matches('.contact-detail-card,.contact-expert-card');if(target&&gsap&&!contactCard){const rect=target.getBoundingClientRect(),dx=(e.clientX-(rect.left+rect.width/2))*.09,dy=(e.clientY-(rect.top+rect.height/2))*.09;gsap.to(target,{x:dx,y:dy,duration:.25,ease:'power2.out',overwrite:true});}}, {passive:true});document.addEventListener('pointerover',e=>{const target=e.target.closest('a,button,[data-depth],.industry-card,.saas-card');ring.classList.toggle('hover',!!target);}, {passive:true});document.addEventListener('pointerout',e=>{const target=e.target.closest('a,button');if(target&&gsap&&!(route==='contact'&&target.matches('.contact-detail-card,.contact-expert-card')))gsap.to(target,{x:0,y:0,duration:.35,ease:'power2.out',overwrite:true});});}
  if(form){const params=new URLSearchParams(location.search);if(params.has('demo'))$('[name="inquiry"]',form).selectedIndex=1;}
})();

