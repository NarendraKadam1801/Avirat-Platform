import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { trustQualityReport } from '../worker/trust-quality.js';

const db=new DatabaseSync(':memory:');
for(const migration of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+migration,'utf8'));
db.exec('PRAGMA foreign_keys=ON');
let prepared=0,seenOwner;
const env={DB:{prepare(sql){prepared++;return {bind(...args){
  seenOwner=args[0];return {async first(){return db.prepare(sql).get(...args);}};
}};}}};
const national={profile:'national-planner',jurisdiction:'national'};
const unexpected={DB:{prepare(){throw new Error('Scope denial must occur before DB read');}}};
for(const scope of [{},{profile:'district-collector',jurisdiction:'national'},{profile:'state-education',jurisdiction:'national'},{profile:'national-planner',jurisdiction:'river-district'}]){
 const x=await trustQualityReport(unexpected,'quality-owner',scope);
 assert.equal(x.metrics.length,0);assert.equal(x.tables.length,0);assert.match(x.notices[0],/not available/);
}
assert.equal((await trustQualityReport(unexpected,'',national)).metrics.length,0);
const initial=await trustQualityReport(env,'quality-owner',national);assert.match(initial.notices[0],/suppressed/i);assert.equal(initial.metrics.length,0);
const owner='quality-owner', other='other-workspace';
const date='2020-01-01';
const org=(tenant,id,type)=>db.prepare("INSERT INTO organizations VALUES(?,?,?,?,?,?,?,?,?)").run(tenant,id,'Fictional institution',type,'test@example.test','+10000000000',id,'approved',date);
for(const tenant of [owner,other]){
 org(tenant,'CIV','civil');org(tenant,'EDU','education');org(tenant,'PROP','property');
}
const citizen=(tenant,id,name)=>db.prepare("INSERT INTO citizens VALUES(?,?,?,?,?,?,?,?,?,?)").run(tenant,id,name,'2000-01-01','Unmapped fictional place',null,null,null,'birth-'+id,date);
const record=(tenant,id,subject,organization,domain,category,state='verified',payload='{}')=>db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?,?,?,?,?,?,?)").run(tenant,id,subject,organization,domain,category,payload,date,date,state,1,null);
const proof=(tenant,id)=>db.prepare("INSERT INTO record_proofs VALUES(?,?,?,?,?)").run(tenant,id,'test-fixture-digest','SHA-256',date);
for(let i=0;i<25;i++){
 const id='QUALITY-PRIVATE-SUBJECT-'+i;
 citizen(owner,id,i<12?'':'Fictional private '+i);
 if(i<15){record(owner,'B'+i,id,'CIV','civil','Birth registration');if(i>=10)proof(owner,'B'+i);}
 if(i<10){
   // Same subject/issuer/domain/category/date/payload => duplicate-like review, not confirmed duplicate.
   record(owner,'E'+i,id,'EDU','education','Education record');record(owner,'EE'+i,id,'EDU','education','Education record');proof(owner,'E'+i);proof(owner,'EE'+i);
   // Domain mismatch is a separate issue; proof exists.
   record(owner,'H'+i,id,'EDU','health','Health service attestation');proof(owner,'H'+i);
   db.prepare("INSERT INTO corrections VALUES(?,?,?,?,?,?,?,?,?)").run(owner,'correction-'+i,id,'E'+i,'EDU','review','pending',null,date);
 }
 if(i>=10&&i<15){record(owner,'P'+i,id,'PROP','property','Property record');proof(owner,'P'+i);}
 if(i>=15&&i<20){record(owner,'P'+i,id,'PROP','property','Property record','superseded');}
 if(i>=20){record(owner,'P'+i,id,'PROP','property','Property record','revoked');}
 if(i===24)db.prepare("INSERT INTO corrections VALUES(?,?,?,?,?,?,?,?,?)").run(owner,'new-correction',id,null,'EDU','recent','pending',null,new Date().toISOString());
}
for(let i=0;i<40;i++){
 citizen(other,'OTHER-'+i,'Private tenant B '+i);
 record(other,'OTHER-B'+i,'OTHER-'+i,'CIV','civil','Birth registration');
}
const out=await trustQualityReport(env,owner,national);
assert.equal(seenOwner,owner);assert.equal(prepared,2);
const metric=label=>out.metrics.find(m=>m.label===label)?.value;
assert.equal(metric('Registered contributors in this workspace'),'20–29');
for(const label of ['Pending initial naming','No current verified birth record','Possible repeated record pattern','Record domain / issuer type mismatch','Current record without receipt','Long-pending correction review'])assert.equal(metric(label),'10–19',label);
const coverage=Object.fromEntries(out.tables[1].rows);
assert.equal(coverage.Civil,'10–19');assert.equal(coverage.Education,'10–19');assert.equal(coverage.Health,'10–19');
assert.equal(coverage.Property,null);assert.equal(coverage.Employment,null);assert.equal(coverage.Welfare,null);
assert.ok(!JSON.stringify(out).includes('QUALITY-PRIVATE-SUBJECT-'));assert.ok(!JSON.stringify(out).includes('Fictional private'));assert.ok(!JSON.stringify(out).includes('Private tenant B'));
const second=await trustQualityReport(env,other,national);
assert.equal(second.metrics[0].value,'40–49');
assert.equal(second.metrics.find(m=>m.label==='Current record without receipt').value,null,'Complement <10 must be suppressed (even if issue count >=10)');
assert.equal(second.tables[1].rows.find(r=>r[0]==='Civil')[1],null,'Full coverage with sparse complement must not publish');
assert.equal(second.metrics.find(m=>m.label==='Pending initial naming').value,null,'Zero is also suppressed');
assert.match(out.notices.join(' '),/not formal differential privacy/);
assert.match(out.notices.join(' '),/separate from the fictional planning-history/);
assert.match(out.tables[0].rows.find(r=>r[0]==='Possible repeated record pattern')[2],/legitimate/);
console.log('PASS: trust quality aggregates, possible repeat/lifecycle review semantics, distinct contributors, proof/issuer checks, correction age, scope and tenant isolation, small-cell and complement suppression, current record states, no identifiable output.');
db.close();
