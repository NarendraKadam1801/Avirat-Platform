/**
 * Avirat synthetic life-event review projections.
 * Pure and read-only: no messages, case creation, legal action or mutation.
 * Caller MUST independently authorize the exact subject and allowed task domains.
 */
const LIFE_TASK_DOMAINS=Object.freeze(["health","education","pension","property"]);
const LIFE_DEFAULT_THRESHOLDS=Object.freeze({schoolEntryAge:5,vaccinationReviewDays:0,deathReviewDays:0});
const LIFE_DATE=/^\d{4}-\d{2}-\d{2}$/;
function validLifeDate(value){
  if(typeof value!=="string"||!LIFE_DATE.test(value))return false;
  const time=Date.parse(value);
  return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===value;
}
function lifeAddDays(value,days){
  const date=new Date(value+"T00:00:00.000Z");
  date.setUTCDate(date.getUTCDate()+days);
  return date.toISOString().slice(0,10);
}
function lifeAddYears(value,years){
  const date=new Date(value+"T00:00:00.000Z"),month=date.getUTCMonth(),day=date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCFullYear(date.getUTCFullYear()+years);
  // 29 February becomes 28 February when the target year is non-leap.
  date.setUTCMonth(month+1,0);
  const lastDay=date.getUTCDate();
  date.setUTCMonth(month,Math.min(day,lastDay));
  return date.toISOString().slice(0,10);
}
function lifePayload(r){
  if(r.payload&&typeof r.payload==="object"&&!Array.isArray(r.payload))return r.payload;
  if(typeof r.payload==="string"){
    try{const p=JSON.parse(r.payload);return p&&typeof p==="object"&&!Array.isArray(p)?p:null;}catch{return null;}
  }
  return null;
}
function lifeEventKind(record){
  const p=lifePayload(record);
  if(record.category==="Birth registration"&&["hospital","civil"].includes(record.domain))
    return p?.event==="Birth registered"?"birth":"invalid-birth";
  if(record.category==="Civil status update"&&record.domain==="civil"){
    // A malformed civil payload is not a valid death declaration. Flag it for review
    // without guessing from free text, dates, a string match or medical observations.
    if(!p)return "invalid-civil";
    if(p.event==="Death registration")return "death";
  }
  return null;
}
export function deriveLifeTasks(records,{subjectId,asOfDate=new Date().toISOString().slice(0,10),domains=LIFE_TASK_DOMAINS,policy}={}){
  if(typeof subjectId!=="string"||!subjectId||!Array.isArray(records)||!validLifeDate(asOfDate))
    throw new RangeError("A single authorized subject, records array and valid review date are required.");
  if(!Array.isArray(domains)||domains.some(d=>!LIFE_TASK_DOMAINS.includes(d)))
    throw new RangeError("Invalid life-task domain.");
  // Never silently include another subject even if accidentally passed by a caller.
  if(records.some(r=>!r||typeof r!=="object"||r.citizen_id!==subjectId))
    throw new RangeError("Life-task records must all belong to the authorized subject.");
  // Policy is supplied only by the authorized server country configuration.
  const thresholds=policy===undefined?LIFE_DEFAULT_THRESHOLDS:policy?.thresholds;
  const validThreshold=(value,max)=>Number.isSafeInteger(value)&&value>=0&&value<=max;
  if(!thresholds||!validThreshold(thresholds.schoolEntryAge,18)||
      !validThreshold(thresholds.vaccinationReviewDays,365)||
      !validThreshold(thresholds.deathReviewDays,365))
    throw new RangeError("Invalid synthetic life-task review thresholds.");
  const allowed=new Set(domains),active=records.filter(r=>r.state==="verified");
  const events=active.map(r=>({r,kind:lifeEventKind(r)})).filter(x=>x.kind);
  const notices=[
    "Synthetic review reminders derived from current verified records. Dates are illustrative review targets, not vaccination schedules, compulsory school ages, legal entitlement dates or clinical advice.",
    "No messages are sent, no legal case or public-service entitlement is created, and no payment, asset transfer or automatic decision is performed."
  ];
  const finish=(tasks,additional=[])=>({tasks:tasks.filter(t=>allowed.has(t.domain)),notices:[...notices,...(allowed.size===LIFE_TASK_DOMAINS.length?additional:["Only tasks in the authorized review domains are shown."])]});
  // Fail closed for malformed triggering records, conflicting dates, or active
  // successor/predecessor pairs that indicate an incomplete correction.
  const ids=new Set(active.map(r=>r.id).filter(id=>typeof id==="string"&&id));
  const hasInconsistentVersion=events.some(({r})=>typeof r.previous_id==="string"&&ids.has(r.previous_id));
  const malformed=events.some(({r,kind})=>kind.startsWith("invalid-")||!validLifeDate(r.occurred_at)||r.occurred_at>asOfDate);
  const uniqueDates=kind=>[...new Set(events.filter(x=>x.kind===kind).map(({r})=>r.occurred_at))];
  const births=uniqueDates("birth"),deaths=uniqueDates("death");
  if(hasInconsistentVersion||malformed||births.length>1||deaths.length>1||
      (births.length&&deaths.length&&deaths[0]<births[0]))
    return finish([],["Conflicting, malformed or future civil information requires authorized record review. Life-event tasks are withheld; no decision has been made."]);
  const create=(kind,title,domain,date,notice,review=false)=>({
    id:"life-"+kind,kind,title,domain,reviewDate:date,
    state:date>asOfDate?"planned":review?"review-required":date===asOfDate?"due":"review-date-passed",
    notice
  });
  if(deaths.length){
    const date=lifeAddDays(deaths[0],thresholds.deathReviewDays);
    if(!validLifeDate(date))return finish([],["Illustrative review date exceeds the supported calendar. Authorized human review is required."]);
    return finish([
      create("pension-review","Pension and survivor-entitlement review","pension",date,"Refer to authorized pension officials to review existing contributions, entitlements, claimant evidence and applicable law. No eligibility or payout decision is automated.",true),
      create("succession-review","Lawful estate and succession review","property",date,"Refer to authorized property/estate officials to review the death record, lawful succession, ownership, dispute status and valid claimant evidence. No property is transferred.",true)
    ],["Current verified death registration supersedes birth-related reminder projections. These tasks do not certify death or grant access to a deceased person's records."]);
  }
  if(births.length){
    const birth=births[0];
    const healthDate=lifeAddDays(birth,thresholds.vaccinationReviewDays),educationDate=lifeAddYears(birth,thresholds.schoolEntryAge);
    // Dates remain in the YYYY-MM-DD domain, even if caller supplies extreme dates.
    if(!validLifeDate(healthDate)||!validLifeDate(educationDate))
      return finish([],["Illustrative review date exceeds the supported calendar. Authorized human review is required."]);
    return finish([
      create("vaccination-review","Vaccination-record review","health",healthDate,"Illustrative check-in "+thresholds.vaccinationReviewDays+" day(s) after birth. Ask the child's authorized healthcare provider to review actual vaccination records and the applicable schedule; no vaccine order, timing recommendation or clinical status inference is made."),
      create("school-enrollment-review","School-entry record review","education",educationDate,"Illustrative check-in at age "+thresholds.schoolEntryAge+". Authorities must verify the applicable local age, education history, accessibility and readiness. No school admission or individual entitlement is determined.")
    ]);
  }
  return finish([],["No current verified triggering life event is available in the authorized records."]);
}
