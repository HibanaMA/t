const fs=require('fs');const s=fs.readFileSync('drpy2.min.js','utf8');
let i=s.indexOf('function playParse');
if(i<0) i=s.indexOf('function play(');
console.log(s.slice(i, i+2600).replace(/\s+/g,' '));
