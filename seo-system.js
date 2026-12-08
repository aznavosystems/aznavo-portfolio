(() => {
  const origin = 'https://www.aznavo.com';
  const canonicalPath = location.pathname.replace(/^\/(?:en|fr)(?=\/)/, '').replace(/^\/$/, '/index.html') || '/index.html';
  const absolute = value => new URL(value || '/', origin).href;
  const ensureMeta = (key, value) => {
    const selector = key.startsWith('og:') ? `meta[property="${key}"]` : `meta[name="${key}"]`;
    let tag = document.head.querySelector(selector);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute(key.startsWith('og:') ? 'property' : 'name', key);
      document.head.append(tag);
    }
    if (tag.content !== value) tag.content = value;
  };
  const ensureLink = (rel, lang, href) => {
    const selector = lang ? `link[rel="${rel}"][hreflang="${lang}"]` : `link[rel="${rel}"]`;
    let tag = document.head.querySelector(selector);
    if (!tag) {
      tag = document.createElement('link');
      tag.rel = rel;
      if (lang) tag.hreflang = lang;
      document.head.append(tag);
    }
    if (tag.href !== href) tag.href = href;
  };
  const localUrl = lang => new URL(`/${lang}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`, origin).href;

  const refresh = () => {
    const lang = document.documentElement.lang.toLowerCase().startsWith('fr') ? 'fr' : 'en';
    const url = localUrl(lang);
    const title = document.title;
    const description = document.querySelector('meta[name="description"]')?.content || '';
    const rawImage = document.querySelector('meta[property="og:image"]')?.content;
    const image = absolute(rawImage || 'assets/brand-home/aznavo-logo.png');
    const locale = lang === 'fr' ? 'fr_FR' : 'en_US';
    const englishUrl = localUrl('en');
    const frenchUrl = localUrl('fr');
    const pageKind = document.body.dataset.page || '';
    const pageTitle = document.querySelector('main h1')?.textContent.trim() || title.replace(/\s*[|–—-]\s*AZNAVO Systems.*$/i, '').trim();
    const breadcrumbHome = lang === 'fr' ? 'Accueil' : 'Home';
    const breadcrumbProducts = lang === 'fr' ? 'Produits' : 'Products';
    const breadcrumbSolutions = lang === 'fr' ? 'Solutions' : 'Solutions';

    ensureLink('canonical', '', url);
    ensureLink('alternate', 'en', englishUrl);
    ensureLink('alternate', 'fr', frenchUrl);
    ensureLink('alternate', 'x-default', englishUrl);
    ensureMeta('og:title', title);
    ensureMeta('og:description', description);
    ensureMeta('og:type', 'website');
    ensureMeta('og:site_name', 'AZNAVO Systems');
    ensureMeta('og:url', url);
    ensureMeta('og:locale', locale);
    ensureMeta('og:image', image);
    ensureMeta('og:image:alt', title);
    ensureMeta('twitter:card', 'summary_large_image');
    ensureMeta('twitter:title', title);
    ensureMeta('twitter:description', description);
    ensureMeta('twitter:image', image);

    const graph = [
        {
          '@type': 'Organization',
          '@id': `${origin}/#organization`,
          name: 'AZNAVO Systems',
          url: `${origin}/`,
          email: 'aznavosystems@gmail.com',
          telephone: '+216 26 956 122',
          logo: absolute('assets/brand-home/aznavo-logo.png')
        },
        {
          '@type': 'WebSite',
          '@id': `${origin}/#website`,
          name: 'AZNAVO Systems',
          url: `${origin}/`,
          publisher: { '@id': `${origin}/#organization` },
          inLanguage: ['en', 'fr']
        },
        {
          '@type': 'WebPage',
          '@id': `${url}#webpage`,
          url,
          name: title,
          description,
          inLanguage: lang,
          isPartOf: { '@id': `${origin}/#website` },
          about: { '@id': `${origin}/#organization` }
        }
    ];
    const breadcrumbItems = [{ name: breadcrumbHome, item: localUrl(lang).replace(/[^/]+\.html$/, 'index.html') }];
    if (pageKind === 'product') breadcrumbItems.push({ name: breadcrumbProducts, item: localUrl(lang).replace(/[^/]+\.html$/, 'products.html') });
    if (pageKind === 'securecloud') breadcrumbItems.push({ name: breadcrumbSolutions, item: localUrl(lang).replace(/[^/]+\.html$/, 'solutions.html') });
    breadcrumbItems.push({ name: pageTitle, item: url });
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: breadcrumbItems.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: item.item
      }))
    });
    if (pageKind === 'product' || pageKind === 'securecloud') {
      graph.push({
        '@type': 'SoftwareApplication',
        '@id': `${url}#software`,
        name: pageTitle,
        description,
        url,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        inLanguage: lang,
        publisher: { '@id': `${origin}/#organization` }
      });
    }
    const schema = {
      '@context': 'https://schema.org',
      '@graph': graph
    };
    let jsonLd = document.querySelector('script[data-aznavo-seo-schema]') || document.querySelector('script[type="application/ld+json"]');
    if (!jsonLd) {
      jsonLd = document.createElement('script');
      jsonLd.type = 'application/ld+json';
      jsonLd.dataset.aznavoSeoSchema = 'true';
      document.head.append(jsonLd);
    }
    const content = JSON.stringify(schema);
    if (jsonLd.textContent !== content) jsonLd.textContent = content;
  };

  refresh();
  const observer = new MutationObserver(() => requestAnimationFrame(refresh));
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  const titleNode = document.querySelector('title');
  if (titleNode) observer.observe(titleNode, { childList: true, characterData: true, subtree: true });
  const descriptionNode = document.querySelector('meta[name="description"]');
  if (descriptionNode) observer.observe(descriptionNode, { attributes: true, attributeFilter: ['content'] });
})();
