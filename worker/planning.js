/**
 * Avirat planning demonstration, deterministic and aggregate-only.
 * The data are entirely fictional historical observations, not citizen-record totals,
 * census counts, administrative data, clinical evidence or performance predictions.
 */
export const PLANNING_JURISDICTIONS = Object.freeze([
  {id:'national',label:'Avirat Republic (fictional)',level:'national',parent:null},
  {id:'aurora',label:'Aurora State',level:'state',parent:'national'},
  {id:'river-district',label:'River District',level:'district',parent:'aurora'},
  {id:'hill-district',label:'Hill District',level:'district',parent:'aurora'},
  {id:'solstice',label:'Solstice State',level:'state',parent:'national'},
  {id:'coast-district',label:'Coast District',level:'district',parent:'solstice'},
  {id:'valley-district',label:'Valley District',level:'district',parent:'solstice'}
].map(Object.freeze));
export const PLANNING_DOMAINS = Object.freeze([
  {id:'education',label:'Education capacity'},
  {id:'population',label:'Population planning'},
  {id:'health',label:'Health encounters'},
  {id:'economy',label:'Economic activity'},
  {id:'welfare',label:'Welfare service capacity'},
  {id:'assets',label:'Asset-registration workload'}
].map(Object.freeze));
export const PLANNING_MIN_CELL = 10;
export const PLANNING_AS_OF_YEAR = 2026;
const years = Object.freeze(Array.from({length:10},(_,i)=>2017+i));
const months = Object.freeze(Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')));
const regionMap = new Map(PLANNING_JURISDICTIONS.map(x=>[x.id,x]));
const domainMap = new Map(PLANNING_DOMAINS.map(x=>[x.id,x]));
const region = id => {
  if (typeof id !== 'string' || !regionMap.has(id)) throw new RangeError('Unknown planning jurisdiction.');
  return regionMap.get(id);
};
export function planningJurisdictionContains(scope,target) {
  region(scope); let node=region(target);
  while(node) {
    if(node.id===scope) return true;
    node=node.parent===null?null:regionMap.get(node.parent);
  }
  return false;
}
// Each fixture has ten calendar-year aggregate observations, plus 12 monthly
// encounter counts in 2026. No personal or household-level fixture exists.
const data = Object.freeze({
  'river-district': {
    births:[1020,1038,1082,1100,1068,1125,1162,1190,1238,1265],
    entrants:[940,955,1000,1010,975,950,970,1007,1016,1000],
    population:[88300,89550,91020,92380,93300,94760,95950,97540,99030,100410],
    health:[842,830,855,849,863,891,865,858,876,881,902,1138],
    healthAnnual:[8900,9150,9280,8510,9300,9760,9980,10120,10430],
    economy:[319,326,342,310,331,353,356,380,398,415],
    welfare:[560,577,583,650,681,645,633,620,618,609],
    assets:[152,171,166,147,142,179,190,197,212,218]
  },
  'hill-district': {
    births:[670,682,665,645,640,625,611,600,589,582],
    entrants:[625,630,623,612,601,620,635,618,605,601],
    population:[67200,66850,66500,66140,66010,65700,65340,65180,64800,64520],
    health:[540,528,533,541,535,530,525,536,544,529,538,541],
    healthAnnual:[6250,6330,6410,6000,6200,6370,6420,6400,6410],
    economy:[141,139,149,128,130,142,150,152,150,154],
    welfare:[305,307,310,334,363,370,359,355,349,351],
    assets:[91,89,94,89,86,95,92,101,96,99]
  },
  'coast-district': {
    births:[1325,1380,1355,1420,1435,1470,1492,1534,1562,1612],
    entrants:[1225,1256,1270,1312,1332,1223,1286,1260,1328,1331],
    population:[119400,121220,122540,124000,126600,128580,130230,132800,135030,137330],
    health:[1050,1064,1080,1090,1108,1053,1061,1082,1093,1104,1117,1245],
    healthAnnual:[10650,11100,11420,10330,11520,12000,12300,12530,12820],
    economy:[450,469,481,459,468,498,516,529,548,575],
    welfare:[740,755,752,823,845,830,815,817,810,804],
    assets:[250,255,262,230,249,280,291,316,320,335]
  },
  'valley-district': {
    births:[498,493,507,500,516,512,523,529,540,549],
    entrants:[460,458,470,464,474,470,471,481,477,488],
    population:[52800,53010,53140,53300,53520,53800,54050,54150,54420,54680],
    health:[340,348,345,351,355,342,339,347,350,343,355,353],
    healthAnnual:[3700,3770,3820,3540,3890,3960,4070,4100,4140],
    economy:[110,115,118,109,117,122,127,133,138,140],
    welfare:[265,267,272,280,293,286,281,277,279,274],
    // Suppressed; complementary suppression also hides the sibling series.
    assets:[3,4,6,6,7,8,5,9,6,8]
  }
});
const leaves = id => Object.keys(data).filter(leaf=>planningJurisdictionContains(id,leaf));
function series(id,field) {
  const selected=leaves(id);
  return data[selected[0]][field].map((_,i)=>selected.reduce((n,leaf)=>n+data[leaf][field][i],0));
}
function safeCount(n) {
  return Number.isFinite(n) && n>=PLANNING_MIN_CELL ? Math.round(n) : null;
}
const round = (n,d=1) => Math.round(n*10**d)/10**d;
const bounded = (n,low,high) => Math.max(low,Math.min(high,n));
const mean = a => a.reduce((n,v)=>n+v,0)/a.length;
const median = a => { const b=[...a].sort((x,y)=>x-y); return b.length%2 ? b[(b.length-1)/2] : (b[b.length/2-1]+b[b.length/2])/2; };
function reg(values) {
  const t=values.map((_,i)=>i), x=mean(t), y=mean(values);
  const slope=t.reduce((sum,i)=>sum+(i-x)*(values[i]-y),0)/t.reduce((sum,i)=>sum+(i-x)**2,0);
  return {predict:i=>Math.max(0,y+slope*(i-x)),slope};
}
function metric(label,value,unit='') {return {label,value,unit};}
function table(title,columns,rows) {return {title,columns,rows};}
const historyTable = (title,label,values) => table(title,['Year',label],years.map((y,i)=>[y,safeCount(values[i])]));
const suppressionNotice = 'Small cells are suppressed below 10. At district level, if one sibling has a small cell in a published series, all sibling series are withheld to prevent parent-minus-sibling subtraction. Related derived results are also withheld. This is a demonstration safeguard, not a formal differential-privacy guarantee.';
function blockedDistrictSeries(id,field) {
  const r=region(id);
  if(r.level!=='district') return series(id,field).some(x=>x<PLANNING_MIN_CELL);
  return leaves(r.parent).some(leaf=>data[leaf][field].some(x=>x<PLANNING_MIN_CELL));
}
function suppressed(report,label) {
  report.metrics=[metric(label,null,'')];
  report.tables=[];
  report.method='No result published; small-cell or complementary-suppression rule applies to the source series and related projections.';
  report.insight='Insufficient publishable aggregates for this view. Do not use hidden cells to draw conclusions.';
  return report;
}
function trend(values,year) {
  // Hold out the final 2 years from training. Evaluate truly withheld fictional
  // observations, then fit all ten observations for the planning forecast.
  const hold=reg(values.slice(0,-2));
  const abs=values.slice(-2).map((n,i)=>Math.abs(n-hold.predict(values.length-2+i)));
  const mae=mean(abs);
  const full=reg(values);
  const horizon=year-PLANNING_AS_OF_YEAR;
  const center=Math.round(full.predict(values.length-1+horizon));
  const margin=Math.max(PLANNING_MIN_CELL,Math.ceil(center*0.03),Math.ceil(mae*horizon));
  return {center,lower:Math.max(0,center-margin),upper:center+margin,mae,slope:full.slope};
}
function baseReport(jurisdiction,domain,year) {
  return {
    jurisdiction,domain,year,source:'Synthetic historical aggregates',
    minCellSize:PLANNING_MIN_CELL,asOfYear:PLANNING_AS_OF_YEAR,
    method:'',notices:[
      'All historical values here are fictional, seeded aggregate observations, separate from live citizen or institution records. They are not real population or service statistics.',
      'Decision support only: no automatic benefit, tax, individual policy or entitlement decision. Independent official validation and authorization are required.',
      suppressionNotice
    ],metrics:[],tables:[],insight:''
  };
}
function educationReport(report) {
  const id=report.jurisdiction.id;
  if(blockedDistrictSeries(id,'births')||blockedDistrictSeries(id,'entrants')) return suppressed(report,'Birth and entrant cohorts');
  const births=series(id,'births'), entrants=series(id,'entrants');
  // In the fictional series, years 2022-26 entrants are paired with births
  // from 2017-21 (age five). Training uses four pairs; last pair is held out.
  const ratios=entrants.slice(5).map((n,i)=>n/births[i]);
  const holdEstimate=mean(ratios.slice(0,-1));
  const holdoutError=Math.abs(entrants[9]-births[4]*holdEstimate);
  const fitted=bounded(mean(ratios),0,1);
  const band=Math.max(0.05,Math.abs(ratios[4]-holdEstimate));
  const cohort=births[report.year-5-years[0]];
  const low=Math.round(cohort*bounded(fitted-band,0,1));
  const center=Math.round(cohort*fitted);
  const high=Math.round(cohort*bounded(fitted+band,0,1));
  // Entry-grade places only, not a forecast of all school attendance.
  const classrooms=Math.ceil(center/30), teachers=Math.ceil(center/25), schools=Math.ceil(center/60);
  report.method='Birth cohort lag of five years with mean observed entrant/birth ratio (five fictional aligned years). Holdout: train 2022–2025 entrant ratios, estimate 2026 entrants, report absolute error; refit all five pairs. Scenario band is at least ±5 percentage points or the held-out ratio error, bounded 0–100%.';
  report.metrics=[
    metric('Birth cohort at age five',safeCount(cohort),'births'),
    metric('Projected first-entry pupils',safeCount(center),'pupils'),
    metric('Planning classrooms (30 pupils each)',safeCount(classrooms),'rooms'),
    metric('Planning teachers (25 pupils each)',safeCount(teachers),'teacher posts'),
    metric('School-site equivalents (60 first-entry pupils each)',safeCount(schools),'school-site equivalents'),
    metric('Fitted entrant/birth ratio',round(fitted*100),'%'),
    metric('Holdout absolute error',holdoutError<PLANNING_MIN_CELL?'Under 10':Math.round(holdoutError),'pupils')
  ];
  report.tables=[
    table('Synthetic historical birth and entry counts',['Year','Births','First-entry pupils'],years.map((y,i)=>[y,safeCount(births[i]),safeCount(entrants[i])])),
    table('Birth cohort planning scenarios (not a confidence interval)',['Entry year','Cohort birth year','Low pupils','Central pupils','High pupils','Central classrooms','Central teachers','Central school-site equivalents'],
      Array.from({length:5},(_,i)=>{const y=2027+i,c=births[y-5-years[0]],v=Math.round(c*fitted);return [y,y-5,safeCount(Math.round(c*bounded(fitted-band,0,1))),safeCount(v),safeCount(Math.round(c*bounded(fitted+band,0,1))),safeCount(Math.ceil(v/30)),safeCount(Math.ceil(v/25)),safeCount(Math.ceil(v/60))];})),
    table('Selected year planning sensitivity',['Scenario','First-entry pupils','Classrooms (30 pupils)','Teacher posts (25 pupils)','School-site equivalents (60 pupils)'],[
      ['Low',safeCount(low),safeCount(Math.ceil(low/30)),safeCount(Math.ceil(low/25)),safeCount(Math.ceil(low/60))],
      ['Central',safeCount(center),safeCount(classrooms),safeCount(teachers),safeCount(schools)],
      ['High',safeCount(high),safeCount(Math.ceil(high/30)),safeCount(Math.ceil(high/25)),safeCount(Math.ceil(high/60))]
    ])
  ];
  report.notices.push('Assumes entry at age five, historical entry-to-birth ratio continues, and no separate migration/survival adjustment. Staffing, class sizes and 60 first-entry places per school-site equivalent are illustrative planning ratios, not official standards. School-site equivalence is not a requirement to build new schools; compare it with existing capacity and access. Capacity refers only to first-entry pupils; existing capacity and demand in other grades are not modeled.');
  report.insight='Review the high and low entry scenarios with education officials before budgeting rooms and teachers; independently verify participation, migration, existing capacity, local standards and readiness.';
  return report;
}
const trendCopy={
  population:{label:'Population',unit:'people',field:'population',action:'Review housing and service demand with independent, lawful population estimates. Registries cannot replace population enumeration; migration and fertility assumptions require separate review.'},
  economy:{label:'Annual business registrations',unit:'registrations',field:'economy',action:'Review administrative service workload and registration capacity. This single fictional activity indicator is not GDP, employment, household income or an economic forecast.'},
  welfare:{label:'Annual welfare service cases',unit:'cases',field:'welfare',action:'Compare aggregate workload scenarios with staffing and outreach capacity. Counts may include repeat cases; they do not identify eligibility, benefit need, poverty or individual recipients.'},
  assets:{label:'Annual registered asset transactions',unit:'transactions',field:'assets',action:'Review aggregate registration-service capacity. Transactions are not ownership, valuation, net worth or tax liability.'}
};
function trendReport(report) {
  const id=report.jurisdiction.id,desc=trendCopy[report.domain.id];
  if(blockedDistrictSeries(id,desc.field)) return suppressed(report,desc.label);
  const values=series(id,desc.field),p=trend(values,report.year);
  report.method='Ordinary least-squares linear trend fitted to the synthetic annual aggregate series. Holdout: train on 2017–2024, predict 2025–2026 and report mean absolute error; forecast using a refit on all 2017–2026 observations. Scenario margin is the larger of 10, 3% of the projected total or holdout MAE × years ahead. It is a planning sensitivity range, not a calibrated confidence interval.';
  report.metrics=[
    metric('2026 fictional observation',safeCount(values.at(-1)),desc.unit),
    metric(report.year+' trend estimate',safeCount(p.center),desc.unit),
    metric('Low scenario',safeCount(p.lower),desc.unit),
    metric('High scenario',safeCount(p.upper),desc.unit),
    metric('Holdout mean absolute error',p.mae<PLANNING_MIN_CELL?'Under 10':round(p.mae),desc.unit)
  ];
  if(report.domain.id==='population'){
    report.metrics.push(metric('Projected annualised change',round((Math.pow(p.center/values.at(-1),1/(report.year-PLANNING_AS_OF_YEAR))-1)*100,2),'% per year'));
    report.metrics.push(metric('Illustrative service-point equivalents (10,000 people each)',safeCount(Math.ceil(p.center/10000)),'service-point equivalents'));
    report.notices.push('Service-point equivalents are an illustrative infrastructure workload ratio, not a building, road or budget recommendation. Existing infrastructure, distance, accessibility and service quality are not measured.');
  }
  report.tables=[
    historyTable('Synthetic annual observations',desc.label,values),
    table('Planning scenarios (not confidence intervals)',['Year','Low','Trend estimate','High'],Array.from({length:5},(_,i)=>{
      const y=2027+i,f=trend(values,y);return [y,safeCount(f.lower),safeCount(f.center),safeCount(f.upper)];
    }))
  ];
  report.notices.push('Linear trend is illustrative and assumes historical trend persists; it does not account for shocks, intervention, causal effects or uncertainty in source coverage.');
  report.insight=desc.action;
  return report;
}
function healthReport(report) {
  const id=report.jurisdiction.id;
  if(blockedDistrictSeries(id,'health')||blockedDistrictSeries(id,'healthAnnual')) return suppressed(report,'Health encounter observations');
  const values=series(id,'health');
  const annual=[...series(id,'healthAnnual'),values.reduce((n,v)=>n+v,0)];
  const forecast=trend(annual,report.year);
  const reference=values.slice(-7,-1),mid=median(reference),mad=median(reference.map(x=>Math.abs(x-mid)));
  // A robust signal only. The floor reduces unstable small fluctuations.
  const threshold=Math.ceil(mid+Math.max(PLANNING_MIN_CELL,mid*0.10,3*1.4826*mad));
  const latest=values.at(-1),signal=latest>threshold;
  report.method='Robust comparison: December 2026 encounters against the median of the preceding six months (June–November). Review threshold = median + max(10 encounters, 10% of median, 3 × 1.4826 × median absolute deviation). This is a service-volume anomaly flag, not a diagnosis or a predictive clinical model. The annual workload forecast fits a simple linear trend to 2017–2026 with 2025–2026 holdout MAE. The range is a planning sensitivity, not a confidence interval.';
  report.metrics=[
    metric('December 2026 encounters',safeCount(latest),'encounters'),
    metric('Six-month reference median',safeCount(mid),'encounters'),
    metric('Review threshold',safeCount(threshold),'encounters'),
    metric('Aggregate signal',signal?'Review elevated volume':'No elevated-volume flag',''),
    metric(report.year+' annual workload trend estimate',safeCount(forecast.center),'encounters'),
    metric('Annual workload low scenario',safeCount(forecast.lower),'encounters'),
    metric('Annual workload high scenario',safeCount(forecast.upper),'encounters'),
    metric('Holdout mean absolute error',forecast.mae<PLANNING_MIN_CELL?'Under 10':round(forecast.mae),'encounters')
  ];
  report.tables=[
    historyTable('Synthetic annual encounter observations','Encounters',annual),
    table('Synthetic monthly health encounter observations',['Month','Encounters'],months.map((m,i)=>['2026-'+m,safeCount(values[i])])),
    table('Annual workload sensitivity (not confidence intervals)',['Year','Low','Trend estimate','High'],Array.from({length:5},(_,i)=>{const y=2027+i,f=trend(annual,y);return [y,safeCount(f.lower),safeCount(f.center),safeCount(f.upper)];}))
  ];
  report.notices.push('No disease names, clinical diagnoses, affected individuals or automatic emergency action. Encounters are visits, not unique persons. Compare reporting changes, seasonality and operational context; the selected future year is not used in this historical signal.');
  report.insight=signal?'A fictional service-volume signal crosses the planning threshold. Ask a qualified public-health official to verify data quality and operational context. No emergency action is triggered.':'No elevated-volume signal under this illustrative rule. This does not establish that there is no health problem.';
  return report;
}
/**
 * Return a new aggregate-only view for an allowed, fixed scope and domain.
 * Caller MUST authenticate a planning session and independently check jurisdiction
 * and domain permission before invoking this pure function.
 */
export function planningReport({jurisdiction,domain,year=2027}={}) {
  const j=region(jurisdiction);
  if(typeof domain!=='string'||!domainMap.has(domain)) throw new RangeError('Unknown planning domain.');
  if(!Number.isInteger(year)||year<2027||year>2031) throw new RangeError('Planning year must be an integer from 2027 to 2031.');
  const report=baseReport(j,domainMap.get(domain),year);
  if(domain==='education') return educationReport(report);
  if(domain==='health') return healthReport(report);
  return trendReport(report);
}
