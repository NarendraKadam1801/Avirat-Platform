import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/0000_initial.sql','utf8'));
class Stmt{
 constructor(sql,args=[]){this.sql=sql;this.args=args}
 bind(...a){return new Stmt(this.sql,a)}
 async first(){return db.prepare(this.sql).get(...this.args)??null}
 async all(){return {results:db.prepare(this.sql).all(...this.args)}}
 async run(){return db.prepare(this.sql).run(...this.args)}
}
const env={DB:{prepare:s=>new Stmt(s),batch:async stm=>{db.exec('BEGIN');try{const a=[];for(const s of stm)a.push(await s.run());db.exec('COMMIT');return a}catch(e){db.exec('ROLLBACK');throw e;}}}};
const {default:worker}=await import('../dist/server/index.js');
let jar="",owner="owner-test",count=0;
async function req(path,body,expected=200,rOwner=owner){const headers={"oai-authenticated-user-id":rOwner,cookie:jar};if(body!==undefined){headers["content-type"]="application/json";headers.origin="https://nation.test"}
 const r=await worker.fetch(new Request("https://nation.test"+path,{method:body===undefined?"GET":"POST",headers,body:body===undefined?undefined:JSON.stringify(body)}),env);
 let cookie=r.headers.get("set-cookie");if(cookie)jar=cookie.split(";")[0];
 const j=await r.json();assert.equal(r.status,expected,JSON.stringify(j));count++;return j;}
const demo=(role,type)=>req("/api/demo",{role,type});
await req("/api/me");
await req("/api/citizen/records",undefined,401);
await demo("citizen");
assert.equal((await req("/api/me")).person.id,"NID-DEMO-2048");
assert.equal((await req("/api/citizen/records")).records.length,6);
await req("/api/org/search",{id:"NID-DEMO-2048"},403);
const correction=await req("/api/citizen/correction",{recordId:"FIX-education-2025-05-28",reason:"Synthetic correction"},201);
await demo("organization","education");
let x=await req("/api/org/search",{id:"NID-DEMO-2048"});assert.equal(x.records.length,2);assert.equal(x.person.dob,undefined);
await req("/api/org/record",{citizenId:"NID-DEMO-2048",domain:"revenue",occurredAt:"2026-01-01",payload:{}},403);
let rec=await req("/api/org/record",{citizenId:"NID-DEMO-2048",domain:"education",occurredAt:"2026-01-01",payload:{qualification:"Example Credential",level:"Master's",result:"3.8",scale:"4.0"}},201);
let ver=await req("/api/org/record",{citizenId:"NID-DEMO-2048",domain:"education",occurredAt:"2026-01-01",previousId:rec.id,payload:{qualification:"Example Credential",level:"Master's",result:"3.9",scale:"4.0"}},201);assert.equal(ver.version,2);
await req("/api/org/record",{citizenId:"NID-DEMO-2048",domain:"education",occurredAt:"2026-01-01",previousId:rec.id,payload:{qualification:"Example Credential",level:"Master's",result:"3.9",scale:"4.0"}},403);
await req("/api/org/correction",{id:correction.id,decision:"resolved",reason:"Reviewed synthetic case"});
await req("/api/org/birth",{},403);
await demo("organization","hospital");
let birth=await req("/api/org/birth",{name:"Example Newborn",dob:"2026-01-01",place:"Demo City",guardian:"Demo Parent",email:"guardian@example.test",phone:"+10000000000",birthReference:"TEST-BR-1"},201);
assert.ok(birth.temporaryPassword);await req("/api/org/birth",{name:"Example Newborn",dob:"2026-01-01",place:"Demo City",guardian:"Demo Parent",email:"guardian@example.test",phone:"+10000000000",birthReference:"TEST-BR-1"},409);
await req("/api/login",{login:birth.id,password:birth.temporaryPassword,role:"citizen"});
assert.equal((await req("/api/me")).mustChange,true);
await req("/api/citizen/records",undefined,403);
await req("/api/citizen/password",{current:birth.temporaryPassword,password:"New!SyntheticPassword"});
assert.equal((await req("/api/citizen/records")).records.length,1);
await req("/api/login",{login:birth.id,password:birth.temporaryPassword,role:"citizen"},401);
let org=await req("/api/org/register",{name:"Test University",type:"education",email:"institution@example.test",phone:"+10000000000",registration:"TEST-ORG-1",password:"SyntheticPassword123"},201);
await req("/api/login",{role:"organization",login:"institution@example.test",password:"SyntheticPassword123"},403);
await demo("admin");await req("/api/admin/decision",{id:org.id,decision:"approved"});
await req("/api/login",{role:"organization",login:"institution@example.test",password:"SyntheticPassword123"});
assert.equal((await req("/api/me")).org.name,"Test University");
await req("/api/org/search",{id:"NID-DEMO-2048"},200);
await req("/api/org/search",{id:"NID-DOES_NOT_EXIST"},404);
await req("/api/admin/organizations",undefined,403);
assert.equal((await req("/api/me",undefined,200,"anotherOwner")).session,null);
await req("/api/org/search",{id:"NID-DEMO-2048"},401,"anotherOwner");
await demo("admin");await req("/api/admin/decision",{id:org.id,decision:"suspended"});
await req("/api/login",{role:"organization",login:"institution@example.test",password:"SyntheticPassword123"},403);
console.log("PASS: "+count+" API checks including scoped records, duplicate birth rejection, authorization, new credentials, audit and organization approval.");
