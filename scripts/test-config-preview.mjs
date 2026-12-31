import assert from 'node:assert/strict';
import {countryConfiguration} from '../worker/country-config.js';
import {configurationPreview} from '../worker/config-preview.js';

const base=countryConfiguration('avirat');
const baseline=JSON.stringify(base);
const draft={
  locale:'en-GB',currencyCode:'XMC',voterAge:19,drivingAge:20,
  schoolEntryAge:6,pensionReviewAge:67,vaccinationReviewDays:14,deathReviewDays:7
};
const result=configurationPreview(base,draft);
assert.equal(result.base.id,'avirat');
assert.equal(result.base.version,'demo-2026.2');
assert.equal(result.draftVersion,'unpublished-preview');
assert.equal(result.settings.length,8);
assert.equal(result.effects.length,4);
assert.deepEqual(result.effects.map(row=>[row.before,row.after]),[
  ['2027-01-01','2027-01-15'],['2032-01-01','2033-01-01'],
  ['2027-06-01','2027-06-08'],['XCR 12,34,567','XMC 1,234,567']
]);
assert.ok(result.notices.some(x=>x.includes('no exchange rate or conversion')));
assert.ok(result.notices.some(x=>x.includes('not a vaccination schedule')));
assert.deepEqual(result,configurationPreview(base,{...draft}));
assert.equal(JSON.stringify(base),baseline);
assert.equal(countryConfiguration('avirat').thresholds.schoolEntryAge,5);
assert.equal(countryConfiguration('avirat').currency.code,'XCR');
assert.equal(draft.schoolEntryAge,6);
const alternate=configurationPreview(countryConfiguration('meridia'),draft);
assert.equal(alternate.base.id,'meridia');
assert.ok(alternate.effects.every(row=>row.before===row.after));
assert.equal(countryConfiguration('meridia').datasetAvailable,false);
const extremes=configurationPreview(base,{...draft,voterAge:16,drivingAge:25,schoolEntryAge:8,pensionReviewAge:50,vaccinationReviewDays:365,deathReviewDays:365});
assert.equal(extremes.effects[0].after,'2028-01-01');
assert.equal(extremes.effects[1].after,'2035-01-01');
assert.equal(extremes.effects[2].after,'2028-05-31');

for(const [key,invalid] of [
  ['locale','en-US'],['currencyCode','INR'],['voterAge','19'],['drivingAge',26],
  ['schoolEntryAge',3],['pensionReviewAge',76],['vaccinationReviewDays',-1],
  ['deathReviewDays',366],['deathReviewDays',NaN],['voterAge',18.5],['pensionReviewAge',null]
])assert.throws(()=>configurationPreview(base,{...draft,[key]:invalid}),RangeError);
for(const key of Object.keys(draft)){
  const incomplete={...draft};delete incomplete[key];
  assert.throws(()=>configurationPreview(base,incomplete),RangeError);
}
for(const malicious of [
  null,[],3,{},Object.create(null),Object.assign(Object.create({x:1}),draft),
  {...draft,role:'admin'},{...draft,country:'meridia'},{...draft,active:true},
  {...draft,permissions:{}},JSON.parse(JSON.stringify(draft).slice(0,-1)+',"__proto__":{"admin":true}}'),
  Object.defineProperty({...draft},'hidden',{value:true}),
  Object.defineProperty({...draft},'locale',{get(){throw new Error('should not execute');}}),
  {...draft,[Symbol('extra')]:true}
])assert.throws(()=>configurationPreview(base,malicious),RangeError);
assert.throws(()=>configurationPreview({id:'real'},draft),RangeError);
console.log('PASS: deterministic fictional draft previews, UTC date effects and locale-only notation, immutable base policies, complete typed range validation, strict selector and prototype rejection.');
