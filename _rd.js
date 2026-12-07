const fs=require('fs');
const s=fs.readFileSync('drpy2.min.js','utf8');
function show(kw, n=3, before=120, after=320){
  let i=s.indexOf(kw), c=0;
  while(i>=0 && c<n){
    console.log('### '+kw+' ['+c+']');
    console.log(s.slice(Math.max(0,i-before), i+after).replace(/\s+/g,' '));
    console.log('');
    i=s.indexOf(kw, i+1); c++;
  }
}
show('pdfh',2);
show('pdfa',2);
show('jsp=',2);
show('setResult',2);
