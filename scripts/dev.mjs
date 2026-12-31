import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
const build = spawnSync("bash",["scripts/build.sh"],{stdio:"inherit"});
if(build.status!==0) process.exit(build.status??1);
const {default:worker}=await import("../dist/server/index.js");
const db=new DatabaseSync(":memory:");
for(const file of readdirSync("drizzle").filter(x=>x.endsWith(".sql")).sort())db.exec(readFileSync("drizzle/"+file,"utf8"));
class Stmt{constructor(sql,args=[]){this.sql=sql;this.args=args}bind(...args){return new Stmt(this.sql,args)}async first(){return db.prepare(this.sql).get(...this.args)??null}async all(){return{results:db.prepare(this.sql).all(...this.args)}}async run(){return db.prepare(this.sql).run(...this.args)}}
const env={DB:{prepare:s=>new Stmt(s),batch:async stm=>{db.exec("BEGIN");try{const r=stm.map(s=>db.prepare(s.sql).run(...s.args));db.exec("COMMIT");return r}catch(e){db.exec("ROLLBACK");throw e}}}};
// This harness deliberately supplies synthetic identity. Do not bind to a public interface.
const arg=key=>{const i=process.argv.indexOf(key);return i>=0?process.argv[i+1]:undefined};
const port=Number(arg("--port")??process.env.PORT??5173);
const bindHost=arg("--host")||"127.0.0.1";
if(!["127.0.0.1","::1","localhost"].includes(bindHost)){
  console.error("Local synthetic demo must bind to loopback.");process.exit(1);
}
if(!Number.isInteger(port)||port<0||port>65535){console.error("Invalid local port.");process.exit(1);}
const MAX_BODY=18000;
const deny=(res,code,error)=>{
  res.writeHead(code,{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","connection":"close"});
  res.end(JSON.stringify({error}));
};
const server=createServer(async(req,res)=>{
 try{
  const host=req.headers.host;
  const allowedHosts=["localhost","127.0.0.1","[::1]"].map(h=>h+":"+server.address().port);
  if(server.address().port===80)allowedHosts.push("localhost","127.0.0.1","[::1]");
  if(!host||!allowedHosts.includes(host.toLowerCase())||!req.url?.startsWith("/")||req.url.startsWith("//")||req.url.includes("\\")){
    deny(res,400,"Untrusted local Host or request target.");req.resume();return;
  }
  const url="http://"+host+req.url;
  const headers=new Headers(req.headers);
  // Never construct a trusted request URL from an attacker-supplied Origin/Forwarded header.
  headers.delete("x-forwarded-host");headers.delete("x-forwarded-proto");headers.delete("forwarded");
  headers.set("oai-authenticated-user-id","local-synthetic-test");
  if(req.method==="POST"&&headers.has("origin")&&headers.get("origin")!==new URL(url).origin){
    deny(res,403,"Request origin denied.");req.resume();return;
  }
  if(Number(headers.get("content-length")||0)>MAX_BODY){deny(res,413,"Request too large.");req.resume();return;}
  const chunks=[];let size=0;
  for await(const chunk of req){size+=chunk.length;if(size>MAX_BODY){deny(res,413,"Request too large.");return;}chunks.push(chunk);}
  const response=await worker.fetch(new Request(url,{method:req.method,headers,body:["GET","HEAD"].includes(req.method)?undefined:Buffer.concat(chunks)}),env);
  const out=Object.fromEntries(response.headers);res.writeHead(response.status,out);res.end(Buffer.from(await response.arrayBuffer()));
 }catch(e){if(!res.headersSent)deny(res,500,"Local preview error.");else res.end();}
});
server.requestTimeout=15000;server.headersTimeout=8000;server.maxHeadersCount=100;
server.listen(port,bindHost,()=>console.log("Synthetic local preview ready at "+server.address().port));
