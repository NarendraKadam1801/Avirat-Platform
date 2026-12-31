const types = {
 civil:{label:"Civil registration",icon:"◉",category:"Civil status update",fields:[["event","Event","select",["Marriage","Address correction","Legal name update","Guardianship","Death registration"]],["reference","Official reference","text"],["details","Verified summary","text"]]},
 hospital:{label:"Hospital / birth registrar",icon:"✚",category:"Birth attestation",fields:[["reference","Attestation reference","text"],["status","Verification status","select",["Verified","Pending registrar review"]],["facility","Facility","text"]]},
 education:{label:"Education institution",icon:"▤",category:"Education record",fields:[["qualification","Program / qualification","text"],["level","Level","select",["School","Diploma","Bachelor's","Master's","Doctorate","Vocational"]],["result","Result / grade","text"],["scale","Grading scale","text"]]},
 employment:{label:"Employer / labour authority",icon:"▣",category:"Employment record",fields:[["position","Position","text"],["event","Employment event","select",["Started","Updated","Ended"]],["reference","Employment reference","text"]]},
 revenue:{label:"Revenue authority",icon:"₹",category:"Income / tax assessment",fields:[["period","Reporting period","text"],["income","Reportable income","number"],["currency","Currency","select",["INR","USD","EUR","GBP","SGD","CHF","Other"]],["basis","Basis","select",["Reported","Verified","Assessed","Estimated"]]]},
 property:{label:"Land / asset registry",icon:"▧",category:"Registered asset",fields:[["asset","Asset description","text"],["reference","Registry reference","text"],["interest","Interest type","select",["Ownership","Joint ownership","Lease","Mortgage","Transfer"]],["share","Ownership share (%)","percent"],["state","Registry status","select",["Active","Disputed","Transferred","Released"]]]},
 transport:{label:"Transport authority",icon:"▰",category:"Driving entitlement",fields:[["license","Licence reference","text"],["class","Class / category","text"],["valid_to","Valid through","date"],["status","Status","select",["Active","Suspended","Revoked","Expired"]]]},
 welfare:{label:"Social protection agency",icon:"♥",category:"Benefit decision",fields:[["scheme","Scheme","text"],["decision","Decision","select",["Eligible","Pending review","Ineligible","Benefit issued"]],["reference","Decision reference","text"],["reason","Basis / reason","text"]]},
 justice:{label:"Judicial authority",icon:"⚖",category:"Legal status record",fields:[["reference","Decision reference","text"],["status","Decision status","select",["Pending review","Order issued","Acquitted","Conviction recorded","Overturned","Sealed"]],["scope","Lawful disclosure summary","text"]]},
 elections:{label:"Electoral authority",icon:"✓",category:"Electoral enrolment",fields:[["constituency","Constituency","text"],["status","Eligibility / enrolment","select",["Pending review","Eligible","Enrolled","Correction required","Not eligible"]],["reference","Authority reference","text"]]},
 health:{label:"Healthcare provider",icon:"✚",category:"Health service attestation",fields:[["service","Service type","select",["Vaccination","Health check","Care encounter","Fitness verification"]],["reference","Care reference","text"],["status","Verification status","select",["Verified","Pending review"]]]},
 immigration:{label:"Citizenship / immigration authority",icon:"◎",category:"Citizenship or residency decision",fields:[["decision","Decision","select",["Citizenship verified","Residence approved","Pending review","Revoked","Correction issued"]],["reference","Authority reference","text"],["valid_to","Valid through","date"]]}
};
const STATE_ID="NID-DEMO-2048";
const now=()=>new Date().toISOString();
const uid=()=>crypto.randomUUID();
const idCode=()=> "NID-"+crypto.randomUUID().replaceAll("-","").slice(0,12).toUpperCase();
const enc=new TextEncoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
const randomHex=(n)=>hex(crypto.getRandomValues(new Uint8Array(n)));
const hash=async s=>hex(await crypto.subtle.digest("SHA-256",enc.encode(s)));
const pwHash=async (p,s)=>hex(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:enc.encode(s),iterations:100000},await crypto.subtle.importKey("raw",enc.encode(p),"PBKDF2",false,["deriveBits"]),256));
const fixedEqual=(a,b)=>{if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let k=0;for(let i=0;i<a.length;i++)k|=a.charCodeAt(i)^b.charCodeAt(i);return k===0};
const SECURITY={"content-security-policy":"default-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; script-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'","x-content-type-options":"nosniff","referrer-policy":"no-referrer","permissions-policy":"camera=(), microphone=(), geolocation=()","cache-control":"no-store"};
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{...SECURITY,"content-type":"application/json; charset=utf-8",...headers}});
const file=(text,mime)=>new Response(text,{headers:{...SECURITY,"content-type":mime+"; charset=utf-8"}});
const problem=(m,status=400)=>{throw Object.assign(new Error(m),{status})};
const validText=(x,label,max=120,required=true)=>{if(typeof x!=="string")problem(label+" is required.");let v=x.trim();if((required&&!v)||v.length>max)problem(label+" must contain "+(required?"1":"0")+" to "+max+" characters.");return v};
const email=(x)=>{const v=validText(x,"Email",150);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))problem("Enter a valid email address.");return v.toLowerCase()};
const phone=(x)=>{const v=validText(x,"Phone",25);if(!/^\+?[0-9 ()-]{7,25}$/.test(v))problem("Enter a valid phone number.");return v};
const date=(x,label="Date")=>{const v=validText(x,label,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)problem("Enter a valid "+label.toLowerCase()+".");return v};
const q=(env,s,...v)=>env.DB.prepare(s).bind(...v);
const one=(env,s,...v)=>q(env,s,...v).first();
const all=async(env,s,...v)=>(await q(env,s,...v).all()).results;
const run=(env,s,...v)=>q(env,s,...v).run();
const audit=(env,o,subject,actor,action,domain)=>q(env,"INSERT INTO audit VALUES(?,?,?,?,?,?,?)",o,uid(),subject,actor,action,domain,now());
const cookie=(token)=>"nationos_session="+token+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=3600";
const tokenFrom=r=>r.headers.get("cookie")?.match(/(?:^|;\s*)nationos_session=([a-f0-9]{64})(?:;|$)/)?.[1];
async function readBody(req){if(req.headers.get("content-type")?.split(";")[0]!=="application/json")problem("Expected JSON.",415);const t=await req.text();if(t.length>18000)problem("Request too large.",413);let a;try{a=JSON.parse(t)}catch{problem("Invalid JSON.")}if(!a||typeof a!=="object"||Array.isArray(a))problem("Expected JSON object.");return a}
async function seed(env,o){
 if(await one(env,"SELECT owner FROM demo_state WHERE owner=?",o)) return;
 const d=now(); const orgs=Object.entries(types).map(([k,t])=>q(env,"INSERT OR IGNORE INTO organizations VALUES(?,?,?,?,?,?,?,?,?)",o,"ORG-DEMO-"+k,t.label+" · Demo",k,k+"@example.test","+10000000000","DEMO-"+k,"approved",d));
 const base=[q(env,"INSERT OR IGNORE INTO citizens VALUES(?,?,?,?,?,?,?,?,?,?)",o,STATE_ID,"Aarav Mehta","2005-06-18","Harbor City","Anika Mehta","guardian@example.test","+10000000000","BR-DEMO-2048",d),...orgs];
 const fixtures=[
 ["civil","Birth registration",{reference:"BR-2005-001",details:"Registered by authorized civil registrar",event:"Birth registered"},"2005-06-18"],
 ["education","Education record",{qualification:"Secondary School Certificate",level:"School",result:"86%",scale:"100"},"2021-05-20"],
 ["education","Education record",{qualification:"Bachelor of Science",level:"Bachelor's",result:"3.7",scale:"4.0"},"2025-05-28"],
 ["employment","Employment record",{position:"Junior Systems Engineer",event:"Started",reference:"EMP-DEMO-41"},"2026-03-01"],
 ["transport","Driving entitlement",{license:"DL-DEMO-129",class:"Private vehicle",valid_to:"2032-06-18",status:"Active"},"2024-07-02"],
 ["elections","Electoral enrolment",{constituency:"Harbor Central",status:"Enrolled",reference:"EL-DEMO-52"},"2023-07-01"]
 ];for(const [k,cat,payload,occur] of fixtures){base.push(q(env,"INSERT OR IGNORE INTO records VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",o,"FIX-"+k+"-"+occur,STATE_ID,"ORG-DEMO-"+k,k,cat,JSON.stringify(payload),occur,d,"verified",1,null));}
 base.push(q(env,"INSERT OR IGNORE INTO demo_state VALUES(?,?)",o,d));
 await env.DB.batch(base);
}
async function newSession(env,o,role,ref){const t=randomHex(32);await run(env,"INSERT INTO sessions VALUES(?,?,?,?,?)",o,await hash(t),role,ref,Date.now()+3600000);return t;}
async function session(env,o,req){const t=tokenFrom(req);if(!t)return null;const s=await one(env,"SELECT role,ref FROM sessions WHERE owner=? AND token_hash=? AND expires_at>?",o,await hash(t),Date.now());if(!s)return null;
 if(s.role==="organization"){const org=await one(env,"SELECT * FROM organizations WHERE owner=? AND id=? AND status='approved'",o,s.ref);if(!org)return null;return {...s,org};}
 if(s.role==="citizen"){const c=await one(env,"SELECT * FROM citizens WHERE owner=? AND id=?",o,s.ref);if(!c)return null;const a=await one(env,"SELECT must_change FROM accounts WHERE owner=? AND role='citizen' AND ref=?",o,s.ref);return {...s,citizen:c,mustChange:!!a?.must_change};}
 return s;
}
function requireRole(s,role){if(!s)problem("Please sign in.",401);if(s.role!==role)problem("You do not have permission for this operation.",403);return s;}
const ageOf=d=>{const n=new Date(),b=new Date(d),a=n.getUTCFullYear()-b.getUTCFullYear();return a-((n.getUTCMonth()<b.getUTCMonth()||(n.getUTCMonth()===b.getUTCMonth()&&n.getUTCDate()<b.getUTCDate()))?1:0)};
const recordView=r=>({...r,payload:JSON.parse(r.payload)});
const citizenSummary=c=>({id:c.id,name:c.name,dob:c.dob,age:ageOf(c.dob),place:c.place,created_at:c.created_at});
async function loginRate(env,o,id){let a=await one(env,"SELECT * FROM login_attempts WHERE owner=? AND login=?",o,id);let ts=Date.now();if(a&&ts-a.window_start<600000&&a.count>=8)problem("Too many attempts. Try again in ten minutes.",429);
 await run(env,"INSERT INTO login_attempts VALUES(?,?,1,?) ON CONFLICT(owner,login) DO UPDATE SET count=CASE WHEN ?-window_start>=600000 THEN 1 ELSE count+1 END,window_start=CASE WHEN ?-window_start>=600000 THEN ? ELSE window_start END",o,id,ts,ts,ts,ts);}
export default {async fetch(req,env){
 const url=new URL(req.url), path=url.pathname, method=req.method, owner=req.headers.get("oai-authenticated-user-id");
 try{
 if(!owner) return json({error:"Private NationOS workspace requires authenticated access."},401);
 if(method==="GET"&&path==="/")return file(HTML,"text/html");
 if(method==="GET"&&path==="/assets/site.css")return file(CSS,"text/css");
 if(method==="GET"&&path==="/assets/site.js")return file(JS,"application/javascript");
 if(!path.startsWith("/api/"))return json({error:"Not found"},404);
 if(method==="POST"){ const origin=req.headers.get("origin");if(origin && origin!==url.origin)problem("Request origin denied.",403); }
 if(method==="GET"&&path==="/api/catalog")return json({types,mode:"private synthetic demo"});
 if(method==="POST"&&path==="/api/demo"){
 const b=await readBody(req);await seed(env,owner);let role=b.role,ref;
 if(role==="citizen")ref=STATE_ID;else if(role==="organization"&&Object.hasOwn(types,b.type))ref="ORG-DEMO-"+b.type;else if(role==="admin")ref="DEMO-ADMIN";else problem("Select a demo portal.");
 const t=await newSession(env,owner,role,ref);return json({ok:true,role},200,{"set-cookie":cookie(t)});
 }
 if(method==="POST"&&path==="/api/login"){const b=await readBody(req);const l=validText(b.login,"Login",160).toLowerCase(),p=validText(b.password,"Password",128);await loginRate(env,owner,l);
 const a=await one(env,"SELECT * FROM accounts WHERE owner=? AND login=?",owner,l);const computed=await pwHash(p,a?.salt||"dummy-nationos-salt");if(!a||!fixedEqual(computed,a.password_hash)||a.role!==b.role)problem("Invalid sign-in details.",401);
 if(a.role==="organization"){const org=await one(env,"SELECT status FROM organizations WHERE owner=? AND id=?",owner,a.ref);if(!org||org.status!=="approved")problem("Organization must be approved by the registry authority.",403)}
 const t=await newSession(env,owner,a.role,a.ref);await run(env,"DELETE FROM login_attempts WHERE owner=? AND login=?",owner,l);return json({ok:true,role:a.role},200,{"set-cookie":cookie(t)});}
 if(method==="POST"&&path==="/api/logout"){const t=tokenFrom(req);if(t)await run(env,"DELETE FROM sessions WHERE owner=? AND token_hash=?",owner,await hash(t));return json({ok:true},200,{"set-cookie":"nationos_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0"});}
 if(method==="POST"&&path==="/api/org/register"){const b=await readBody(req);await seed(env,owner);if(!Object.hasOwn(types,b.type))problem("Select an organization type.");const name=validText(b.name,"Organization name"),e=email(b.email),p=phone(b.phone),reg=validText(b.registration,"Registration reference",80),pass=validText(b.password,"Password",128);if(pass.length<12)problem("Use a password of at least 12 characters.");if(await one(env,"SELECT login FROM accounts WHERE owner=? AND login=?",owner,e))problem("This login already exists.",409);const id="ORG-"+randomHex(6).toUpperCase(),salt=randomHex(16),d=now();await env.DB.batch([q(env,"INSERT INTO organizations VALUES(?,?,?,?,?,?,?,?,?)",owner,id,name,b.type,e,p,reg,"pending",d),q(env,"INSERT INTO accounts VALUES(?,?,?,?,?,?,?,?)",owner,e,"organization",id,salt,await pwHash(pass,salt),0,d),audit(env,owner,null,id,"Organization registered",b.type)]);return json({ok:true,id,status:"pending"},201);}
 const s=await session(env,owner,req);
 if(method==="GET"&&path==="/api/me"){if(!s)return json({session:null});if(s.role==="citizen"){const c=s.citizen;return json({role:s.role,person:citizenSummary(c),guardian:c.guardian,guardianEmail:c.guardian_email,guardianPhone:c.guardian_phone,mustChange:s.mustChange});}if(s.role==="organization")return json({role:s.role,org:{id:s.org.id,name:s.org.name,type:s.org.type,status:s.org.status}});return json({role:"admin",name:"Registry authority"});}
 if(method==="POST"&&path==="/api/citizen/password"){requireRole(s,"citizen");const b=await readBody(req),old=validText(b.current,"Current password",128),next=validText(b.password,"New password",128);if(next.length<12||next===old)problem("Choose a different password of at least 12 characters.");const a=await one(env,"SELECT * FROM accounts WHERE owner=? AND role='citizen' AND ref=?",owner,s.ref);if(!a||!fixedEqual(await pwHash(old,a.salt),a.password_hash))problem("Current password was incorrect.",401);const salt=randomHex(16),t=randomHex(32);await env.DB.batch([q(env,"UPDATE accounts SET salt=?,password_hash=?,must_change=0 WHERE owner=? AND login=?",salt,await pwHash(next,salt),owner,a.login),q(env,"DELETE FROM sessions WHERE owner=? AND role='citizen' AND ref=?",owner,s.ref),q(env,"INSERT INTO sessions VALUES(?,?,?,?,?)",owner,await hash(t),"citizen",s.ref,Date.now()+3600000),audit(env,owner,s.ref,s.ref,"Credential renewed","citizen")]);return json({ok:true},200,{"set-cookie":cookie(t)});}
 if(s?.mustChange)problem("Change the temporary password before continuing.",403);
 if(method==="GET"&&path==="/api/citizen/records"){requireRole(s,"citizen");const r=await all(env,"SELECT r.*,o.name AS issuer FROM records r JOIN organizations o ON r.owner=o.owner AND r.org_id=o.id WHERE r.owner=? AND r.citizen_id=? ORDER BY occurred_at DESC,created_at DESC",owner,s.ref);return json({records:r.map(recordView),corrections:await all(env,"SELECT id,record_id,reason,status,resolution,created_at FROM corrections WHERE owner=? AND citizen_id=? ORDER BY created_at DESC",owner,s.ref),audit:await all(env,"SELECT action,domain,created_at,actor FROM audit WHERE owner=? AND subject=? ORDER BY created_at DESC LIMIT 100",owner,s.ref)});}
 if(method==="POST"&&path==="/api/citizen/correction"){requireRole(s,"citizen");const b=await readBody(req),reason=validText(b.reason,"Reason",500),r=await one(env,"SELECT org_id FROM records WHERE owner=? AND id=? AND citizen_id=?",owner,b.recordId,s.ref);if(!r)problem("Record not found.",404);const id=uid();await env.DB.batch([q(env,"INSERT INTO corrections VALUES(?,?,?,?,?,?,?,?,?)",owner,id,s.ref,b.recordId,r.org_id,reason,"pending",null,now()),audit(env,owner,s.ref,s.ref,"Correction requested","citizen")]);return json({ok:true,id},201);}
 if(method==="POST"&&path==="/api/org/search"){
 requireRole(s,"organization");const b=await readBody(req),id=validText(b.id,"Citizen ID",60).toUpperCase(),c=await one(env,"SELECT * FROM citizens WHERE owner=? AND id=?",owner,id);if(!c)problem("Citizen not found.",404);const type=s.org.type;const records=await all(env,"SELECT * FROM records WHERE owner=? AND citizen_id=? AND org_id=? AND domain=? ORDER BY created_at DESC",owner,id,s.ref,type);await run(env,"INSERT INTO audit VALUES(?,?,?,?,?,?,?)",owner,uid(),id,s.ref,"Scoped verification",type,now());return json({person:{id:c.id,name:c.name,age:ageOf(c.dob),status:"Registered"},records:records.map(recordView)});}
 if(method==="GET"&&path==="/api/org/corrections"){requireRole(s,"organization");return json({corrections:await all(env,"SELECT id,record_id,reason,status,resolution,created_at FROM corrections WHERE owner=? AND org_id=? ORDER BY created_at DESC",owner,s.ref)});}
 if(method==="POST"&&path==="/api/org/correction"){requireRole(s,"organization");const b=await readBody(req),decision=b.decision;if(!["resolved","declined"].includes(decision))problem("Invalid decision.");const reason=validText(b.reason,"Resolution or reason",400);const x=await one(env,"SELECT citizen_id,status FROM corrections WHERE owner=? AND id=? AND org_id=?",owner,b.id,s.ref);if(!x||x.status!=="pending")problem("Request unavailable.",404);await env.DB.batch([q(env,"UPDATE corrections SET status=?,resolution=? WHERE owner=? AND id=? AND org_id=? AND status='pending'",decision,reason,owner,b.id,s.ref),audit(env,owner,x.citizen_id,s.ref,"Correction "+decision,s.org.type)]);return json({ok:true});}
 if(method==="POST"&&path==="/api/org/birth"){
 requireRole(s,"organization");if(!["hospital","civil"].includes(s.org.type))problem("Only birth registration authorities can create identities.",403);
 const b=await readBody(req),name=validText(b.name,"Legal name"),dob=date(b.dob,"Birth date"),place=validText(b.place,"Place of birth"),guardian=validText(b.guardian,"Parent or guardian name"),e=email(b.email),p=phone(b.phone),birthRef=validText(b.birthReference,"Birth registration reference",80).toUpperCase();if(await one(env,"SELECT id FROM citizens WHERE owner=? AND birth_reference=?",owner,birthRef))problem("This birth has already been registered.",409);if(dob>new Date().toISOString().slice(0,10))problem("Birth date cannot be in the future.");const id=idCode(),temp="Nx!"+randomHex(10),salt=randomHex(16),d=now(),rid=uid();
 await env.DB.batch([q(env,"INSERT INTO citizens VALUES(?,?,?,?,?,?,?,?,?,?)",owner,id,name,dob,place,guardian,e,p,birthRef,d),q(env,"INSERT INTO accounts VALUES(?,?,?,?,?,?,?,?)",owner,id.toLowerCase(),"citizen",id,salt,await pwHash(temp,salt),1,d),q(env,"INSERT INTO records VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",owner,rid,id,s.ref,s.org.type,"Birth registration",JSON.stringify({reference:birthRef,event:"Birth registered",place}),dob,d,"verified",1,null),audit(env,owner,id,s.ref,"Identity issued",s.org.type)]);
 return json({ok:true,id,temporaryPassword:temp,notice:"Synthetic private demo: no email or SMS is sent. Copy the temporary credential for the simulated parent."},201);}
 if(method==="POST"&&path==="/api/org/record"){
 requireRole(s,"organization");const b=await readBody(req),type=s.org.type,definition=types[type];if(!definition||type==="hospital")problem("This institution cannot issue this record type.",403);
 if(b.domain&&b.domain!==type)problem("You can only issue records for your institution's authorized domain.",403);
 const id=validText(b.citizenId,"Citizen ID",60).toUpperCase(),occur=date(b.occurredAt,"Event date"),payload={};if(occur>new Date().toISOString().slice(0,10))problem("Event date cannot be after today.");
 if(!await one(env,"SELECT id FROM citizens WHERE owner=? AND id=?",owner,id))problem("Citizen not found.",404);
 if(!b.payload||typeof b.payload!=="object"||Array.isArray(b.payload))problem("Missing record details.");
 const allowed=definition.fields.map(f=>f[0]);if(Object.keys(b.payload).some(k=>!allowed.includes(k)))problem("Unrecognized fields for this domain.",403);
 for(const [k,label,kind,options] of definition.fields){let v=b.payload[k];if(typeof v!=="string")problem(label+" is required.");v=validText(v,label,250);if(kind==="select"&&!options.includes(v))problem("Invalid "+label);if(kind==="date")v=date(v,label);if(kind==="number"||kind==="percent"){if(!/^\d+(\.\d{1,2})?$/.test(v)||Number(v)>1e13)problem("Invalid "+label);if(kind==="percent"&&Number(v)>100)problem("Share cannot exceed 100%.");}payload[k]=v;}
 let version=1,previous=null;const stm=[];if(b.previousId){const prior=await one(env,"SELECT * FROM records WHERE owner=? AND id=? AND citizen_id=? AND org_id=? AND domain=? AND state='verified'",owner,b.previousId,id,s.ref,type);if(!prior)problem("Previous record is not available for correction.",403);version=prior.version+1;previous=prior.id;stm.push(q(env,"UPDATE records SET state='superseded' WHERE owner=? AND id=? AND state='verified'",owner,previous));}
 const rid=uid();stm.push(q(env,"INSERT INTO records VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",owner,rid,id,s.ref,type,definition.category,JSON.stringify(payload),occur,now(),"verified",version,previous),audit(env,owner,id,s.ref,previous?"Record version issued":"Record issued",type));await env.DB.batch(stm);return json({ok:true,id:rid,version},201);}
 if(method==="GET"&&path==="/api/admin/organizations"){requireRole(s,"admin");return json({organizations:await all(env,"SELECT id,name,type,registration,status,created_at FROM organizations WHERE owner=? ORDER BY status='pending' DESC,created_at DESC",owner),stats:{citizens:(await one(env,"SELECT count(*) AS n FROM citizens WHERE owner=?",owner)).n,records:(await one(env,"SELECT count(*) AS n FROM records WHERE owner=?",owner)).n,audit:(await one(env,"SELECT count(*) AS n FROM audit WHERE owner=?",owner)).n}});}
 if(method==="POST"&&path==="/api/admin/decision"){requireRole(s,"admin");const b=await readBody(req);if(!["approved","rejected","suspended"].includes(b.decision))problem("Invalid decision.");const org=await one(env,"SELECT id,status,type FROM organizations WHERE owner=? AND id=?",owner,b.id);if(!org||org.id.startsWith("ORG-DEMO-"))problem("Demo seed organizations cannot be changed.",403);await env.DB.batch([q(env,"UPDATE organizations SET status=? WHERE owner=? AND id=?",b.decision,owner,b.id),audit(env,owner,null,s.ref,"Organization "+b.decision,org.type)]);return json({ok:true});}
 return json({error:"Endpoint not found."},404);
 }catch(e){if(e.status)return json({error:e.message},e.status);console.error("NationOS operation failed",e?.name||"Error");return json({error:"The operation could not be completed. Please retry or check the details."},500);}
}};
