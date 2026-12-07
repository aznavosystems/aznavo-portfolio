const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const playwrightCli = path.join(root, 'node_modules', 'playwright', 'cli.js');

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, env: process.env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}

if (process.env.CHROME_PATH) {
  if (!fs.existsSync(process.env.CHROME_PATH)) {
    throw new Error('CHROME_PATH points to a browser binary that does not exist.');
  }
} else if (!fs.existsSync(chromium.executablePath())) {
  // Vercel build images do not necessarily include a browser; install the
  // Playwright-matched headless Chromium only when the cache is empty.
  run(process.execPath, [playwrightCli, 'install', 'chromium']);
}

run(process.execPath, [path.join(root, 'scripts', 'prerender-shared-footers.cjs')]);
