export function installSharedFooter(root = document) {
  const footer = root.querySelector('.site-footer');
  if (!footer || footer.dataset.legalLinks === 'v1') return;

  const legal = `
  <div class="footer-bottom wrap"><span>© 2026 AZNAVO Systems. <span data-copy="rights"></span></span><div class="footer-legal-notes"><a href="#footer-legal-dialog" data-footer-legal-open="privacy" data-copy="footerPrivacyLink"></a><span aria-hidden="true">|</span><a href="#footer-legal-dialog" data-footer-legal-open="cookies" data-copy="footerCookiesLink"></a></div></div>
  <dialog class="footer-legal-dialog" id="footer-legal-dialog" aria-labelledby="footer-privacy-title"><div class="footer-legal-dialog-inner"><button class="footer-legal-close" type="button" data-copy="footerLegalClose" data-copy-aria-label="footerLegalClose"></button><section class="footer-legal-panel" data-footer-legal-panel="privacy"><h2 id="footer-privacy-title" data-copy="footerPrivacyLink"></h2><p data-copy="footerPrivacyNote"></p></section><section class="footer-legal-panel" data-footer-legal-panel="cookies" hidden><h2 id="footer-cookies-title" data-copy="footerCookiesLink"></h2><p data-copy="footerCookiesNote"></p></section></div></dialog>`;

  footer.querySelectorAll(':scope > .footer-bottom, :scope > .footer-legal-dialog').forEach(node => node.remove());
  footer.insertAdjacentHTML('beforeend', legal);
  footer.dataset.legalLinks = 'v1';

  const dialog = footer.querySelector('#footer-legal-dialog');
  const panels = [...dialog.querySelectorAll('[data-footer-legal-panel]')];
  footer.querySelectorAll('[data-footer-legal-open]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    const panel = panels.find(item => item.dataset.footerLegalPanel === link.dataset.footerLegalOpen);
    if (!panel) return;
    panels.forEach(item => { item.hidden = item !== panel; });
    dialog.setAttribute('aria-labelledby', panel.querySelector('h2').id);
    dialog.showModal();
  }));
  dialog.querySelector('.footer-legal-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}
