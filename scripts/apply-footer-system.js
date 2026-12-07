const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const pages = fs.readdirSync(root).filter(name => name.endsWith('.html'));
let changed = 0;

for (const name of pages) {
  const file = path.join(root, name);
  const html = fs.readFileSync(file, 'utf8');
  if (!html.includes('class="site-footer"') || html.includes('href="footer-system.css"')) continue;
  const updated = html.replace('</head>', '<link rel="stylesheet" href="footer-system.css"></head>');
  if (updated === html) throw new Error(`No closing head element in ${name}`);
  fs.writeFileSync(file, updated, 'utf8');
  changed += 1;
}

console.log(`Linked the shared footer stylesheet on ${changed} pages.`);
