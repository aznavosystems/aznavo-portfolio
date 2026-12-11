const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const envFile = path.join(root, '.env.local');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
process.env.AZNAVO_LOCAL_CONTACT_DEV = '1';

const handler = require('./api/contact.js');
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml'
};
const blockedSegments = new Set(['node_modules', 'api', 'tests', 'artifacts', 'docs']);

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/contact') {
    handler(req, res);
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    res.end();
    return;
  }

  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch { res.writeHead(400); res.end('Bad path'); return; }
  if (pathname === '/') pathname = '/index.html';
  if (pathname === '/fr/pricing.html' || pathname === '/en/pricing.html') pathname = '/pricing.html';

  const file = path.resolve(root, `.${pathname}`);
  const relative = path.relative(root, file);
  const segments = relative.split(path.sep);
  const outsideRoot = relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative);
  const restricted = segments.some(part => part.startsWith('.') || blockedSegments.has(part));
  if (outsideRoot || restricted) { res.writeHead(404); res.end('Not found'); return; }

  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    if (req.method === 'HEAD') res.end();
    else fs.createReadStream(file).pipe(res);
  });
});

const port = Number(process.env.PORT || 4173);
server.listen(port, '127.0.0.1', () => console.log(`AZNAVO local preview: http://localhost:${port}`));
