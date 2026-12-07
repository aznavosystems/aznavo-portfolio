const fs=require('fs');
const file='scripts/build-corporate-pages.js';let s=fs.readFileSync(file,'utf8');
s=s.replaceAll('\u00e2\u2020\u2019','\u2192').replaceAll('\u00e2\u2020\u2014','\u2192').replaceAll('\u00e2\u2014\u2030','\u2197').replaceAll('\u00c2\u00a9','\u00a9').replaceAll('\u00e2\u0152\u201e','');
fs.writeFileSync(file,s,'utf8');
