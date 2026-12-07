const arrow = '<svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>';

export function installSharedFooter(root = document) {
  const footer = root.querySelector('.site-footer');
  if (!footer || footer.dataset.sharedFooter === 'true') return;

  const main = `<div class="footer-main wrap">
    <div class="footer-brand">
      <a class="brand-lockup" href="index.html" aria-label="AZNAVO Systems home"><img src="assets/brand-home/aznavo-logo-footer.png" alt="AZNAVO Systems" width="196" height="108" loading="lazy"></a>
      <p data-copy="footer"></p>
      <div class="footer-social"><a href="https://www.linkedin.com/company/aznavo-systems/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">in</a></div>
    </div>
    <nav class="footer-column footer-solutions" aria-label="Solutions" data-copy-aria-label="footerSolutionsNav">
      <h2 data-copy="footerSolutions"></h2>
      <div class="footer-link-list"><a href="solutions.html" data-copy="footerAllSolutions"></a><a href="securecloud.html" data-copy="menuSecurecloud"></a><a href="software-saas.html" data-copy="menuSaas"></a><a href="ia-ocr.html" data-copy="menuAutomation"></a><a href="cybersecurity.html" data-nav="cybersecurity"></a><a href="cloud-ai.html" data-nav="cloud"></a></div>
    </nav>
    <nav class="footer-column footer-navigation" aria-label="Navigation" data-copy-aria-label="footerNavigation">
      <h2 data-copy="footerNavigation"></h2>
      <div class="footer-link-list"><a href="index.html" data-nav="home"></a><a href="products.html" data-nav="products"></a><a href="industries.html" data-nav="industries"></a><a href="company.html" data-nav="company"></a><a href="contact.html" data-nav="contact"></a></div>
    </nav>
    <div class="footer-column footer-touch">
      <h2 data-copy="footerContactPremium"></h2><span data-copy="footerEmailPromptPremium"></span>
      <form class="footer-newsletter" novalidate><label class="visually-hidden" for="footer-email" data-copy="footerEmailLabel"></label><input id="footer-email" type="email" name="email" data-copy-placeholder="footerEmailPlaceholderPremium" autocomplete="email" required><button type="submit" data-copy-aria-label="footerEmailSubmitPremium">${arrow}</button><p class="footer-newsletter-status" aria-live="polite"></p></form>
    </div>
  </div>
  <div class="footer-bottom wrap"><span>© 2026 AZNAVO Systems. <span data-copy="rights"></span></span><div class="footer-legal-notes"><p data-copy="footerPrivacyNote">Privacy: Contact details are used to handle your request; submissions are rate-limited for abuse prevention. Vercel hosts the site and Gmail SMTP sends messages.</p><p data-copy="footerCookiesNote">Cookies &amp; storage: The language preference is stored in localStorage. Demos may use browser storage for features; no advertising or analytics trackers are installed.</p></div></div>`;

  footer.querySelectorAll(':scope > .footer-main, :scope > .footer-bottom').forEach(node => node.remove());
  footer.insertAdjacentHTML('beforeend', main);
  footer.dataset.sharedFooter = 'true';
}
