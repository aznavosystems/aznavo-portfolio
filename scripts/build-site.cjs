const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const playwrightCli = path.join(root, 'node_modules', 'playwright', 'cli.js');

function run(command, args, env = process.env) {
  const result = spawnSync(command, args, { cwd: root, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}

async function main() {
  const buildEnv = { ...process.env };

  if (process.env.VERCEL) {
    // Vercel's Amazon Linux image lacks several shared libraries required by
    // Playwright's downloaded Chromium. Use the matching serverless build.
    const { default: serverlessChromium } = await import('@sparticuz/chromium');
    buildEnv.CHROME_PATH = await serverlessChromium.executablePath();
    buildEnv.AZNAVO_CHROME_ARGS = JSON.stringify(serverlessChromium.args);
    for (const key of ['LD_LIBRARY_PATH', 'FONTCONFIG_PATH', 'HOME']) {
      if (process.env[key]) buildEnv[key] = process.env[key];
    }
  } else if (process.env.CHROME_PATH) {
    if (!fs.existsSync(process.env.CHROME_PATH)) {
      throw new Error('CHROME_PATH points to a browser binary that does not exist.');
    }
  } else if (!fs.existsSync(chromium.executablePath())) {
    // Download a Playwright-matched browser only when the local cache is empty.
    run(process.execPath, [playwrightCli, 'install', 'chromium']);
  }

  run(process.execPath, [path.join(root, 'scripts', 'prerender-shared-footers.cjs')], buildEnv);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
