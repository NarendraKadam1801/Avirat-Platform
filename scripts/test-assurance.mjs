import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
const db=new DatabaseSync(':memory:');
const migrations=readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort();
for(const file of migrations) db.exec(readFileSync('drizzle/'+file,'utf8'));
db.exec('PRAGMA foreign_keys=ON');
let inject=null;
class Stmt {
 constructor(sql,args=[]){this.sql=sql;this.args=args}
 bind(...args){assert.ok(args.length<=100);return new Stmt(this.sql,args)}
 async first(){return db.prepare(this.sql).get(...this.args)??null}
 async all(){return {results:db.prepare(this.sql).all(...this.args)}}
 async run(){return db.prepare(this.sql).run(...this.args)}
}
const env={DB:{prepare:s=>new Stmt(s),batch:async stm=>{assert.ok(stm.length<=50);db.exec('BEGIN');try{const r=[];for(const s of stm){if(inject&&inject(s)){inject=null;throw Error('Injected database fault');}r.push(db.prepare(s.sql).run(...s.args));}db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}}};
const {default:worker}=await import('../dist/server/index.js');
const testOwner='assurance-test',other='assurance-other';let count=0;
const make=(owner=testOwner)=>({owner,cookie:''});
async function call(c,path,body,expected=200,options={}){
 const h={'oai-authenticated-user-id':c.owner,cookie:c.cookie,...options.headers};
 if(options.noOwner) delete h['oai-authenticated-user-id'];
 if(body!==undefined){h['content-type']??='application/json';h.origin??='https://test.example'}
 const r=await worker.fetch(new Request('https://test.example'+path,{method:options.method??(body===undefined?'GET':'POST'),headers:h,body:body===undefined?undefined:options.raw?body:JSON.stringify(body)}),env);
 const ck=r.headers.get('set-cookie');if(ck)c.cookie=ck.split(';')[0];
 const j=r.headers.get('content-type')?.includes('json')?await r.json():await r.text();
 if(expected!==null)assert.ok([expected].flat().includes(r.status),path+' expected '+expected+' got '+r.status+': '+JSON.stringify(j).slice(0,180));
 count++;return {status:r.status,j,headers:r.headers};
}
const login=(c,role,type)=>call(c,'/api/demo',{role,type});
const baseBirth=(ref,extras={})=>({dob:'2000-01-01',place:'Fictional City',guardian:'Example Parent',deliveryMode:'Assisted offline',birthReference:ref,...extras});
const newAdult=async(ref,c)=>{await login(c,'organization','hospital');const b=(await call(c,'/api/org/birth',baseBirth(ref),201)).j;const citizen=make(c.owner);await call(citizen,'/api/activate',{id:b.id,code:b.activationCode,password:'FictionalPassword123'});await call(citizen,'/api/citizen/name',{firstName:'Example',surname:'Citizen',confirmName:'Example Citizen',confirmed:true},201);return {id:b.id,c:citizen};};
const guest=make(),cit=make(),org=make(),admin=make();
await call(guest,'/',undefined,401,{noOwner:true});
for(const path of ['/','/assets/site.js','/assets/site.css','/assets/logo.svg','/assets/lifecycle.svg']){
 const r=await call(guest,path);assert.ok(r.headers.get('content-security-policy'));assert.equal(r.headers.get('x-content-type-options'),'nosniff');assert.equal(r.headers.get('cache-control'),'no-store');
}
await call(guest,'/api/unknown',undefined,404);
await call(guest,'/api/demo','{broken',400,{raw:true});
await call(guest,'/api/demo','[]',400,{raw:true});
await call(guest,'/api/demo','{}',415,{raw:true,headers:{'content-type':'text/plain'}});
await call(guest,'/api/demo',{role:'citizen',extra:'x'.repeat(20000)},413);
await call(guest,'/api/demo',{role:'citizen'},403,{headers:{origin:'https://other.example'}});
await call(guest,'/api/demo',{role:'citizen'},403,{headers:{'sec-fetch-site':'cross-site'}});
await call(guest,'/api/demo',{role:'unknown'},400);
const catalog=(await call(guest,'/api/catalog')).j;
await login(cit,'citizen');await login(org,'organization','education');await login(admin,'admin');
const locked=[['/api/citizen/records',undefined],['/api/citizen/financial-overview',undefined],['/api/citizen/nominees',undefined],['/api/citizen/services',undefined],['/api/citizen/name',{}],['/api/citizen/nominee',{}],['/api/citizen/nominee/revoke',{}],['/api/citizen/password',{}],['/api/citizen/correction',{}],['/api/citizen/service',{}],['/api/citizen/service/withdraw',{}]];
const orgRoutes=[['/api/org/search',{}],['/api/org/corrections',undefined],['/api/org/correction',{}],['/api/org/birth',{}],['/api/org/record',{}],['/api/org/invitations',undefined],['/api/org/invitation/reissue',{}],['/api/org/record/revoke',{}],['/api/org/services',undefined],['/api/org/service/decision',{}]];
const adminRoutes=[['/api/admin/operations',undefined],['/api/admin/organizations',undefined],['/api/admin/decision',{}]];
for(const [routes,allowed] of [[locked,cit],[orgRoutes,org],[adminRoutes,admin]]){
 for(const [path,body] of routes){await call(guest,path,body,401);for(const c of [cit,org,admin])if(c!==allowed)await call(c,path,body,403);}
}
await call(guest,'/api/record/verify',{},401);await call(admin,'/api/record/verify',{},401);
const foreign={owner:other,cookie:cit.cookie};assert.equal((await call(foreign,'/api/me')).j.session,null);await call(foreign,'/api/citizen/records',undefined,401);
const data=(await call(cit,'/api/citizen/records')).j;assert.equal(new Set(data.records.map(r=>r.domain)).size,18);
const roles=Object.keys(catalog.types);
const demoId='1000000000000008';
const ageDomains=new Set(['education','hospital','health','transport','welfare','elections','pension','immigration','licensing']);
let issued=0;
for(const type of roles){
 await login(org,'organization',type);
 const r=(await call(org,'/api/org/search',{id:demoId})).j;
 assert.equal(r.person.id,demoId);assert.equal('dob' in r.person,type==='civil');assert.equal('age' in r.person,ageDomains.has(type));
 assert.ok(!('guardianEmail' in r.person)&&!('guardianPhone' in r.person));
 assert.ok(r.records.every(x=>x.domain===type&&x.org_id==='ORG-DEMO-'+type));
 const badType=type==='health'?'education':'health';
 await call(org,'/api/org/record',{citizenId:demoId,domain:badType,occurredAt:'2025-01-01',payload:{}},403);
 if(!['civil','hospital'].includes(type))await call(org,'/api/org/invitations',undefined,403);
 await call(org,'/api/org/search',{id:demoId,purpose:'unapproved'},403);
 if(type==='hospital')continue;
 const payload={};for(const [key,label,kind,options,optional] of catalog.types[type].fields){if(optional)continue;payload[key]=kind==='select'?options[0]:kind==='date'?'2030-01-01':kind==='number'?'42':kind==='percent'?'50':'Synthetic '+key;}
 const record={citizenId:demoId,domain:type,occurredAt:'2025-01-01',payload};
 const added=(await call(org,'/api/org/record',record,201)).j;issued++;
 const check=(await call(org,'/api/record/verify',{id:added.id})).j;assert.equal(check.verified,true);
 await call(org,'/api/org/record',{...record,payload:{...payload,other_field:'forbidden'}},403);
 await call(org,'/api/org/record',{...record,occurredAt:'2000-01-01'},400);
 await call(org,'/api/org/record',{...record,occurredAt:'2035-01-01'},400);
 await call(org,'/api/org/record',{...record,occurredAt:'2025-02-30'},400);
 for(const [key,label,kind,options,optional] of catalog.types[type].fields){
   if(!optional){const missing={...payload};delete missing[key];await call(org,'/api/org/record',{...record,payload:missing},400);}
   const invalid=kind==='select'?'Unknown invalid choice':kind==='number'||kind==='percent'||kind==='int'?'-1':kind==='date'?'2025-02-30':kind==='time'?'25:61':'x'.repeat(251);
   await call(org,'/api/org/record',{...record,payload:{...payload,[key]:invalid}},400);
 }
}
console.log('PASS: authorization matrix, all '+roles.length+' institution scopes, '+issued+' record types and field-boundary tests ('+count+' HTTP-equivalent requests).');
/* Concurrent and fault injection scenarios, all in a disposable local database. */
await login(org,'organization','hospital');
const adult=await newAdult('ASSURANCE-ADULT',org),second=await newAdult('ASSURANCE-SECOND',org);
await login(org,'organization','hospital');
await call(org,'/api/org/birth',baseBirth('BAD-NAME',{name:{bad:true}}),400);
await call(org,'/api/org/birth',baseBirth('BAD-LEAP',{dob:'2023-02-29'}),400);
await call(org,'/api/org/birth',baseBirth('BAD-GUARDIAN',{guardianId:'invalid'}),400);
const start=performance.now(),n=100;
const born=await Promise.all(Array.from({length:n},(_,i)=>call({...org},'/api/org/birth',baseBirth('BURST-'+i),201)));
assert.equal(new Set(born.map(x=>x.j.id)).size,n);
const duration=performance.now()-start;
const same=await Promise.all(Array.from({length:25},()=>call({...org},'/api/org/birth',baseBirth('SAME-BIRTH'),[201,409])));
assert.equal(same.filter(x=>x.status===201).length,1);
const newRec=(await call(org,'/api/org/birth',baseBirth('EXPIRED-INVITE'),201)).j;
db.prepare("UPDATE guardian_invites SET expires_at=0 WHERE owner=? AND citizen_id=?").run(testOwner,newRec.id);
await call(make(),'/api/activate',{id:newRec.id,code:newRec.activationCode,password:'FictionalPassword123'},401);
assert.equal((await call(org,'/api/org/invitations')).j.invitations.find(x=>x.citizen_id===newRec.id).status,'expired');
const retry=(await call(org,'/api/org/invitation/reissue',{id:newRec.id})).j;
const activationAuditBefore=db.prepare("SELECT count(*) n FROM audit WHERE subject=? AND action='Guardian activation completed'").get(newRec.id).n;
const acts=await Promise.all(Array.from({length:4},()=>call(make(),'/api/activate',{id:newRec.id,code:retry.activationCode,password:'FictionalPassword123'},[200,401,409])));
assert.equal(acts.filter(x=>x.status===200).length,1);
assert.equal(db.prepare("SELECT count(*) n FROM audit WHERE subject=? AND action='Guardian activation completed'").get(newRec.id).n,activationAuditBefore+1);
const pending=await Promise.all(Array.from({length:12},()=>call({...adult.c},'/api/citizen/service',{program:'driving'},[201,409])));
assert.equal(pending.filter(x=>x.status===201).length,1);
const svc=pending.find(x=>x.status===201).j.id;
await login(org,'organization','transport');
const decisions=await Promise.all(Array.from({length:4},()=>call({...org},'/api/org/service/decision',{id:svc,decision:'approved',reason:'Synthetic decision'},[200,404,409])));
assert.equal(decisions.filter(x=>x.status===200).length,1);
await login(org,'organization','property');
const prop={citizenId:adult.id,domain:'property',occurredAt:'2025-01-01',payload:{asset:'Synthetic land',reference:'ASSURANCE-ASSET',interest:'Ownership',share:'100',state:'Active'}};
await call(org,'/api/org/record',prop,201);
const noms=await Promise.all([call({...adult.c},'/api/citizen/nominee',{beneficiaryId:second.id,assetRef:'ASSURANCE-ASSET',sharePercent:'60'},[201,400,409]),call({...adult.c},'/api/citizen/nominee',{beneficiaryId:demoId,assetRef:'ASSURANCE-ASSET',sharePercent:'60'},[201,400,409])]);
assert.equal(noms.filter(x=>x.status===201).length,1);
assert.equal((await call(adult.c,'/api/citizen/nominees')).j.nominees.length,1);
await call(org,'/api/org/record',{...prop,occurredAt:'2025-02-01',payload:{...prop.payload,interest:'Transfer',state:'Transferred'}},201);
await call(adult.c,'/api/citizen/nominee',{beneficiaryId:second.id,assetRef:'ASSURANCE-ASSET',sharePercent:'10'},404);
const registration={name:'Synthetic school',type:'education',email:'assurance@example.test',phone:'+10000000000',registration:'ASSURANCE-SCHOOL',password:'FictionalPassword123'};
const regs=await Promise.all([call(make(),'/api/org/register',registration,[201,409]),call(make(),'/api/org/register',registration,[201,409])]);
assert.equal(regs.filter(x=>x.status===201).length,1);
await call(make(),'/api/org/register',{...registration,email:'another@example.test'},409);
const reg=regs.find(x=>x.status===201).j.id;
await call(admin,'/api/admin/decision',{id:reg,decision:'approved'});
const loginOrg=make();await call(loginOrg,'/api/login',{role:'organization',login:registration.email,password:registration.password});
await call(admin,'/api/admin/decision',{id:reg,decision:'suspended'});await call(loginOrg,'/api/org/search',{id:demoId},401);
const badLogin=make();const failures=await Promise.all(Array.from({length:12},()=>call({...badLogin},'/api/login',{role:'organization',login:'unknown@example.test',password:'InvalidPassword'},[401,429])));
assert.equal(failures.filter(x=>x.status===401).length,8);
assert.equal(failures.filter(x=>x.status===429).length,4);
// Parallel password rotation, stale cookies, and explicit forced-change isolation.
const pwRace=await Promise.all([call({...adult.c},'/api/citizen/password',{current:'FictionalPassword123',password:'NewFictionalPassword1'},[200,409]),call({...adult.c},'/api/citizen/password',{current:'FictionalPassword123',password:'NewFictionalPassword2'},[200,409])]);
assert.equal(pwRace.filter(r=>r.status===200).length,1);
await call(adult.c,'/api/citizen/records',undefined,401);
const winner=pwRace[0].status===200?'NewFictionalPassword1':'NewFictionalPassword2',updated=make();
await call(updated,'/api/login',{login:adult.id,role:'citizen',password:winner});
await call(make(),'/api/login',{login:adult.id,role:'citizen',password:'FictionalPassword123'},401);
db.prepare("UPDATE accounts SET must_change=1 WHERE owner=? AND ref=?").run(testOwner,adult.id);
for(const [p,b] of locked.filter(([p])=>p!=='/api/citizen/password'))await call(updated,p,b,403);
await call(updated,'/api/citizen/password',{current:winner,password:'FinalFictionalPassword123'});
const tenantOrg=make(other);await login(tenantOrg,'organization','education');await call(tenantOrg,'/api/org/search',{id:adult.id},404);
const tenantCitizen=make(other);await login(tenantCitizen,'citizen');const tenantRecords=(await call(tenantCitizen,'/api/citizen/records')).j.records;assert.ok(tenantRecords.every(r=>r.citizen_id==='NID-DEMO-2048'));
const throttle=make('lookup-rate-sandbox');await login(throttle,'organization','civil');
const lookups=await Promise.all(Array.from({length:65},()=>call({...throttle},'/api/org/search',{id:demoId},[200,429])));
assert.equal(lookups.filter(r=>r.status===200).length,60);assert.equal(lookups.filter(r=>r.status===429).length,5);
const largeRead=await Promise.all(Array.from({length:50},()=>call({...cit},'/api/citizen/records')));
assert.ok(largeRead.every(r=>r.j.records.length>=35));
const active=make();await login(active,'citizen');db.prepare('UPDATE sessions SET expires_at=0 WHERE owner=? AND role=?').run(testOwner,'citizen');await call(active,'/api/citizen/records',undefined,401);
await login(org,'organization','employment');
const employment={citizenId:adult.id,domain:'employment',occurredAt:'2025-01-01',payload:{position:'Test',event:'Started',reference:'ROLLBACK-RECORD'}};
const before=db.prepare('SELECT count(*) n FROM records').get().n;
inject=s=>s.sql.startsWith('INSERT INTO record_proofs');
await call(org,'/api/org/record',employment,500);assert.equal(db.prepare('SELECT count(*) n FROM records').get().n,before);assert.equal(db.prepare("SELECT count(*) n FROM records WHERE json_extract(payload,'$.reference')='ROLLBACK-RECORD'").get().n,0);
const recovered=(await call(org,'/api/org/record',employment,201)).j;
assert.equal((await call(org,'/api/record/verify',{id:recovered.id})).j.verified,true);
db.prepare("UPDATE records SET payload=? WHERE owner=? AND id=?").run(JSON.stringify({...employment.payload,position:'Tampered'}),testOwner,recovered.id);
assert.equal((await call(org,'/api/record/verify',{id:recovered.id})).j.verified,false);
const faultOwner=make('fixture-recovery');
inject=s=>s.sql.includes('INSERT')&&s.sql.includes('record_proofs');
await login(faultOwner,'citizen');
const fallback=(await call(faultOwner,'/api/citizen/records')).j;assert.equal(fallback.demoInitialization,'ready');assert.equal(new Set(fallback.records.map(r=>r.domain)).size,18);
assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);
console.log(JSON.stringify({completedRequests:count,concurrentDistinctBirths:n,concurrentDuplicateBirths:25,burstMs:Math.round(duration),issuedTypes:issued,roles:roles.length,scope:'local SQLite D1 approximation; no live stress test'}));
