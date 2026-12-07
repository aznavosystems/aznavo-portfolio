const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const p=await b.newPage();await p.goto('http://localhost:4173/');await p.locator('.main-nav .nav-parent a.nav-link[href="products.html"]').click({noWaitAfter:true});await p.waitForTimeout(50);const start=await p.locator('body').evaluate(x=>x.classList.contains('leaving'));await p.waitForURL('**/products.html');console.log(JSON.stringify({transitionStarted:start,destination:new URL(p.url()).pathname}));await b.close();if(!start)process.exitCode=1})().catch(e=>{console.error(e);process.exitCode=1});


