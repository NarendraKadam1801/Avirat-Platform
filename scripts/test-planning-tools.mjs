import assert from 'node:assert/strict';
import { planningReport, PLANNING_JURISDICTIONS, PLANNING_DOMAINS } from '../worker/planning.js';
import { simulateEducation, intelligenceBrief } from '../worker/planning-tools.js';

const model=planningReport({jurisdiction:'national',domain:'education',year:2027});
const get=(r,label)=>r.metrics.find(m=>m.label===label)?.value;
const valid={
 existingSchools:20,existingClassrooms:100,existingTeachers:100,
 proposedSchools:12,proposedClassrooms:30,proposedTeachers:25,
 schoolUnitCost:250, classroomUnitCost:100, teacherUnitCost:50,budget:4000
};
const result=simulateEducation(model,valid,'XCR');
assert.deepEqual(result,simulateEducation(model,valid,'XCR'));
assert.equal(get(result,'Indicative total incremental cost'),7250);
assert.equal(get(result,'Scenario budget'),4000);
assert.equal(get(result,'Budget headroom / shortfall'),-3250);
assert.match(result.notices.join(' '),/exceeds the entered fictional budget/);
assert.match(result.notices.join(' '),/not live records/);
assert.match(result.notices.join(' '),/not a construction mandate/);
assert.match(result.insight,/does not authorize a budget/i);
const central=result.tables.find(t=>t.title==='Selected-year central capacity scenario');
const rows=central.rows;
assert.equal(rows[0][1],get(model,'School-site equivalents (60 first-entry pupils each)'));
assert.equal(rows[1][1],get(model,'Planning classrooms (30 pupils each)'));
assert.equal(rows[2][1],get(model,'Planning teachers (25 pupils each)'));
assert.equal(rows[1][4],130);
for(const row of rows){
 const gap=Math.max(0,row[1]-row[4]),surplus=Math.max(0,row[4]-row[1]);
 assert.equal(row[5],gap>0&&gap<10?null:gap);
 assert.equal(row[6],surplus>0&&surplus<10?null:surplus);
}
const costs=result.tables[2].rows;
assert.deepEqual(costs[0],['School-site equivalents',12,250,3000]);
assert.deepEqual(costs[1],['Classrooms',30,100,3000]);
assert.deepEqual(costs[2],['Teacher posts',25,50,1250]);
assert.equal(costs[3][3],7250);

const noBudget={...valid};delete noBudget.budget;
assert.equal(get(simulateEducation(model,noBudget),'Scenario budget'),'Not supplied');
assert.equal(get(simulateEducation(model,{...valid,budget:null}),'Budget headroom / shortfall'),'Not calculated');
const allZero=Object.fromEntries(Object.keys(valid).map(k=>[k,0]));
assert.equal(get(simulateEducation(model,allZero),'Indicative total incremental cost'),0);
assert.match(simulateEducation(model,allZero).notices.join(' '),/no contingency margin/i);
const exact=simulateEducation(model,{...allZero,existingSchools:rows[0][1],existingClassrooms:rows[1][1],existingTeachers:rows[2][1]});
assert.ok(exact.tables[0].rows.every(row=>row[5]===0&&row[6]===0));
const smallDiff=simulateEducation(model,{...allZero,existingClassrooms:rows[1][1]-1});
assert.equal(smallDiff.tables[0].rows[1][5],null);
const zeroCost=simulateEducation(model,{...allZero,proposedSchools:1});
assert.match(zeroCost.notices.join(' '),/zero entered unit cost/);
assert.match(zeroCost.notices.join(' '),/no associated classroom or teacher increments/);
const limits={...allZero,proposedSchools:1000000,proposedClassrooms:1000000,proposedTeachers:1000000,
 schoolUnitCost:1000000000,classroomUnitCost:1000000000,teacherUnitCost:1000000000,budget:3000000000000000};
assert.equal(get(simulateEducation(model,limits),'Indicative total incremental cost'),3000000000000000);
for(const key of Object.keys(valid)){
 for(const bad of ['',-1,2.5,Infinity,NaN,'12',Number.MAX_SAFE_INTEGER]){
  assert.throws(()=>simulateEducation(model,{...valid,[key]:bad}),RangeError,key+' '+String(bad));
 }
 if(key!=='budget')assert.throws(()=>simulateEducation(model,{...valid,[key]:null}),RangeError);
}
for(const bad of [null,[],{},'scenario',{...valid,region:'other'},Object.create(null)])
 assert.throws(()=>simulateEducation(model,bad),RangeError);
assert.throws(()=>simulateEducation(model,valid,'INR'),RangeError);
assert.throws(()=>simulateEducation(planningReport({jurisdiction:'national',domain:'health'}),valid),RangeError);
assert.throws(()=>simulateEducation({...model,source:'Real records'},valid),RangeError);
assert.throws(()=>intelligenceBrief({...model,minCellSize:0}),RangeError);

const partial={
 ...model,
 metrics:model.metrics.map(m=>m.label==='Planning classrooms (30 pupils each)'?{...m,value:null}:m),
 tables:model.tables.map(t=>t.title==='Selected year planning sensitivity'?
  {...t,rows:t.rows.map(r=>r.map((v,i)=>i===2?null:v))}:t)
};
const withheld=simulateEducation(partial,valid);
assert.equal(withheld.tables[0].rows[1][1],null);
assert.equal(withheld.tables[0].rows[1][5],null);
assert.equal(withheld.tables[0].rows[1][6],null);
assert.equal(withheld.tables[1].rows[1][1],null);
assert.match(withheld.notices.join(' '),/source capacity estimates are withheld/);
const fully={...model,metrics:model.metrics.map(m=>({...m,value:null})),tables:[]};
assert.deepEqual(simulateEducation(fully,valid).tables,[]);
assert.equal(simulateEducation(fully,valid).metrics[0].value,null);
const healthBrief=intelligenceBrief(planningReport({jurisdiction:'river-district',domain:'health',year:2028}));
assert.equal(get(healthBrief,'Aggregate signal'),'Review elevated volume');
assert.match(healthBrief.notices.join(' '),/review, not emergency action/);
assert.match(healthBrief.insight,/No emergency action/i);
const assetsBrief=intelligenceBrief(planningReport({jurisdiction:'valley-district',domain:'assets'}));
assert.equal(assetsBrief.metrics[0].value,null);
assert.equal(assetsBrief.tables.length,0);
let tested=0;
for(const jurisdiction of PLANNING_JURISDICTIONS)for(const domain of PLANNING_DOMAINS)for(let year=2027;year<=2031;year++){
 const source=planningReport({jurisdiction:jurisdiction.id,domain:domain.id,year});
 const brief=intelligenceBrief(source);
 assert.equal(brief.title.includes(String(year)),true);
 assert.match(brief.notices.join(' '),/Synthetic historical aggregates/);
 if(source.metrics.every(m=>m.value===null)){
  assert.equal(brief.metrics[0].value,null);
 }else{
  for(const published of brief.metrics)assert.ok(source.metrics.some(m=>m.label===published.label&&m.value===published.value&&m.unit===published.unit));
  assert.equal(brief.insight,source.insight);
  assert.match(brief.notices.join(' '),/not automatically executed policy/);
 }
 assert.doesNotMatch(JSON.stringify(brief),/"(?:personId|citizenNumber|dateOfBirth|address|householdId|diagnosis)"\s*:/i);
 tested++;
}
assert.equal(tested,210);
console.log('PASS: education simulator arithmetic and exact source need, capacity gaps and sensitivity, budget guardrails, zero/maximum/invalid inputs, no reconstructed suppressed counts; 210 scoped deterministic intelligence briefs preserve published factual metrics and limitations.');
