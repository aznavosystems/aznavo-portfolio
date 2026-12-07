const {chromium}=require('playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const root=path.join(__dirname,'..');
const names=['home','solutions','products','industries','cybersecurity','ai-ocr','cloud','network','company','contact'];
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const page=await browser.newPage();
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  for(const name of names){
    const data=await page.evaluate(async name=>{const img=new Image();img.src=`/assets/brand-v5/${name}.png`;await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;canvas.getContext('2d').drawImage(img,0,0);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.83));const bytes=new Uint8Array(await blob.arrayBuffer());let out='';for(let i=0;i<bytes.length;i+=32768)out+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(out)},name);
    const target=path.join(root,'assets','brand-v5',`${name}.webp`);await fs.writeFile(target,Buffer.from(data,'base64'));console.log(`${name}: ${(await fs.stat(target)).size} bytes`);
  }
  await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
