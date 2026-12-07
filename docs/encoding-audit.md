# UTF-8 encoding checks

The affected files were valid UTF-8 at the byte level. The visible corruption came from mojibake already stored as literal text in source strings and HTML templates. `site.js` contained damaged French copy and symbols; page generators copied damaged template text into generated product and corporate pages. A UTF-8 charset declaration alone cannot repair those strings.

The source text and generated pages have been corrected with targeted replacements. Both HTML generators now write explicitly as UTF-8 and call the shared encoding guard before writing output. This prevents a future generator run from copying common mojibake markers into pages.

Run `npm run audit:encoding` to strictly decode source HTML, JavaScript and JSON as UTF-8, check HTML charset declarations, parse JSON, and detect suspicious sequences. Run `npm run audit:encoding:browser` to inspect rendered text and accessible attributes on all corporate, product, Company and Contact pages in French and English.
