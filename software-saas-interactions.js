(() => {
  const sectorIcons = [
    'assets/brand-home/expertise-software-saas-3d.webp',
    'assets/brand-home/saas-legal-cutout.webp',
    'assets/brand-home/saas-accounting-cutout.webp',
    'assets/brand-home/saas-medical-cutout.webp',
    'assets/brand-home/saas-training-cutout.webp',
    'assets/software-saas/saas-logistics-3d.webp',
    'assets/brand-home/saas-rental-cutout.webp'
  ];

  function applySectorArtwork() {
    document.querySelectorAll('.software-sector-card').forEach((card, index) => {
      const copy = card.querySelector(':scope > div');
      if (!copy || copy.querySelector('.software-sector-icon')) return;
      const holder = document.createElement('span');
      holder.className = 'software-sector-icon';
      holder.setAttribute('aria-hidden', 'true');
      const image = document.createElement('img');
      image.src = sectorIcons[index % sectorIcons.length];
      image.alt = '';
      image.loading = 'lazy';
      holder.append(image);
      copy.prepend(holder);
    });
  }

  function configureSectorCarousel() {
    const carousel = document.querySelector('.software-sector-carousel');
    const swiper = carousel?.swiper;
    if (!swiper) return;
    const desktop = { slidesPerView: 4, spaceBetween: 20 };
    const breakpoints = {
      ...swiper.params.breakpoints,
      760: { slidesPerView: 3, spaceBetween: 16 },
      1024: desktop,
      1100: desktop,
      1500: { slidesPerView: 4, spaceBetween: 22 }
    };
    swiper.params.breakpoints = breakpoints;
    swiper.originalParams.breakpoints = breakpoints;
    swiper.currentBreakpoint = null;
    swiper.setBreakpoint();
    swiper.update();
  }

  function configureApplicationCarousel() {
    const carousel = document.querySelector('.software-app-carousel');
    const swiper = carousel?.swiper;
    if (!swiper) return;
    const desktop = { slidesPerView: 3, spaceBetween: 20 };
    const breakpoints = {
      ...swiper.params.breakpoints,
      1024: desktop,
      1100: desktop,
      1440: { slidesPerView: 3, spaceBetween: 24 }
    };
    swiper.params.breakpoints = breakpoints;
    swiper.originalParams.breakpoints = breakpoints;
    swiper.currentBreakpoint = null;
    swiper.setBreakpoint();
    swiper.update();
  }

  function enhance() {
    applySectorArtwork();
    configureSectorCarousel();
    configureApplicationCarousel();
  }

  if (document.readyState === 'complete') requestAnimationFrame(enhance);
  else window.addEventListener('load', () => requestAnimationFrame(enhance), { once: true });

  const content = document.getElementById('page-content');
  if (content) {
    const observer = new MutationObserver(() => requestAnimationFrame(enhance));
    observer.observe(content, { childList: true, subtree: true });
  }
})();
