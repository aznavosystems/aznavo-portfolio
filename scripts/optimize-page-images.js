const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const sourceReport = JSON.parse(fs.readFileSync('artifacts/phase15-1-before.json', 'utf8'));
const paths = new Set();
for (const row of sourceReport.rows) for (const image of row.imageResources) {
  const url = new URL(image.url);
  if (url.pathname.startsWith('/assets/') && url.pathname.toLowerCase().endsWith('.png')) {
    const file = url.pathname.slice(1);
    if (fs.existsSync(file) && fs.statSync(file).size > 220_000) paths.add(file);
  }
}
const additions = [
  'assets/brand-v5/contact-hero-tablet-v5.png',
  'assets/brand-v5/contact-hero-mobile-v5.png',
  'assets/brand-v5/industries-sector-hero-mobile-phase10-1.png',
  'assets/brand-v5/cybersecurity-hero-mobile-original.png',
  'assets/brand-v5/cloud-ai-hero-mobile-phase10-2.png'
];
for (const file of additions) if (fs.existsSync(file) && fs.statSync(file).size > 220_000) paths.add(file);
(async () => {
  const browser = await chromium.launch({headless:true});
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:4175/', {waitUntil:'domcontentloaded'});
  const results=[];
  for (const file of [...paths].sort()) {
    const result = await page.evaluate(async file => {
      const response = await fetch('/' + file.replaceAll('\\','/'));
      const blob = await response.blob();
      const image = new Image(); image.src = URL.createObjectURL(blob); await image.decode();
      const canvas=document.createElement('canvas'); canvas.width=image.naturalWidth; canvas.height=image.naturalHeight;
      const context=canvas.getContext('2d',{willReadFrequently:true}); context.drawImage(image,0,0);
      const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;
      let hasAlpha=false; for(let i=3;i<pixels.length;i+=4){if(pixels[i]!==255){hasAlpha=true;break}}
      const webp=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('webp encode failed')),'image/webp',.98));
      const webpImage=new Image(); webpImage.src=URL.createObjectURL(webp); await webpImage.decode();
      context.clearRect(0,0,canvas.width,canvas.height); context.drawImage(webpImage,0,0);
      const out=context.getImageData(0,0,canvas.width,canvas.height).data;
      let sq=0;for(let i=0;i<pixels.length;i+=4)sq+=(pixels[i]-out[i])**2+(pixels[i+1]-out[i+1])**2+(pixels[i+2]-out[i+2])**2;
      const n=pixels.length/4*3;
      const jpg=!hasAlpha?await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('jpg encode failed')),'image/jpeg',.96)):null;
      const b64=async b=>b?await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(b)}):null;
      return {webp:await b64(webp),jpg:await b64(jpg),width:image.naturalWidth,height:image.naturalHeight,transparent:hasAlpha,webpBytes:webp.size,jpgBytes:jpg?.size||0,psnr:10*Math.log10(255*255/(sq/n))};
    }, file);
    const output=path.join(path.dirname(file),path.basename(file,path.extname(file))+'.webp');
    fs.writeFileSync(output,Buffer.from(result.webp,'base64'));
    if(result.jpg){fs.writeFileSync(path.join(path.dirname(file),path.basename(file,path.extname(file))+'.jpg'),Buffer.from(result.jpg,'base64'))}
    const {webp,jpg,...summary}=result;
    results.push({source:file,sourceBytes:fs.statSync(file).size,webpPath:output,...summary,savingPct:+((1-result.webpBytes/fs.statSync(file).size)*100).toFixed(1)});
    process.stdout.write(`${file}: ${(fs.statSync(file).size/1024).toFixed(0)} KB -> ${(result.webpBytes/1024).toFixed(0)} KB, PSNR ${result.psnr.toFixed(1)} dB\n`);
  }
  await browser.close();
  fs.writeFileSync('artifacts/phase15-1-image-conversions.json',JSON.stringify(results,null,2));
  console.log(`converted ${results.length} used PNGs`);
})().catch(error=>{console.error(error);process.exit(1)});
