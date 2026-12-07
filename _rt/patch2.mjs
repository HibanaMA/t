import fs from 'node:fs';
let s=fs.readFileSync('run.mjs','utf8');
s=s.replace("await drpy.init({ skey: 'test', ext, stype: 3 });","await drpy.init(ext);");
fs.writeFileSync('run.mjs',s);
console.log('patched init(ext)');
