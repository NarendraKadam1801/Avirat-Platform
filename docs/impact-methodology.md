# Impact methodology and results

## Question

What identity re-entry and proof-copy burden could be removed when the same fictional person visits five age-authorized institutions?

## Experimental comparison

Five example institution types were chosen: education, hospital, health, transport and welfare. All five were verified to receive a permitted age claim without receiving date of birth or guardian contact.

| Measure | Hypothetical form-based baseline | Avirat test workflow |
|---|---:|---:|
| Manually entered identity values | 15 (3 per visit) | 5 (1 per visit) |
| Identity proof copies | 5 (1 per visit) | 0 (no proof copy) |
| Scoped lookup requests verified | Not applicable | 100 |
| Unrelated health write by education institution | Not modeled | Blocked (HTTP 403) |
| Duplicate school result | Not modeled | Blocked (HTTP 409) |

The baseline is an explicit constructed scenario, not a survey of government forms. It assumes conventional forms require identity number, name, date of birth and one proof copy per visit; actual requirements vary. The prototype accepts an identifier and returns age/name subject to domain permission. It does not remove legally required tests, manual decisions or proofing beyond this illustrative task.

In this comparison, manually entered values decrease by **66.7%** and proof copies by **100% for the modeled identity-age verification task**. These are count-based calculations, not observed population-level savings. Using QR could remove manual typing in supported workflows, but the benchmark does not assume QR use.

## Measured latency

Twenty rounds of five actual Worker/SQLite requests were timed after one warm-up per institution. The sample is a local process with a disposable database. Review the p50, p95 and max in [the recorded JSON](demo-impact-results.json), or rerun for a fresh measurement. Machine and workload influence timing; do not extrapolate it to government-scale service processing time. The baseline is not timed, so no comparative time saving is claimed.

```bash
npm run build
npm run demo:impact
```

The benchmark also runs the newborn-to-school journey and refusal cases. An assertion failure exits nonzero. The CI includes this benchmark alongside the earlier tests.

## Pilot metrics to measure before government deployment

Observe the same age-verification workflow in a consenting pilot with matched transaction types, then log the number of manual data-entry fields, repeat document requests, completed and failed visits, citizen waiting time, staff processing time, exceptions and correction outcomes, accessibility and privacy incidents. Compare baseline and pilot distributions with sample size and confidence intervals. This evidence would support a real ROI calculation; today the prototype supplies only a reproducible simulated comparison.
