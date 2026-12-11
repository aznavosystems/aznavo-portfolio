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

  // Vercel serves only the configured output directory. Assemble an explicit
  // allowlist of runtime files so build scripts, package metadata and local
  // configuration never become public static assets.
  const outputDir = path.resolve(root, 'dist');
  if (outputDir !== path.join(root, 'dist')) {
    throw new Error('Unexpected Vercel output directory.');
  }
  fs.rmSync(outputDir, { recursive: true, force: true });
  fs.mkdirSync(outputDir, { recursive: true });

  const runtimeFiles = fs.readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isFile() && /\.(?:js|css|xml|txt|png)$/i.test(entry.name))
    .map(entry => entry.name)
    .filter(name => name !== 'dev-server.js');
  for (const file of runtimeFiles) {
    fs.copyFileSync(path.join(root, file), path.join(outputDir, file));
  }

  for (const directory of ['assets', 'img', 'newmedica']) {
    const source = path.join(root, directory);
    if (fs.existsSync(source) && fs.statSync(source).isDirectory()) {
      fs.cpSync(source, path.join(outputDir, directory), { recursive: true });
    }
  }

  const mainPages = new Set([
    'index.html', 'solutions.html', 'securecloud.html', 'software-saas.html',
    'ia-ocr.html', 'products.html', 'industries.html', 'cybersecurity.html',
    'cloud-ai.html', 'company.html', 'contact.html', 'pricing.html'
  ]);
  let pageCount = 0;
  for (const locale of ['', 'en', 'fr']) {
    const sourceDir = path.join(root, locale);
    for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
      if (!mainPages.has(entry.name) && !/^product-[\w-]+\.html$/.test(entry.name)) continue;
      const relative = path.join(locale, entry.name);
      const target = path.join(outputDir, relative);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(path.join(sourceDir, entry.name), target);
      pageCount++;
    }
  }

  for (const locale of ['en', 'fr']) {
    const target = path.join(outputDir, locale, 'pricing.html');
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(root, 'pricing.html'), target);
    pageCount++;
  }
  if (pageCount !== 81) throw new Error(`Expected 81 canonical FR/EN pages, found ${pageCount}.`);
  console.log(`Assembled ${pageCount} canonical pages, ${runtimeFiles.length} root runtime files, and 3 runtime directories into dist.`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
