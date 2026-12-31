import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const server=readFileSync('dist/server/index.js','utf8');
const script=JSON.parse(server.match(/^const JS = (.*);$/m)[1]);
const app={innerHTML:'',addEventListener(){}},notes={innerHTML:''},doc={getElementById:id=>id==='app'?app:notes,documentElement:{dataset:{}}};
const window={matchMedia:q=>({matches:q.includes('850px'),addEventListener(){}}),scrollTo(){}};
const {default:worker}=await import('../dist/server/index.js');
const res=await worker.fetch(new Request('https://local.test/api/catalog',{headers:{'oai-authenticated-user-id':'synthetic-ui'}}),{});
const cat=await res.json();
const ctx=vm.createContext({document:doc,window,localStorage:{getItem:()=>null,setItem(){}},cat,console});
vm.runInContext(script.replace(/\bstart\(\);\s*$/,'')+'\nthis.check=code=>eval(code);',ctx);
const run=code=>ctx.check(code);
run('catalog=cat.types;programs=cat.programs;render()');
assert.match(app.innerHTML,/Every chapter, connected/);
for(const screen of ['citizenlogin','orglogin','orgregister','activate','adminlogin']){run('view='+JSON.stringify(screen)+';render()');assert.doesNotMatch(app.innerHTML,/undefined/);assert.match(app.innerHTML,/Return home/);}
run('session={role:"citizen",person:{id:"1000000000000008",name:"Synthetic Citizen",cardName:"Synthetic Example Parent Citizen",photoStatus:"Synthetic portrait",age:21,namingStatus:"Named",dob:"2005-01-01",place:"Test City"},guardian:"Example Parent"};data={records:[]};section="identity";render()');
assert.match(app.innerHTML,/1000 0000 0000 0008/);assert.match(app.innerHTML,/identity-qr/);assert.match(app.innerHTML,/Copy identity number/);assert.doesNotMatch(app.innerHTML,/class="sidebar"/);assert.equal((app.innerHTML.match(/Sign out/g)||[]).length,1);
run('navCollapsed=false;render()');assert.match(app.innerHTML,/class="sidebar"/);assert.equal((app.innerHTML.match(/Sign out/g)||[]).length,1);
run('switchTheme()');assert.equal(doc.documentElement.dataset.theme,'dark');run('switchTheme()');assert.equal(doc.documentElement.dataset.theme,'light');
run('session.person.name="<img src=x onerror=alert(1)>";session.person.cardName=session.person.name;render()');assert.doesNotMatch(app.innerHTML,/<img src=x onerror/);assert.match(app.innerHTML,/&lt;img/);
run('session.person.name="Synthetic Citizen";session.person.cardName=session.person.name;section="records";data.filter="all";render()');
assert.equal((app.innerHTML.match(/class="sector-tile"/g)||[]).length,18);assert.doesNotMatch(app.innerHTML,/recordDomain/);
let views=0;
for(const type of Object.keys(cat.types)){
 const fake={id:'test-'+type,domain:type,category:cat.types[type].category,issuer:'Example school',occurred_at:'2026-01-01',created_at:'2026-01-01',state:'verified',version:1,payload:Object.fromEntries(cat.types[type].fields.map(([key])=>[key,'test-'+key]))};
 ctx.record=fake;run('data={records:[record],filter:record.domain};section="records";render()');assert.match(app.innerHTML,/Back to record sectors/);assert.match(app.innerHTML,/Example school/);assert.ok(Object.keys(fake.payload).every(key=>app.innerHTML.includes('test-'+key)));views++;
}
ctx.record={id:'grade-10',domain:'education',category:'Grade 10 record',issuer:'Example school',occurred_at:'2026-01-01',state:'verified',version:1,payload:{record_kind:'Subject result',class_grade:'Grade 10',academic_year:'2025-2026',subject_code:'MATH',subject_name:'Mathematics',maximum_marks:'100',obtained_marks:'95',term:'Term 1',attempt:'1'}};
run('data={records:[record],filter:"education"};section="records";educationGrade="all";render()');assert.match(app.innerHTML,/95 \/ 100/);assert.match(app.innerHTML,/educationGrade/);run('educationGrade="Grade 12";render()');assert.doesNotMatch(app.innerHTML,/95 \/ 100/);
for(const type of Object.keys(cat.types)){run('session={role:"organization",org:{id:"2000000000000016",type:'+JSON.stringify(type)+',name:"Example institution"}};section="overview";data={};found=null;render()');assert.match(app.innerHTML,/Organization number/);assert.match(app.innerHTML,/Lookup a citizen/);run('section="lookup";render()');assert.match(app.innerHTML,/Unique citizen number/);assert.match(app.innerHTML,/Open permitted information/);views++;}
run('session={role:"organization",org:{id:"2000000000000016",type:"hospital",name:"Example institution"}};section="birth";render()');assert.match(app.innerHTML,/Register a newborn/);assert.match(app.innerHTML,/Do not enter a newborn name/);assert.match(app.innerHTML,/country calling code/i);
run('session={role:"admin"};section="overview";data={organizations:[],stats:{}};render()');assert.match(app.innerHTML,/Institution registry/);
assert.equal(run('JSON.stringify((()=>{let f={phoneCountry:"+91",phone:"9876543210"};normalizePhone(f);return f})())'),'{"phone":"+919876543210"}');
assert.throws(()=>run('normalizePhone({phoneCountry:"+999",phoneOther:"bad",phone:"12345678"})'),/country calling code/);
console.log('PASS: '+views+' sector/organization render scenarios, public pages, responsive initial sidebar state, theme, identity card, grades, form and escaping checks (render-model tests, not device screenshots).');
