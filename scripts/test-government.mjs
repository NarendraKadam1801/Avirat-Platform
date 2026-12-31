import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:');
for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+file,'utf8'));
db.exec('PRAGMA foreign_keys=ON');
class Stmt{
 constructor(sql,args=[]){this.sql=sql;this.args=args}
 bind(...args){assert.ok(args.length<=100);return new Stmt(this.sql,args)}
 async first(){return db.prepare(this.sql).get(...this.args)??null}
 async all(){return {results:db.prepare(this.sql).all(...this.args)}}
 async run(){return db.prepare(this.sql).run(...this.args)}
}
const env={DB:{prepare:s=>new Stmt(s),batch:async stm=>{
 assert.ok(stm.length<=50);db.exec('BEGIN');try{const r=stm.map(s=>db.prepare(s.sql).run(...s.args));db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}
}}};
const {default:worker}=await import('../dist/server/index.js');
const actor=(owner='planning-a')=>({owner,cookie:''});
let count=0;
async function req(a,path,body,status=200,options={}){
 const headers={cookie:a.cookie};if(options.owner!==null)headers['oai-authenticated-user-id']=options.owner??a.owner;
 if(body!==undefined){headers['content-type']='application/json';headers.origin=options.origin??'https://example.test';}
 const r=await worker.fetch(new Request('https://example.test'+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),env);
 const cookie=r.headers.get('set-cookie');if(cookie)a.cookie=cookie.split(';')[0];
 const j=await r.json();assert.equal(r.status,status,path+' '+JSON.stringify(j).slice(0,160));count++;return j;
}
const plan=(a,body,status=200,opts)=>req(a,'/api/government/plan',body,status,opts);
const gov=async(a,profile)=>req(a,'/api/demo',{role:'government',profile});
const a=actor();
await plan(a,{domain:'population'},401);
await req(a,'/api/demo',{role:'government',profile:'national-planner'},401,{owner:null});
await req(a,'/api/demo',{role:'government',profile:'national-planner',jurisdiction:'national'},400);
await req(a,'/api/demo',{role:'government',profile:'__proto__'},400);
await req(a,'/api/demo',{role:'government',profile:'national-planner'},403,{origin:'https://external.test'});
await gov(a,'district-collector');
let me=await req(a,'/api/me');assert.equal(me.role,'government');assert.equal(me.official.jurisdiction,'river-district');assert.equal(me.official.jurisdictions.length,1);
assert.equal(db.prepare("SELECT count(*) AS n FROM citizens WHERE owner=?").get(a.owner).n,0,'Government demo must not seed or overwrite citizen fixtures');
let p=await plan(a,{domain:'education',year:2027});assert.equal(p.scope.profile,'district-collector');assert.equal(p.minCellSize,10);assert.ok(p.metrics.length);assert.ok(p.tables.length);assert.equal(p.observed.metrics.length,0);
await plan(a,{domain:'education',jurisdiction:'hill-district'},403);
await plan(a,{domain:'education',jurisdiction:'national'},403);
await plan(a,{domain:'education',jurisdiction:'river-district',purpose:'individual-search'},403);
await plan(a,{domain:'education',citizenId:'1000000000000008'},400);
await plan(a,{domain:'education',year:2026},400);
await plan(a,{domain:'education',year:2032},400);
await plan(a,{domain:'not-a-domain'},403);
for(const domain of ['population','health','economy','welfare','assets']){
 let r=await plan(a,{domain});assert.ok(r.metrics.length&&r.tables.length);assert.ok(!('person' in r)&&!('records' in r));
}
await req(a,'/api/citizen/records',undefined,403);
await req(a,'/api/org/search',{id:'1000000000000008'},403);
await req(a,'/api/org/birth',{},403);
await req(a,'/api/admin/operations',undefined,403);
await req(a,'/api/record/verify',{id:'FIX-civil-2005-06-18'},401);
await plan(a,{domain:'education'},401,{owner:'other-tenant'});
let other=await req(a,'/api/me',undefined,200,{owner:'other-tenant'});assert.equal(other.session,null);
await req(a,'/api/logout',{});
await plan(a,{domain:'education'},401);
await gov(a,'state-education');
me=await req(a,'/api/me');assert.deepEqual(me.official.domains,['education']);assert.deepEqual(new Set(me.official.jurisdictions.map(x=>x.id)),new Set(['aurora','river-district','hill-district']));
await plan(a,{domain:'education',jurisdiction:'hill-district',year:2031});
await plan(a,{domain:'education',jurisdiction:'coast-district'},403);
await plan(a,{domain:'health'},403);
await gov(a,'national-planner');
me=await req(a,'/api/me');assert.equal(me.official.jurisdictions.length,7);
p=await plan(a,{domain:'population'});assert.deepEqual(p.observed.metrics,[]);assert.match(p.observed.notice,/Suppressed/);
await plan(a,{domain:'health',jurisdiction:'coast-district'});
for(const role of ['citizen','admin','organization']){
 const n=actor('other-workspace');
 await req(n,'/api/demo',role==='organization'?{role,type:'education'}:{role});
 await plan(n,{domain:'education'},403);
}
// Seed fictional records directly in this disposable test DB. The actual API performs SQL
// aggregation against the current owner's records rather than deriving the observed totals
// from the planning scenario. No fixture identifiers are returned to the client.
const add= (owner,n,revoked=false)=>{
 db.prepare("INSERT OR IGNORE INTO organizations VALUES(?,?,?,?,?,?,?,?,?)").run(owner,'TEST-EDU','Synthetic education organization','education','demo@example.test','+10000000000','TEST-EDU','approved','2026-12-31');
 for(let i=0;i<n;i++){
  const id='TEST-SUBJECT-'+i;
  db.prepare("INSERT OR IGNORE INTO citizens VALUES(?,?,?,?,?,?,?,?,?,?)").run(owner,id,'Fictional '+i,'2000-01-01','Unverified fixture place',null,null,null,'TEST-BIRTH-'+i,'2026-12-31');
  db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?,?,?,?,?,?,?)").run(owner,'TEST-RECORD-'+i,'TEST-SUBJECT-'+i,'TEST-EDU','education','Education record','{}','2026-12-31','2026-12-31','verified',1,null);
  if(revoked)db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?,?,?,?,?,?,?)").run(owner,'TEST-REVOKED-'+i,'TEST-SUBJECT-'+i,'TEST-EDU','education','Education record','{}','2026-12-31','2026-12-31','revoked',1,null);
 }
};
add('planning-a',12,true);add('other-tenant',30);
p=await plan(a,{domain:'education'});
assert.deepEqual(p.observed.metrics.map(x=>x.value),['10–19','10–19']);
assert.ok(!JSON.stringify(p).includes('TEST-SUBJECT-'));
const b=actor('other-tenant');await gov(b,'national-planner');const otherReport=await plan(b,{domain:'education'});assert.deepEqual(otherReport.observed.metrics.map(x=>x.value),['30–39','30–39']);
const regional=await plan(a,{domain:'education',jurisdiction:'aurora'});assert.deepEqual(regional.observed.metrics,[]);assert.match(regional.observed.notice,/jurisdiction/i);
await req(a,'/api/logout',{});
await plan(a,{domain:'education'},401);
console.log('PASS: '+count+' government planning API requests; separate role, profile/jurisdiction/domain/purpose isolation, tenant boundaries, low-cell suppression, actual scoped SQL aggregation and existing portal denial.');
db.close();
