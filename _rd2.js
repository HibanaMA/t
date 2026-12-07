const fs=require('fs');
const s=fs.readFileSync('drpy2.min.js','utf8');
function ctx(kw, n=2, before=200, after=500){
  let i=s.indexOf(kw), c=0;
  while(i>=0 && c<n){
    console.log('### '+kw+' ['+c+']');
    console.log(s.slice(Math.max(0,i-before), i+after).replace(/\s+/g,' '));
    console.log('');
    i=s.indexOf(kw, i+1); c++;
  }
}
ctx('it.pic_url',1,300,300);
ctx('async function request',2,60,420);
ctx('VOD =',2,260,260);
