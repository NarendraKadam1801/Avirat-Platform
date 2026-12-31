/**
 * Reproducible synthetic impact demonstration.
 * Counts a declared comparison workflow, not observed government paperwork or time.
 * Measures local Worker request latency, not real-world processing time.
 */
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const db=new DatabaseSync(':memory:');
for (const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())
  db.exec(readFileSync('drizzle/'+file,'utf8'));
db.exec('PRAGMA foreign_keys=ON');
class Stmt {
  constructor(sql,args=[]){this.sql=sql;this.args=args}
  bind(...args){return new Stmt(this.sql,args)}
  async first(){return db.prepare(this.sql).get(...this.args)??null}
  async all(){return {results:db.prepare(this.sql).all(...this.args)}}
  async run(){return db.prepare(this.sql).run(...this.args)}
}
const env={DB:{prepare:s=>new Stmt(s),batch:async stm=>{
  db.exec('BEGIN');
  try {const result=stm.map(s=>db.prepare(s.sql).run(...s.args));db.exec('COMMIT');return result;}
  catch(e){db.exec('ROLLBACK');throw e;}
}}};
const {default:worker}=await import('../dist/server/index.js');
const owner='impact-workflow-test';
const actor=()=>({cookie:''});
const request=async (a,path,body,expected=200)=>{
  const headers={'oai-authenticated-user-id':owner,cookie:a.cookie};
  if (body!==undefined) Object.assign(headers,{'content-type':'application/json',origin:'https://test.example'});
  const start=performance.now();
  const response=await worker.fetch(new Request('https://test.example'+path,{
    method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)
  }),env);
  const token=response.headers.get('set-cookie');
  if(token) a.cookie=token.split(';')[0];
  const j=await response.json();
  assert.equal(response.status,expected,path+' '+JSON.stringify(j).slice(0,180));
  return {j,ms:performance.now()-start};
};
const citizen=actor();
await request(citizen,'/api/demo',{role:'citizen'});
const {j:records}=await request(citizen,'/api/citizen/records');
assert.equal(new Set(records.records.map(r=>r.domain)).size,18);
const id='1000000000000008';
const domains=['education','hospital','health','transport','welfare'];
const actors={};
for(const domain of domains){
  actors[domain]=actor();
  await request(actors[domain],'/api/demo',{role:'organization',type:domain});
}
const sample=async domain=>{
  const {j,ms}=await request(actors[domain],'/api/org/search',{id});
  assert.equal(j.person.id,id);
  assert.ok(j.person.age>=0);
  assert.ok(!('dob' in j.person)&&!('guardianEmail' in j.person)&&!('guardianPhone' in j.person));
  assert.ok(j.records.every(r=>r.domain===domain));
  return ms;
};
// Warm caches; these requests are excluded from timing.
for(const d of domains) await sample(d);
const timings=[];
for(let r=0;r<20;r++) for(const d of domains) timings.push(await sample(d));
const ascending=timings.slice().sort((a,b)=>a-b);
const percentile=p=>Number(ascending[Math.ceil(p*ascending.length)-1].toFixed(2));
const baseline={workflow:'Assumed paper-assisted identity+age check',fieldsPerService:['national identity number','legal name','date of birth'],proofCopiesPerService:1};
const prototype={workflow:'Actual Avirat scoped lookup',fieldsPerService:['unique citizen number'],proofCopiesPerService:0};
const summarize=model=>({manuallyEnteredValues:model.fieldsPerService.length*domains.length,identityProofCopies:model.proofCopiesPerService*domains.length});
const before=summarize(baseline),after=summarize(prototype);
const reduction=(a,b)=>Number((100*(a-b)/a).toFixed(1));
const journey=[];
const register={
  dob:'2005-06-18',place:'Fictional City',guardian:'Example Guardian',
  deliveryMode:'Assisted offline',birthReference:'Avirat-judge-journey',
  registrationType:'Late registration',lateReason:'Synthetic historical demonstration',
  motherName:'Mira',fatherName:'Dev'
};
const {j:birth}=await request(actors.hospital,'/api/org/birth',register,201);
assert.match(birth.id,/^1[0-9]{15}$/); assert.ok(birth.activationCode);
journey.push({step:'Register birth before naming',result:'16-digit identifier + one-time activation issued'});
const child=actor();
await request(child,'/api/activate',{id:birth.id,code:birth.activationCode,password:'FictionalDemoPassword123'});
assert.equal((await request(child,'/api/me')).j.person.namingStatus,'Pending');
journey.push({step:'Activate guardian account',result:'Name remains pending'});
await request(child,'/api/citizen/name',{firstName:'Riya',surname:'Example',confirmName:'Riya Example',confirmed:true},201);
assert.equal((await request(child,'/api/me')).j.person.cardName,'Riya Mira Dev Example');
journey.push({step:'Register chosen name',result:'Riya Mira Dev Example; same identifier'});
await request(child,'/api/citizen/name',{firstName:'Changed',confirmName:'Changed',confirmed:true},409);
journey.push({step:'Reject repeated naming',result:'409 conflict'});
const enrollment={qualification:'Primary school',level:'School',result:'Enrolled',scale:'Not applicable',record_kind:'Enrollment',academic_year:'2011-2012',class_grade:'Grade 1',enrolment_ref:'DEMO-EN-1'};
const subject={qualification:'Primary school',level:'School',result:'Pass',scale:'100',record_kind:'Subject result',academic_year:'2011-2012',class_grade:'Grade 1',term:'Term 1',enrolment_ref:'DEMO-EN-1',subject_code:'MATH',subject_name:'Mathematics',assessment_type:'Final examination',attempt:'1',maximum_marks:'100',obtained_marks:'92'};
await request(actors.education,'/api/org/record',{citizenId:birth.id,domain:'education',occurredAt:'2011-06-01',payload:enrollment},201);
await request(actors.education,'/api/org/record',{citizenId:birth.id,domain:'education',occurredAt:'2012-05-20',payload:subject},201);
const {j:childRecords}=await request(child,'/api/citizen/records');
assert.ok(childRecords.records.some(r=>r.payload?.subject_name==='Mathematics'&&r.payload?.obtained_marks==='92'));
journey.push({step:'School issues structured enrollment and result',result:'Grade 1 Mathematics: 92 / 100 visible to citizen'});
await request(actors.education,'/api/org/record',{citizenId:birth.id,domain:'education',occurredAt:'2012-05-20',payload:subject},409);
await request(actors.education,'/api/org/record',{citizenId:birth.id,domain:'health',occurredAt:'2012-05-20',payload:{}},403);
journey.push({step:'Enforce data integrity and authority',result:'Duplicate subject result rejected (409); unauthorized health write rejected (403)'});

const results={
  scenario:'One fictional citizen visits five age-authorized institutions.',
  institutions:domains, baseline, prototype, before, after,
  modeledEntryReductionPct:reduction(before.manuallyEnteredValues,after.manuallyEnteredValues),
  modeledProofCopyReductionPct:reduction(before.identityProofCopies,after.identityProofCopies),
  verifiedScopedLookupRequests:timings.length, verifiedLifecycleWalkthrough:journey,
  measuredLocalMs:{p50:percentile(.5),p95:percentile(.95),max:percentile(1)},
  limitations:'Comparison baseline is an explicit hypothetical workflow, not field research or a claim about all jurisdictions. No claim is made about real administrative processing time. Latency measures local Worker/SQLite calls after warmup, excludes network, logins and people.'
};
console.log(JSON.stringify(results,null,2));
db.close();
