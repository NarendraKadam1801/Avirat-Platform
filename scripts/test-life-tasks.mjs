import assert from "node:assert/strict";
import {deriveLifeTasks} from "../worker/life-tasks.js";

const subject="TEST-SUBJECT",asOf="2026-03-01";
const row=(changes={})=>({id:"birth",citizen_id:subject,domain:"civil",category:"Birth registration",payload:{event:"Birth registered"},occurred_at:"2024-02-29",state:"verified",previous_id:null,...changes});
const death=(changes={})=>row({id:"death",category:"Civil status update",payload:JSON.stringify({event:"Death registration"}),occurred_at:"2025-12-01",...changes});
const derive=(rows,opts={})=>deriveLifeTasks(rows,{subjectId:subject,asOfDate:asOf,...opts});
const tasks=(rows,opts)=>derive(rows,opts).tasks;
const kinds=(rows,opts)=>tasks(rows,opts).map(t=>t.kind);

const birth=row(),original=JSON.stringify(birth);
const a=derive([birth]),b=derive([birth]);
assert.deepEqual(a,b);
assert.equal(JSON.stringify(birth),original);
assert.deepEqual(a.tasks.map(t=>[t.kind,t.reviewDate,t.state]),[
 ["vaccination-review","2024-02-29","review-date-passed"],
 ["school-enrollment-review","2029-02-28","planned"]
]);
assert.equal(tasks([row({payload:'{"event":"Birth registered"}',domain:"hospital"})]).length,2);
const policy={thresholds:{schoolEntryAge:6,vaccinationReviewDays:42,deathReviewDays:10}};
assert.equal(tasks([birth],{asOfDate:"2024-02-29",policy})[0].state,"planned");
assert.equal(tasks([birth],{asOfDate:"2024-04-11",policy})[0].state,"due");
assert.equal(tasks([birth],{asOfDate:"2024-04-12",policy})[0].state,"review-date-passed");
assert.equal(tasks([birth],{policy})[1].reviewDate,"2030-02-28");
assert.equal(tasks([birth,death()],{policy})[0].reviewDate,"2025-12-11");
assert.equal(tasks([birth,death()],{asOfDate:"2025-12-02",policy})[0].state,"planned");
assert.throws(()=>derive([birth],{policy:{thresholds:{schoolEntryAge:-1,vaccinationReviewDays:42,deathReviewDays:0}}}),RangeError);
assert.throws(()=>derive([birth],{policy:{thresholds:{schoolEntryAge:5,vaccinationReviewDays:999999,deathReviewDays:0}}}),RangeError);
assert.deepEqual(kinds([birth],{domains:["education"]}),["school-enrollment-review"]);
assert.deepEqual(kinds([birth],{domains:["pension"]}),[]);
assert.deepEqual(kinds([birth],{domains:[]}),[]);
assert.deepEqual(kinds([birth,birth]),kinds([birth]));
assert.equal(tasks([birth,row({id:"duplicate"})]).length,2);
assert.deepEqual(kinds([birth,death()]),["pension-review","succession-review"]);
assert.deepEqual(kinds([death()]),["pension-review","succession-review"]);
assert.deepEqual(kinds([birth,death()],{domains:["pension"]}),["pension-review"]);
for(const t of tasks([birth,death()]))assert.equal(t.state,"review-required");
assert.deepEqual(kinds([birth,death({state:"revoked"})]),kinds([birth]));
assert.deepEqual(kinds([birth,death({state:"superseded"}),death({id:"correction",previous_id:"death",payload:{event:"Address correction"}})]),kinds([birth]));
const corrected=tasks([birth,death({state:"superseded"}),death({id:"correction",previous_id:"death",occurred_at:"2025-12-02"})]);
assert.equal(corrected[0].id,"life-pension-review");assert.equal(corrected[0].reviewDate,"2025-12-02");
assert.equal(tasks([birth,death(),death({id:"successor",previous_id:"death"})]).length,0);
assert.equal(tasks([birth,death({occurred_at:"2023-12-01"})]).length,0);
assert.equal(tasks([birth,death({occurred_at:"2026-02-30"})]).length,0);
assert.equal(tasks([birth,death({occurred_at:"2026-03-02"})]).length,0);
assert.equal(tasks([birth,death(),death({id:"conflict",occurred_at:"2025-12-02"})]).length,0);
assert.equal(tasks([birth,row({id:"conflict",occurred_at:"2024-03-01"})]).length,0);
assert.equal(tasks([row({state:"revoked"})]).length,0);
assert.equal(tasks([row({payload:{event:"Birth registered"},domain:"health"})]).length,0);
assert.equal(tasks([row({payload:{event:"Unverified birth"}})]).length,0);
assert.deepEqual(kinds([birth,death({domain:"health"})]),kinds([birth]));
assert.deepEqual(kinds([birth,death({payload:{event:"Death registration mentioned in notes"}})]),kinds([birth]));
assert.deepEqual(kinds([birth,death({category:"Death registration"})]),kinds([birth]));
assert.equal(tasks([birth,death({payload:"not JSON"})]).length,0);
assert.equal(tasks([row({occurred_at:"2024-2-29"})]).length,0);
assert.equal(tasks([row({occurred_at:"2024-02-30"})]).length,0);
assert.equal(tasks([row({occurred_at:"2030-12-31"})]).length,0);
assert.equal(tasks([row({occurred_at:"9999-01-01"})],{asOfDate:"9999-04-06"}).length,0);
assert.throws(()=>deriveLifeTasks([birth]),RangeError);
assert.throws(()=>derive([birth,row({citizen_id:"OTHER"})]),RangeError);
assert.throws(()=>derive([birth],{asOfDate:"tomorrow"}),RangeError);
assert.throws(()=>derive([birth],{asOfDate:"2025-02-29"}),RangeError);
assert.throws(()=>derive([birth],{domains:["civil"]}),RangeError);
assert.throws(()=>derive([birth],{domains:"health"}),RangeError);
for(const t of [...tasks([birth]),...tasks([birth,death()])]){
 assert.deepEqual(Object.keys(t).sort(),["domain","id","kind","notice","reviewDate","state","title"]);
 assert.ok(!JSON.stringify(t).includes(subject));
}
assert.ok(derive([birth,death()]).notices.every(n=>typeof n==="string"));
assert.ok(!derive([birth,death()],{domains:["education"]}).notices.some(n=>n.includes("death registration")));
console.log("PASS: deterministic life-event reviews, subject/domain isolation, correction/revocation, malformed/conflicting dates and no mutation/individual identifiers.");
