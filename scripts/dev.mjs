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
const arg=key=>{const i=process.argv.indexOf(key);return i>=0?process.argv[i+1]:undefined};
const port=Number(arg("--port")||process.env.PORT||5173);
const bindHost=arg("--host")||"127.0.0.1";
createServer(async (req,res)=>{try{const headers=new Headers(req.headers);headers.set("oai-authenticated-user-id","local-synthetic-test");const origin=headers.get("origin");const host=headers.get("host")||"localhost:"+port;const proto=headers.get("x-forwarded-proto")||"http";const url=(origin&&req.method==="POST"?origin:proto+"://"+host)+req.url;const chunks=[];for await(const chunk of req)chunks.push(chunk);const response=await worker.fetch(new Request(url,{method:req.method,headers,body:["GET","HEAD"].includes(req.method)?undefined:Buffer.concat(chunks)}),env);const out=Object.fromEntries(response.headers);res.writeHead(response.status,out);res.end(Buffer.from(await response.arrayBuffer()));}catch(e){res.writeHead(500);res.end("Local preview error")}}).listen(port,bindHost,()=>console.log("Synthetic local preview ready at "+port));
