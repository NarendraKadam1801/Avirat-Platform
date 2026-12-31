import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:');
for(const file of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+file,'utf8'));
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
const cat=await req("/api/catalog");assert.equal(Object.keys(cat.types).length,18);assert.ok(cat.types.health.fields.some(f=>f[0]==="rh_factor"));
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
await req("/api/org/correction",{id:correction.id,decision:"resolved",reason:"Reviewed synthetic case"},409);
const corrected=await req("/api/org/record",{citizenId:"NID-DEMO-2048",domain:"education",occurredAt:"2025-05-28",previousId:"FIX-education-2025-05-28",payload:{qualification:"Bachelor of Science",level:"Bachelor's",result:"3.8",scale:"4.0",class_grade:"Year 3",academic_year:"2024-2025",subject_name:"Computer science",maximum_marks:"100",obtained_marks:"90"}},201);
assert.equal((await req("/api/record/verify",{id:corrected.id})).verified,true);
await req("/api/org/correction",{id:correction.id,decision:"resolved",reason:"Reviewed synthetic case"});
await req("/api/org/record",{citizenId:"NID-DEMO-2048",domain:"education",occurredAt:"2026-01-01",payload:{qualification:"Bad grade",level:"School",result:"100",scale:"100",maximum_marks:"100",obtained_marks:"101"}},400);
await req("/api/org/birth",{},403);
await demo("organization","hospital");
let birth=await req("/api/org/birth",{name:"Example Newborn",dob:"2026-01-01",place:"Demo City",guardian:"Demo Parent",email:"guardian@example.test",phone:"+10000000000",birthReference:"TEST-BR-1"},201);
assert.ok(birth.activationCode);assert.equal(birth.temporaryPassword,undefined);
await req("/api/org/birth",{name:"Example Newborn",dob:"2026-01-01",place:"Demo City",guardian:"Demo Parent",email:"guardian@example.test",phone:"+10000000000",birthReference:"TEST-BR-1"},409);
const out=await req("/api/org/invitations");assert.equal(out.invitations[0].status,"issued");assert.equal(out.invitations[0].token_hash,undefined);
const renewed=await req("/api/org/invitation/reissue",{id:birth.id});assert.notEqual(renewed.activationCode,birth.activationCode);
await req("/api/activate",{id:birth.id,code:birth.activationCode,password:"New!SyntheticPassword"},401);
await req("/api/activate",{id:birth.id,code:renewed.activationCode,password:"New!SyntheticPassword"});
assert.equal((await req("/api/me")).mustChange,false);
assert.equal((await req("/api/citizen/records")).records.length,1);
await req("/api/activate",{id:birth.id,code:renewed.activationCode,password:"AnotherSyntheticPassword"},401);
const check=await req("/api/citizen/services");assert.equal(check.checks.voter.outcome,"Age threshold not reached");
const svc=await req("/api/citizen/service",{program:"voter"},201);
await req("/api/citizen/service",{program:"voter"},409);
await demo("organization","elections");assert.equal((await req("/api/org/services")).requests[0].id,svc.id);
await req("/api/org/service/decision",{id:svc.id,decision:"approved",reason:"Incorrect approval"},409);
await req("/api/org/service/decision",{id:svc.id,decision:"declined",reason:"Illustrative age threshold unmet"});
await demo("organization","health");
const health=await req("/api/org/record",{citizenId:birth.id,domain:"health",occurredAt:"2026-01-01",payload:{service:"Health check",reference:"TEST-HEALTH-01",status:"Verified",blood_group:"A",rh_factor:"Positive",genetic_screening:"Not performed"}},201);
assert.equal((await req("/api/record/verify",{id:health.id})).verified,true);
await req("/api/org/record",{citizenId:birth.id,domain:"health",occurredAt:"2026-01-01",payload:{service:"Health check",reference:"TEST-HEALTH-02",status:"Verified",dna_sequence:"ACGT"}},403);
await req("/api/org/record",{citizenId:birth.id,domain:"health",occurredAt:"2026-01-01",payload:{service:"Health check",reference:"TEST-HEALTH-02",status:"Verified",screening_reference:"ACGTACGTACGTACGTACGTACGTACGTACGTACGTACGT"}},400);
await demo("organization","education");await req("/api/record/verify",{id:health.id},404);
await demo("organization","health");await req("/api/org/record/revoke",{id:health.id,reason:"Synthetic consent withdrawn"});
await req("/api/login",{login:birth.id,password:"New!SyntheticPassword",role:"citizen"});
const hr=(await req("/api/citizen/records")).records.find(r=>r.id===health.id);assert.equal(hr.state,"revoked");assert.equal(hr.payload.blood_group,"A");
assert.equal((await req("/api/record/verify",{id:health.id})).verified,true);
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
await demo("admin");assert.ok((await req("/api/admin/operations")).proofCount>=4);await req("/api/admin/decision",{id:org.id,decision:"suspended"});
await req("/api/login",{role:"organization",login:"institution@example.test",password:"SyntheticPassword123"},403);
console.log("PASS: "+count+" API checks including access isolation, one-time activation, expiry/reissue logic, field validation, service review, record integrity/revocation and organization approval.");
