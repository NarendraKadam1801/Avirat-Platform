import assert from 'node:assert/strict';
import {
  PLANNING_JURISDICTIONS,PLANNING_DOMAINS,PLANNING_MIN_CELL,PLANNING_AS_OF_YEAR,
  planningJurisdictionContains,planningReport
} from '../worker/planning.js';

const val=(r,label)=>r.metrics.find(m=>m.label===label)?.value;
assert.equal(PLANNING_JURISDICTIONS.length,7);
assert.equal(PLANNING_DOMAINS.length,6);
assert.equal(PLANNING_MIN_CELL,10);
assert.equal(PLANNING_AS_OF_YEAR,2026);
assert.equal(planningJurisdictionContains('national','valley-district'),true);
assert.equal(planningJurisdictionContains('aurora','hill-district'),true);
assert.equal(planningJurisdictionContains('river-district','river-district'),true);
assert.equal(planningJurisdictionContains('aurora','coast-district'),false);
assert.equal(planningJurisdictionContains('river-district','aurora'),false);
assert.equal(planningJurisdictionContains('river-district','hill-district'),false);
assert.throws(()=>planningJurisdictionContains('unknown','national'),RangeError);
assert.throws(()=>planningReport(),RangeError);
for(const year of [2026,2032,2027.5,'2027',null,NaN,Infinity])
  assert.throws(()=>planningReport({jurisdiction:'national',domain:'education',year}),RangeError);
for(const domain of ['medical','__proto__',null])
  assert.throws(()=>planningReport({jurisdiction:'national',domain}),RangeError);
for(const jurisdiction of ['other','../national','__proto__',null])
  assert.throws(()=>planningReport({jurisdiction,domain:'population'}),RangeError);

let combinations=0;
for(const j of PLANNING_JURISDICTIONS){
  for(const d of PLANNING_DOMAINS){
    for(let year=2027;year<=2031;year++){
      const options={jurisdiction:j.id,domain:d.id,year};
      const a=planningReport(options);
      assert.deepEqual(a,planningReport(options));
      assert.equal(a.jurisdiction.id,j.id);
      assert.equal(a.domain.id,d.id);
      assert.equal(a.year,year);
      assert.match(a.source,/Synthetic/);
      assert.equal(a.asOfYear,2026);
      assert.equal(a.minCellSize,10);
      assert.match(a.notices.join(' '),/fictional.*separate from live citizen/i);
      assert.match(a.notices.join(' '),/no automatic benefit, tax/i);
      assert.ok(a.metrics.length>0);
      assert.ok(a.method.length>20&&a.insight.length>20);
      for(const m of a.metrics){
        assert.equal(typeof m.label,'string');
        assert.equal(typeof m.unit,'string');
        assert.ok(m.value===null||['number','string'].includes(typeof m.value));
        if(typeof m.value==='number') assert.ok(Number.isFinite(m.value));
      }
      for(const t of a.tables){
        assert.ok(t.columns.length>=2);
        for(const row of t.rows){
          assert.equal(row.length,t.columns.length);
          assert.ok(row.every(v=>v===null||typeof v==='string'||(typeof v==='number'&&Number.isFinite(v))));
        }
      }
      // Aggregate-only shape, no private fields or row identifiers.
      assert.doesNotMatch(JSON.stringify(a),/"(?:citizenNumber|personId|householdId|name|dateOfBirth|address|phone|email|diagnosis|rawRows)"\s*:/i);
      const suppressed=d.id==='assets'&&['coast-district','valley-district'].includes(j.id);
      if(suppressed){
        assert.equal(a.metrics[0].value,null);
        assert.deepEqual(a.tables,[]);
        assert.match(a.method,/suppression/i);
      }else{
        assert.ok(a.tables.length>=2);
        assert.equal(a.tables[0].rows.length,10,'2017–2026 historical coverage');
      }
      combinations++;
    }
  }
}
assert.equal(combinations,210);
// Known synthetic cohort: 2022 birth observations feed 2027 first-entry estimate.
const edu=planningReport({jurisdiction:'national',domain:'education'});
assert.equal(val(edu,'Birth cohort at age five'),3732);
const pupils=val(edu,'Projected first-entry pupils');
assert.equal(pupils,3483);
assert.equal(val(edu,'Planning classrooms (30 pupils each)'),Math.ceil(pupils/30));
assert.equal(val(edu,'Planning teachers (25 pupils each)'),Math.ceil(pupils/25));
assert.equal(val(edu,'School-site equivalents (60 first-entry pupils each)'),Math.ceil(pupils/60));
assert.match(edu.method,/holdout.*2026/i);
assert.match(edu.notices.join(' '),/not official standards/i);
const sensitivity=edu.tables[1].rows;
assert.equal(sensitivity.length,5);
for(const [year,cohortYear,low,central,high,rooms,teachers,schools] of sensitivity){
  assert.equal(cohortYear,year-5);
  assert.ok(low<=central&&central<=high);
  assert.equal(rooms,Math.ceil(central/30));
  assert.equal(teachers,Math.ceil(central/25));
  assert.equal(schools,Math.ceil(central/60));
}
const population=planningReport({jurisdiction:'hill-district',domain:'population',year:2031});
assert.ok(val(population,'Projected annualised change')<0);
assert.ok(val(population,'Low scenario')<=val(population,'2031 trend estimate'));
assert.ok(val(population,'2031 trend estimate')<=val(population,'High scenario'));
assert.match(population.method,/2017–2024.*2025–2026/i);
assert.match(population.insight,/cannot replace population enumeration/i);
const growth=planningReport({jurisdiction:'river-district',domain:'population',year:2031});
assert.ok(val(growth,'Projected annualised change')>0);

const elevated=planningReport({jurisdiction:'river-district',domain:'health'});
assert.equal(val(elevated,'December 2026 encounters'),1138);
assert.equal(val(elevated,'Aggregate signal'),'Review elevated volume');
assert.ok(val(elevated,'Review threshold')<val(elevated,'December 2026 encounters'));
assert.match(elevated.insight,/No emergency action/i);
assert.equal(elevated.tables[1].rows.length,12);
assert.ok(val(elevated,'Annual workload low scenario')<=val(elevated,'2027 annual workload trend estimate'));
const ordinary=planningReport({jurisdiction:'hill-district',domain:'health'});
assert.equal(val(ordinary,'Aggregate signal'),'No elevated-volume flag');
const sum2026=elevated.tables[1].rows.reduce((n,row)=>n+row[1],0);
assert.equal(elevated.tables[0].rows.at(-1)[1],sum2026);
assert.equal(val(planningReport({jurisdiction:'national',domain:'assets'}),'2026 fictional observation'),660);
assert.ok(val(planningReport({jurisdiction:'solstice',domain:'assets'}),'2026 fictional observation')>=PLANNING_MIN_CELL);
console.log('PASS: 210 deterministic aggregate planning reports, jurisdiction ancestry, strict selectors, low-count and complementary suppression, cohort capacity, trend and held-out error metadata, annualised population change, health-anomaly boundaries, historical coverage and no individual records.');
