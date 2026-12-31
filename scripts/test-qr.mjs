import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const bundle=readFileSync('dist/server/index.js','utf8');
const script=JSON.parse(bundle.match(/^const JS = (.*);$/m)[1]);
function qrContext(source) {
 const boundary=source.search(/"use strict";\r?\nconst app=/);
 assert.ok(boundary>0,'QR bundle must contain the expected application boundary');
 const context=vm.createContext({});
 vm.runInContext(source.slice(0,boundary)+'\nthis.makeQR=identityQR',context);
 return context;
}
const context=qrContext(script);
// A Windows checkout may use CRLF; this must also work with either line ending.
const lf=script.replace(/\r\n/g,'\n');
const crlf=lf.replace(/\n/g,'\r\n');
assert.equal(qrContext(lf).makeQR('1000000000000008'),qrContext(crlf).makeQR('1000000000000008'));
for(const id of ['1000000000000008','2345678912345678','NID-DEMO-2048','NID-01234567-89ABCDEF-01234567-89ABCDEF','ORG-FFFFFFFF-FFFFFFFF-FFFFFFFF-FFFFFFFF']){
 const svg=context.makeQR(id);
 const span=Number(svg.match(/viewBox="0 0 (\d+) \d+"/)[1]);
 const size=span-8;
 assert.ok([21,25,29,33].includes(size));
 const dots=new Set([...svg.matchAll(/M(\d+) (\d+)h1v1h-1z/g)].map(m=>[+m[1]-4,+m[2]-4].join(',')));
 assert.ok(dots.size>100);
 const at=(x,y)=>dots.has(x+','+y)?1:0;
 // Extract format bits, recover mask, and independently decode byte payload
 // directly from the SVG modules for version 1-3, M (one data block).
 let format=0;for(let i=0;i<15;i++){let y=i<6?i:i<8?i+1:size-15+i;format|=at(8,y)<<i;}
 const mask=((format^0x5412)>>10)&7;
 const masks=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(y/2)+Math.floor(x/3))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>(x*y%3+(x+y)%2)%2===0];
 const reserved=(x,y)=>(x<9&&y<9)||(x>=size-8&&y<9)||(x<9&&y>=size-8)||x===6||y===6||(size>21&&Math.abs(x-(size-7))<=2&&Math.abs(y-(size-7))<=2);
 let bits=[];let up=true;
 for(let x=size-1;x>0;x-=2){if(x===6)x--;for(let n=0;n<size;n++){let y=up?size-1-n:n;for(let k=0;k<2;k++){let xx=x-k;if(!reserved(xx,y))bits.push(at(xx,y)^Number(masks[mask](xx,y)));}}up=!up;}
 let i=0;const read=n=>{let v=0;while(n--)v=(v<<1)|bits[i++];return v;};
 assert.equal(read(4),4,'byte mode');let len=read(8),out='';while(len--)out+=String.fromCharCode(read(8));assert.equal(out,id);
}
assert.equal(context.makeQR('https://example.com/secret'),'');
assert.ok(!script.includes('recordDomain'));
console.log('PASS: QR bitstream decodes exactly to 16-digit, legacy and 128-bit identifiers; redundant sector dropdown removed.');
