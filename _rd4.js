const fs=require('fs');
const s=fs.readFileSync('drpy2.min.js','utf8');
const ex=[...s.matchAll(/export\s*\{([^}]{0,300})\}/g)].map(m=>m[1]);
console.log('export {...}:', ex.slice(0,3));
console.log('有 export default:', /export\s+default/.test(s));
// 末尾 400
console.log('--- tail ---');
console.log(s.slice(-500).replace(/\s+/g,' '));
// 找 getHomeContent 等
for(const fn of ['getHomeContent','getCategoryContent','getDetailContent','getPlayerContent','getSearchContent','init']){
  const i=s.indexOf(fn);
  console.log(fn, i);
}
