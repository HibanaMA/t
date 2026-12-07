import * as core from './drpy-core-lite.min.js';
const cheerio = core.cheerio;
const load=(h)=>{try{return cheerio.load(h||'')}catch(e){return cheerio.load('')}};
globalThis.pdfh=(h,r)=>{try{const p=String(r).split("&&");const sel=p[0],a=(p[1]||"Text").trim();const $=load(h);const el=$(sel).first();if(!el.length)return"";if(a==="Text")return el.text().trim();return el.attr(a)||"";}catch(e){return""}};
globalThis.pdfa=(h,r)=>{try{const $=load(h);return $(r).toArray().map(e=>$.html(e))}catch(e){return[]}};
globalThis.pd=(h,r,u)=>pdfh(h,r);
globalThis.pdfl=pdfa; globalThis.pdfh2=pdfh; globalThis.pdfa2=pdfa;
globalThis.print=console.log; globalThis.log=console.log;
globalThis.localstorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{},clear:()=>{}};
globalThis.local={get:()=>null,set:()=>{},delete:()=>{}};
globalThis.req=(u,o)=>{}; globalThis.http=(u,o)=>{}; globalThis.joinUrl=(a,b)=>b;
const mod=await import('./drpy2.min.js');
const d=mod.default;
for(const k of ['init','home','category','detail']){
  console.log('===== '+k+' =====');
  console.log(String(d[k]).slice(0,600).replace(/\s+/g,' '));
  console.log('');
}
