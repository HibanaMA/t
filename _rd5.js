const fs=require('fs');const s=fs.readFileSync('drpy2.min.js','utf8');
for(const kw of ['async function init','function init','async function getRule','function getRule']){
  const i=s.indexOf(kw);
  if(i>=0){ console.log('### '+kw); console.log(s.slice(i, i+900).replace(/\s+/g,' ')); console.log(''); }
}
