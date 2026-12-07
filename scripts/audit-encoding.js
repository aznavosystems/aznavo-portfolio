const fs = require('node:fs');
const path = require('node:path');
const { TextDecoder } = require('node:util');
const { assertCleanText } = require('./encoding-guard');

const root = path.resolve(__dirname, '..');
const excluded = new Set(['.git', 'node_modules', 'artifacts', '.agents', '.codex']);
const extensions = new Set(['.html', '.js', '.json']);
const files = [];

function collect(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && excluded.has(entry.name)) continue;
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) collect(file);
    else if (extensions.has(path.extname(file).toLowerCase())) files.push(file);
  }
}

collect(root);
const decoder = new TextDecoder('utf-8', { fatal: true });
const errors = [];

for (const file of files) {
  const relative = path.relative(root, file);
  let text;
  try {
    text = decoder.decode(fs.readFileSync(file));
  } catch {
    errors.push(`${relative}: invalid UTF-8 byte sequence`);
    continue;
  }
  try {
    assertCleanText(text, relative);
  } catch (error) {
    errors.push(error.message);
  }
  if (path.extname(file).toLowerCase() === '.html' && !/<meta\s+charset=["']?utf-8/i.test(text)) {
    errors.push(`${relative}: missing UTF-8 charset declaration`);
  }
  if (path.extname(file).toLowerCase() === '.json') {
    try { JSON.parse(text); } catch { errors.push(`${relative}: invalid JSON`); }
  }
}

console.log(JSON.stringify({ files: files.length, errors: errors.length, report: errors }, null, 2));
if (errors.length) process.exitCode = 1;
