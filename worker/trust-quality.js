/**
 * Avirat trust review: one fixed aggregate query, no identifiers or row-level values
 * returned. Caller must authenticate the government session and enforce its scope.
 * Current-workspace counts are not fictional planning-history observations.
 */
const QUALITY_MIN_CELL = 10;
const QUALITY_CUT_OFF_DAYS = 90;
const qualityChecks = Object.freeze([
  ['pending_name','Pending initial naming','Named/unnamed status may be legitimate; review only.'],
  ['missing_birth','No current verified birth record','May reflect incomplete imports or coverage, not proof of unlawful registration.'],
  ['duplicate_like','Possible repeated record pattern','Same subject, issuer, domain, category, date and exact payload appears more than once among current verified records. Repeat events can be legitimate; rejected retries are not observed.'],
  ['issuer_mismatch','Record domain / issuer type mismatch','A current verified record has no linked issuer or its stored domain differs from the issuer type; investigate migration or classification.'],
  ['missing_proof','Current record without receipt','A current verified record lacks a linked hash receipt. Legacy records may legitimately lack receipts; presence alone does not establish truth.'],
  ['old_correction','Long-pending correction review','Pending corrections older than 90 days; illustrative review interval, not a statutory deadline.']
].map(Object.freeze));
const qualityCoverage = Object.freeze([
  ['civil','Civil'], ['education','Education'], ['health','Health'],
  ['employment','Employment'], ['welfare','Welfare'], ['property','Property']
].map(Object.freeze));

const QUALITY_SQL = `WITH
 params(tenant,cutoff) AS (VALUES (?,?)),
 subjects AS (SELECT id,name FROM citizens WHERE owner=(SELECT tenant FROM params)),
 current_rows AS (SELECT owner,id,citizen_id,org_id,domain,category,occurred_at,payload FROM records WHERE owner=(SELECT tenant FROM params) AND state='verified'),
 repeat_subjects AS (
   SELECT citizen_id FROM current_rows
   GROUP BY citizen_id,org_id,domain,category,occurred_at,payload
   HAVING COUNT(*)>1
 ),
 flags AS (
   SELECT c.id,
     CASE WHEN TRIM(c.name)='' THEN 1 ELSE 0 END AS pending_name,
     CASE WHEN NOT EXISTS (SELECT 1 FROM current_rows r WHERE r.citizen_id=c.id AND r.category='Birth registration' AND r.domain IN ('civil','hospital')) THEN 1 ELSE 0 END AS missing_birth,
     CASE WHEN EXISTS (SELECT 1 FROM repeat_subjects r WHERE r.citizen_id=c.id) THEN 1 ELSE 0 END AS duplicate_like,
     CASE WHEN EXISTS (
       SELECT 1 FROM current_rows r LEFT JOIN organizations o
        ON o.owner=r.owner AND o.id=r.org_id
       WHERE r.citizen_id=c.id AND (o.id IS NULL OR o.type<>r.domain)
     ) THEN 1 ELSE 0 END AS issuer_mismatch,
     CASE WHEN EXISTS (
       SELECT 1 FROM current_rows r LEFT JOIN record_proofs p
        ON p.owner=r.owner AND p.record_id=r.id
       WHERE r.citizen_id=c.id AND p.record_id IS NULL
     ) THEN 1 ELSE 0 END AS missing_proof,
     CASE WHEN EXISTS (
       SELECT 1 FROM corrections k WHERE k.owner=(SELECT tenant FROM params)
        AND k.citizen_id=c.id AND k.status='pending'
        AND julianday(k.created_at)<julianday((SELECT cutoff FROM params))
     ) THEN 1 ELSE 0 END AS old_correction,
     CASE WHEN EXISTS (SELECT 1 FROM current_rows r WHERE r.citizen_id=c.id AND r.domain='civil') THEN 1 ELSE 0 END AS civil,
     CASE WHEN EXISTS (SELECT 1 FROM current_rows r WHERE r.citizen_id=c.id AND r.domain='education') THEN 1 ELSE 0 END AS education,
     CASE WHEN EXISTS (SELECT 1 FROM current_rows r WHERE r.citizen_id=c.id AND r.domain='health') THEN 1 ELSE 0 END AS health,
     CASE WHEN EXISTS (SELECT 1 FROM current_rows r WHERE r.citizen_id=c.id AND r.domain='employment') THEN 1 ELSE 0 END AS employment,
     CASE WHEN EXISTS (SELECT 1 FROM current_rows r WHERE r.citizen_id=c.id AND r.domain='welfare') THEN 1 ELSE 0 END AS welfare,
     CASE WHEN EXISTS (SELECT 1 FROM current_rows r WHERE r.citizen_id=c.id AND r.domain='property') THEN 1 ELSE 0 END AS property
   FROM subjects c
 )
 SELECT COUNT(*) AS subjects,COALESCE(SUM(pending_name),0) AS pending_name,
 COALESCE(SUM(missing_birth),0) AS missing_birth,COALESCE(SUM(duplicate_like),0) AS duplicate_like,
 COALESCE(SUM(issuer_mismatch),0) AS issuer_mismatch,COALESCE(SUM(missing_proof),0) AS missing_proof,
 COALESCE(SUM(old_correction),0) AS old_correction,COALESCE(SUM(civil),0) AS civil,
 COALESCE(SUM(education),0) AS education,COALESCE(SUM(health),0) AS health,
 COALESCE(SUM(employment),0) AS employment,COALESCE(SUM(welfare),0) AS welfare,
 COALESCE(SUM(property),0) AS property FROM flags`;

function qualityBand(n) {
  const low=Math.floor(n/QUALITY_MIN_CELL)*QUALITY_MIN_CELL;
  return low+'–'+(low+QUALITY_MIN_CELL-1);
}
function protectedQualityCount(n,total) {
  // Include zeros in suppression; also suppress if complement is sparse. No exact percentages.
  if(!Number.isSafeInteger(n)||n<QUALITY_MIN_CELL||n>total||total-n<QUALITY_MIN_CELL)return null;
  return qualityBand(n);
}
function qualityUnavailable(reason) {
  return {title:'Trust & data quality',metrics:[],tables:[],
    notices:[reason,'No current workspace counts or individual information are disclosed.'],
    insight:'Quality review requires an appropriately authorized national aggregate scope.'};
}

export async function trustQualityReport(env,owner,scope={}) {
  if(scope?.profile!=='national-planner'||scope?.jurisdiction!=='national')
    return qualityUnavailable('Current-workspace quality counts are not available for regional or non-national planning roles; registry data lacks verified jurisdiction mapping.');
  if(typeof owner!=='string'||!owner) return qualityUnavailable('An authenticated workspace is required.');
  const cutoff=new Date(Date.now()-QUALITY_CUT_OFF_DAYS*86400000).toISOString();
  const counts=await env.DB.prepare(QUALITY_SQL).bind(owner,cutoff).first();
  const total=Number(counts?.subjects);
  if(!counts||!Number.isSafeInteger(total)||total<QUALITY_MIN_CELL)
    return {title:'Trust & data quality',metrics:[],tables:[],
      notices:['Current-workspace quality counts suppressed: insufficient distinct contributors. No raw counts or identities are disclosed.',
        'The larger fictional planning dataset is not included in this current-workspace assessment.'],
      insight:'More authorized sample coverage is needed before publishing any quality figures.'};
  return {
    title:'Trust & data quality',
    metrics:[{label:'Registered contributors in this workspace',value:qualityBand(total),unit:'citizen records (10-wide band)'},
      ...qualityChecks.map(([key,label])=>({label,value:protectedQualityCount(Number(counts[key]),total),unit:'contributors (10-wide band)'}))],
    tables:[
      {title:'Review indicators (distinct citizens, overlapping categories)',columns:['Indicator','Contributors (10-wide band)','What this means'],
        rows:qualityChecks.map(([key,label,note])=>[label,protectedQualityCount(Number(counts[key]),total),note])},
      {title:'Current verified-record coverage by selected domain',columns:['Domain','Contributors with any current verified record (10-wide band)'],
        rows:qualityCoverage.map(([key,label])=>[label,protectedQualityCount(Number(counts[key]),total)])}
    ],
    notices:['Source: actual current records in this private synthetic workspace only; separate from the fictional planning-history fixture. It does not measure regional or national population coverage.',
      'All issue and coverage metrics count distinct citizen contributors, not records or confirmed errors. Categories overlap; do not sum them. Revoked and superseded records are excluded from record-based checks.',
      'Null means suppressed, not zero. Each count and its complement require at least ten contributors. Published counts are grouped into 10-wide bands; this is an illustrative safeguard, not formal differential privacy. Repeated snapshots could reveal changes, and a real deployment requires a privacy review.',
      'Quality indicators are review prompts only. No record is changed, no duplicate is merged, no individual is exposed, and no benefit, legal or medical decision is made.'],
    insight:'Investigate definitions, issuer workflows and receipt/import coverage with authorized teams. Review alerts in the appropriate institutional process rather than inferring individual problems from aggregate patterns.'
  };
}
