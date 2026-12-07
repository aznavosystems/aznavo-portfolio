import Swiper from './assets/vendor/swiper/swiper-bundle.mjs';

(() => {
  const root=document.querySelector('#page-content');
  if(!root||document.body.dataset.page!=='ia-ocr')return;
  const en=document.documentElement.lang==='en';
  const c=(english,french)=>en?english:french;
  const escape=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const A='assets/brand-home/';
  const icon=(file,alt='')=>`<img src="${A}${file}" alt="${alt}" loading="lazy">`;
  const arrow=`<svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>`;
  const contact='contact.html?product=OCR%20%2F%20document%20processing';
  const benefits=[
    ['Productivity gains','Simplify document entry and processing.','Gain de productivité','Simplifiez la saisie et le traitement de vos documents.','commitment-continuous-innovation.webp'],
    ['Greater reliability','Support recognition and verification of extracted information.','Fiabilité accrue','Facilitez la reconnaissance et la vérification des informations extraites.','expertise-artificial-intelligence-3d.webp'],
    ['Optimized processes','Reduce repetitive tasks and streamline document workflows.','Processus optimisés','Réduisez les tâches répétitives et fluidifiez vos workflows documentaires.','expertise-software-saas-3d.webp'],
    ['Managed security','Shape document processing around your data protection requirements.','Sécurité maîtrisée','Intégrez le traitement documentaire dans un environnement adapté à vos exigences de protection des données.','commitment-data-protection.webp']
  ];
  const features=[
    ['Character recognition','Extract text from scanned documents and images.','Reconnaissance de caractères','Extraction du texte à partir de documents numérisés et d’images.','expertise-ocr-automation-3d.webp'],
    ['Structured information','Identify and structure key information for review.','Informations structurées','Identifiez et structurez les informations importantes pour faciliter leur vérification.','expertise-software-saas-3d.webp'],
    ['AI-assisted workflows','Support document handling and organization with assisted workflows.','Workflows assistés par l’IA','Appuyez le traitement et l’organisation des documents par des workflows assistés.','expertise-artificial-intelligence-3d.webp'],
    ['Document classification','Organize and categorize documents around business needs.','Classement documentaire','Organisez et catégorisez les documents selon les besoins de vos équipes.','expertise-cloud-infrastructure-3d.webp'],
    ['Information search','Make relevant document information easier to find.','Recherche d’information','Facilitez l’accès aux informations pertinentes dans vos documents.','commitment-continuous-innovation.webp'],
    ['Language-aware processing','Configure document processing for the languages in scope.','Traitement multilingue','Définissez les langues à prendre en charge selon le périmètre du projet.','expertise-network-engineering-3d.webp'],
    ['Business integration','Connect document workflows with AZNAVO solutions as needed.','Intégration métier','Reliez les processus documentaires aux solutions AZNAVO selon vos besoins.','expertise-cloud-infrastructure-3d.webp'],
    ['Data confidentiality','Consider confidentiality and access-control requirements in the design.','Confidentialité des données','Tenez compte des exigences de confidentialité et de contrôle des accès dans la conception.','expertise-cybersecurity-3d.webp']
  ];
  const uses=[
    ['Administrative','Digitize, organize and process administrative documents.','Administratif','Digitalisez, organisez et traitez vos documents administratifs.','assets/ia-ocr/administrative-documents.webp','commitment-data-protection.webp'],
    ['Legal','Recognize, extract and organize information from legal records.','Juridique','Reconnaissez, extrayez et organisez les informations des dossiers juridiques.','industry-legal.webp','expertise-cybersecurity-3d.webp'],
    ['Accounting','Extract information from invoices, statements and accounting records.','Comptabilité','Extrayez des informations des factures, relevés et pièces comptables.','industry-accounting.webp','expertise-software-saas-3d.webp'],
    ['Healthcare administration','Organize administrative documents and records within applicable privacy requirements.','Gestion administrative en santé','Organisez les documents et dossiers administratifs en tenant compte des exigences de confidentialité applicables.','industry-healthcare.webp','commitment-data-protection.webp']
  ];
  const steps=[
    ['Digitization','Numérisation','expertise-ocr-automation-3d.webp'],
    ['OCR recognition','Reconnaissance OCR','expertise-artificial-intelligence-3d.webp'],
    ['Data extraction','Extraction des données','expertise-software-saas-3d.webp'],
    ['Workflow integration','Intégration dans vos workflows','expertise-cloud-infrastructure-3d.webp']
  ];
  const featureMarkup=features.map((f,i)=>`<article class="ocr-feature glass-card" data-ocr-reveal data-direction="${i%4===0?'left':i%4===3?'right':'up'}"><span class="ocr-feature-icon">${icon(f[4])}</span><div><h3>${escape(c(f[0],f[2]))}</h3><p>${escape(c(f[1],f[3]))}</p></div></article>`).join('');
  const benefitMarkup=benefits.map((b,i)=>`<article class="ocr-benefit glass-card" data-ocr-reveal data-direction="${i===0?'left':i===3?'right':'up'}"><span class="ocr-benefit-icon">${icon(b[4])}</span><h3>${escape(c(b[0],b[2]))}</h3><p>${escape(c(b[1],b[3]))}</p></article>`).join('');
  const useMarkup=uses.map(u=>`<article class="ocr-use swiper-slide" data-ocr-reveal><figure><img src="${u[4].startsWith('assets/')?u[4]:A+u[4]}" alt="" loading="lazy"></figure><div class="ocr-use-copy"><span class="ocr-use-icon">${icon(u[5])}</span><div><h3>${escape(c(u[0],u[2]))}</h3><p>${escape(c(u[1],u[3]))}</p></div></div></article>`).join('');
  const stepMarkup=steps.map((s,i)=>`<li class="ocr-step" data-ocr-reveal><span class="ocr-step-art">${icon(s[2])}</span><strong>${escape(c(s[0],s[1]))}</strong>${i<steps.length-1?`<span class="ocr-step-arrow" aria-hidden="true">${arrow}</span>`:''}</li>`).join('');
  root.innerHTML=`
  <nav class="ocr-breadcrumb" aria-label="${c('Breadcrumb','Fil d’Ariane')}"><a href="index.html">${c('Home','Accueil')}</a><span>›</span><a href="solutions.html">${c('Solutions','Solutions')}</a><span>›</span><span aria-current="page">${c('AI & OCR','IA & OCR')}</span></nav>
  <section class="ocr-intro"><div class="ocr-wrap ocr-intro-grid"><h2 data-ocr-reveal data-direction="left">${escape(c('AI-powered document processing.','L’IA au service de vos documents.'))}</h2><span class="ocr-intro-rule" aria-hidden="true"></span><p data-ocr-reveal data-direction="right">${escape(c('AZNAVO combines artificial intelligence and OCR to simplify document processing, extract essential information and streamline business workflows.','AZNAVO combine l’intelligence artificielle et l’OCR pour simplifier le traitement des documents, extraire les informations essentielles et fluidifier les processus métiers.'))}</p></div></section>
  <section class="ocr-benefits" aria-labelledby="ocr-benefits-title"><div class="ocr-wrap"><header class="ocr-heading" data-ocr-reveal><p class="ocr-kicker">${c('AI & OCR BENEFITS','VOS AVANTAGES')}</p><h2 id="ocr-benefits-title">${c('Why integrate AI & OCR?','Pourquoi intégrer l’IA & OCR ?')}</h2></header><div class="ocr-benefit-grid">${benefitMarkup}</div></div></section>
  <section class="ocr-action" id="ocr-action"><div class="ocr-action-art" aria-hidden="true"><img src="assets/ia-ocr/ai-ocr-action.webp" alt="" loading="lazy"><span class="ocr-scanline"></span><span class="ocr-action-orbit"></span><span class="ocr-action-orbit ocr-action-orbit--inner"></span></div><div class="ocr-wrap ocr-action-inner"><div class="ocr-action-copy"><p class="ocr-kicker" data-ocr-reveal>${c('AI & OCR IN ACTION','IA & OCR EN ACTION')}</p><h2 data-ocr-reveal data-direction="right">${escape(c('From document scanning to actionable information.','De la numérisation à l’information exploitable.'))}</h2><p class="ocr-action-description" data-ocr-reveal data-direction="right">${escape(c('Transform paper and digital documents into structured information, ready for validation and use in your business workflows.','Transformez vos documents papier ou numériques en informations structurées, prêtes à être vérifiées et exploitées dans vos processus métiers.'))}</p><ol class="ocr-steps">${stepMarkup}</ol></div></div></section>
  <section class="ocr-features" id="ia-ocr-features" aria-labelledby="ocr-features-title"><div class="ocr-wrap"><header class="ocr-heading" data-ocr-reveal><p class="ocr-kicker">${c('CORE CAPABILITIES','FONCTIONNALITÉS PRINCIPALES')}</p><h2 id="ocr-features-title">${escape(c('Advanced capabilities for your business needs.','Des capacités avancées pour vos usages métier.'))}</h2></header><div class="ocr-feature-grid">${featureMarkup}</div></div></section>
  <section class="ocr-uses" aria-labelledby="ocr-uses-title"><div class="ocr-wrap"><header class="ocr-heading ocr-uses-heading" data-ocr-reveal><div><p class="ocr-kicker">${c('PRACTICAL APPLICATIONS','DES USAGES CONCRETS')}</p><h2 id="ocr-uses-title">${escape(c('Practical applications across industries.','Des applications dans de nombreux métiers.'))}</h2></div><div class="ocr-carousel-controls"><button class="ocr-use-prev" type="button" aria-label="${c('Previous applications','Usages précédents')}">‹</button><button class="ocr-use-next" type="button" aria-label="${c('Next applications','Usages suivants')}">›</button></div></header><div class="ocr-use-carousel swiper"><div class="swiper-wrapper">${useMarkup}</div></div></div></section>
  <section class="ocr-cta"><div class="ocr-cta-waves" aria-hidden="true"></div><div class="ocr-wrap ocr-cta-inner"><div data-ocr-reveal><p class="ocr-kicker">${c('DOCUMENT INTELLIGENCE','INTELLIGENCE DOCUMENTAIRE')}</p><h2>${escape(c('Unlock the value of your documents with AZNAVO AI & OCR.','Valorisez vos documents avec les solutions IA & OCR d’AZNAVO.'))}</h2></div><div class="ocr-cta-actions" data-ocr-reveal><a class="button button-light" href="${contact}&lang=${en?'en':'fr'}">${c('Discuss your project','Discuter de votre projet')}${arrow}</a><a class="button button-outline" href="${contact}&demo=1&lang=${en?'en':'fr'}">${c('Request a demo','Demander une démonstration')}${arrow}</a></div></div></section>`;

  // Keep the custom shell texts aligned with the language selected by site.js.
  const heroClaim=document.querySelector('.ia-ocr-hero-claim');if(heroClaim)heroClaim.textContent=c('Unlock new possibilities for your documents.','Donnez une nouvelle dimension à vos documents.');
  const primary=document.querySelector('.hero-actions .button-primary');if(primary){primary.href='#ia-ocr-features';primary.querySelector('span').textContent=c('Explore features','Découvrir les fonctionnalités');}
  const secondary=document.querySelector('.hero-actions .button-glass');if(secondary){secondary.href=`${contact}&demo=1&lang=${en?'en':'fr'}`;secondary.querySelector('span').textContent=c('Request a demo','Demander une démonstration');}

  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(window.gsap&&!reduced)window.gsap.fromTo('.ia-ocr-hero .hero-content h1',{y:24,opacity:0},{y:0,opacity:1,duration:.72,delay:.14,ease:'power3.out'});
  const reveal=()=>{
    const nodes=[...document.querySelectorAll('[data-ocr-reveal]')];
    const force=el=>{el.classList.add('ocr-visible');el.style.opacity='1';el.style.visibility='visible';el.style.transform='none';};
    if(!window.gsap||!window.ScrollTrigger||reduced){nodes.forEach(force);return;}
    window.gsap.registerPlugin(window.ScrollTrigger);
    nodes.forEach((el,i)=>{
      const dir=el.dataset.direction;const from=dir==='left'?{x:-34,y:12}:dir==='right'?{x:34,y:12}:{x:0,y:24};
      window.gsap.fromTo(el,{...from,opacity:0},{x:0,y:0,opacity:1,duration:.72,delay:(i%4)*.045,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true},onComplete:()=>{el.classList.add('ocr-visible');window.gsap.set(el,{clearProps:'transform,opacity,visibility'});}});
    });
    window.gsap.fromTo('.ocr-intro-rule',{scaleY:0},{scaleY:1,duration:.8,ease:'power2.inOut',scrollTrigger:{trigger:'.ocr-intro',start:'top 82%',once:true}});
    window.gsap.fromTo('.ocr-action-art',{clipPath:'inset(0 100% 0 0)',scale:1.08},{clipPath:'inset(0 0% 0 0)',scale:1,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:'.ocr-action',start:'top 78%',once:true},onComplete:()=>window.gsap.set('.ocr-action-art',{clearProps:'clipPath,transform'})});
    window.gsap.to('.ocr-action-art img',{yPercent:-2.5,ease:'none',scrollTrigger:{trigger:'.ocr-action',start:'top bottom',end:'bottom top',scrub:true}});
    window.gsap.fromTo('.ocr-step-arrow',{x:-4,opacity:.45},{x:4,opacity:1,duration:.8,repeat:-1,yoyo:true,stagger:.12,ease:'sine.inOut'});
    window.gsap.fromTo('.ocr-feature-icon img,.ocr-benefit-icon img',{y:3,rotate:-2},{y:-4,rotate:2,duration:2.4,repeat:-1,yoyo:true,stagger:.15,ease:'sine.inOut'});
    window.gsap.fromTo('.ocr-action-orbit',{rotate:0},{rotate:360,duration:28,repeat:-1,ease:'none'});
    const rescue=()=>nodes.forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight*1.1&&r.bottom>-innerHeight*.1)force(el);});
    if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('ocr-visible');observer.unobserve(entry.target);}}),{rootMargin:'120px 0px',threshold:.01});nodes.forEach(el=>observer.observe(el));}
    addEventListener('scroll',rescue,{passive:true});setTimeout(rescue,2600);
    window.addEventListener('error',rescue,{once:true});
  };
  reveal();
  document.querySelectorAll('.glass-card').forEach(card=>{
    card.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=card.getBoundingClientRect();card.style.setProperty('--spot-x',`${e.clientX-r.left}px`);card.style.setProperty('--spot-y',`${e.clientY-r.top}px`);});
    card.addEventListener('pointerleave',()=>{card.style.setProperty('--spot-x','50%');card.style.setProperty('--spot-y','50%');});
  });
  const carousel=document.querySelector('.ocr-use-carousel');
  if(carousel)new Swiper(carousel,{slidesPerView:1.08,spaceBetween:14,speed:760,grabCursor:true,rewind:true,watchOverflow:true,navigation:{nextEl:'.ocr-use-next',prevEl:'.ocr-use-prev'},breakpoints:{600:{slidesPerView:2,spaceBetween:16},900:{slidesPerView:3,spaceBetween:18},1200:{slidesPerView:4,spaceBetween:20}}});
  document.querySelector('.hero-image')?.classList.add('ia-ocr-hero-image');
  document.querySelectorAll('.language-option').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();const url=new URL(location.href);url.searchParams.set('lang',button.dataset.lang);location.assign(url.href);},{capture:true}));
})();
