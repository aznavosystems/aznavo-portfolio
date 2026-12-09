import Swiper from './assets/vendor/swiper/swiper-bundle.mjs';

(() => {
  const data = window.SECURECLOUD_CONTENT;
  if (!data || document.body.dataset.page !== 'securecloud') return;
  document.documentElement.classList.add('securecloud-page-active');
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const langIndex = () => document.documentElement.lang === 'fr' ? 1 : 0;
  const text = value => Array.isArray(value) ? value[langIndex()] : value;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const arrow = '<svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>';
  const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
  const icons = [
    '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v4c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 10v4c0 1.7 3.6 3 8 3s8-1.3 8-3v-4M4 14v4c0 1.7 3.6 3 8 3s8-1.3 8-3v-4"/>',
    '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
    '<path d="M12 3 20 6v5c0 5-3.2 8.2-8 10-4.8-1.8-8-5-8-10V6z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8 2 2-2 2 1 1-3 3-1-1-2 2m-6 2h.01"/>',
    '<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1zm13-9a3 3 0 1 0-1-5.8M17 14a5 5 0 0 1 4 5v1h-4"/>',
    '<path d="M3 20V9l9-5 9 5v11M7 20v-7m5 7v-7m5 7v-7M2 20h20M9 9h.01M15 9h.01"/>',
    '<path d="M4 6h16M7 12h10m-7 6h4"/><circle cx="7" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
    '<circle cx="6" cy="7" r="3"/><circle cx="18" cy="7" r="3"/><circle cx="12" cy="17" r="3"/><path d="m8.5 8.5 2 5.5m5-5.5-2 5.5"/>',
    '<path d="M5 4h9l5 5v11H5z"/><path d="M14 4v5h5M8 13h8m-8 3h5"/><circle cx="17" cy="18" r="3"/><path d="m19 20 2 2"/>',
    '<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/><path d="m12 8 1.1 2.9L16 12l-2.9 1.1L12 16l-1.1-2.9L8 12l2.9-1.1z"/>',
    '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 12h7m-7 3h7m-7 3h4"/><path d="m17 16 3 3-3 3"/>',
    '<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M9 7V5a3 3 0 0 1 6 0v2M8 12h.01M16 12h.01M9 16h6M2 12H4m16 0h2"/>'
    ,
    '<path d="M7 3h8l4 4v14H5V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M8 12h8m-8 3h8m-8 3h5"/><circle cx="18" cy="18" r="3"/><path d="m20 20 2 2"/>'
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
  const comparisonFeatures = [
    { icon: 0, en: 'Secure cloud storage', fr: 'Stockage cloud s\u00e9curis\u00e9', values: ['full', 'full', 'full', 'full', 'full'] },
    { icon: 1, en: 'End-to-end encryption', fr: 'Chiffrement de bout en bout', values: ['full', 'partial', 'partial', 'unavailable', 'unavailable'] },
    { icon: 2, en: 'Two-factor authentication (TOTP)', fr: 'Authentification \u00e0 deux facteurs (TOTP)', values: ['full', 'full', 'full', 'full', 'full'] },
    { icon: 3, en: 'Advanced key management', fr: 'Gestion avanc\u00e9e des cl\u00e9s', values: ['full', 'partial', 'partial', 'partial', 'partial'] },
    { icon: 4, en: 'User and role management', fr: 'Gestion des utilisateurs et des r\u00f4les', values: ['full', 'full', 'full', 'partial', 'full'] },
    { icon: 5, en: 'Personal and organizational spaces', fr: 'Espaces personnels et organisationnels', values: ['full', 'full', 'full', 'full', 'partial'] },
    { icon: 6, en: 'Advanced permissions and governance', fr: 'Permissions avanc\u00e9es et gouvernance', values: ['full', 'partial', 'partial', 'partial', 'partial'] },
    { icon: 7, en: 'Secure sharing and collaboration', fr: 'Partage s\u00e9curis\u00e9 et collaboration', values: ['full', 'full', 'full', 'full', 'full'] },
    { icon: 8, en: 'Intelligent OCR', fr: 'OCR intelligent', values: ['partial', 'full', 'partial', 'partial', 'partial'] },
    { icon: 9, en: 'AI document analysis', fr: 'Analyse documentaire par IA', values: ['partial', 'partial', 'partial', 'partial', 'partial'] },
    { icon: 10, en: 'Automatic summaries', fr: 'R\u00e9sum\u00e9s automatiques', values: ['partial', 'partial', 'partial', 'partial', 'partial'] },
    { icon: 11, en: 'Document AI assistant', fr: 'Assistant IA documentaire', values: ['partial', 'partial', 'partial', 'partial', 'partial'] },
    { icon: 12, en: 'Activity history and audit', fr: 'Historique des activit\u00e9s et audit', values: ['full', 'partial', 'partial', 'partial', 'partial'] }
  ];
  const comparisonProviders = [
    { name: 'Google Drive', logo: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#00832d" d="M16.2 4h10.1L10.1 32H0z"/><path fill="#0066da" d="M0 32h31l-5.8 10H5.8z"/><path fill="#ffba00" d="M31 32h11.2L26.4 4H16.2z"/><path fill="#2684fc" d="M31 32h11.2l-5.8 10H25.2z"/><path fill="#00ac47" d="M0 32h11.5L5.8 42z"/></svg>' },
    { name: 'Dropbox', logo: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#0061ff" d="m14 5 10 6.5-10 6.4L4 11.5zm20 0 10 6.5-10 6.4-10-6.4zM14 18l10 6.5-10 6.4L4 24.5zm20 0 10 6.5-10 6.4-10-6.4zM24 28.6l10 6.4-10 6.5-10-6.5z"/></svg>' },
    { name: 'OneDrive', logo: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#0364b8" d="M18.8 14.1a12.8 12.8 0 0 1 23.4 7 9.2 9.2 0 0 1-1.3 18.3H18.7a12.8 12.8 0 0 1 .1-25.3"/><path fill="#1490df" d="M7.7 20a10.6 10.6 0 0 1 19.9 2.1 9.2 9.2 0 0 1 7.5 9.1c0 4.6-3.3 8.2-8 8.2H9.6a9.7 9.7 0 0 1-1.9-19.4"/><path fill="#28a8ea" d="M8 20a10.5 10.5 0 0 1 16.1 5.8l-8.2 13.6H9.6A9.7 9.7 0 0 1 8 20"/></svg>' },
    { name: 'SharePoint', logo: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="33" cy="14" r="10" fill="#038387"/><circle cx="35" cy="32" r="10" fill="#00a4a6"/><circle cx="19" cy="24" r="13" fill="#03787c"/><path fill="#fff" d="M20.8 17.6c-1-.7-2.3-1-3.9-1-3.4 0-5.5 1.8-5.5 4.5 0 2.4 1.7 3.4 4.7 4.5 2.3.8 3.1 1.4 3.1 2.5 0 1.2-1 1.9-2.7 1.9-1.6 0-3.2-.6-4.4-1.6v3.4c1.1.7 2.7 1 4.5 1 3.7 0 5.8-1.7 5.8-4.7 0-2.5-1.6-3.7-4.9-4.9-2.2-.8-3-1.2-3-2.2 0-1 .9-1.7 2.4-1.7 1.3 0 2.7.4 3.9 1.1z"/></svg>' }
  ];
  const providerLogo = '<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="sc-mark" x1="5" x2="43" y1="42" y2="5" gradientUnits="userSpaceOnUse"><stop stop-color="#32d8ff"/><stop offset="1" stop-color="#0875f5"/></linearGradient></defs><path fill="url(#sc-mark)" d="M14 37h23a10 10 0 0 0 1-20 15 15 0 0 0-28-3A12 12 0 0 0 14 37Z"/><path fill="#fff" d="m25 18 9 3v7c0 5-4 8-9 11-5-3-9-6-9-11v-7z"/><path fill="#0875d8" d="m25 21 6 2v5c0 3-2 5-6 7-4-2-6-4-6-7v-5z"/><path d="m22 28 2 2 4-4" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>';
  const statusLabel = (kind, i) => kind === 'full'
    ? (i ? 'Disponible dans le périmètre comparé' : 'Available in the compared scope')
    : kind === 'partial'
      ? (i ? 'Selon licence ou configuration' : 'Plan or configuration dependent')
      : (i ? 'Indisponible dans le périmètre vérifié' : 'Unavailable in the verified scope');
  const statusIcon = kind => kind === 'full'
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12 4 4 8-9"/></svg>'
    : kind === 'partial'
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 14.5c1.6-3.8 3.2-3.8 4.8 0s3.2 3.8 4.8 0 1.6-3.8 3.4-3.8"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>';
  const logos = [providerLogo, ...comparisonProviders.map(provider => provider.logo)];
  const providerNames = ['SecureCloud', 'Google Drive', 'Dropbox', 'OneDrive', 'SharePoint'];
  const comparisonTable = i => `<p class="sc-compare-scroll-hint" aria-hidden="true">${i ? 'Faites défiler pour comparer toutes les solutions' : 'Scroll to compare all providers'} <span>↔</span></p><div class="sc-compare-scroll" role="region" tabindex="0" aria-label="${i ? 'Tableau comparatif SecureCloud, faire défiler horizontalement' : 'SecureCloud comparison table, scroll horizontally'}"><table class="sc-compare-table"><caption class="sc-sr-only">${i ? 'Comparatif des fonctionnalités de SecureCloud, Google Drive, Dropbox, OneDrive et SharePoint' : 'Feature comparison of SecureCloud, Google Drive, Dropbox, OneDrive and SharePoint'}</caption><thead><tr><th scope="col" class="sc-feature-heading">${i ? 'Fonctionnalités clés' : 'Key features'}</th>${providerNames.map((name, index) => `<th scope="col" class="sc-provider${index === 0 ? ' sc-provider--secure' : ''}"><span class="sc-provider-logo">${logos[index]}</span><span class="sc-provider-name">${esc(name)}</span>${index === 0 ? `<span class="sc-provider-by">${i ? 'par AZNAVO' : 'by AZNAVO'}</span>` : ''}</th>`).join('')}</tr></thead><tbody>${comparisonFeatures.map(feature => `<tr><th scope="row" class="sc-feature"><span class="sc-feature-icon">${symbol(feature.icon)}</span><span>${i ? feature.fr : feature.en}</span></th>${feature.values.map((status, index) => `<td class="sc-cell${index === 0 ? ' sc-cell--secure' : ''}"><span class="sc-status sc-status--${status}" role="img" aria-label="${statusLabel(status, i)}">${statusIcon(status)}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const sectionTitle = (block, extra = '') => `<div class="securecloud-section-head ${extra}"><p class="mini-eyebrow">${esc(text(block.eyebrow))}</p><h2>${esc(text(block.title))}</h2>${block.copy ? `<p>${esc(text(block.copy))}</p>` : ''}</div>`;

  function render() {
    const i = langIndex();
    const featureCards = data.features.cards.map((card, index) => `<article class="securecloud-feature-card securecloud-glass-card securecloud-motion-target" style="--card-index:${index}"><span class="securecloud-feature-art"><img src="${asset(card.image)}" alt="" loading="lazy"></span><div class="securecloud-feature-copy"><span class="securecloud-feature-number">${String(index + 1).padStart(2, '0')}</span><h3>${esc(text(card.title))}</h3><p>${esc(text(card.text))}</p></div><span class="securecloud-feature-arrow" aria-hidden="true">${arrow}</span></article>`).join('');
    const benefitCards = data.benefits.cards.map((card, index) => `<article class="securecloud-benefit-card securecloud-glass-card securecloud-motion-target" style="--card-index:${index}"><span class="securecloud-benefit-art"><img src="${asset(card.image)}" alt="" loading="lazy"></span><h3>${esc(text(card.title))}</h3><p>${esc(text(card.text))}</p><span class="securecloud-card-arrow" aria-hidden="true">${arrow}</span></article>`).join('');
    const sectorCards = data.audiences.cards.map(card => `<article class="securecloud-audience-card swiper-slide securecloud-motion-target"><figure><img src="assets/brand-home/${card.image}.webp" alt="" loading="lazy"></figure><div><h3>${esc(text(card.title))}</h3><p>${esc(text(card.text))}</p></div></article>`).join('');
    const flow = data.security.flow.steps.map((step, index) => `<li class="securecloud-flow-step securecloud-motion-target"><span class="securecloud-flow-node">${flowSymbol(index)}</span><span class="securecloud-flow-label">${esc(text(step))}</span></li>`).join('');
    const securityMechanisms = data.security.mechanisms.map(item => `<article class="securecloud-mechanism-card securecloud-glass-card securecloud-motion-target"><strong>${esc(item.name)}</strong><span>${esc(text(item.detail))}</span></article>`).join('');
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
      <section class="securecloud-comparison" id="securecloud-comparison" aria-labelledby="securecloud-comparison-title"><div class="securecloud-comparison-wash" aria-hidden="true"></div><div class="wrap sc-compare-inner"><header class="sc-compare-heading securecloud-motion-target"><p class="sc-compare-eyebrow">THE SECURECLOUD ADVANTAGE</p><h2 id="securecloud-comparison-title">${i ? 'Pourquoi choisir SecureCloud ?' : 'Why choose SecureCloud?'}</h2><span class="sc-compare-rule" aria-hidden="true"></span><p>${i ? 'Comparez SecureCloud aux offres professionnelles de Google Workspace, Dropbox Business et Microsoft 365.' : 'Compare SecureCloud with Google Workspace, Dropbox Business and Microsoft 365 professional plans.'}</p></header>${comparisonTable(i)}<div class="sc-compare-legend"><span><i class="sc-status sc-status--full" aria-hidden="true">${statusIcon('full')}</i>${i ? 'Disponible dans l’offre comparée' : 'Available in the compared offering'}</span><span><i class="sc-status sc-status--partial" aria-hidden="true">${statusIcon('partial')}</i>${i ? 'Selon l’offre ou la configuration' : 'Depends on plan or configuration'}</span><span><i class="sc-status sc-status--unavailable" aria-hidden="true">${statusIcon('unavailable')}</i>${i ? 'Indisponible dans le périmètre vérifié' : 'Unavailable in the verified scope'}</span><details class="sc-compare-sources"><summary>${i ? 'Sources officielles' : 'Official sources'}</summary><nav aria-label="${i ? 'Sources de comparaison officielles' : 'Official comparison sources'}"><a href="https://github.com/aznavosystems/securecloud/commit/9e17310b3f6acbc77b9b48ec7a543e75ff2d9ce6" target="_blank" rel="noopener noreferrer">SecureCloud: verified production source</a><a href="https://support.google.com/drive/answer/10519333?hl=en" target="_blank" rel="noopener noreferrer">Google Workspace: client-side encryption</a><a href="https://support.google.com/drive/answer/15095275?hl=en" target="_blank" rel="noopener noreferrer">Google Drive: Gemini features</a><a href="https://help.dropbox.com/security/encrypted-team-folders" target="_blank" rel="noopener noreferrer">Dropbox: encrypted team folders</a><a href="https://help.dropbox.com/security/advanced-encryption" target="_blank" rel="noopener noreferrer">Dropbox: advanced encryption</a><a href="https://help.dropbox.com/view-edit/summarize-and-ask-questions-in-dash" target="_blank" rel="noopener noreferrer">Dropbox Dash: AI features</a><a href="https://learn.microsoft.com/en-us/compliance/assurance/assurance-encryption-for-microsoft-365-services" target="_blank" rel="noopener noreferrer">Microsoft 365: encryption scope</a><a href="https://learn.microsoft.com/en-us/microsoft-365/documentprocessing/ocr?view=o365-worldwide" target="_blank" rel="noopener noreferrer">SharePoint: OCR licensing</a><a href="https://learn.microsoft.com/en-us/sharepoint/ai-in-sharepoint-get-started" target="_blank" rel="noopener noreferrer">SharePoint: Copilot requirements</a><a href="https://help.dropbox.com/installs/dash-deprecation" target="_blank" rel="noopener noreferrer">Dropbox Dash: product transition notice</a><a href="https://help.dropbox.com/view-edit/search?fallback=true" target="_blank" rel="noopener noreferrer">Dropbox: OCR and image search plans</a><a href="https://learn.microsoft.com/en-us/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description" target="_blank" rel="noopener noreferrer">Microsoft Purview: audit and key licensing</a></nav><p>${i ? 'Le périmètre varie selon l’offre et l’administration. Les fonctions OCR/IA dépendent des droits du compte, du consentement au traitement distant et des quotas disponibles.' : 'Scope varies by plan and administrator configuration. SecureCloud OCR/AI features depend on account entitlements, consent to remote processing and available quotas.'}</p></details></div></div></section>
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
