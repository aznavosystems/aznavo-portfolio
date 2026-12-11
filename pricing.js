import { installSharedFooter } from './footer-component.js';

const data = window.SECURECLOUD_PRICING;
if (!data) throw new Error('SecureCloud pricing data did not load.');
const translations = {
  fr: {
    title: 'Offres SecureCloud — AZNAVO Systems', heroEyebrow: 'SecureCloud — Packs & Abonnements', heroTitle: 'Une sécurité puissante. Un cloud intelligent.', heroLead: 'Choisissez l’expérience SecureCloud adaptée à vos besoins professionnels.', secure: 'Sécurisé', scalable: 'Évolutif', flexible: 'Intelligent',
    marketLabel: 'Pays / Devise :', marketNames:{TND:'Tunisie',EUR:'Zone euro',USD:'International'}, marketSim: {TND:'Tunisie',EUR:'Zone euro',USD:'International'}, tnd: 'Tunisie — TND', eur: 'Zone euro — EUR', usd: 'International — USD', monthly: 'Mensuel', yearly: 'Annuel', twoMonths: '− 2 mois', freeMonths: '− 2 mois offerts', fixedPrices: 'Tarifs fixes par marché', fixedTip: 'Chaque marché possède ses tarifs fixes. Aucun prix n’est converti depuis une autre devise.', annualSavings: 'Économie de 16,67 %', annualTerms: '10 mois payés / 12 mois',
    provisional: 'Tarifs, capacités et quotas provisoires, à valider avant commercialisation.', inherited: {silver:'Tout Standard, plus',gold:'Tout Silver, plus',platinum:'Tout Gold, plus'}, planAudience: {standard:'SÉCURITÉ ESSENTIELLE',silver:'PRODUCTIVITÉ INTELLIGENTE',gold:'INTELLIGENCE PROFESSIONNELLE',platinum:'EXCELLENCE BUSINESS'},
    tagline: {standard:'Le socle sécurisé pour vos documents personnels.',silver:'Des workflows documentaires intelligents au quotidien.',gold:'Une intelligence documentaire avancée pour les professionnels.',platinum:'Espaces partagés et administration pour les équipes.'},
    recommended:'MEILLEUR ÉQUILIBRE · RECOMMANDÉ', included:'Inclus dans le forfait', perMonth:'/ mois', perUser:'/ utilisateur / mois', perPack:'Pack de 5 utilisateurs inclus', yearlyEquivalent:'équivalent mensuel · facturé annuellement', monthlyBilling:'facturé mensuellement', annualTotal:'Total annuel', save:'Économie annuelle', choose:'Choisir', requestQuote:'Demander un devis', noPayment:'Aucun paiement en ligne · votre demande sera transmise à notre équipe.',
    features: {storage:'Stockage chiffré',users:'Utilisateurs inclus',personal:'Espace personnel',organization:'Espace organisationnel',crypto:'Chiffrement AES-256-GCM + RSA-OAEP',vault:'Key Vault V2 hébergé sur AWS',mfa:'Google Authenticator (MFA TOTP)',transfer:'Téléversement, téléchargement et aperçu',sharing:'Partage sécurisé',ocr:'OCR intelligent',ocrQuota:'Quota OCR mensuel',aiQuota:'Requêtes IA mensuelles',aiSummary:'Résumé IA',intelligence:'AZNAVO Intelligence',analysis:'Analyse documentaire IA',voice:'Transcription vocale',members:'Invitation et gestion des membres',roles:'Rôles et permissions avancés',support:'Assistance'},
    yes:'Inclus', no:'Non inclus', basicSharing:'Partage de base', teamSharing:'Collaboration sécurisée', analysisIntelligent:'Intelligente', analysisAdvanced:'Avancée', supportStandard:'Standard', supportPriority:'Prioritaire', supportBusiness:'Prioritaire Business', notApplicable:'—',
    comparisonKicker:'COMPARATIF DES ABONNEMENTS', comparisonTitle:'Comparez les offres', comparisonLead:'Un aperçu clair des fonctionnalités et quotas inclus dans chaque plan.', scrollHint:'Faites défiler pour comparer toutes les offres', tableCaption:'Comparatif des fonctionnalités et quotas des offres SecureCloud', quotaNote:'Les quotas de l’offre supérieure remplacent ceux de l’offre précédente et ne s’additionnent pas. Les quotas partagés Platinum sont répartis entre les utilisateurs.',
    addonsKicker:'À LA CARTE', addonsTitle:'Options complémentaires', addonsLead:'Capacités supplémentaires proposées selon le marché.', addonPeriod:{monthly:'/ mois',unit:'/ unité',oneTime:'paiement unique'}, addonsNote:'Options et tarifs provisoires à confirmer. Aucun quota OCR ou IA illimité.',
    enterpriseKicker:'SECURECLOUD', enterpriseTitle:'Enterprise', customPrice:'Sur devis', enterpriseLead:'Offre sur mesure', enterpriseFeatures:['Plus de 5 utilisateurs','Stockage supérieur à 5 To','Quotas IA personnalisés','Organisation et permissions sur mesure','Intégrations spécifiques','Accompagnement professionnel','Contrat personnalisé'], contactSales:'Contacter l’équipe commerciale',
    securityKicker:'PROTECTION INTÉGRÉE', securityTitle:'La sécurité au cœur de chaque offre', securityLead:'Les plans comprennent les protections fondamentales de SecureCloud.', securityItems:[['Chiffrement des documents','AES-256-GCM et RSA-OAEP'],['Gestion des clés','Key Vault V2'],['Authentification multifacteur','TOTP compatible avec Google Authenticator'],['Accès aux documents','Droits et partage selon le plan']], aiDisclaimer:'Les traitements OCR et IA dépendent des droits sur les documents, du consentement requis, des conditions d’admission et des limites techniques. Les traitements IA distants ne sont pas intégralement chiffrés de bout en bout.',
    faqKicker:'À SAVOIR', faqTitle:'Questions fréquentes', faqs:[['Comment fonctionne la facturation annuelle ?','Vous payez l’équivalent de 10 mensualités pour 12 mois de service. Le montant annuel total est indiqué sur chaque offre.'],['Les tarifs annuels sont-ils calculés à partir du tarif mensuel ?','Non. Les tarifs sont fixés séparément pour chaque marché et devise. Aucun taux de change ne sert à calculer le prix affiché.'],['Puis-je changer de devise ?','Oui. Utilisez le sélecteur de devise; votre préférence est mémorisée dans ce navigateur. En production, le marché initial sera déterminé selon le pays communiqué par la plateforme.'],['Les quotas OCR et IA se cumulent-ils ?','Non. Le quota du plan actif s’applique. Sur Platinum, les quotas indiqués sont partagés entre les utilisateurs inclus.'],['Les prix affichés sont-ils définitifs ?','Non. Les tarifs, capacités et quotas de cette prévisualisation restent provisoires jusqu’à validation commerciale.'],['SecureCloud est-il inclus dans Enterprise ?','Enterprise est une offre sur devis qui sera définie selon les exigences et le périmètre convenus avec votre organisation.']],
    footerEyebrow:'PRÊT À TRANSFORMER VOTRE GESTION DOCUMENTAIRE ?', footerTitle:'Prêt à transformer votre gestion documentaire ?', footerBody:'Découvrez SecureCloud avec notre équipe.', demo:'Demander une démonstration', contact:'Nous contacter',
    billingGroup:'Période de facturation', currencyAria:'Choisir la devise', plansAria:'Offres SecureCloud', comparisonAria:'Comparatif des offres SecureCloud', tableRegion:'Tableau comparatif des offres SecureCloud', artAlt:'Illustration 3D de SecureCloud', tooltipAria:'Informations sur les tarifs fixes', languageAria:'Langue', menuAria:'Navigation principale', mobileMenu:'Ouvrir le menu'
  },
  en: {
    title: 'SecureCloud Plans — AZNAVO Systems', heroEyebrow: 'SecureCloud — Plans & Subscriptions', heroTitle: 'Powerful Security. Intelligent Cloud.', heroLead: 'Choose the SecureCloud experience tailored to your business needs.', secure: 'Secure', scalable: 'Scalable', flexible: 'Intelligent',
    marketLabel: 'Market / Currency:', marketNames:{TND:'Tunisia',EUR:'Euro area',USD:'International'}, marketSim: {TND:'Tunisia',EUR:'Euro area',USD:'International'}, tnd: 'Tunisia — TND', eur: 'Euro area — EUR', usd: 'International — USD', monthly: 'Monthly', yearly: 'Yearly', twoMonths: '− 2 months', freeMonths: '− 2 months free', fixedPrices: 'Fixed prices by market', fixedTip: 'Each market has fixed prices. Prices are not converted from another currency.', annualSavings: '16.67% savings', annualTerms: 'Pay for 10 months / get 12 months',
    provisional: 'Prices, capacities and quotas are provisional and require approval before sale.', inherited: {silver:'Everything in Standard, plus',gold:'Everything in Silver, plus',platinum:'Everything in Gold, plus'}, planAudience: {standard:'ESSENTIAL SECURITY',silver:'SMART PRODUCTIVITY',gold:'PROFESSIONAL INTELLIGENCE',platinum:'BUSINESS EXCELLENCE'},
    tagline: {standard:'A secure foundation for your personal documents.',silver:'Intelligent document workflows for everyday work.',gold:'Advanced document intelligence for professionals.',platinum:'Shared workspaces and administration for teams.'},
    recommended:'BEST VALUE · RECOMMENDED', included:'Included in the plan', perMonth:'/ month', perUser:'/ user / month', perPack:'5-user pack price', yearlyEquivalent:'monthly equivalent · billed annually', monthlyBilling:'billed monthly', annualTotal:'Annual total', save:'Annual savings', choose:'Choose', requestQuote:'Request a quote', noPayment:'No online payment · your request will go to our team.',
    features: {storage:'Encrypted storage',users:'Included users',personal:'Personal workspace',organization:'Organization workspace',crypto:'AES-256-GCM + RSA-OAEP encryption',vault:'AWS-hosted Key Vault V2',mfa:'Google Authenticator (TOTP MFA)',transfer:'Upload, download and preview',sharing:'Secure sharing',ocr:'Intelligent OCR',ocrQuota:'Monthly OCR quota',aiQuota:'Monthly AI requests',aiSummary:'AI Summary',intelligence:'AZNAVO Intelligence',analysis:'AI document analysis',voice:'Voice transcription',members:'Invite and manage members',roles:'Advanced roles and permissions',support:'Support'},
    yes:'Included', no:'Not included', basicSharing:'Basic sharing', teamSharing:'Secure collaboration', analysisIntelligent:'Intelligent', analysisAdvanced:'Advanced', supportStandard:'Standard', supportPriority:'Priority', supportBusiness:'Business priority', notApplicable:'—',
    comparisonKicker:'PLAN COMPARISON', comparisonTitle:'Compare plans', comparisonLead:'A clear overview of features and quotas included in each plan.', scrollHint:'Scroll to compare every plan', tableCaption:'Comparison of SecureCloud plan features and quotas', quotaNote:'Higher-plan quotas replace the previous plan and do not stack. Platinum quotas are shared among included users.',
    addonsKicker:'OPTIONAL EXTRAS', addonsTitle:'Add-ons', addonsLead:'Additional capacity available by market.', addonPeriod:{monthly:'/ month',unit:'/ unit',oneTime:'one-time'}, addonsNote:'Add-ons and prices are provisional. OCR and AI quotas are never unlimited.',
    enterpriseKicker:'SECURECLOUD', enterpriseTitle:'Enterprise', customPrice:'Custom quote', enterpriseLead:'Tailored to your needs', enterpriseFeatures:['More than 5 users','More than 5 TB of storage','Custom AI quotas','Tailored organization and permissions','Specific integrations','Professional guidance','Custom contract'], contactSales:'Contact the sales team',
    securityKicker:'BUILT-IN PROTECTION', securityTitle:'Security at the heart of every plan', securityLead:'Every plan includes SecureCloud’s foundational protections.', securityItems:[['Document encryption','AES-256-GCM and RSA-OAEP'],['Key management','Key Vault V2'],['Multi-factor authentication','TOTP compatible with Google Authenticator'],['Document access','Permissions and sharing vary by plan']], aiDisclaimer:'OCR and AI processing depends on document rights, required consent, admission conditions and technical limits. Remote AI processing is not fully end-to-end encrypted.',
    faqKicker:'GOOD TO KNOW', faqTitle:'Frequently asked questions', faqs:[['How does annual billing work?','You pay the equivalent of 10 monthly payments for 12 months of service. The annual total is shown for each plan.'],['Are annual prices calculated from monthly prices?','No. Prices are fixed separately for each market and currency. Exchange rates are not used to calculate displayed prices.'],['Can I change currency?','Yes. Use the currency selector; your preference is saved in this browser. In production, the initial market will be based on the country provided by the platform.'],['Do OCR and AI quotas stack?','No. The active plan quota applies. Platinum quotas are shared among included users.'],['Are these final prices?','No. Prices, capacity and quotas in this preview remain provisional until commercial approval.'],['Is SecureCloud Enterprise included?','Enterprise is a custom quote defined according to the requirements and scope agreed with your organization.']],
    footerEyebrow:'READY TO TRANSFORM DOCUMENT MANAGEMENT?', footerTitle:'Ready to transform your document management?', footerBody:'Discover SecureCloud with our team.', demo:'Request a demo', contact:'Contact us',
    billingGroup:'Billing period', currencyAria:'Choose currency', plansAria:'SecureCloud plans', comparisonAria:'SecureCloud plan comparison', tableRegion:'SecureCloud plan comparison table', artAlt:'SecureCloud 3D illustration', tooltipAria:'Fixed pricing information', languageAria:'Language', menuAria:'Main navigation', mobileMenu:'Open navigation'
  }
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initialLang = new URLSearchParams(location.search).get('lang');
const routeLang = location.pathname.startsWith('/en/') ? 'en' : location.pathname.startsWith('/fr/') ? 'fr' : null;
let lang = initialLang === 'en' || (!initialLang && routeLang === 'en') ? 'en' : 'fr';
let billing = 'yearly';
const marketParam = new URLSearchParams(location.search).get('market');
const explicitCountry = document.querySelector('meta[name="x-vercel-ip-country"]')?.content || window.AZNAVO_VERCEL_IP_COUNTRY || '';
const storedCurrency = localStorage.getItem('aznavo-pricing-currency');
const supported = ['TND','EUR','USD'];
let currency = supported.includes(storedCurrency) ? storedCurrency : marketParam && supported.includes(marketParam.toUpperCase()) ? marketParam.toUpperCase() : (data.countryCurrency[explicitCountry.toUpperCase()] || 'TND');
let currencyManuallyChosen = supported.includes(storedCurrency) || Boolean(marketParam);

function copy(k){ return translations[lang][k]; }
function locale(){ return lang === 'fr' ? 'fr-FR' : 'en-US'; }
const marketFlags={TND:'assets/pricing/flag-tunisia.svg',EUR:'assets/pricing/flag-europe.svg',USD:'assets/pricing/flag-us.svg'};
function renderMarketPicker(){
  const trigger=$('#market-picker-trigger'), flag=$('#market-current-flag'), name=$('#market-current-name'), code=$('#market-current-currency'), menu=$('#market-options');
  if(!trigger||!menu)return;
  flag.src=marketFlags[currency]; flag.alt=''; name.textContent=copy('marketNames')[currency]; code.textContent=currency;
  trigger.setAttribute('aria-label',`${copy('currencyAria')} · ${copy('marketNames')[currency]} · ${currency}`);
  menu.setAttribute('aria-label',lang==='fr'?'Choisir un pays et une devise':'Choose a market and currency');
  menu.innerHTML=supported.map(value=>`<button class="market-option" type="button" role="menuitemradio" aria-checked="${value===currency}" data-market-currency="${value}"><img src="${marketFlags[value]}" alt="" width="25" height="17"><span class="market-option-copy"><strong>${esc(copy('marketNames')[value])}</strong><small>${value}</small></span><svg class="market-option-check" viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-8"/></svg></button>`).join('');
}
function setMarketMenu(open,focusTarget){
  const trigger=$('#market-picker-trigger'),menu=$('#market-options');
  if(!trigger||!menu)return;
  clearTimeout(menu.hideTimer); trigger.setAttribute('aria-expanded',String(open));
  if(open){menu.hidden=false;requestAnimationFrame(()=>menu.classList.add('is-open'));if(focusTarget)menu.querySelector(`[data-market-currency="${focusTarget}"]`)?.focus();}
  else{menu.classList.remove('is-open');menu.hideTimer=setTimeout(()=>{menu.hidden=true;trigger.focus({preventScroll:true});},160);}
}
function amount(n, curr = currency){
  const formatted = new Intl.NumberFormat(locale(), {minimumFractionDigits:Number.isInteger(n)?0:2, maximumFractionDigits:curr === 'TND' ? 3 : 2}).format(n);
  if (curr === 'USD') return `$${formatted}`;
  if (curr === 'EUR') return lang === 'fr' ? `${formatted}\u00a0€` : `€${formatted}`;
  return `${formatted}\u00a0DT`;
}
function fixedText(el, key){ if(el && copy(key)) el.textContent = copy(key); }
function applyStaticLanguage(){
  document.documentElement.lang = lang; document.title = copy('title');
  $$('[data-pricing]').forEach(el => fixedText(el, el.dataset.pricing));
  $('#market-picker-trigger').setAttribute('aria-label', `${copy('currencyAria')} · ${copy('marketNames')[currency]} · ${currency}`);
  $('.pricing-controls').setAttribute('aria-label', copy('billingGroup'));
  $('.pricing-hero-art').setAttribute('aria-label', copy('artAlt'));
  $('.main-nav').setAttribute('aria-label', copy('menuAria'));
  $('.menu-toggle').setAttribute('aria-label', copy('mobileMenu'));
  $('#pricing-plans').setAttribute('aria-label', copy('plansAria'));
  $('.pricing-table-scroll').setAttribute('aria-label', copy('tableRegion'));
  $('.pricing-comparison-section').setAttribute('aria-label', copy('comparisonAria'));
  renderMarketPicker();
  $$('[data-lang]').forEach(button => { button.setAttribute('aria-pressed', String(button.dataset.lang === lang)); button.classList.toggle('is-active', button.dataset.lang === lang); });
  const common = window.SITE_DATA?.translations?.[lang] || {};
  $$('[data-copy]').forEach(el => { const value = common[el.dataset.copy]; if (typeof value === 'string') el.textContent = value; });
  $$('[data-nav]').forEach(el => { const value = common[el.dataset.nav]; if (typeof value === 'string') el.textContent = value; });
  $$('[data-copy-placeholder]').forEach(el => { const value = common[el.dataset.copyPlaceholder]; if (typeof value === 'string') el.placeholder = value; });
  $$('[data-copy-aria-label]').forEach(el => { const value = common[el.dataset.copyAriaLabel]; if (typeof value === 'string') el.setAttribute('aria-label', value); });
  const footer = $('.site-footer');
  if (footer) {
    $('[data-copy="homeCtaEyebrow"]', footer).textContent = copy('footerEyebrow');
    $('[data-copy="homeCtaTitle"]', footer).textContent = copy('footerTitle');
    $('[data-copy="homeCtaBody"]', footer).textContent = copy('footerBody');
    const footerButtons = $$('.footer-cta-band .button', footer);
    footerButtons[0]?.querySelector('span')?.replaceChildren(document.createTextNode(copy('demo')));
    footerButtons[0]?.setAttribute('href','contact.html?product=SecureCloud&demo=1');
    footerButtons[1]?.querySelector('span')?.replaceChildren(document.createTextNode(copy('contact')));
    $('.footer-brand [data-copy="footer"]', footer).textContent = common.footer || '';
  }
}

const icon = (name) => {
  const paths = {
    shield:'<path d="M12 3 20 6v5c0 5-3.3 8.2-8 10-4.7-1.8-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    ai:'<path d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8m-7.2 7.2-2.8 2.8"/><circle cx="12" cy="12" r="4"/>',
    crown:'<path d="m3 8 5 4 4-7 4 7 5-4-2 11H5L3 8Z"/><circle cx="3" cy="7" r="1"/><circle cx="12" cy="4" r="1"/><circle cx="21" cy="7" r="1"/>',
    diamond:'<path d="M6 3h12l4 6-10 12L2 9l4-6Z"/><path d="M2 9h20M9 3l-2 6 5 12 5-12-2-6"/>',
    building:'<path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-5h6v5M8 10h2m4 0h2m-8 3h2m4 0h2"/>',
    graduation:'<path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c3.5 3 8.5 3 12 0v-5M22 9v6"/>',
    storage:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3m-8 0H5a1 1 0 0 1-1-1v-3"/><path d="M7 12h10m-8-3h6m-6 6h4"/>',
    sparkle:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>',
    users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1H3Z"/><path d="M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.6v1h-4"/>',
    briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2"/>',
    key:'<circle cx="8" cy="15" r="5"/><path d="m11.5 11.5 8-8 2 2-2 2 2 2-3 3-2-2-3.5 3.5"/>',
    phone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 5h4m-3 14h2"/><circle cx="12" cy="11" r="2.5"/>',
    document:'<path d="M6 2h8l5 5v15H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><path d="M14 2v6h6M8 13h8m-8 4h8"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.shield}</svg>`;
};

function localized(value){ return Array.isArray(value) ? value[lang === 'en' ? 0 : 1] : value; }
function contactHref(plan, billingType = billing){
  const pricePair = data.markets[currency][plan.id];
  const selectedPrice = pricePair ? pricePair[billingType === 'yearly' ? 1 : 0] : '';
  const params = new URLSearchParams({product:'SecureCloud',pricingPlan:plan.id,currency,billing:billingType,amount:String(selectedPrice),lang});
  return `contact.html?${params.toString()}`;
}
function cardPrice(plan){
  const prices = data.markets[currency][plan.id];
  const unit=plan.id==='platinum'?copy('perMonth'):copy('perUser');
  const packNote=plan.id==='platinum'?`<span class="price-pack-note">${copy('perPack')}</span>`:'';
  if (billing === 'monthly') return `<div class="monthly-price-line"><strong class="effective-price">${amount(prices[0])}</strong><span class="effective-unit">${unit}</span></div><span class="price-equivalent-label">${copy('monthlyBilling')}</span>${plan.id==='platinum'?`<span class="price-pack-note">${copy('perPack')}</span>`:packNote}`;
  const monthlyEquivalent = prices[1] / 12;
  const saved = prices[0] * 12 - prices[1];
  return `<div class="annual-price-line"><span class="regular-price">${amount(prices[0])}${copy('perMonth')}</span><strong class="effective-price">${amount(monthlyEquivalent)}</strong><span class="effective-unit">${unit}</span></div><span class="price-equivalent-label">${copy('yearlyEquivalent')}</span>${plan.id==='platinum'?`<span class="price-pack-note">${copy('perPack')}</span>`:packNote}<div class="annual-total-line"><span>${copy('annualTotal')}</span><strong>${amount(prices[1])}</strong></div><div class="annual-total-line"><span>${copy('save')}</span><strong class="save-amount">${amount(saved)}</strong></div>`;
}
function renderPlans(){
  const cards = data.plans.map(plan => {
    const label = plan.id === 'gold' ? `<span class="plan-recommendation">${copy('recommended')}</span>` : '';
    const cta = `<a class="plan-button" href="${contactHref(plan)}">${plan.id === 'standard' ? copy('choose') : copy('choose')} ${esc(plan.name[lang === 'en' ? 0 : 1])}<span aria-hidden="true">↗</span></a>`;
    const highlights = plan.highlights.map(id => `<li>${esc(highlight(plan, id))}</li>`).join('');
    return `<article class="plan-card plan-${plan.tone}${plan.id === 'gold' ? ' plan-featured' : ''}" data-reveal>
      ${label}<div class="plan-top"><span class="plan-icon">${icon(plan.icon)}</span><div class="plan-meta"><span class="plan-tier">${esc(copy('planAudience')[plan.id])}</span><h3>${esc(plan.name[lang === 'en' ? 0 : 1])}</h3></div></div>
      <p class="plan-tagline">${esc(copy('tagline')[plan.id])}</p><div class="plan-price-block">${cardPrice(plan)}</div>
      ${plan.id === 'standard' ? '' : `<p class="plan-inherited">${esc(copy('inherited')[plan.id])}</p>`}
      <p class="included-label">${copy('included')}</p><ul class="plan-highlights">${highlights}</ul>${cta}
    </article>`;
  }).join('');
  const enterprise = `<article class="plan-card plan-enterprise" data-reveal><div class="plan-top"><span class="plan-icon">${icon('building')}</span><div class="plan-meta"><span class="plan-tier">SecureCloud</span><h3>${esc(copy('enterpriseTitle'))}</h3></div></div><p class="plan-tagline">${copy('enterpriseLead')}</p><div class="plan-price-block enterprise-price-block"><strong class="enterprise-custom-price">${copy('customPrice')}</strong></div><ul class="plan-highlights enterprise-highlights">${copy('enterpriseFeatures').map(item=>`<li>${esc(item)}</li>`).join('')}</ul><a class="plan-button enterprise-button" data-plan-cta="enterprise" href="contact.html?product=SecureCloud&amp;pricingPlan=enterprise&amp;lang=${lang}">${copy('contactSales')}<span aria-hidden="true">↗</span></a></article>`;
  $('#plans-grid').innerHTML = cards + enterprise;
  revealNew();
}
function localizedNumber(value){
  const number=Number(String(value).replace(/,/g,''));
  return Number.isFinite(number)?new Intl.NumberFormat(locale(),{maximumFractionDigits:0}).format(number):String(value);
}
function localizedMetric(value){
  let text=String(value);
  if(lang==='fr')text=text.replace(/\bGB\b/g,'Go').replace(/\bTB\b/g,'To').replace(/\bshared\b/g,'partagé').replace(/\bincluded\b/g,'inclus').replace(/\busers\b/g,'utilisateurs').replace(/\buser\b/g,'utilisateur');
  return text.replace(/\b\d[\d,]*\b/g,match=>localizedNumber(match));
}
function highlight(plan, key){
  const v = plan.featureValues[key];
  if (key === 'storage') return `${localizedMetric(v)} ${lang === 'fr' ? 'de stockage chiffré' : 'encrypted storage'}`;
  if (key === 'users') {const count=String(v).match(/[\d,]+/)?.[0]||v;return lang==='fr'?`${localizedNumber(count)} ${Number(count.replace(/,/g,''))>1?'utilisateurs inclus':'utilisateur inclus'}`:`${localizedNumber(count)} ${Number(count.replace(/,/g,''))>1?'users included':'user included'}`;}
  if (key === 'ocrQuota') {const [n,shared]=String(v).split(' ');return lang==='fr'?`${localizedNumber(n)} pages OCR / mois${shared?' (partagées)':''}`:`${localizedNumber(n)} ${shared?'shared ':''}OCR pages / month`;}
  if (key === 'aiQuota') {const [n,shared]=String(v).split(' ');return lang==='fr'?`${localizedNumber(n)} requêtes IA / mois${shared?' (partagées)':''}`:`${localizedNumber(n)} ${shared?'shared ':''}AI requests / month`;}
  if (key === 'organization') return lang === 'fr' ? 'Espace organisationnel' : 'Organization workspace';
  if (key === 'members') return lang === 'fr' ? 'Gestion des membres' : 'Member management';
  if (key === 'roles') return lang === 'fr' ? 'Rôles et permissions avancés' : 'Advanced roles and permissions';
  if (key === 'sharing') return v === 'collaboration' ? copy('teamSharing') : copy('basicSharing');
  if (key === 'support') return copy(v === 'business' ? 'supportBusiness' : v === 'priority' ? 'supportPriority' : 'supportStandard') + (lang === 'fr' ? ' inclus' : ' support');
  return copy('features')[key];
}
function planValue(plan, key){
  const v = plan.featureValues[key];
  if (typeof v === 'boolean') return v ? `<span class="matrix-yes" aria-label="${copy('yes')}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10.5 4 4 8-9"/></svg></span>` : `<span class="matrix-no" aria-label="${copy('no')}">—</span>`;
  if (v == null || v === false) return `<span class="matrix-no" aria-label="${copy('no')}">—</span>`;
  if(key==='users'){const count=String(v).match(/[\d,]+/)?.[0]||v;return lang==='fr'?`${localizedNumber(count)} ${Number(count.replace(/,/g,''))>1?'utilisateurs inclus':'utilisateur inclus'}`:`${localizedNumber(count)} ${Number(count.replace(/,/g,''))>1?'users included':'user included'}`;}
  if (key === 'sharing') return v === 'collaboration' ? copy('teamSharing') : copy('basicSharing');
  if (key === 'analysis') return v === 'advanced' ? copy('analysisAdvanced') : v === 'intelligent' ? copy('analysisIntelligent') : `<span class="matrix-no" aria-label="${copy('no')}">—</span>`;
  if (key === 'support') return copy(v === 'business' ? 'supportBusiness' : v === 'priority' ? 'supportPriority' : 'supportStandard');
  return esc(localizedMetric(v));
}
function renderComparison(){
  $('#pricing-table-head').innerHTML = `<tr><th scope="col" class="feature-head">${lang === 'fr' ? 'Fonctionnalités' : 'Features'}</th>${data.plans.map(p => `<th scope="col" class="plan-column plan-column-${p.id}${p.id === 'gold' ? ' is-featured' : ''}"><span class="table-plan-icon">${icon(p.icon)}</span><span>${esc(p.name[lang === 'en' ? 0 : 1])}</span>${p.id === 'gold' ? `<small>${copy('recommended')}</small>` : ''}</th>`).join('')}</tr>`;
  $('#pricing-table-body').innerHTML = data.featureRows.map((row, i) => `<tr class="${i % 2 ? 'row-alt' : ''}"><th scope="row">${esc(copy('features')[row.key])}</th>${data.plans.map(p => `<td class="plan-column plan-column-${p.id}${p.id === 'gold' ? ' is-featured' : ''}">${planValue(p,row.key)}</td>`).join('')}</tr>`).join('');
  $('.pricing-table caption').textContent = copy('tableCaption');
}
function renderAddons(){
  const addonIcons=['storage','storage','scan','sparkle','users','graduation'];
  const addonArt=['assets/cloud-ai-cloud-infrastructure.webp','assets/cloud-ai-cloud-infrastructure.webp','assets/brand-home/expertise-ocr-automation-3d.webp','assets/brand-home/expertise-artificial-intelligence-3d.webp','assets/brand-home/securecloud-collaboration-3d-v2.webp','assets/brand-home/saas-training-cutout.webp'];
  $('#addons-grid').innerHTML = data.addons.map((item,index) => `<article class="addon-card addon-${item.id}"><span class="addon-mark" aria-hidden="true">${addonArt[index]?`<img src="${addonArt[index]}" alt="" loading="lazy">`:''}</span><span class="addon-title">${esc(localized(item.title))}</span><strong class="addon-price">${amount(item.prices[currency])}<small>${copy('addonPeriod')[item.period]}</small></strong></article>`).join('');
}
function renderEnterprise(){
  const cta = $('[data-plan-cta="enterprise"]');
  if (cta) cta.href = `contact.html?${new URLSearchParams({product:'SecureCloud',pricingPlan:'enterprise',currency,lang})}`;
}
function renderSecurity(){
  const securityTitles=lang==='fr'?['Chiffrement AES-256-GCM et RSA-OAEP','Key Vault V2','Authentification multifacteur','Contrôle des accès']:['AES-256-GCM and RSA-OAEP encryption','Key Vault V2','Multi-factor authentication','Access control'];
  const securityArt=['assets/brand-home/expertise-cybersecurity-3d.webp','assets/pricing/key-vault-secure.svg','assets/pricing/mfa-secure-phone.svg','assets/brand-home/expertise-network-engineering-3d.webp'];
  $('#security-grid').innerHTML = copy('securityItems').map(([title,detail],i) => `<article class="security-item security-${['encryption','vault','mfa','access'][i]}"><span class="security-icon" aria-hidden="true"><img src="${securityArt[i]}" alt="" loading="lazy"></span><span><strong>${esc(securityTitles[i]||title)}</strong><small>${esc(detail)}</small></span></article>`).join('');
}
function renderFaq(){ $('#pricing-faq').innerHTML = copy('faqs').map(([q,a]) => `<details class="pricing-faq-item"><summary>${esc(q)}</summary><div class="pricing-faq-answer"><div class="faq-answer-inner">${esc(a)}</div></div></details>`).join(''); }
function renderMarket(){
  $('.rate-copy strong').textContent = billing === 'yearly' ? copy('annualSavings') : copy('monthly');
  $('.rate-copy small').textContent = billing === 'yearly' ? copy('annualTerms') : copy('fixedPrices');
  $('.rate-tooltip').textContent = copy('fixedTip');
  $('.billing-switch').setAttribute('aria-label', copy('billingGroup'));
  $('.pricing-table-hint').setAttribute('aria-hidden','false');
}
function render(){
  document.body.classList.add('pricing-updating');
  applyStaticLanguage();
  renderMarket(); renderPlans(); renderComparison(); renderAddons(); renderEnterprise(); renderSecurity(); renderFaq();
  $('.plan-featured')?.classList.add('is-visible');
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('pricing-updating')));
}
function revealNew(){
  const elements = $$('[data-reveal]:not(.reveal-observed)');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { elements.forEach(el => el.classList.add('is-visible')); return; }
  const io = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); } }), {threshold:.08});
  elements.forEach((el,i) => { el.classList.add('reveal-observed'); el.style.setProperty('--reveal-delay', `${Math.min(i * 55, 220)}ms`); io.observe(el); });
}
function bind(){
  const picker=$('.market-picker'),pickerButton=$('#market-picker-trigger'),marketOptions=$('#market-options');
  pickerButton.addEventListener('click',()=>setMarketMenu(pickerButton.getAttribute('aria-expanded')!=='true',currency));
  pickerButton.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setMarketMenu(true,e.key==='ArrowDown'?'TND':'USD');}else if(e.key==='Escape')setMarketMenu(false);});
  marketOptions.addEventListener('click',e=>{const option=e.target.closest('[data-market-currency]');if(!option)return;currency=option.dataset.marketCurrency;currencyManuallyChosen=true;localStorage.setItem('aznavo-pricing-currency',currency);setMarketMenu(false);render();});
  marketOptions.addEventListener('keydown',e=>{const items=$$('[data-market-currency]',marketOptions),index=items.indexOf(document.activeElement);if(e.key==='Escape'){e.preventDefault();setMarketMenu(false);return;}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const step=e.key==='ArrowDown'?1:-1;items[(index+step+items.length)%items.length]?.focus();}});
  document.addEventListener('pointerdown',e=>{if(pickerButton.getAttribute('aria-expanded')==='true'&&!picker.contains(e.target))setMarketMenu(false);});
  $$('.billing-choice').forEach(button => button.addEventListener('click', () => { billing = button.dataset.period; $$('.billing-choice').forEach(b => {const active = b === button; b.classList.toggle('is-active',active); b.setAttribute('aria-pressed',String(active));}); render(); }));
  $$('[data-lang]').forEach(button => button.addEventListener('click', () => { lang = button.dataset.lang; history.replaceState({}, '', lang === 'en' ? '/en/pricing.html' : '/fr/pricing.html'); render(); }));
  const menu = $('.menu-toggle'), nav = $('.main-nav');
  menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded',String(open)); menu.classList.toggle('active',open); nav.classList.toggle('open',open); });
  $$('.nav-disclosure').forEach(button => button.addEventListener('click', () => { const open = button.getAttribute('aria-expanded') !== 'true'; button.setAttribute('aria-expanded',String(open)); button.closest('.nav-group').classList.toggle('menu-open',open); }));
  const news = $('.footer-newsletter'); news?.addEventListener('submit', e => {e.preventDefault(); const status = $('.footer-newsletter-status',news); status.textContent = lang === 'fr' ? 'Merci, contactez-nous pour recevoir nos actualités.' : 'Thanks. Contact us to receive our updates.';});
}

document.body.classList.add('site-ready');
installSharedFooter();
render(); bind();
if (!currencyManuallyChosen && !explicitCountry && !['localhost','127.0.0.1'].includes(location.hostname)) {
  fetch('/api/pricing-market', {headers:{Accept:'application/json'},cache:'no-store'})
    .then(response => response.ok ? response.json() : null)
    .then(result => { const detected = result?.country ? (data.countryCurrency[result.country] || 'USD') : null; if (detected && !currencyManuallyChosen) { currency = detected; render(); } })
    .catch(() => {});
}
if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const art = $('.pricing-hero-art');
  art.addEventListener('pointermove', e => {const r=art.getBoundingClientRect(); art.style.setProperty('--tilt-x',`${((e.clientY-r.top)/r.height-.5)*-4}deg`); art.style.setProperty('--tilt-y',`${((e.clientX-r.left)/r.width-.5)*5}deg`);});
  art.addEventListener('pointerleave',()=>{art.style.setProperty('--tilt-x','0deg');art.style.setProperty('--tilt-y','0deg');});
}
