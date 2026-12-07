import fs from 'node:fs';
let s=fs.readFileSync('run.mjs','utf8');
if(!s.includes('globalThis.pd')){
  s=s.replace(`globalThis.print = (...a)`, `globalThis.pd = (html, rule, addUrl) => {
    const u = pdfh(html, rule);
    if (!u) return '';
    if (/^https?:/.test(u)) return u;
    try { return new URL(u, addUrl || 'https://x/').toString(); } catch (e) { return u; }
};
globalThis.pdfl = pdfa;
globalThis.pdfh2 = pdfh;
globalThis.pdfa2 = pdfa;
globalThis.print = (...a)`);
  fs.writeFileSync('run.mjs',s);
  console.log('patched pd');
}
