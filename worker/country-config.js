/**
 * Immutable, versioned policy examples for Avirat's fictional demonstration.
 * No real country's statutes, eligibility, medical schedules, currencies, or
 * legal/clinical authority are represented. The runtime country is selected by
 * server-side workspace/appointment policy, never by an untrusted request.
 */
const institutionIds = [
  'civil','hospital','education','employment','revenue','property','transport',
  'welfare','justice','elections','health','immigration','pension','commerce',
  'licensing','finance','municipality','emergency'
];

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

const jurisdictionsAvirat = [
  {id:'national',label:'Avirat Republic (fictional)',level:'national',parent:null},
  {id:'aurora',label:'Aurora State',level:'state',parent:'national'},
  {id:'river-district',label:'River District',level:'district',parent:'aurora'},
  {id:'hill-district',label:'Hill District',level:'district',parent:'aurora'},
  {id:'solstice',label:'Solstice State',level:'state',parent:'national'},
  {id:'coast-district',label:'Coast District',level:'district',parent:'solstice'},
  {id:'valley-district',label:'Valley District',level:'district',parent:'solstice'}
];

const jurisdictionsMeridia = [
  {id:'meridia-union',label:'Meridia Union (fictional)',level:'national',parent:null},
  {id:'meridia-east',label:'East Province',level:'province',parent:'meridia-union'},
  {id:'meridia-east-town',label:'East Municipality',level:'municipality',parent:'meridia-east'},
  {id:'meridia-west',label:'West Province',level:'province',parent:'meridia-union'},
  {id:'meridia-west-town',label:'West Municipality',level:'municipality',parent:'meridia-west'}
];

function institutionExamples(rules) {
  return institutionIds.map(id => ({
    id,
    record: id !== 'hospital',
    birth: id==='hospital'||id==='civil',
    lifeTaskCapabilities: Object.entries(rules)
      .filter(([, rule]) => rule.authority === id).map(([capability]) => capability)
  }));
}

const taskNotice = 'Illustrative human review only. Not an entitlement, clinical instruction, notification, or automatic decision.';

const aviratTasks = {
  vaccination:{authority:'health',reviewDelayDays:0,notice:taskNotice},
  education:{authority:'education',reviewDelayDays:0,notice:taskNotice},
  pension:{authority:'pension',reviewDelayDays:0,notice:taskNotice},
  succession:{authority:'justice',reviewDelayDays:0,notice:taskNotice}
};

const meridiaTasks = {
  vaccination:{authority:'health',reviewDelayDays:14,notice:taskNotice},
  education:{authority:'education',reviewDelayDays:0,notice:taskNotice},
  pension:{authority:'pension',reviewDelayDays:7,notice:taskNotice},
  succession:{authority:'civil',reviewDelayDays:7,notice:taskNotice}
};

const configs = deepFreeze({
  avirat: {
    id:'avirat',label:'Avirat Republic (fictional)',version:'demo-2026.2',
    illustrative:true,datasetAvailable:true,locale:'en-IN',
    currency:{code:'XCR',label:'Fictional credits (not real money)',minorUnits:0},
    administrativeLevels:['national','state','district'],
    jurisdictions:jurisdictionsAvirat,
    institutions:institutionExamples(aviratTasks),
    thresholds:{voterAge:18,drivingAge:18,schoolEntryAge:5,vaccinationReviewDays:0,pensionReviewAge:65,deathReviewDays:0},
    planning:{pupilsPerSchoolSite:60,pupilsPerClassroom:30,pupilsPerTeacher:25,peoplePerServicePoint:10000,minCellSize:10},
    lifeTasks:aviratTasks,
    notice:'Fictional policies and planning assumptions. Existing demonstration dataset is available. Pension review age is illustrative, not eligibility; vaccination review timing is not a vaccine schedule. Real law, clinical guidance, currency and regulatory decisions are not inferred.'
  },
  meridia: {
    id:'meridia',label:'Meridia Union (fictional)',version:'meridia-example-2026.1',
    illustrative:true,datasetAvailable:false,locale:'en-GB',
    currency:{code:'XMC',label:'Fictional Meridia credits (not real money)',minorUnits:0},
    administrativeLevels:['national','province','municipality'],
    jurisdictions:jurisdictionsMeridia,
    institutions:institutionExamples(meridiaTasks),
    thresholds:{voterAge:19,drivingAge:20,schoolEntryAge:6,vaccinationReviewDays:14,pensionReviewAge:67,deathReviewDays:7},
    planning:{pupilsPerSchoolSite:72,pupilsPerClassroom:24,pupilsPerTeacher:18,peoplePerServicePoint:8000,minCellSize:15},
    lifeTasks:meridiaTasks,
    notice:'Configuration-only fictional alternative. No Meridia records, appointments or forecast data exist; example institution permissions and thresholds are not operational. Avirat records and reports are never reused for this country.'
  }
});

export const DEFAULT_COUNTRY_ID = 'avirat';

/** A pinned, read-only configuration. Unknown selectors fail closed. */
export function countryConfiguration(id=DEFAULT_COUNTRY_ID) {
  if (typeof id !== 'string' || !Object.hasOwn(configs,id)) throw new RangeError('Unknown fictional country.');
  return configs[id];
}

/** Safe public metadata: not an authorization grant or a data-scope switch. */
export function countryList() {
  return deepFreeze(Object.values(configs).map(({id,label,version,datasetAvailable,locale,currency,illustrative})=>({
    id,label,version,datasetAvailable,locale,currency,illustrative
  })));
}

/** An active country policy is necessary, never sufficient, for institution permissions. */
export function countryInstitutionPermitted(id,institution,capability='record') {
  if (typeof id !== 'string' || !Object.hasOwn(configs,id) ||
      typeof institution !== 'string' || typeof capability !== 'string') return false;
  const config=configs[id];
  if(!config.datasetAvailable) return false;
  const entry=config.institutions.find(x=>x.id===institution);
  if(!entry) return false;
  if (capability==='record') return entry.record === true;
  if (capability==='birth') return entry.birth === true;
  return entry.lifeTaskCapabilities.includes(capability);
}

/** Exact allowlisted ancestry, with no cross-country jurisdiction fallback. */
export function countryJurisdictionContains(id,scope,target) {
  const {jurisdictions}=countryConfiguration(id);
  const byId=new Map(jurisdictions.map(x=>[x.id,x]));
  if(typeof scope!=='string'||typeof target!=='string'||!byId.has(scope)||!byId.has(target)) {
    throw new RangeError('Unknown jurisdiction for fictional country.');
  }
  for(let at=byId.get(target);at;at=at.parent===null?null:byId.get(at.parent)){
    if(at.id===scope) return true;
  }
  return false;
}
