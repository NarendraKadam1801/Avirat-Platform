/**
 * Non-operational sandbox preview of a proposed fictional country policy.
 * The caller selects the trusted, immutable base configuration server-side.
 * This module never approves, saves, applies, or activates a draft.
 */
const previewLocales = Object.freeze(['en-IN','en-GB']);
const previewCurrencies = Object.freeze(['XCR','XMC']);
const previewRanges = Object.freeze({
  voterAge:[16,25],drivingAge:[16,25],schoolEntryAge:[4,8],
  pensionReviewAge:[50,75],vaccinationReviewDays:[0,365],deathReviewDays:[0,365]
});
const previewKeys = Object.freeze(['locale','currencyCode',...Object.keys(previewRanges)]);

function validatePreviewDraft(draft) {
  if(!draft || typeof draft!=='object' || Object.getPrototypeOf(draft)!==Object.prototype) {
    throw new RangeError('Draft must be a plain object.');
  }
  const descriptors=Object.getOwnPropertyDescriptors(draft);
  const keys=Reflect.ownKeys(descriptors);
  if(keys.length!==previewKeys.length || keys.some(key=>typeof key!=='string'||!previewKeys.includes(key)) ||
      previewKeys.some(key=>!Object.hasOwn(descriptors,key)||!Object.hasOwn(descriptors[key],'value')||!descriptors[key].enumerable)){
    throw new RangeError('Draft must contain exactly the allowed configuration fields.');
  }
  const values=Object.fromEntries(previewKeys.map(key=>[key,descriptors[key].value]));
  if(!previewLocales.includes(values.locale)) throw new RangeError('Unsupported illustrative locale.');
  if(!previewCurrencies.includes(values.currencyCode)) throw new RangeError('Unsupported fictional currency code.');
  for(const [key,[minimum,maximum]] of Object.entries(previewRanges)){
    const value=values[key];
    if(!Number.isInteger(value)||value<minimum||value>maximum){
      throw new RangeError(key+' must be an integer between '+minimum+' and '+maximum+'.');
    }
  }
  return values;
}

// Fixed fictional events; UTC date arithmetic does not depend on local timezone.
const sampleBirth='2027-01-01';
const sampleDeath='2027-06-01';
function dateAtDays(date,days){
  const value=new Date(date+'T00:00:00.000Z');
  value.setUTCDate(value.getUTCDate()+days);
  return value.toISOString().slice(0,10);
}
function dateAtAge(date,years){
  const value=new Date(date+'T00:00:00.000Z');
  value.setUTCFullYear(value.getUTCFullYear()+years);
  return value.toISOString().slice(0,10);
}
function formatDisplayExample(locale,currencyCode){
  // A constant fictional amount. This changes notation, never value.
  return currencyCode+' '+new Intl.NumberFormat(locale,{useGrouping:true,maximumFractionDigits:0}).format(1234567);
}
const previewRow=(label,before,after,unit)=>({label,before,after,unit});

export function configurationPreview(base,draft){
  if(!base||typeof base!=='object'||base.illustrative!==true||
      !['avirat','meridia'].includes(base.id)||typeof base.label!=='string'||
      typeof base.version!=='string'||!base.thresholds||!base.currency){
    throw new RangeError('A trusted fictional country configuration is required.');
  }
  const after=validatePreviewDraft(draft);
  // Copy explicitly permitted fields from the trusted base; no references or
  // operational authority, record data, or jurisdiction policy enter the draft.
  const before=validatePreviewDraft({
    locale:base.locale,currencyCode:base.currency.code,
    voterAge:base.thresholds.voterAge,drivingAge:base.thresholds.drivingAge,
    schoolEntryAge:base.thresholds.schoolEntryAge,pensionReviewAge:base.thresholds.pensionReviewAge,
    vaccinationReviewDays:base.thresholds.vaccinationReviewDays,deathReviewDays:base.thresholds.deathReviewDays
  });
  const settings=[
    previewRow('Locale notation',before.locale,after.locale,'format'),
    previewRow('Fictional currency notation',before.currencyCode,after.currencyCode,'not a real currency'),
    previewRow('Illustrative voter age threshold',before.voterAge,after.voterAge,'years'),
    previewRow('Illustrative driving age threshold',before.drivingAge,after.drivingAge,'years'),
    previewRow('School-entry review age',before.schoolEntryAge,after.schoolEntryAge,'years'),
    previewRow('Illustrative pension review age',before.pensionReviewAge,after.pensionReviewAge,'years'),
    previewRow('Birth to vaccination-review reminder',before.vaccinationReviewDays,after.vaccinationReviewDays,'days'),
    previewRow('Death to pension/succession review',before.deathReviewDays,after.deathReviewDays,'days')
  ];
  const effects=[
    previewRow('Vaccination-review reminder (fictional birth '+sampleBirth+')',dateAtDays(sampleBirth,before.vaccinationReviewDays),dateAtDays(sampleBirth,after.vaccinationReviewDays),'UTC date'),
    previewRow('School-entry review (fictional birth '+sampleBirth+')',dateAtAge(sampleBirth,before.schoolEntryAge),dateAtAge(sampleBirth,after.schoolEntryAge),'UTC date'),
    previewRow('Pension/succession review (fictional death '+sampleDeath+')',dateAtDays(sampleDeath,before.deathReviewDays),dateAtDays(sampleDeath,after.deathReviewDays),'UTC date'),
    previewRow('Display notation of 1,234,567 fictional units (value unchanged)',formatDisplayExample(before.locale,before.currencyCode),formatDisplayExample(after.locale,after.currencyCode),'format only')
  ];
  return {
    title:'Fictional configuration sandbox preview',
    base:{id:base.id,label:base.label,version:base.version},
    draftVersion:'unpublished-preview',
    provenance:'Hypothetical in-memory comparison against the server-selected fictional base. No data, records, permissions or active policy changed.',
    settings,effects,
    notices:[
      'All event dates are invented fixed examples calculated in UTC. No citizen or other operational records are used.',
      'A vaccination-review reminder is not a vaccination schedule, instruction or clinical recommendation.',
      'Age thresholds are illustrative configuration inputs. This preview determines no legal eligibility, benefits, pension entitlement or driving/voting authority.',
      'Death review does not establish beneficiaries, issue payments or transfer any assets.',
      'Currency and locale affect display notation only. The numerical amount is unchanged and no exchange rate or conversion is applied.',
      'The draft is not saved, published, approved or activated. Institution permissions, geography and the active tenant country remain unchanged.'
    ],
    insight:'Compare the proposed values and their effect on fictional review dates without applying them. Any operational policy change would need separate authorization, legal validation, privacy assessment and independent testing.'
  };
}
