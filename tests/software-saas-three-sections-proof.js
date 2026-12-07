const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const base = 'http://127.0.0.1:4173';
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'artifacts', 'software-saas-three-sections-proof');
const viewports = [[1920,1080],[1440,900],[1024,900],[820,980],[390,844]];
const sections = [
  ['apps', '#software-apps'],
  ['timeline', '#software-process'],
  ['portfolio', '#software-categories']
];
fs.mkdirSync(output, { recursive: true });

async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const failures = [];
  for (const [width,height] of viewports) for (const lang of ['fr','en']) {
    const mobile = width < 500;
    const context = await browser.newContext({ viewport: { width,height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
    const page = await context.newPage();
    page.on('pageerror', error => failures.push(`${width}/${lang}: ${error.message}`));
    await page.addInitScript(value => localStorage.setItem('aznavo-lang', value), lang);
    await page.goto(`${base}/software-saas.html?lang=${lang}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.software-app-card', { timeout: 7000 });
    await page.evaluate(async () => {
      const imgs = [...document.querySelectorAll('main img')];
      imgs.forEach(img => img.loading = 'eager');
      await Promise.all(imgs.map(img => img.decode().catch(() => {})));
    });

    const initial = await page.evaluate(() => {
      const swiper = document.querySelector('.software-app-carousel')?.swiper;
      const portfolio = document.querySelector('.software-portfolio-scene');
      const process = document.querySelector('.software-process');
      const appImages = [...document.querySelectorAll('.software-app-card figure img')];
      return {
        lang: document.documentElement.lang,
        appCount: document.querySelectorAll('.software-app-card').length,
        appUnique: new Set(appImages.map(img => img.currentSrc)).size,
        appMissing: appImages.filter(img => !img.naturalWidth).map(img => img.currentSrc),
        appFit: appImages.every(img => getComputedStyle(img).objectFit === 'contain'),
        appView: swiper?.params.slidesPerView,
        appCardBounds: [...document.querySelectorAll('.software-app-card')].slice(0, Math.ceil(Number(swiper?.params.slidesPerView || 1))).map(card => { const r=card.getBoundingClientRect(); return {left:r.left,right:r.right}; }),
        categories: document.querySelectorAll('.software-category').length,
        portfolioBackground: getComputedStyle(portfolio).backgroundImage,
        portfolioTexture: getComputedStyle(portfolio, ':before').backgroundImage,
        categoryBackdrops: [...document.querySelectorAll('.software-category')].map(el => getComputedStyle(el).backgroundColor),
        processSteps: document.querySelectorAll('.software-process-step').length,
        processArts: document.querySelectorAll('.software-process-node img').length,
        titleAlign: getComputedStyle(document.querySelector('.software-process .software-section-heading')).textAlign,
        horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 8
      };
    });
    if (initial.lang !== lang || initial.appCount !== 15 || initial.appUnique !== 15 || initial.appMissing.length || !initial.appFit) failures.push(`${width}/${lang}: one or more application illustrations are missing, duplicated, or not contained ${JSON.stringify(initial.appMissing)}`);
    if (width >= 1024 && Number(initial.appView) !== 3) failures.push(`${width}/${lang}: desktop app carousel does not show exactly three cards (${initial.appView})`);
    if (initial.categories !== 4 || initial.processSteps !== 4 || initial.processArts !== 4 || initial.titleAlign !== 'center' || initial.horizontalOverflow) failures.push(`${width}/${lang}: a corrected section has missing content, alignment or overflow`);

    const animationStates = [];
    // Check each section before it enters view, while it is animating, and once settled.
    for (const [name, selector] of sections) {
      const section = page.locator(selector);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      const before = await section.evaluate(el => ({ opacity: getComputedStyle(el).opacity, inView: el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().bottom > 0 }));
      await section.evaluate(el => window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 80, behavior: 'smooth' }));
      await page.waitForTimeout(150);
      const during = await page.evaluate(() => ({ running: document.getAnimations().filter(animation => animation.playState === 'running').length }));
      await page.waitForTimeout(name === 'apps' ? 1900 : 850);
      const after = await section.evaluate(el => {
        const visible = node => { const style=getComputedStyle(node),rect=node.getBoundingClientRect(); return style.display!=='none'&&style.visibility==='visible'&&Number(style.opacity)>.94&&rect.width>0&&rect.height>0; };
        return { visible: visible(el), children:[...el.querySelectorAll('h2,.software-app-card,.software-process-step,.software-portfolio-art,.software-category')].every(visible) };
      });
      animationStates.push({ section:name,before,during,after });
      if (during.running < 1) failures.push(`${width}/${lang}: ${name} section has no active motion during scroll`);
      if (!after.visible || !after.children) failures.push(`${width}/${lang}: ${name} section did not remain visible after scroll animation ${JSON.stringify(after)}`);
      await section.scrollIntoViewIfNeeded();
      await section.screenshot({ path: path.join(output, `${name}-${width}-${lang}.png`), animations: 'disabled' });
      if (name === 'portfolio') {
        const style = await page.addStyleTag({ content: '.software-portfolio-copy .mini-eyebrow,.software-portfolio-copy h2,.software-category h3,.software-category p{visibility:hidden!important}' });
        const sectionRect = await section.boundingBox();
        const targets = await section.locator('.software-portfolio-copy .mini-eyebrow,.software-portfolio-copy h2,.software-category h3,.software-category p').evaluateAll(nodes => nodes.map(node => {
          const rect=node.getBoundingClientRect(),style=getComputedStyle(node);
          return { label:node.tagName.toLowerCase(), color:style.color, size:parseFloat(style.fontSize), weight:parseFloat(style.fontWeight)||400, rect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height} };
        }));
        const png = await section.screenshot({ type: 'png', animations: 'disabled' });
        const contrast = await page.evaluate(async ({data,rect,targets}) => {
          const image=new Image();image.src=`data:image/png;base64,${data}`;await image.decode();
          const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const context=canvas.getContext('2d',{willReadFrequently:true});context.drawImage(image,0,0);
          const scale=image.naturalWidth/rect.width;
          const luminance=rgb=>{const c=rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
          const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
          return targets.map(target=>{const match=target.color.match(/[\d.]+/g).map(Number),fg=match.slice(0,3),isLarge=target.size>=24||(target.size>=18.67&&target.weight>=700),threshold=isLarge?3:4.5;let min=Infinity;
            for(let y=target.rect.y-rect.y+2;y<target.rect.y-rect.y+target.rect.height-1;y+=Math.max(3,Math.floor(target.rect.height/8)))for(let x=target.rect.x-rect.x+2;x<target.rect.x-rect.x+target.rect.width-1;x+=Math.max(5,Math.floor(target.rect.width/18))){const px=context.getImageData(Math.max(0,Math.min(canvas.width-1,Math.round(x*scale))),Math.max(0,Math.min(canvas.height-1,Math.round(y*scale))),1,1).data;min=Math.min(min,contrast(fg,[px[0],px[1],px[2]]));}
            return {label:target.label,size:target.size,threshold,min:Number(min.toFixed(2)),pass:min>=threshold};
          });
        }, { data:png.toString('base64'), rect:sectionRect, targets });
        await style.evaluate(element => element.remove());
        if (contrast.some(item => !item.pass)) failures.push(`${width}/${lang}: portfolio copy has a sampled WCAG AA contrast failure ${JSON.stringify(contrast.filter(item=>!item.pass))}`);
        fs.writeFileSync(path.join(output, `contrast-${width}-${lang}.json`), JSON.stringify(contrast, null, 2));
      }
    }

    if (width === 1920 && lang === 'fr') {
      const carousel = page.locator('.software-app-carousel').evaluateHandle(el => el.swiper);
      const swiper = await carousel;
      const artProof = [];
      for (let index = 0; index < 15; index++) {
        await swiper.evaluate((instance, i) => instance.slideTo(i, 0, false), index);
        await page.waitForTimeout(100);
        const card = page.locator('.software-app-card').nth(index);
        const measurement = await card.evaluate(el => {
          const figure = el.querySelector('figure').getBoundingClientRect();
          const img = el.querySelector('figure img');
          const r = img.getBoundingClientRect();
          return { src: img.currentSrc, natural: [img.naturalWidth,img.naturalHeight], frame: [Math.round(figure.width),Math.round(figure.height)], image: [Math.round(r.width),Math.round(r.height)], contained: r.left >= figure.left && r.top >= figure.top && r.right <= figure.right && r.bottom <= figure.bottom };
        });
        artProof.push(measurement);
        if (!measurement.contained || !measurement.natural[0]) failures.push(`application art ${index+1} is not fully inside its frame`);
        await card.screenshot({ path: path.join(output, `application-${String(index+1).padStart(2,'0')}.png`), animations: 'disabled' });
      }
      fs.writeFileSync(path.join(output, 'application-art-audit.json'), JSON.stringify(artProof, null, 2));
      await swiper.evaluate(instance => instance.slideTo(0, 0, false));
    }
    console.log(JSON.stringify({ viewport: width, lang, cards: initial.appCount, uniqueArt: initial.appUnique, appSlides: initial.appView, categories: initial.categories, timelineSteps: initial.processSteps, animationStates, screenshots: sections.map(([name]) => `${name}-${width}-${lang}.png`) }));
    await context.close();
  }
  await browser.close();
  console.log(JSON.stringify({ output, failures }, null, 2));
  if (failures.length) process.exitCode = 1;
  else console.log('PASS: three sections FR/EN at 1920/1440/1024/820/390; 15 application artworks checked individually; section captures saved.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
