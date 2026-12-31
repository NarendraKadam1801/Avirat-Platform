import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:');
for(const file of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+file,'utf8'));
class Stmt{
 constructor(sql,args=[]){this.sql=sql;this.args=args}
 bind(...a){assert.ok(a.length<=100,"D1 bound-variable budget exceeded");return new Stmt(this.sql,a)}
 async first(){return db.prepare(this.sql).get(...this.args)??null}
 async all(){return {results:db.prepare(this.sql).all(...this.args)}}
 async run(){return db.prepare(this.sql).run(...this.args)}
}
const env={DB:{prepare:s=>new Stmt(s),batch:async stm=>{assert.ok(stm.length<=50,"D1 query budget exceeded");db.exec('BEGIN');try{const a=stm.map(s=>db.prepare(s.sql).run(...s.args));db.exec('COMMIT');return a}catch(e){db.exec('ROLLBACK');throw e;}}}};
const {default:worker}=await import('../dist/server/index.js');
let jar="",owner="owner-test",count=0;
async function req(path,body,expected=200,rOwner=owner){const headers={"oai-authenticated-user-id":rOwner,cookie:jar};if(body!==undefined){headers["content-type"]="application/json";headers.origin="https://nation.test"}
 const r=await worker.fetch(new Request("https://nation.test"+path,{method:body===undefined?"GET":"POST",headers,body:body===undefined?undefined:JSON.stringify(body)}),env);
 let cookie=r.headers.get("set-cookie");if(cookie)jar=cookie.split(";")[0];
 const j=await r.json();if(Array.isArray(expected)){assert.ok(expected.includes(r.status),JSON.stringify(j));count++;return {status:r.status,j};}assert.equal(r.status,expected,JSON.stringify(j));count++;return j;}
const demo=(role,type)=>req("/api/demo",{role,type});
await req("/api/me");
// Existing v1 owner had 12 orgs, whereas the v3 catalog has 18.
const legacyOwner="legacy-owner";
const legacyDomains=["civil","education","elections","employment","health","hospital","immigration","justice","property","revenue","transport","welfare"];
db.prepare("INSERT INTO demo_state VALUES(?,?)").run(legacyOwner,"2026-01-01");
db.prepare("INSERT INTO citizens VALUES(?,?,?,?,?,?,?,?,?,?)").run(legacyOwner,"NID-DEMO-2048","Legacy Demo","2005-06-18","Demo City","Demo Guardian","legacy@example.test","+10000000000","LEGACY-BIRTH","2026-01-01");
for(const k of legacyDomains)db.prepare("INSERT INTO organizations VALUES(?,?,?,?,?,?,?,?,?)").run(legacyOwner,"ORG-DEMO-"+k,k,k,k+"@example.test","+10000000000","DEMO-"+k,"approved","2026-01-01");
await req("/api/demo",{role:"citizen"},200,legacyOwner);
const migrated=await req("/api/citizen/records",undefined,200,legacyOwner);assert.equal(migrated.demoInitialization,"ready");assert.equal(new Set(migrated.records.map(r=>r.domain)).size,18);
assert.equal(db.prepare("SELECT count(*) n FROM organizations WHERE owner=?").get(legacyOwner).n,18);
jar="";

const cat=await req("/api/catalog");assert.equal(Object.keys(cat.types).length,18);assert.ok(cat.types.health.fields.some(f=>f[0]==="rh_factor"));
await req("/api/citizen/records",undefined,401);
await demo("citizen");
assert.equal((await req("/api/me")).person.id,"1000000000000008");
const fullDemo=(await req("/api/citizen/records")).records;assert.equal(new Set(fullDemo.map(r=>r.domain)).size,18);assert.ok(fullDemo.length>=35);assert.equal(fullDemo.find(r=>r.id==="FIX-civil-2005-06-18").payload.birthTime,"09:15");assert.ok(fullDemo.some(r=>r.payload.subject_code==="MATH"&&r.payload.class_grade==="Grade 10"));
await req("/api/org/search",{id:"NID-DEMO-2048"},403);
const correction=await req("/api/citizen/correction",{recordId:"FIX-education-2025-05-28",reason:"Synthetic correction"},201);
await demo("organization","education");
let x=await req("/api/org/search",{id:"1000 0000 0000 0008"});assert.equal(x.person.id,"1000000000000008");assert.ok(x.records.length>=10);assert.equal(x.person.dob,undefined);assert.equal(x.person.age,21);
const admission=await req("/api/org/search",{id:"NID-DEMO-2048",purpose:"admission",targetLevel:"Bachelor's"});assert.equal(admission.person.dob,undefined);assert.equal(admission.person.guardianEmail,undefined);assert.ok(admission.claims.some(c=>c.label==="Relevant subject results"&&c.value.some(v=>v.subject==="Mathematics"&&v.marks==="92 / 100")));assert.ok(!JSON.stringify(admission.claims).includes("Blood"));await req("/api/org/search",{id:"NID-DEMO-2048",purpose:"eligibility"},403);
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
await req("/api/org/birth",{name:"Not permitted",dob:"2026-01-01",place:"Demo City",guardian:"Demo Parent",email:"guardian@example.test",phone:"+10000000000",birthReference:"TEST-ILLEGAL-NAME"},400);
await req("/api/org/birth",{dob:"2026-01-01",place:"Demo City",guardian:"Demo Parent",email:"guardian@example.test",phone:"+10000000000",birthReference:"TEST-TWIN-MISSING",plurality:"Twins"},400);
const twin=await req("/api/org/birth",{dob:"2026-01-01",place:"Demo City",guardian:"Demo Parent",deliveryMode:"Assisted offline",birthReference:"TEST-TWIN-1",plurality:"Twins",birthOrder:"1",bloodGroup:"O",rhFactor:"Positive",birthWeightGrams:"3000",apgar1:"8",apgar5:"9",motherName:"Anika",fatherName:"Rohan"},201);
assert.equal(twin.phoneMask,"Not provided");
const twin2=await req("/api/org/birth",{dob:"2026-01-01",place:"Demo City",guardian:"Demo Parent",deliveryMode:"Assisted offline",birthReference:"TEST-TWIN-2",plurality:"Twins",birthOrder:"2"},201);
assert.notEqual(twin.id,twin2.id);
await req("/api/org/birth",{dob:"2026-01-01",place:"Demo City",guardian:"Demo Parent",deliveryMode:"Assisted offline",birthReference:"TEST-BAD-APGAR",apgar1:"11"},400);
const raceBirth={dob:"2026-01-01",place:"Demo City",guardian:"Example Guardian",deliveryMode:"Assisted offline",birthReference:"RACE-ONE-BIRTH"};
const twinRace=await Promise.all([req("/api/org/birth",raceBirth,[201,409]),req("/api/org/birth",raceBirth,[201,409])]);assert.deepEqual(twinRace.map(r=>r.status).sort(),[201,409]);

const life=await req("/api/org/birth",{dob:"2005-06-18",place:"Demo City",guardian:"Demo Guardian",deliveryMode:"Assisted offline",birthReference:"TEST-LIFE-HISTORICAL",registrationType:"Late registration",lateReason:"Synthetic historical scenario",motherName:"Mira",fatherName:"Dev"},201);
await req("/api/activate",{id:life.id,code:life.activationCode,password:"SyntheticLifePassword"});
await req("/api/citizen/name",{firstName:"Riya",surname:"Example",confirmName:"Riya Example",confirmed:true},201);
assert.equal((await req("/api/me")).person.cardName,"Riya Mira Dev Example");
await demo("organization","hospital");


let birth=await req("/api/org/birth",{dob:"2026-01-01",place:"Demo City",guardian:"Demo Parent",email:"guardian@example.test",phone:"+10000000000",birthReference:"TEST-BR-1"},201);
assert.match(birth.id,/^1[0-9]{15}$/);assert.equal(db.prepare("SELECT kind FROM identifier_allocations WHERE id=?").get(birth.id).kind,"NID");assert.notEqual(birth.id,life.id);assert.ok(birth.activationCode);assert.equal(birth.temporaryPassword,undefined);
await req("/api/org/birth",{dob:"2026-01-01",place:"Demo City",guardian:"Demo Parent",email:"guardian@example.test",phone:"+10000000000",birthReference:"TEST-BR-1"},409);
// Force one duplicate candidate, then a different candidate, exercising the atomic reservation loop.
const realRandom=crypto.getRandomValues.bind(crypto);let sequence=[1,1,2],candidateCalls=0;
crypto.getRandomValues=a=>{if(a.length===7&&sequence.length){candidateCalls++;a.fill(sequence.shift());return a;}return realRandom(a);};
try {
 const a=await req("/api/org/birth",{dob:"2026-01-01",place:"Demo City",guardian:"Collision Test",deliveryMode:"Assisted offline",birthReference:"COLLISION-1"},201);
 const b=await req("/api/org/birth",{dob:"2026-01-01",place:"Demo City",guardian:"Collision Test",deliveryMode:"Assisted offline",birthReference:"COLLISION-2"},201);
 assert.notEqual(a.id,b.id);assert.equal(candidateCalls,3);
} finally {crypto.getRandomValues=realRandom;}

const out=await req("/api/org/invitations");assert.equal(out.invitations.find(i=>i.citizen_id===birth.id).status,"issued");assert.equal(out.invitations.find(i=>i.citizen_id===birth.id).token_hash,undefined);
const renewed=await req("/api/org/invitation/reissue",{id:birth.id});assert.notEqual(renewed.activationCode,birth.activationCode);
await req("/api/activate",{id:birth.id,code:birth.activationCode,password:"New!SyntheticPassword"},401);
await req("/api/activate",{id:birth.id,code:renewed.activationCode,password:"New!SyntheticPassword"});
assert.equal((await req("/api/me")).mustChange,false);
assert.equal((await req("/api/citizen/records")).records.length,1);
assert.equal((await req("/api/me")).person.namingStatus,"Pending");
await req("/api/citizen/name",{firstName:"Asha",surname:"Example",confirmName:"Mismatch",confirmed:true},400);
await req("/api/citizen/name",{firstName:"Asha",surname:"Example",confirmName:"Asha Example",confirmed:false},400);
await req("/api/citizen/name",{firstName:"Asha",surname:"Example",confirmName:"Asha Example",confirmed:true},201);
assert.equal((await req("/api/me")).person.name,"Asha Example");
assert.equal((await req("/api/me")).person.namingStatus,"Named");
await req("/api/citizen/name",{firstName:"Changed",confirmName:"Changed",confirmed:true},409);
await req("/api/citizen/nominee",{beneficiaryId:"NID-DEMO-2048",assetRef:"ABC",sharePercent:"10"},403);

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
let enrollment={qualification:"Primary school",level:"School",result:"Enrolled",scale:"Not applicable",record_kind:"Enrollment",academic_year:"2011-2012",class_grade:"Grade 1",enrolment_ref:"EN-1"};
let subject={qualification:"Primary school",level:"School",result:"Pass",scale:"100",record_kind:"Subject result",academic_year:"2011-2012",class_grade:"Grade 1",term:"Term 1",enrolment_ref:"EN-1",subject_code:"MATH",subject_name:"Mathematics",assessment_type:"Final examination",attempt:"1",maximum_marks:"100",obtained_marks:"92"};
await req("/api/org/record",{citizenId:birth.id,domain:"education",occurredAt:"2026-01-01",payload:enrollment},409);
await req("/api/org/record",{citizenId:life.id,domain:"education",occurredAt:"2012-05-20",payload:subject},409);
await req("/api/org/record",{citizenId:life.id,domain:"education",occurredAt:"2011-06-01",payload:enrollment},201);
await req("/api/org/record",{citizenId:life.id,domain:"education",occurredAt:"2011-06-01",payload:enrollment},409);
await req("/api/org/record",{citizenId:life.id,domain:"education",occurredAt:"2012-05-20",payload:subject},201);
await req("/api/org/record",{citizenId:life.id,domain:"education",occurredAt:"2012-05-20",payload:subject},409);
await req("/api/org/record",{citizenId:life.id,domain:"education",occurredAt:"2012-05-20",payload:{...subject,subject_code:"EMPTY",subject_name:""}},400);
const sameSubject={citizenId:life.id,domain:"education",occurredAt:"2012-05-21",payload:{...subject,subject_code:"ENG",subject_name:"English"}};
const subjectRace=await Promise.all([req("/api/org/record",sameSubject,[201,409]),req("/api/org/record",{...sameSubject,payload:{...sameSubject.payload,obtained_marks:"93"}},[201,409])]);assert.deepEqual(subjectRace.map(r=>r.status).sort(),[201,409]);

await demo("organization","elections");const election=await req("/api/org/search",{id:"NID-DEMO-2048",purpose:"eligibility"});assert.ok(election.claims.some(c=>c.label==="Citizenship attestation"&&c.value==="Recorded"));
await demo("organization","revenue");const taxView=await req("/api/org/search",{id:"NID-DEMO-2048"});assert.equal(taxView.person.age,undefined);assert.equal(taxView.person.dob,undefined);assert.ok(taxView.records.every(x=>x.domain==="revenue"));await req("/api/org/search",{id:"NID-DEMO-2048",purpose:"admission",targetLevel:"Bachelor's"},403);
await demo("organization","employment");
const jobBody={citizenId:life.id,domain:"employment",occurredAt:"2026-03-01",payload:{position:"Junior analyst",event:"Started",reference:"TEST-LIFE-EMP",employment_type:"Permanent",start_date:"2026-03-01"}};
const jobRace=await Promise.all([req("/api/org/record",jobBody,[201,200]),req("/api/org/record",jobBody,[201,200])]);assert.deepEqual(jobRace.map(r=>r.status).sort(),[200,201]);assert.equal(jobRace[0].j.id,jobRace[1].j.id);

await demo("organization","property");
await req("/api/org/record",{citizenId:life.id,domain:"property",occurredAt:"2026-04-01",payload:{asset:"Fictional joint home",reference:"LIFE-PROP",interest:"Joint ownership",share:"50",state:"Active",valuation:"2000000",currency:"INR",valuation_date:"2026-04-01",valuation_basis:"Assessed"}},201);
await req("/api/login",{login:life.id,password:"SyntheticLifePassword",role:"citizen"});
const lifeRecords=(await req("/api/citizen/records")).records;assert.ok(["hospital","education","employment","property"].every(k=>lifeRecords.some(x=>x.domain===k)));assert.equal((await req("/api/citizen/financial-overview")).reportedAssetSubtotalByCurrency.INR,1000000);
await req("/api/citizen/nominee",{beneficiaryId:birth.id,assetRef:"LIFE-PROP",sharePercent:"100"},201);
await demo("organization","property");
await req("/api/org/record",{citizenId:"NID-DEMO-2048",domain:"property",occurredAt:"2026-01-01",payload:{asset:"Fictional home",reference:"PROP-1",interest:"Ownership",share:"50",state:"Active",valuation:"1000",currency:"INR",valuation_date:"2026-01-01",valuation_basis:"Assessed"}},201);
await demo("citizen");
assert.equal((await req("/api/citizen/financial-overview")).reportedAssetSubtotalByCurrency.INR,1000500);
await req("/api/citizen/nominee",{beneficiaryId:birth.id,assetRef:"NOT-OWNED",sharePercent:"25"},404);
await req("/api/citizen/nominee",{beneficiaryId:"NID-DEMO-2048",assetRef:"PROP-1",sharePercent:"25"},400);
const nominee=await req("/api/citizen/nominee",{beneficiaryId:birth.id,assetRef:"PROP-1",sharePercent:"25"},201);
assert.equal((await req("/api/citizen/nominees")).nominees.length,1);
await req("/api/citizen/nominee/revoke",{id:nominee.id});
assert.equal((await req("/api/citizen/nominees")).nominees.length,0);

await demo("organization","health");await req("/api/org/record/revoke",{id:health.id,reason:"Synthetic consent withdrawn"});
await req("/api/login",{login:birth.id.match(/.{4}/g).join(" "),password:"New!SyntheticPassword",role:"citizen"});
const hr=(await req("/api/citizen/records")).records.find(r=>r.id===health.id);assert.equal(hr.state,"revoked");assert.equal(hr.payload.blood_group,"A");
assert.equal((await req("/api/record/verify",{id:health.id})).verified,true);
let org=await req("/api/org/register",{name:"Test University",type:"education",email:"institution@example.test",phone:"+10000000000",registration:"TEST-ORG-1",password:"SyntheticPassword123"},201);
assert.match(org.id,/^2[0-9]{15}$/);assert.equal(db.prepare("SELECT kind FROM identifier_allocations WHERE id=?").get(org.id).kind,"ORG");
assert.throws(()=>db.prepare("INSERT INTO citizens VALUES(?,?,?,?,?,?,?,?,?,?)").run("another-owner",birth.id,"","2026-01-01","Demo City",null,null,null,"DUP-ID","2026-01-01"),/UNIQUE/);
assert.throws(()=>db.prepare("INSERT INTO organizations VALUES(?,?,?,?,?,?,?,?,?)").run("another-owner",org.id,"Test","education",null,null,"DUP-ORG","pending","2026-01-01"),/UNIQUE/);
await req("/api/login",{role:"organization",login:"institution@example.test",password:"SyntheticPassword123"},403);
await demo("admin");await req("/api/admin/decision",{id:org.id,decision:"approved"});
await req("/api/login",{role:"organization",login:"institution@example.test",password:"SyntheticPassword123"});
assert.equal((await req("/api/me")).org.name,"Test University");
await req("/api/org/search",{id:"NID-DEMO-2048"},200);
const oldId="NID-AAAAAAAA-BBBBBBBB-CCCCCCCC-DDDDDDDD";
db.prepare("INSERT INTO citizens VALUES(?,?,?,?,?,?,?,?,?,?)").run(owner,oldId,"Legacy Example","2000-01-01","Demo City",null,null,null,"OLD-128-ID","2026-01-01");
assert.equal((await req("/api/org/search",{id:oldId})).person.id,oldId);
await req("/api/org/search",{id:"NID-DOES_NOT_EXIST"},404);
await req("/api/org/search",{id:"1000000000000009"},400);
await req("/api/admin/organizations",undefined,403);
assert.equal((await req("/api/me",undefined,200,"anotherOwner")).session,null);
await req("/api/org/search",{id:"NID-DEMO-2048"},401,"anotherOwner");
await demo("admin");assert.ok((await req("/api/admin/operations")).proofCount>=4);await req("/api/admin/decision",{id:org.id,decision:"suspended"});
await req("/api/login",{role:"organization",login:"institution@example.test",password:"SyntheticPassword123"},403);
console.log("PASS: "+count+" API checks including access isolation, one-time activation, expiry/reissue logic, field validation, service review, record integrity/revocation and organization approval.");
