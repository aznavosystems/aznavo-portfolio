(() => {
  const params = new URLSearchParams(location.search);
  if (document.body.dataset.page !== 'software-saas' || params.get('iosdiag') !== '1') return;

  const panel = document.createElement('aside');
  panel.setAttribute('aria-label', 'Safari iOS artwork sizing diagnostic');
  Object.assign(panel.style, {
    position: 'fixed', inset: 'auto 8px 8px 8px', zIndex: '2147483647',
    maxHeight: '42vh', overflow: 'auto', padding: '10px 12px',
    border: '1px solid rgba(126,197,255,.7)', borderRadius: '10px',
    background: 'rgba(3,17,38,.94)', color: '#fff',
    boxShadow: '0 8px 28px rgba(0,0,0,.35)',
    font: '11px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace',
    whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', pointerEvents: 'none'
  });
  document.body.append(panel);

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const rows = [...document.querySelectorAll('.software-capability')].map((card, index) => {
        const frame = card.querySelector('.software-capability-mobile-art');
        const image = frame?.querySelector('img');
        if (!frame || !image) return `${String(index + 1).padStart(2, '0')} | missing mobile frame/image`;
        const frameRect = frame.getBoundingClientRect();
        const imageRect = image.getBoundingClientRect();
        const imageStyle = getComputedStyle(image);
        const frameStyle = getComputedStyle(frame);
        return `${String(index + 1).padStart(2, '0')} | frame ${frameRect.width.toFixed(0)}x${frameRect.height.toFixed(0)} (${frameStyle.width}x${frameStyle.height}) | img ${imageRect.width.toFixed(0)}x${imageRect.height.toFixed(0)} | natural ${image.naturalWidth}x${image.naturalHeight} | fit ${imageStyle.objectFit} | transform ${imageStyle.transform} | inline ${image.getAttribute('style') || 'none'}`;
      });
      panel.textContent = [
        `AZNAVO Preview | Safari iOS artwork dimensions | ${innerWidth} CSS px | DPR ${devicePixelRatio}`,
        `visualViewport ${visualViewport?.width.toFixed(1) ?? 'n/a'}x${visualViewport?.height.toFixed(1) ?? 'n/a'} | cards ${rows.length}`,
        ...rows
      ].join('\n');
    });
  };
  const observer = new MutationObserver(schedule);
  observer.observe(document.body, {
    subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class', 'src']
  });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('scroll', schedule, { passive: true });
  document.querySelectorAll('.software-capability-mobile-art img').forEach(image => image.addEventListener('load', schedule, { once: true }));
  schedule();
})();
