const fs=require('fs');const s=fs.readFileSync('drpy2.min.js','utf8');
const i=s.indexOf('function detailParse');
console.log(s.slice(i, i+2400).replace(/\s+/g,' '));
