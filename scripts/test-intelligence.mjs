import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:');
for(const f of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+f,'utf8'));
db.exec('PRAGMA foreign_keys=ON');
class Stmt{
 constructor(sql,args=[]){this.sql=sql;this.args=args}
 bind(...args){assert.ok(args.length<=100);return new Stmt(this.sql,args)}
 async first(){return db.prepare(this.sql).get(...this.args)??null}
 async all(){return {results:db.prepare(this.sql).all(...this.args)}}
 async run(){return db.prepare(this.sql).run(...this.args)}
}
const env={DB:{prepare:s=>new Stmt(s),batch:async stm=>{assert.ok(stm.length<=50);db.exec('BEGIN');try{const r=stm.map(s=>db.prepare(s.sql).run(...s.args));db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}}};
const {default:worker}=await import('../dist/server/index.js');
const actor=(owner='intel-a')=>({owner,cookie:''});let count=0;
async function req(a,path,body,status=200,override){
 const headers={'oai-authenticated-user-id':override??a.owner,cookie:a.cookie};
 if(body!==undefined){headers['content-type']='application/json';headers.origin='https://example.test';}
 const r=await worker.fetch(new Request('https://example.test'+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),env);
 const cookie=r.headers.get('set-cookie');if(cookie)a.cookie=cookie.split(';')[0];
 const j=await r.json();assert.equal(r.status,status,path+' '+JSON.stringify(j).slice(0,240));count++;return j;
}
const gov=(a,profile)=>req(a,'/api/demo',{role:'government',profile});
const assumptions={existingSchools:20,existingClassrooms:100,existingTeachers:100,proposedSchools:12,proposedClassrooms:30,proposedTeachers:25,schoolUnitCost:250,classroomUnitCost:100,teacherUnitCost:50,budget:4000};
const simulation={domain:'education',year:2027,assumptions};
const a=actor();
for(const path of ['/api/government/quality','/api/government/country','/api/citizen/life-tasks'])await req(a,path,undefined,401);
await req(a,'/api/government/simulate',simulation,401);
await gov(a,'national-planner');
let me=await req(a,'/api/me');assert.equal(me.official.country.id,'avirat');assert.equal(me.official.country.currency.code,'XCR');
let r=await req(a,'/api/government/plan',{domain:'education',year:2027});
assert.equal(r.country.id,'avirat');assert.ok(r.brief.title&&r.brief.metrics.length);
assert.equal(r.brief.metrics.find(x=>x.label==='Projected first-entry pupils').value,3483);
assert.doesNotMatch(JSON.stringify(r.brief),/"(?:citizenId|personId|householdId|rawRows)"\s*:/);
const scenario=await req(a,'/api/government/simulate',simulation);
assert.equal(scenario.metrics.find(x=>x.label==='Indicative total incremental cost').value,7250);
assert.equal(scenario.context.country.currency.code,'XCR');
assert.equal(scenario.metrics.find(x=>x.label==='Budget headroom / shortfall').value,-3250);
await req(a,'/api/government/simulate',{...simulation,assumptions:{...assumptions,teacherUnitCost:-1}},400);
await req(a,'/api/government/simulate',{...simulation,assumptions:{}},400);
await req(a,'/api/government/simulate',{...simulation,domain:'health'},403);
await req(a,'/api/government/simulate',{...simulation,country:'meridia'},400);
await req(a,'/api/government/simulate',{...simulation,purpose:'tax-action'},403);
await req(a,'/api/government/simulate',simulation,401,'intel-other');
const config=await req(a,'/api/government/country');
assert.equal(config.selected.id,'avirat');assert.equal(config.selected.thresholds.schoolEntryAge,5);
assert.ok(config.previews.some(c=>c.id==='meridia'&&c.datasetAvailable===false&&c.thresholds.schoolEntryAge===6));
const draft={locale:'en-GB',currencyCode:'XMC',voterAge:19,drivingAge:20,schoolEntryAge:6,pensionReviewAge:67,vaccinationReviewDays:14,deathReviewDays:7};
const previewRequest={baseCountry:'avirat',draft};
const auditBefore=db.prepare("SELECT count(*) AS n FROM audit WHERE owner=?").get(a.owner).n;
const preview=await req(a,'/api/government/country-preview',previewRequest);
assert.equal(preview.base.id,'avirat');assert.equal(preview.active.id,'avirat');assert.equal(preview.active.currency.code,'XCR');
assert.equal(preview.draftVersion,'unpublished-preview');assert.ok(preview.settings.some(x=>x.before===5&&x.after===6));
assert.ok(preview.effects.some(x=>x.before!==x.after));
assert.deepEqual(preview,await req(a,'/api/government/country-preview',previewRequest));
assert.equal(db.prepare("SELECT count(*) AS n FROM audit WHERE owner=?").get(a.owner).n,auditBefore);
const unchanged=await req(a,'/api/government/country');assert.equal(unchanged.selected.thresholds.schoolEntryAge,5);assert.equal(unchanged.selected.currency.code,'XCR');
const comparison=await req(a,'/api/government/country-preview',{baseCountry:'meridia',draft});assert.equal(comparison.base.id,'meridia');assert.equal(comparison.active.id,'avirat');
await req(a,'/api/government/country-preview',{baseCountry:'india',draft},400);
await req(a,'/api/government/country-preview',{...previewRequest,draft:{...draft,schoolEntryAge:1}},400);
await req(a,'/api/government/country-preview',{...previewRequest,draft:{...draft,currencyCode:'INR'}},400);
await req(a,'/api/government/country-preview',{...previewRequest,draft:{...draft,jurisdiction:'national'}},400);
await req(a,'/api/government/country-preview',previewRequest,401,'intel-other');
await req(a,'/api/government/country?country=meridia',undefined,400);
await req(a,'/api/government/plan',{domain:'education',country:'meridia'},400);
const quality=await req(a,'/api/government/quality');assert.ok(quality.title&&quality.metrics.every(m=>m.value===null||typeof m.value==='string'));
await req(a,'/api/government/quality?owner=intel-other',undefined,400);
await req(a,'/api/government/quality',undefined,401,'intel-other');
await req(a,'/api/citizen/life-tasks',undefined,403);
await req(a,'/api/logout',{});
await gov(a,'state-education');
await req(a,'/api/government/country-preview',previewRequest,403);
await req(a,'/api/government/simulate',{...simulation,jurisdiction:'coast-district'},403);
await req(a,'/api/government/simulate',{...simulation,jurisdiction:'river-district'});
const unavailable=await req(a,'/api/government/quality');assert.match(JSON.stringify(unavailable),/unavailable|not available|no current/i);
await req(a,'/api/government/plan',{domain:'health'},403);
const citizen=actor();
await req(citizen,'/api/demo',{role:'citizen'});
for(const path of ['/api/government/quality','/api/government/country'])await req(citizen,path,undefined,403);
await req(citizen,'/api/government/simulate',simulation,403);
await req(citizen,'/api/government/country-preview',previewRequest,403);
const before=db.prepare("SELECT count(*) AS n FROM records WHERE owner=?").get(citizen.owner).n;
const life=await req(citizen,'/api/citizen/life-tasks');assert.deepEqual(life.tasks.map(x=>x.kind),['vaccination-review','school-enrollment-review']);
assert.equal(life.policy.id,'avirat');assert.equal(life.tasks.find(t=>t.kind==='school-enrollment-review').reviewDate,'2010-06-18');
assert.deepEqual(life,await req(citizen,'/api/citizen/life-tasks'));
assert.equal(db.prepare("SELECT count(*) AS n FROM records WHERE owner=?").get(citizen.owner).n,before);
await req(citizen,'/api/citizen/life-tasks?subject=elsewhere',undefined,400);
await req(citizen,'/api/citizen/life-tasks',undefined,401,'intel-other');
// Only synthetic verified civil event fixture; no state change is caused by a task read.
db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?,?,?,?,?,?,?)").run(citizen.owner,'TEST-DEATH','NID-DEMO-2048','ORG-DEMO-civil','civil','Civil status update',JSON.stringify({event:'Death registration'}),'2020-01-01','2020-01-01','verified',1,null);
const death=await req(citizen,'/api/citizen/life-tasks');assert.deepEqual(death.tasks.map(x=>x.kind),['pension-review','succession-review']);
assert.doesNotMatch(JSON.stringify(death),/TEST-DEATH|NID-DEMO-2048/);
db.prepare("UPDATE records SET state='revoked' WHERE owner=? AND id='TEST-DEATH'").run(citizen.owner);
assert.deepEqual((await req(citizen,'/api/citizen/life-tasks')).tasks.map(x=>x.kind),['vaccination-review','school-enrollment-review']);
assert.equal(db.prepare("SELECT count(*) AS n FROM service_requests WHERE owner=?").get(citizen.owner).n,0);
assert.equal(db.prepare("SELECT count(*) AS n FROM nominee_intents WHERE owner=?").get(citizen.owner).n,0);
const org=actor();await req(org,'/api/demo',{role:'organization',type:'hospital'});await req(org,'/api/citizen/life-tasks',undefined,403);await req(org,'/api/government/country',undefined,403);
console.log('PASS: '+count+' intelligence integration API requests; report-grounded brief, scenario arithmetic and scope, versioned country selection isolation, restricted quality, citizen-only life-event tasks, idempotent derivation and revocation.');
db.close();
