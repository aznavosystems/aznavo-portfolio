const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const specs = [
  { file:'saas-legal-v2.png', cols:1, rows:1, names:['saas-legal'] },
  { file:'saas-medical-v2.png', cols:1, rows:1, names:['saas-accounting'] },
  { file:'saas-accounting-v2.png', cols:1, rows:1, names:['saas-medical'] },
  { file:'saas-training-v2.png', cols:1, rows:1, names:['saas-dental'] },
  { file:'saas-rental-v2.png', cols:1, rows:1, names:['saas-rental'] },
  { file:'saas-dental-v2.png', cols:1, rows:1, names:['saas-training'] },
  { file:'industry-contact-sheet.png', cols:4, rows:2, names:['industry-enterprise','industry-legal','industry-accounting','industry-healthcare','industry-training','industry-logistics','industry-mobility','industry-network'] }
];
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const page=await browser.newPage();await page.setContent('<!doctype html><meta charset="utf-8">');
  const hero=await fs.readFile(path.join(root,'assets/brand-home/source/hero-data-center-v2.png'));
  const heroData=await page.evaluate(async encoded=>{const image=new Image();image.src=`data:image/png;base64,${encoded}`;await image.decode();const canvas=document.createElement('canvas');canvas.width=1680;canvas.height=936;canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);const blob=await new Promise(r=>canvas.toBlob(r,'image/webp',.86));const b=new Uint8Array(await blob.arrayBuffer());let s='';for(let p=0;p<b.length;p+=32768)s+=String.fromCharCode(...b.subarray(p,p+32768));return btoa(s)},hero.toString('base64'));
  await fs.writeFile(path.join(root,'assets/brand-home/hero-data-center.webp'),Buffer.from(heroData,'base64'));
  for (const [sourceName,targetName] of [['securecloud-banner.png','securecloud-banner.webp'],['ai-ocr-banner.png','ai-ocr-banner.webp']]) {
    const source=await fs.readFile(path.join(root,'assets/brand-home/source',sourceName));
    const data=await page.evaluate(async encoded=>{const image=new Image();image.src=`data:image/png;base64,${encoded}`;await image.decode();const canvas=document.createElement('canvas');canvas.width=1680;canvas.height=936;canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);const blob=await new Promise(r=>canvas.toBlob(r,'image/webp',.86));const bytes=new Uint8Array(await blob.arrayBuffer());let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)},source.toString('base64'));
    await fs.writeFile(path.join(root,'assets/brand-home',targetName),Buffer.from(data,'base64'));
  }
  const secureCloudSource=await fs.readFile(path.join(root,'assets/brand-home/source','securecloud-banner.png'));
  const secureCloudPanorama=await page.evaluate(async encoded=>{const image=new Image();image.src=`data:image/png;base64,${encoded}`;await image.decode();const canvas=document.createElement('canvas');canvas.width=1680;canvas.height=430;canvas.getContext('2d').drawImage(image,0,40,1680,720,0,0,1680,430);const blob=await new Promise(r=>canvas.toBlob(r,'image/webp',.87));const bytes=new Uint8Array(await blob.arrayBuffer());let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)},secureCloudSource.toString('base64'));
  await fs.writeFile(path.join(root,'assets/brand-home','securecloud-banner-panorama.webp'),Buffer.from(secureCloudPanorama,'base64'));
  const logo=await fs.readFile(path.join(root,'logo.png'));
  const logoData=await page.evaluate(async encoded=>{const im=new Image();im.src=`data:image/png;base64,${encoded}`;await im.decode();const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);const id=x.getImageData(0,0,c.width,c.height);for(let p=0;p<id.data.length;p+=4){const r=id.data[p],g=id.data[p+1],b=id.data[p+2],lum=.2126*r+.7152*g+.0722*b;let a=Math.max(0,Math.min(1,(lum-18)/170));if(lum<28&&b<90)a=0;const blue=b-r>32&&b-g>2;if(a<.025){id.data[p+3]=0;continue}if(!blue){id.data[p]=8;id.data[p+1]=23;id.data[p+2]=52}id.data[p+3]=Math.round(id.data[p+3]*a)}x.putImageData(id,0,0);const blob=await new Promise(r=>c.toBlob(r,'image/png'));const bytes=new Uint8Array(await blob.arrayBuffer());let s='';for(let p=0;p<bytes.length;p+=32768)s+=String.fromCharCode(...bytes.subarray(p,p+32768));return btoa(s)},logo.toString('base64'));
  await fs.writeFile(path.join(root,'assets/brand-home/aznavo-logo.png'),Buffer.from(logoData,'base64'));
  const footerLogoData=await page.evaluate(async encoded=>{const im=new Image();im.src=`data:image/png;base64,${encoded}`;await im.decode();const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);const id=x.getImageData(0,0,c.width,c.height);for(let p=0;p<id.data.length;p+=4){if(id.data[p+3]<8)continue;const r=id.data[p],g=id.data[p+1],b=id.data[p+2];if(b-r>35&&b-g>40)continue;id.data[p]=238;id.data[p+1]=246;id.data[p+2]=255;}x.putImageData(id,0,0);const blob=await new Promise(r=>c.toBlob(r,'image/png'));const bytes=new Uint8Array(await blob.arrayBuffer());let s='';for(let p=0;p<bytes.length;p+=32768)s+=String.fromCharCode(...bytes.subarray(p,p+32768));return btoa(s)},logoData);
  await fs.writeFile(path.join(root,'assets/brand-home/aznavo-logo-footer.png'),Buffer.from(footerLogoData,'base64'));
  const cloudSource=await fs.readFile(path.join(root,'assets/brand-home/source/securecloud-premium-cutout.png'));
  const cloudData=await page.evaluate(async encoded=>{const image=new Image();image.src=`data:image/png;base64,${encoded}`;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;canvas.getContext('2d').drawImage(image,0,0);const blob=await new Promise(r=>canvas.toBlob(r,'image/webp',.86));const bytes=new Uint8Array(await blob.arrayBuffer());let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)},cloudSource.toString('base64'));
  await fs.writeFile(path.join(root,'assets/brand-home/securecloud-premium.webp'),Buffer.from(cloudData,'base64'));
  const ctaSource=await fs.readFile(path.join(root,'assets/brand-home/source/cta-digital-wave.png'));
  const ctaData=await page.evaluate(async encoded=>{const image=new Image();image.src=`data:image/png;base64,${encoded}`;await image.decode();const canvas=document.createElement('canvas');canvas.width=1680;canvas.height=945;canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);const blob=await new Promise(r=>canvas.toBlob(r,'image/webp',.84));const bytes=new Uint8Array(await blob.arrayBuffer());let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)},ctaSource.toString('base64'));
  await fs.writeFile(path.join(root,'assets/brand-home/cta-digital-wave.webp'),Buffer.from(ctaData,'base64'));
  for(const spec of specs){
    const bytes=await fs.readFile(path.join(root,'assets/brand-home/source',spec.file));
    const encoded=bytes.toString('base64');
    const crops=await page.evaluate(async({encoded,cols,rows,names,ratio})=>{
      const image=new Image();image.src=`data:image/png;base64,${encoded}`;await image.decode();
      const cellW=image.naturalWidth/cols,cellH=image.naturalHeight/rows;
      return Promise.all(names.map(async(name,i)=>{
        const col=i%cols,row=Math.floor(i/cols),width=Math.floor(cellW),height=Math.floor(Math.min(cellH,width/ratio));
        const focalY=row===0?.54:.52;const sx=Math.round(col*cellW),sy=Math.round(row*cellH+(cellH-height)*focalY);
        const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=Math.round(1200/ratio);canvas.getContext('2d').drawImage(image,sx,sy,width,height,0,0,canvas.width,canvas.height);
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.84));const data=new Uint8Array(await blob.arrayBuffer());let bin='';for(let p=0;p<data.length;p+=32768)bin+=String.fromCharCode(...data.subarray(p,p+32768));return{name,data:btoa(bin)};
      }));
    },{encoded,cols:spec.cols,rows:spec.rows,names:spec.names,ratio:spec.ratio||1.72});
    for(const crop of crops){const target=path.join(root,'assets/brand-home',`${crop.name}.webp`);await fs.writeFile(target,Buffer.from(crop.data,'base64'));console.log(`${path.basename(target)} ${(await fs.stat(target)).size} bytes`);}
  }
  await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});

