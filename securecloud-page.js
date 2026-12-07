import Swiper from './assets/vendor/swiper/swiper-bundle.mjs';

(() => {
  const data = window.SECURECLOUD_CONTENT;
  if (!data || document.body.dataset.page !== 'securecloud') return;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const langIndex = () => document.documentElement.lang === 'fr' ? 1 : 0;
  const text = value => Array.isArray(value) ? value[langIndex()] : value;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const arrow = '<svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>';
  const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
  const icons = [
    '<path d="M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z"/><path d="M8 12h8m-4-4v8"/>',
    '<path d="M4 6h11l5 5v7H4z"/><path d="M15 6v5h5M7 14h10m-10 3h7"/>',
    '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><path d="M8 6h5a3 3 0 0 1 3 3v1m-8 8h5a3 3 0 0 0 3-3v-1"/>',
    '<path d="M12 3 20 6v5c0 5-3.2 8.2-8 10-4.8-1.8-8-5-8-10V6z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    '<path d="M5 5h14v14H5z"/><path d="M8 9h8M8 12h8M8 15h5"/>'
  ];
  const symbol = (index, extra = '') => `<svg class="${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[index % icons.length]}</svg>`;
  const flowIconNames = ['document', 'lock', 'secure-cloud', 'shielded-user'];
  const flowIcons = [
    '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
    '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1"/><path d="M12 16v2"/>',
    '<path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 9a4.5 4.5 0 0 0 1 9Z"/><path d="m12 10 2.4 1v2c0 1.4-.9 2.4-2.4 3.3-1.5-.9-2.4-1.9-2.4-3.3v-2z"/>',
    '<circle cx="9" cy="8" r="3"/><path d="M3 19v-1a6 6 0 0 1 10.8-3.6"/><path d="m17 12 4 1.5v3c0 2-1.2 3.4-3 4.5-1.8-1.1-3-2.5-3-4.5v-3z"/><path d="m16.7 16.5 1 1 2-2"/>'
  ];
  const flowSymbol = index => `<svg class="securecloud-flow-icon securecloud-flow-icon--${flowIconNames[index]}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${flowIcons[index]}</svg>`;
  const asset = name => `assets/brand-home/${name}.webp`;
  const contactDemo = 'contact.html?product=SecureCloud&demo=1';
  const contactTeam = 'contact.html?product=SecureCloud';
  const sectionTitle = (block, extra = '') => `<div class="securecloud-section-head ${extra}"><p class="mini-eyebrow">${esc(text(block.eyebrow))}</p><h2>${esc(text(block.title))}</h2>${block.copy ? `<p>${esc(text(block.copy))}</p>` : ''}</div>`;

  function render() {
    const i = langIndex();
    const featureCards = data.features.cards.map((card, index) => `<article class="securecloud-feature-card securecloud-glass-card securecloud-motion-target" style="--card-index:${index}"><span class="securecloud-feature-art"><img src="${asset(card.image)}" alt="" loading="lazy"></span><div class="securecloud-feature-copy"><span class="securecloud-feature-number">${String(index + 1).padStart(2, '0')}</span><h3>${esc(text(card.title))}</h3><p>${esc(text(card.text))}</p></div><span class="securecloud-feature-arrow" aria-hidden="true">${arrow}</span></article>`).join('');
    const benefitCards = data.benefits.cards.map((card, index) => `<article class="securecloud-benefit-card securecloud-glass-card securecloud-motion-target" style="--card-index:${index}"><span class="securecloud-benefit-art"><img src="${asset(card.image)}" alt="" loading="lazy"></span><h3>${esc(text(card.title))}</h3><p>${esc(text(card.text))}</p><span class="securecloud-card-arrow" aria-hidden="true">${arrow}</span></article>`).join('');
    const sectorCards = data.audiences.cards.map(card => `<article class="securecloud-audience-card swiper-slide securecloud-motion-target"><figure><img src="assets/brand-home/${card.image}.webp" alt="" loading="lazy"></figure><div><h3>${esc(text(card.title))}</h3><p>${esc(text(card.text))}</p></div></article>`).join('');
    const flow = data.security.flow.steps.map((step, index) => `<li class="securecloud-flow-step securecloud-motion-target"><span class="securecloud-flow-node">${flowSymbol(index)}</span><span class="securecloud-flow-label">${esc(text(step))}</span></li>`).join('');
    const securityMechanisms = data.security.mechanisms.map(item => `<article class="securecloud-mechanism-card securecloud-glass-card securecloud-motion-target"><strong>${esc(item.name)}</strong><span>${esc(text(item.detail))}</span></article>`).join('');
    const whyCards = data.why.cards.map((card, index) => `<article class="securecloud-why-card securecloud-glass-card securecloud-motion-target"><span class="securecloud-why-card-icon">${symbol(card.icon)}</span><div><h3>${esc(text(card.title))}</h3><p>${esc(text(card.text))}</p></div><span class="securecloud-why-card-index">0${index + 1}</span></article>`).join('');
    const points = (list, extra = '') => `<ul class="securecloud-check-list ${extra}">${list.map((item, index) => `<li class="securecloud-motion-target ${extra ? `${extra}-item` : ''}">${check}<span>${esc(text(item))}</span></li>`).join('')}</ul>`;
    $('#page-content').innerHTML = `
      <section class="securecloud-intro" id="securecloud-overview"><div class="securecloud-intro-inner wrap"><div class="securecloud-intro-title securecloud-motion-target"><p class="mini-eyebrow">${esc(text(data.intro.eyebrow))}</p><h2>${esc(text(data.intro.title))}</h2></div><span class="securecloud-intro-rule" aria-hidden="true"></span><p class="securecloud-intro-copy securecloud-motion-target">${esc(text(data.intro.copy))}</p></div></section>
      <section class="securecloud-benefits" aria-labelledby="securecloud-benefits-title"><div class="wrap"><div class="securecloud-section-head securecloud-centered-head"><p class="mini-eyebrow">${esc(text(data.benefits.eyebrow))}</p><h2 id="securecloud-benefits-title">${esc(text(data.benefits.title))}</h2></div><div class="securecloud-benefit-grid">${benefitCards}</div></div></section>
      <section class="securecloud-security" id="securecloud-security"><img class="securecloud-security-image" src="assets/brand-home/securecloud-security-panorama-v2.webp" alt="${esc(langIndex() ? 'Bouclier de sécurité en verre autour d’un cadenas, sur fond de data center' : 'Glass security shield around a padlock inside a data center')}" loading="lazy"><div class="securecloud-security-tint"></div><div class="securecloud-security-inner wrap"><div class="securecloud-security-copy securecloud-motion-target"><p class="mini-eyebrow">${esc(text(data.security.eyebrow))}</p><h2>${esc(text(data.security.title))}</h2><p>${esc(text(data.security.copy))}</p>${points(data.security.points)}<div class="securecloud-mechanism-grid">${securityMechanisms}</div><a class="button button-light securecloud-sales-button" href="${contactTeam}"><span>${esc(langIndex() ? 'Contacter notre équipe' : 'Contact our team')}</span><span>${arrow}</span></a></div></div></section>
      <section class="securecloud-flow" aria-labelledby="securecloud-flow-title"><div class="wrap"><div class="securecloud-flow-heading securecloud-motion-target"><p class="mini-eyebrow">${esc(langIndex() ? 'PARTAGE ET PROTECTION' : 'PROTECTION & SHARING')}</p><h2 id="securecloud-flow-title">${esc(text(data.security.flow.title))}</h2></div><div class="securecloud-flow-track"><span class="securecloud-flow-progress" aria-hidden="true"></span><ol>${flow}</ol></div></div></section>
      <section class="securecloud-features" id="securecloud-features"><div class="wrap"><div class="securecloud-section-head"><p class="mini-eyebrow">${esc(text(data.features.eyebrow))}</p><h2>${esc(text(data.features.title))}</h2></div><div class="securecloud-feature-grid">${featureCards}</div></div></section>
      <section class="securecloud-spaces" aria-labelledby="securecloud-spaces-title"><div class="wrap securecloud-spaces-inner"><figure class="securecloud-spaces-visual securecloud-motion-target"><img src="assets/brand-home/securecloud-collaboration-3d-v2.webp" alt="${esc(text(data.spaces.imageAlt))}" loading="lazy"><span class="securecloud-spaces-orbit" aria-hidden="true"></span></figure><div class="securecloud-spaces-copy"><p class="mini-eyebrow">${esc(text(data.spaces.eyebrow))}</p><h2 id="securecloud-spaces-title">${esc(text(data.spaces.title))}</h2><div class="securecloud-space-panels"><article class="securecloud-space-panel securecloud-glass-card securecloud-motion-target"><span>${symbol(1)}</span><h3>${esc(text(data.spaces.personalTitle))}</h3><p>${esc(text(data.spaces.personalCopy))}</p></article><article class="securecloud-space-panel securecloud-glass-card securecloud-motion-target"><span>${symbol(2)}</span><h3>${esc(text(data.spaces.orgTitle))}</h3><p>${esc(text(data.spaces.orgCopy))}</p><div class="securecloud-role-list">${data.spaces.roleDescriptions.map(role => `<div><strong>${esc(role.name)}</strong><span>${esc(text(role.detail))}</span></div>`).join('')}</div><p class="securecloud-role-note">${esc(text(data.spaces.roleScope))}</p></article></div></div></div></section>
      <section class="securecloud-ai"><img class="securecloud-ai-background" src="assets/brand-home/ai-ocr-banner.webp" alt="${esc(text(data.ai.imageAlt))}" loading="lazy"><div class="securecloud-ai-shade"></div><div class="securecloud-ai-core-glow" aria-hidden="true"></div><div class="securecloud-ai-inner wrap"><div class="securecloud-ai-copy securecloud-motion-target"><p class="mini-eyebrow">${esc(text(data.ai.eyebrow))}</p><h2>${esc(text(data.ai.title))}</h2><p class="securecloud-ai-description">${esc(text(data.ai.copy))}</p>${points(data.ai.points, 'securecloud-ai-points')}<a class="text-link" href="${contactTeam}">${esc(langIndex() ? 'Contacter notre équipe' : 'Contact our team')}<span>${arrow}</span></a></div></div><span class="securecloud-ai-scan" aria-hidden="true"></span><span class="securecloud-ai-data" aria-hidden="true"></span></section>
      <section class="securecloud-audiences"><div class="wrap"><div class="securecloud-section-head securecloud-audience-heading"><p class="mini-eyebrow">${esc(text(data.audiences.eyebrow))}</p><h2>${esc(text(data.audiences.title))}</h2><div class="securecloud-swiper-controls"><button class="securecloud-swiper-prev" type="button" aria-label="${esc(langIndex() ? 'Secteur précédent' : 'Previous sector')}">${arrow}</button><button class="securecloud-swiper-next" type="button" aria-label="${esc(langIndex() ? 'Secteur suivant' : 'Next sector')}">${arrow}</button></div></div><div class="securecloud-audience-carousel swiper"><div class="swiper-wrapper">${sectorCards}</div></div></div></section>
      <section class="securecloud-offer"><div class="wrap securecloud-offer-inner securecloud-motion-target"><div><p class="mini-eyebrow">${esc(text(data.offer.eyebrow))}</p><h2>${esc(text(data.offer.title))}</h2><p>${esc(text(data.offer.copy))}</p></div><a class="button button-light" href="${contactTeam}"><span>${esc(text(data.offer.button))}</span><span>${arrow}</span></a></div></section>
      <section class="securecloud-why"><div class="securecloud-why-background" aria-hidden="true"></div><div class="wrap securecloud-why-inner"><div class="securecloud-why-copy securecloud-motion-target"><p class="mini-eyebrow">${esc(text(data.why.eyebrow))}</p><h2>${esc(text(data.why.title))}</h2><p>${esc(text(data.why.copy))}</p><a class="button button-light" href="${contactDemo}"><span>${esc(langIndex() ? 'Demander une démonstration' : 'Request a demo')}</span><span>${arrow}</span></a></div><figure class="securecloud-why-art securecloud-motion-target"><img src="assets/brand-home/securecloud-why-hologram-v2.webp" alt="" loading="lazy"></figure><div class="securecloud-why-cards">${whyCards}</div></div></section>
      <section class="securecloud-final-cta"><div class="securecloud-final-wave" aria-hidden="true"></div><div class="wrap securecloud-final-inner securecloud-motion-target"><div><p class="mini-eyebrow">${esc(text(data.final.eyebrow))}</p><h2>${esc(text(data.final.title))}</h2><p>${esc(text(data.final.copy))}</p></div><div class="securecloud-final-actions"><a class="button button-light" href="${contactDemo}"><span>${esc(text(data.final.primary))}</span><span>${arrow}</span></a><a class="button button-glass" href="${contactTeam}"><span>${esc(text(data.final.secondary))}</span><span>${arrow}</span></a></div></div></section>`;
    $('.securecloud-hero-claim').textContent = text(data.hero.tagline);
    $('.securecloud-hero-primary').textContent = text(data.hero.primary);
    $('.securecloud-hero-secondary').textContent = text(data.hero.secondary);
    $$('.securecloud-breadcrumbs [data-sc-breadcrumb]').forEach(el => el.textContent = text(data.breadcrumb[Number(el.dataset.scBreadcrumb)]));
    $$('.nav-popover [data-copy="menuSecurecloud"], .footer-column [data-copy="menuSecurecloud"]').forEach(link => link.href = 'securecloud.html');
    const activeSolutions = $('.nav-parent [data-nav="solutions"]');
    if (activeSolutions) { activeSolutions.classList.add('active'); activeSolutions.setAttribute('aria-current', 'page'); }
    // Keep the panoramic background prepared for this page; the foreground cloud is a separate transparent render.
    $('.hero-image').src = 'assets/brand-home/securecloud-hero-background-v2.webp';
    const root = $('#page-content');
    root.classList.toggle('securecloud-language-fr', i === 1);
    root.querySelectorAll('.securecloud-motion-target').forEach(el => el.style.removeProperty('opacity'));
    initCarousel();
    initInteractions();
    initAnimations();
  }

  function initCarousel() {
    const el = $('.securecloud-audience-carousel');
    if (!el) return;
    el.swiper?.destroy(true, true);
    new Swiper(el, { slidesPerView: 1.12, spaceBetween: 14, speed: 780, grabCursor: true, rewind: true, navigation: { nextEl: $('.securecloud-swiper-next'), prevEl: $('.securecloud-swiper-prev') }, breakpoints: { 540: { slidesPerView: 2.1, spaceBetween: 16 }, 820: { slidesPerView: 3.2, spaceBetween: 18 }, 1220: { slidesPerView: 4, spaceBetween: 20 } } });
  }

  function initInteractions() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    $$('.securecloud-glass-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect(), x = event.clientX - rect.left, y = event.clientY - rect.top;
        card.style.setProperty('--spot-x', `${x}px`); card.style.setProperty('--spot-y', `${y}px`);
        if (event.pointerType === 'mouse' && !reduced) { card.style.setProperty('--tilt-x', `${-(y / rect.height - .5) * 3}deg`); card.style.setProperty('--tilt-y', `${(x / rect.width - .5) * 3.5}deg`); }
      }, { passive: true });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--spot-x', '50%'); card.style.setProperty('--spot-y', '50%'); card.style.setProperty('--tilt-x', '0deg'); card.style.setProperty('--tilt-y', '0deg'); }, { passive: true });
    });
  }

  function initAnimations() {
    const gsap = window.gsap, ST = window.ScrollTrigger, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!gsap || !ST || reduced) return;
    gsap.registerPlugin(ST);
    const responsiveMotion = gsap.matchMedia();
    responsiveMotion.add({compact:'(max-width:760px)',tablet:'(min-width:761px) and (max-width:1200px)',wide:'(min-width:1201px)'},()=>{
    const mobile = matchMedia('(max-width: 760px)').matches;
    const distance = mobile ? 24 : 46;
    gsap.fromTo('.securecloud-hero h1 span span', { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .82, stagger: .1, ease: 'power3.out', delay: .15 });
    gsap.fromTo('.securecloud-hero-claim', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .68, delay: .38, ease: 'power3.out' });
    gsap.fromTo('.securecloud-hero-visual', { opacity: 0 }, { opacity: 1, duration: .9, delay: .2, ease: 'power2.out' });
    gsap.fromTo('.securecloud-hero-ornaments span', { opacity: 0 }, { opacity: 1, duration: .55, stagger: .12, delay: .38, ease: 'power2.out' });
    gsap.fromTo('.securecloud-intro-title', { x: -distance, opacity: 0 }, { x: 0, opacity: 1, duration: .78, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-intro', start: 'top 82%', once: true } });
    gsap.fromTo('.securecloud-intro-copy', { x: distance, opacity: 0 }, { x: 0, opacity: 1, duration: .78, delay: .1, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-intro', start: 'top 82%', once: true } });
    gsap.fromTo('.securecloud-intro-rule', mobile ? { scaleX: 0 } : { scaleY: 0 }, { ...(mobile ? { scaleX: 1, transformOrigin: 'left center' } : { scaleY: 1, transformOrigin: 'top' }), duration: .8, ease: 'power2.inOut', scrollTrigger: { trigger: '.securecloud-intro', start: 'top 82%', once: true } });
    gsap.fromTo('.securecloud-benefit-card', { x: index => index < 2 ? -distance : distance, y: 18, opacity: 0, rotateY: index => index < 2 ? -7 : 7 }, { x: 0, y: 0, opacity: 1, rotateY: 0, duration: .72, stagger: .11, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-benefits', start: 'top 80%', once: true } });
    gsap.fromTo('.securecloud-security-image', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)', duration: 1.05, ease: 'power3.inOut', scrollTrigger: { trigger: '.securecloud-security', start: 'top 80%', once: true } });
    gsap.fromTo('.securecloud-security-copy>*', { x: distance, opacity: 0 }, { x: 0, opacity: 1, duration: .68, stagger: .09, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-security', start: 'top 77%', once: true } });
    gsap.fromTo('.securecloud-flow-progress', mobile ? { scaleY: 0 } : { scaleX: 0 }, { ...(mobile ? { scaleY: 1 } : { scaleX: 1 }), ease: 'none', scrollTrigger: { trigger: '.securecloud-flow', start: 'top 75%', end: 'bottom 65%', scrub: true } });
    gsap.fromTo('.securecloud-flow-step', { y: 24, opacity: 0, scale: .94 }, { y: 0, opacity: 1, scale: 1, duration: .6, stagger: .13, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.securecloud-flow', start: 'top 80%', once: true } });
    gsap.fromTo('.securecloud-feature-card', { x: index => index % 2 ? distance : -distance, y: 18, opacity: 0, rotateY: index => index % 2 ? 5 : -5 }, { x: 0, y: 0, opacity: 1, rotateY: 0, duration: .66, stagger: .075, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-features', start: 'top 82%', once: true } });
    gsap.to('.securecloud-spaces-visual img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.securecloud-spaces', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.securecloud-spaces-copy>*', { x: distance, opacity: 0 }, { x: 0, opacity: 1, duration: .68, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-spaces', start: 'top 80%', once: true } });
    gsap.fromTo('.securecloud-space-panel', { y: 28, opacity: 0, rotateY: -5 }, { y: 0, opacity: 1, rotateY: 0, duration: .72, stagger: .14, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-spaces', start: 'top 77%', once: true } });
    gsap.fromTo('.securecloud-ai-copy .mini-eyebrow, .securecloud-ai-copy h2, .securecloud-ai-copy .securecloud-ai-description, .securecloud-ai-copy>.text-link', { x: distance, opacity: 0 }, { x: 0, opacity: 1, duration: .7, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-ai', start: 'top 78%', once: true } });
    gsap.fromTo('.securecloud-ai-copy .securecloud-ai-description', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)', duration: .85, delay: .2, ease: 'power2.out', scrollTrigger: { trigger: '.securecloud-ai', start: 'top 76%', once: true } });
    gsap.fromTo('.securecloud-ai-points-item', { x: distance * .7, opacity: 0 }, { x: 0, opacity: 1, duration: .58, stagger: .14, delay: .18, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-ai', start: 'top 72%', once: true } });
    gsap.fromTo('.securecloud-ai-points-item svg', { scale: .65, rotate: -24 }, { scale: 1, rotate: 0, duration: .55, stagger: .14, delay: .2, ease: 'back.out(2)', scrollTrigger: { trigger: '.securecloud-ai', start: 'top 72%', once: true } });
    gsap.fromTo('.securecloud-ai-background', { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.securecloud-ai', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.securecloud-audience-card', { y: 24, opacity: 0, clipPath: 'inset(12% 0 0)' }, { y: 0, opacity: 1, clipPath: 'inset(0 0 0)', duration: .66, stagger: .09, ease: 'power2.out', scrollTrigger: { trigger: '.securecloud-audiences', start: 'top 82%', once: true } });
    gsap.fromTo('.securecloud-offer-inner>*', { x: -distance, opacity: 0 }, { x: 0, opacity: 1, duration: .66, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-offer', start: 'top 82%', once: true } });
    gsap.fromTo('.securecloud-why-copy>*', { x: -distance, opacity: 0 }, { x: 0, opacity: 1, duration: .65, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-why', start: 'top 80%', once: true } });
    gsap.fromTo('.securecloud-why-art', { scale: .82, y: 26, opacity: 0, rotateY: 12 }, { scale: 1, y: 0, opacity: 1, rotateY: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-why', start: 'top 80%', once: true } });
    gsap.fromTo('.securecloud-why-card', { x: distance, y: 18, opacity: 0, rotateY: 7 }, { x: 0, y: 0, opacity: 1, rotateY: 0, duration: .68, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.securecloud-why-cards', start: 'top 84%', once: true } });
    gsap.fromTo('.securecloud-final-inner>*', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .65, stagger: .12, ease: 'power2.out', scrollTrigger: { trigger: '.securecloud-final-cta', start: 'top 85%', once: true } });
    if (!window.__secureCloudRefreshBound) { window.__secureCloudRefreshBound = true; addEventListener('load', () => ST.refresh(), { once: true }); }
    });
  }

  function installVisibilityFallback() {
    const targets = [...new Set([...$$('.securecloud-motion-target'), ...$$('.securecloud-ai-copy>*'), ...$$('.securecloud-ai-points-item svg'), ...$$('.securecloud-hero-visual'), ...$$('.securecloud-hero-ornaments span'), ...$$('.site-footer .footer-main>*'), ...$$('.site-footer .footer-bottom>*')])];
    const forceVisible = el => { el.style.setProperty('opacity', '1', 'important'); el.style.setProperty('visibility', 'visible', 'important'); el.style.setProperty('transform', 'none', 'important'); el.style.setProperty('clip-path', 'none', 'important'); };
    if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) { targets.forEach(forceVisible); return; }
    const armed = new WeakSet();
    const arm = el => { if (armed.has(el)) return; armed.add(el); setTimeout(() => { if (!el.isConnected) return; const style = getComputedStyle(el); if (Number(style.opacity) < .98 || style.visibility === 'hidden') forceVisible(el); }, 2400); };
    if ('IntersectionObserver' in window) { const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { observer.unobserve(entry.target); arm(entry.target); } }), { threshold: .01 }); targets.forEach(el => observer.observe(el)); }
    const recover = () => targets.forEach(forceVisible);
    addEventListener('error', recover); addEventListener('unhandledrejection', recover);
  }

  function prepareHero() {
    const title = $('.securecloud-hero h1');
    title.innerHTML = `<span class="securecloud-title-line"><span>AZNAVO SecureCloud</span></span>`;
    $('.securecloud-hero-claim').innerHTML = text(data.hero.tagline).split(/(?<=\.)\s+/u).map(line => `<span class="securecloud-claim-line"><span>${esc(line)}</span></span>`).join('');
    $('.hero-image').src = 'assets/brand-home/securecloud-hero-background-v2.webp';
    $('.hero-lead').textContent = text(data.hero.description);
    const heroCanvas = $('.hero-webgl');
    if (heroCanvas) { heroCanvas._destroy?.(); heroCanvas.hidden = true; heroCanvas.style.display = 'none'; }
    $('.hero-actions .button-primary').href = '#securecloud-features';
    $('.hero-actions .button-glass').href = contactTeam;
    const headerContact = $('.header-cta [data-copy="contactSales"]');
    if (headerContact) headerContact.textContent = langIndex() ? 'Contacter l’équipe' : 'Contact the team';
    const headerContactLink = $('.header-cta');
    if (headerContactLink) headerContactLink.href = contactTeam;
    $('.hero-meta .scroll-label').textContent = langIndex() ? 'Défiler pour explorer' : 'Scroll to explore';
  }

  function refresh() {
    prepareHero(); render(); installVisibilityFallback();
  }

  const motionPref = matchMedia('(prefers-reduced-motion: reduce)');
  refresh();
  $$('.language-option').forEach(button => button.addEventListener('click', () => requestAnimationFrame(refresh)));
  motionPref.addEventListener?.('change', () => requestAnimationFrame(refresh));
})();
