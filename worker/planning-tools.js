/**
 * Pure decision-support tools for Avirat's scoped fictional planning reports.
 * No identity data, external model, spending, entitlement or policy effects.
 */
const CAPACITY_LIMIT=1000000;
const UNIT_COST_LIMIT=1000000000;
const BUDGET_LIMIT=3000000000000000;
const MIN_CELL=10;
const CAPACITY_FIELDS=['existingSchools','existingClassrooms','existingTeachers','proposedSchools','proposedClassrooms','proposedTeachers'];
const COST_FIELDS=['schoolUnitCost','classroomUnitCost','teacherUnitCost'];
const DOMAINS=['education','population','health','economy','welfare','assets'];
const JURISDICTIONS=['national','aurora','river-district','hill-district','solstice','coast-district','valley-district'];
const REPORT_SOURCE='Synthetic historical aggregates';
const RESOURCES=[
 {name:'School-site equivalents',need:'School-site equivalents (60 first-entry pupils each)',unit:'sites',existing:'existingSchools',proposed:'proposedSchools',cost:'schoolUnitCost',column:'School-site equivalents (60 pupils)'},
 {name:'Classrooms',need:'Planning classrooms (30 pupils each)',unit:'rooms',existing:'existingClassrooms',proposed:'proposedClassrooms',cost:'classroomUnitCost',column:'Classrooms (30 pupils)'},
 {name:'Teacher posts',need:'Planning teachers (25 pupils each)',unit:'posts',existing:'existingTeachers',proposed:'proposedTeachers',cost:'teacherUnitCost',column:'Teacher posts (25 pupils)'}
];
function validateReport(report){
 if(!report||typeof report!=='object'||Array.isArray(report)||report.source!==REPORT_SOURCE||
    !JURISDICTIONS.includes(report.jurisdiction?.id)||!DOMAINS.includes(report.domain?.id)||
    typeof report.jurisdiction?.label!=='string'||typeof report.domain?.label!=='string'||
    !Number.isInteger(report.year)||report.year<2027||report.year>2031||
    report.minCellSize!==MIN_CELL||report.asOfYear!==2026||
    !Array.isArray(report.metrics)||!Array.isArray(report.tables)||!Array.isArray(report.notices)||
    typeof report.method!=='string'||typeof report.insight!=='string')
   throw new RangeError('A valid scoped synthetic planning report is required.');
 if(!report.metrics.length||report.metrics.some(m=>!m||typeof m.label!=='string'||typeof m.unit!=='string'||
    !(m.value===null||typeof m.value==='string'||(typeof m.value==='number'&&Number.isFinite(m.value)))))
   throw new RangeError('Invalid report metrics.');
 return report;
}
function metric(label,value,unit=''){return {label,value,unit};}
function table(title,columns,rows){return {title,columns,rows};}
function boundedInt(value,label,limit){
 if(typeof value!=='number'||!Number.isSafeInteger(value)||value<0||value>limit)
   throw new RangeError(label+' must be a whole number from 0 to '+limit+'.');
 return value;
}
function validateAssumptions(input,currency){
 if(currency!=='XCR')throw new RangeError('Use XCR fictional credits only.');
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.getPrototypeOf(input)!==Object.prototype)
   throw new RangeError('Provide a scenario assumptions object.');
 const allowed=new Set([...CAPACITY_FIELDS,...COST_FIELDS,'budget']);
 if(Object.keys(input).some(k=>!allowed.has(k)))throw new RangeError('Unknown scenario assumption.');
 const out={};
 for(const key of CAPACITY_FIELDS){
   if(!Object.prototype.hasOwnProperty.call(input,key))throw new RangeError('Missing assumption: '+key+'.');
   out[key]=boundedInt(input[key],key,CAPACITY_LIMIT);
 }
 for(const key of COST_FIELDS){
   if(!Object.prototype.hasOwnProperty.call(input,key))throw new RangeError('Missing assumption: '+key+'.');
   out[key]=boundedInt(input[key],key,UNIT_COST_LIMIT);
 }
 out.budget=input.budget===undefined||input.budget===null?null:boundedInt(input.budget,'budget',BUDGET_LIMIT);
 return out;
}
// A null/withheld source remains withheld; never extrapolate it from published
// pupil totals, aggregate cells or a ratio.
function publishedCount(value){
 return Number.isSafeInteger(value)&&value>=MIN_CELL?value:null;
}
function countMetric(report,label){
 const m=report.metrics.find(item=>item.label===label);
 return publishedCount(m?.value);
}
function capacityDifference(need,available){
 if(need===null)return [null,null];
 const gap=Math.max(0,need-available),surplus=Math.max(0,available-need);
 // An exact zero is no gap. Positive small derived displays are withheld.
 const display=v=>v===0||v>=MIN_CELL?v:null;
 return [display(gap),display(surplus)];
}
function scenarioNeed(report,name,column){
 const t=report.tables.find(x=>x?.title==='Selected year planning sensitivity');
 if(!t||!Array.isArray(t.columns)||!Array.isArray(t.rows))return null;
 const i=t.columns.indexOf(column),scenario=t.rows.find(x=>Array.isArray(x)&&x[0]===name);
 return i>=1?publishedCount(scenario?.[i]):null;
}
function sourceNotice(report){
 return report.source+'; '+report.jurisdiction.label+' ('+report.jurisdiction.id+'); historic cut-off '+report.asOfYear+'; selected year '+report.year+'.';
}
function allWithheld(report){return report.metrics.every(m=>m.value===null);}
function unavailable(title,report,notice){
 return {title,metrics:[metric('Publishable planning inputs',null)],tables:[],
  notices:[sourceNotice(report),notice,'No hidden or suppressed value is reconstructed.',...report.notices],
  insight:'Request a lawfully authorized, publishable aggregate or verify the data source. No policy action is generated.'};
}
/**
 * Inputs are private scenario assumptions supplied by a planner, not observed
 * capacity. Site equivalents, classroom places and teacher posts are separate:
 * adding a school site does not automatically manufacture rooms or teachers.
 * Caller must authenticate the Government role and authorize the report.
 */
export function simulateEducation(report,assumptions,currency='XCR'){
 validateReport(report);
 if(report.domain.id!=='education')throw new RangeError('The capacity simulator requires an education report.');
 const a=validateAssumptions(assumptions,currency);
 const title='Education capacity and indicative cost simulator — '+report.year;
 if(allWithheld(report))return unavailable(title,report,'No publishable education metrics; scenario calculations are unavailable.');
 const resources=RESOURCES.map(r=>{
   const central=countMetric(report,r.need),low=scenarioNeed(report,'Low',r.column),high=scenarioNeed(report,'High',r.column);
   const existing=a[r.existing],proposed=a[r.proposed],available=existing+proposed;
   const [centralGap,centralSurplus]=capacityDifference(central,available);
   const [lowGap]=capacityDifference(low,available),[highGap]=capacityDifference(high,available);
   return {...r,central,low,high,existing,proposed,available,centralGap,centralSurplus,lowGap,highGap,
     rawCentralGap:central===null?null:Math.max(0,central-available),
     rawHighGap:high===null?null:Math.max(0,high-available),totalCost:proposed*a[r.cost]};
 });
 const total=resources.reduce((sum,r)=>sum+r.totalCost,0);
 // Limits above guarantee every cost and the sum remain safe integers.
 const budgetDifference=a.budget===null?null:a.budget-total;
 const metricValues=[
   metric('Indicative total incremental cost',total,'XCR'),
   metric('Scenario budget',a.budget===null?'Not supplied':a.budget,'XCR'),
   metric('Budget headroom / shortfall',budgetDifference===null?'Not calculated':budgetDifference,'XCR'),
   metric('Projected first-entry pupils',countMetric(report,'Projected first-entry pupils'),'pupils')
 ];
 const warnings=[];
 if(resources.some(r=>r.central===null||r.low===null||r.high===null))warnings.push('One or more source capacity estimates are withheld; corresponding gaps and surplus are unavailable.');
 if(resources.some(r=>r.rawCentralGap!==null&&r.rawCentralGap>0))warnings.push('A central capacity shortfall remains in at least one publishable resource.');
 if(resources.some(r=>r.rawHighGap!==null&&r.rawHighGap>0))warnings.push('A high-scenario capacity shortfall remains in at least one publishable resource.');
 if(a.budget!==null&&total>a.budget)warnings.push('The indicative total exceeds the entered fictional budget.');
 if(a.budget!==null&&total===a.budget)warnings.push('The indicative total equals the entered fictional budget; no contingency margin has been entered.');
 if(a.proposedSchools>0&&a.proposedClassrooms===0&&a.proposedTeachers===0)
   warnings.push('Proposed school-site equivalents have no associated classroom or teacher increments. These are independent inputs; verify the resource plan.');
 if(COST_FIELDS.some(k=>a[k]===0)&&resources.some(r=>a[r.cost]===0&&r.proposed>0))
   warnings.push('A proposed resource has zero entered unit cost. Verify all indicative costs before interpreting the total.');
 if(warnings.length===0)warnings.push('No additional warning under these assumptions. This is not approval, feasibility confirmation or a complete service assessment.');
 return {
  title,metrics:metricValues,
  tables:[
    table('Selected-year central capacity scenario',['Resource','Modelled need','Entered existing','Entered proposed','Scenario total','Remaining gap','Surplus'],
      resources.map(r=>[r.name,r.central,r.existing,r.proposed,r.available,r.centralGap,r.centralSurplus])),
    table('Low and high planning sensitivity',['Resource','Low need','Low remaining gap','High need','High remaining gap'],
      resources.map(r=>[r.name,r.low,r.lowGap,r.high,r.highGap])),
    table('Incremental cost arithmetic — fictional XCR credits',['Proposed resource','Quantity','Entered unit cost (XCR)','Subtotal (XCR)'],
      resources.map(r=>[r.name,r.proposed,a[r.cost],r.totalCost]).concat([['Total',null,null,total]]))
  ],
  notices:[
    sourceNotice(report),
    'Existing and proposed capacities and unit costs are planner-entered hypothetical assumptions, not live records, market prices, engineering estimates or an official budget. Costs use fictional currency XCR.',
    'School-site equivalents, classrooms and teacher posts are independent first-entry capacity inputs; a school does not automatically provide a fixed number of rooms or teachers. School-site equivalents are not a construction mandate.',
    'Costs are quantity × entered unit cost, then summed. Staff costs are an unspecified indicative period; do not compare total to actual annual or capital budgets. Land, accessibility, operating costs, staffing policy, other grades and existing site condition are not modeled.',
    'Modelled need comes only from published scoped forecast metrics and low/high scenario rows. Suppressed source counts are never recovered. Positive derived gaps/surpluses below 10 are withheld; exact zero is shown. Entered scenario quantities are not personal counts.',
    'Low/high scenarios are planning sensitivity bounds, not calibrated confidence intervals; no automated approval, procurement, allocation or spending occurs.',
    ...warnings,
    ...report.notices
  ],
  insight:'Review the remaining central and high-scenario gaps, verify actual usable capacity and obtain independent resource/cost estimates before any legitimate budget deliberation. The simulator does not authorize a budget or make an allocation decision.'
 };
}
const BRIEF_LABELS=Object.freeze({
 education:['Birth cohort at age five','Projected first-entry pupils','Planning classrooms (30 pupils each)','Planning teachers (25 pupils each)','School-site equivalents (60 first-entry pupils each)','Holdout absolute error'],
 population:['2026 fictional observation','Projected annualised change','Illustrative service-point equivalents (10,000 people each)','Low scenario','High scenario','Holdout mean absolute error'],
 health:['December 2026 encounters','Six-month reference median','Review threshold','Aggregate signal','Annual workload low scenario','Annual workload high scenario','Holdout mean absolute error'],
 economy:['2026 fictional observation','Low scenario','High scenario','Holdout mean absolute error'],
 welfare:['2026 fictional observation','Low scenario','High scenario','Holdout mean absolute error'],
 assets:['2026 fictional observation','Low scenario','High scenario','Holdout mean absolute error']
});
const NEXT_STEPS=Object.freeze({
 education:'Verify entry participation, migration, existing accessible capacity and local school/staffing standards with education officials. Compare low, central and high estimates.',
 population:'Cross-check the aggregate projection with independent lawful population estimates and service coverage data; verify migration and fertility assumptions.',
 health:'Have qualified public-health officials verify encounter reporting quality, seasonality and service operations. This is not a diagnosis or emergency declaration.',
 economy:'Review service-registration workload with authorized economic/statistical officials. Do not infer GDP, income, employment or economic welfare from this indicator.',
 welfare:'Verify staffing, repeat-case counting and service coverage with authorized welfare officials. Do not infer individual need or eligibility.',
 assets:'Review aggregate registration-service workload and data coverage. Do not infer ownership, net worth or tax obligations.'
});
/**
 * A deterministic briefing excerpt, not an LLM-generated narrative.
 * Facts and units are copied only from the authorized aggregate report.
 */
export function intelligenceBrief(report){
 validateReport(report);
 const title='Government intelligence brief — '+report.domain.label+' ('+report.year+')';
 if(allWithheld(report))return unavailable(title,report,'No publishable metrics exist for this scope/domain.');
 const labels=BRIEF_LABELS[report.domain.id],selected=report.metrics.filter(m=>
   labels.includes(m.label)||m.label===report.year+' trend estimate'||m.label===report.year+' annual workload trend estimate'
 ).map(({label,value,unit})=>metric(label,value,unit));
 const tables=report.tables.filter(t=>t?.title==='Selected year planning sensitivity'||t?.title==='Planning scenarios (not confidence intervals)'||t?.title==='Annual workload sensitivity (not confidence intervals)').map(t=>table(
   t.title,t.columns.slice(),t.rows.filter(row=>t.title==='Selected year planning sensitivity'||row[0]===report.year).map(row=>row.slice())
 ));
 tables.push(table('Action for human review',['Evidence source','Suggested investigation'],[[sourceNotice(report),NEXT_STEPS[report.domain.id]]]));
 const signal=report.domain.id==='health'?report.metrics.find(m=>m.label==='Aggregate signal')?.value:null;
 const signalNotice=signal==='Review elevated volume'
  ? 'A published encounter-volume signal indicates review, not emergency action. Verify with qualified officials.'
  : signal==='No elevated-volume flag'
    ? 'The rule did not show an elevated-volume flag; this does not establish an absence of health problems.'
    : null;
 return {
  title,metrics:selected.length?selected:report.metrics.map(({label,value,unit})=>metric(label,value,unit)),
  tables,
  notices:[
    sourceNotice(report),
    'Metric values and units are copied from the authorized aggregate report. They describe seeded fictional history and scenario estimates, not live government statistics.',
    'Method and holdout context: '+report.method,
    'Recommendations are investigation prompts for qualified human officials, not automatically executed policy, spending, service allocation, benefit, tax, clinical or emergency decisions.',
    ...(signalNotice?[signalNotice]:[]),
    ...report.notices
  ],
  insight:report.insight
 };
}
