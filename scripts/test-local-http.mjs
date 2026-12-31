import { spawn } from 'node:child_process';
import { request } from 'node:http';
import assert from 'node:assert/strict';
import { once } from 'node:events';

const child=spawn(process.execPath,['scripts/dev.mjs','--port','0'],{stdio:['ignore','pipe','inherit']});
let timeout;
try{
 const port=await new Promise((resolve,reject)=>{
   let out='';
   child.stdout.on('data',b=>{out+=String(b);const m=out.match(/Synthetic local preview ready at (\d+)/);if(m)resolve(Number(m[1]));});
   child.once('exit',code=>reject(new Error('Demo exited '+code)));
   timeout=setTimeout(()=>reject(new Error('Demo startup timeout')),15000);
 });
 clearTimeout(timeout);
 const call=(path,headers={},body=null)=>new Promise((resolve,reject)=>{
   const req=request({hostname:'127.0.0.1',port,path,method:body===null?'GET':'POST',headers},res=>{
     let text='';res.on('data',x=>text+=x);res.on('end',()=>resolve({status:res.statusCode,text,headers:res.headers}));
   });
   req.on('error',reject);req.setTimeout(10000,()=>req.destroy(new Error("Request timeout")));
   req.end(body??undefined);
 });
 const base='http://127.0.0.1:'+port;
 assert.equal((await call('/')).status,200);
 assert.equal((await call('/',{Host:'not-local.example'})).status,400);
 assert.equal((await call('/api/demo',{'Content-Type':'application/json',Origin:'https://other.example'},'{"role":"citizen"}')).status,403);
 assert.equal((await call('/api/demo',{'Content-Type':'application/json',Origin:'https://other.example','X-Forwarded-Proto':'https','X-Forwarded-Host':'other.example'},'{"role":"citizen"}')).status,403);
 assert.equal((await call('/api/demo',{'Content-Type':'application/json',Origin:base},'{"role":"citizen"}')).status,200);
 const large='{"role":"'+('x'.repeat(18010))+'"}';
 assert.equal((await call('/api/demo',{'Content-Type':'application/json',Origin:base,'Content-Length':Buffer.byteLength(large)},large)).status,413);
 assert.equal((await call('/api/demo',{'Content-Type':'application/json',Origin:base,'Transfer-Encoding':'chunked'},large)).status,413);
 const invalid=spawn(process.execPath,['scripts/dev.mjs','--port','0','--host','0.0.0.0'],{stdio:'ignore'});
 const [code]=await once(invalid,'exit');assert.equal(code,1);
 const ambiguous=spawn(process.execPath,['scripts/dev.mjs','--port','0','--host','localhost'],{stdio:'ignore'});
 const [ambiguousCode]=await once(ambiguous,'exit');assert.equal(ambiguousCode,1);
 console.log('PASS: 9 live HTTP local-harness checks: valid loopback, invalid Host, denied origin/forwarded headers, normal login, fixed-length/chunked limits, and nonliteral/wildcard binding rejected.');
}finally{
 clearTimeout(timeout);
 child.kill('SIGTERM');
}
