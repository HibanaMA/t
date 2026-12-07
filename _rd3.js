const fs=require('fs');
const s=fs.readFileSync('drpy2.min.js','utf8');
for(const kw of ['request','lazy','input']){
  const re=new RegExp('(?:function\\s+'+kw+'|let\\s+'+kw+'|var\\s+'+kw+'|const\\s+'+kw+')\\b','g');
  const m=[...s.matchAll(re)];
  console.log('=== '+kw+' 定义处 '+m.length+' ===');
  m.slice(0,3).forEach(x=>{
    console.log(s.slice(Math.max(0,x.index-80), x.index+420).replace(/\s+/g,' '));
    console.log('--');
  });
}
