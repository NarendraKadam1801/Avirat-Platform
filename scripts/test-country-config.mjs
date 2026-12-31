import assert from 'node:assert/strict';
import {
  DEFAULT_COUNTRY_ID,countryConfiguration,countryList,countryInstitutionPermitted,countryJurisdictionContains
} from '../worker/country-config.js';
import {PLANNING_JURISDICTIONS} from '../worker/planning.js';

const avirat=countryConfiguration();
const meridia=countryConfiguration('meridia');
assert.equal(DEFAULT_COUNTRY_ID,'avirat');
assert.equal(avirat.id,'avirat');
assert.equal(avirat.version,'demo-2026.2');
assert.equal(avirat.datasetAvailable,true);
assert.equal(meridia.datasetAvailable,false);
assert.equal(meridia.illustrative,true);
assert.notEqual(avirat.version,meridia.version);
assert.notEqual(avirat.locale,meridia.locale);
assert.notEqual(avirat.currency.code,meridia.currency.code);
assert.match(avirat.currency.label,/Fictional/);
assert.match(meridia.notice,/Configuration-only/);
assert.deepEqual(avirat.jurisdictions,PLANNING_JURISDICTIONS);
assert.equal(avirat.thresholds.voterAge,18);
assert.equal(avirat.thresholds.drivingAge,18);
assert.equal(avirat.thresholds.schoolEntryAge,5);
assert.equal(avirat.planning.pupilsPerSchoolSite,60);
assert.equal(avirat.planning.pupilsPerClassroom,30);
assert.equal(avirat.planning.pupilsPerTeacher,25);
assert.equal(avirat.planning.minCellSize,10);
assert.notEqual(avirat.thresholds.schoolEntryAge,meridia.thresholds.schoolEntryAge);
assert.equal(avirat.institutions.length,18);
assert.deepEqual(countryList().map(x=>x.id),['avirat','meridia']);

for (const id of [null,0,{},'AVIRAT','avirat ','india','__proto__','constructor','toString']) {
  assert.throws(()=>countryConfiguration(id),RangeError);
  assert.equal(countryInstitutionPermitted(id,'civil'),false);
}

for (const institution of avirat.institutions) {
  assert.equal(countryInstitutionPermitted('avirat',institution.id,'record'),institution.id!=='hospital');
  assert.equal(countryInstitutionPermitted('avirat',institution.id,'birth'),['hospital','civil'].includes(institution.id));
  assert.equal(countryInstitutionPermitted('meridia',institution.id,'birth'),false);
  assert.equal(countryInstitutionPermitted('meridia',institution.id,'record'),false);
}
for (const [capability,rule] of Object.entries(avirat.lifeTasks)) {
  for (const entry of avirat.institutions) {
    assert.equal(countryInstitutionPermitted('avirat',entry.id,capability),entry.id===rule.authority);
    assert.equal(countryInstitutionPermitted('meridia',entry.id,capability),false);
  }
}
assert.equal(countryInstitutionPermitted('avirat','health','vaccination'),true);
assert.equal(countryInstitutionPermitted('avirat','education','vaccination'),false);
assert.equal(countryInstitutionPermitted('avirat','justice','succession'),true);
assert.equal(countryInstitutionPermitted('avirat','property','succession'),false);
assert.equal(countryInstitutionPermitted('avirat','constructor','record'),false);
assert.equal(countryInstitutionPermitted('avirat','civil','__proto__'),false);
assert.equal(countryInstitutionPermitted('avirat','civil','approve-benefits'),false);

assert.equal(countryJurisdictionContains('avirat','national','river-district'),true);
assert.equal(countryJurisdictionContains('avirat','aurora','hill-district'),true);
assert.equal(countryJurisdictionContains('avirat','river-district','river-district'),true);
assert.equal(countryJurisdictionContains('avirat','aurora','coast-district'),false);
assert.equal(countryJurisdictionContains('avirat','hill-district','national'),false);
assert.equal(countryJurisdictionContains('meridia','meridia-union','meridia-west-town'),true);
assert.throws(()=>countryJurisdictionContains('avirat','national','meridia-east-town'),RangeError);
assert.throws(()=>countryJurisdictionContains('meridia','national','river-district'),RangeError);
assert.throws(()=>countryJurisdictionContains('avirat','__proto__','national'),RangeError);

assert.ok(Object.isFrozen(avirat)&&Object.isFrozen(avirat.thresholds)&&Object.isFrozen(avirat.lifeTasks.vaccination));
assert.ok(Object.isFrozen(avirat.jurisdictions)&&Object.isFrozen(avirat.jurisdictions[0]));
assert.ok(Object.isFrozen(avirat.institutions)&&Object.isFrozen(avirat.institutions[0].lifeTaskCapabilities));
assert.ok(Object.isFrozen(countryList())&&Object.isFrozen(countryList()[0]));
assert.throws(()=>{avirat.thresholds.schoolEntryAge=1;},TypeError);
assert.throws(()=>{avirat.jurisdictions[0].parent='hill-district';},TypeError);
assert.throws(()=>{avirat.lifeTasks.pension.authority='civil';},TypeError);
assert.throws(()=>{countryList()[0].datasetAvailable=false;},TypeError);
assert.equal(countryConfiguration('avirat').thresholds.schoolEntryAge,5);
console.log('PASS: two immutable, versioned fictional configurations; legacy policy parity, exact institution and task capabilities, strict country/jurisdiction allowlists, and config-only isolation.');
