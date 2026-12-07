const fs=require('fs');
for(const file of ['scripts/build-corporate-pages.js','site.js']){
 const s=fs.readFileSync(file,'utf8');
 const seen=new Set();
 for(const line of s.split(/\n/))if(/[\u00e2\u00c3\u00c2]/u.test(line))for(const m of line.matchAll(/[\u00e2\u00c3\u00c2][^\s<"']*/gu)){if(seen.has(m[0]))continue;seen.add(m[0]);console.log(file,[...m[0]].map(c=>c.codePointAt(0).toString(16)).join(' '),JSON.stringify(m[0]))}
}
