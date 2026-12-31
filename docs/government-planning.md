# Government planning demonstration

This is **fictional, aggregate-only decision support**, not a government forecasting or entitlement engine. The district, state and national names and numerical inputs are invented. The model is a deterministic statistical demonstration; no external LLM, clinical model or real administrative dataset is involved.

## Entry and authorization

Run the local application using `npm run dev`. From the landing page choose **Government planning portal** (or Government in the header), select a synthetic appointment, and enter the demonstration. The Worker issues a distinct owner-bound, expiring government session; it is not a citizen, institution or registry-administrator session. This is not verification of employment or official appointment.

| Appointment | Authorized jurisdictions | Authorized domains |
|---|---|---|
| River District collector | River District only | Education, population, health, economy, welfare and assets |
| Aurora state education official | Aurora State, River District and Hill District | Education only |
| National planning official | Fictional nation, both states and all four districts | All six aggregate planning domains |

`POST /api/government/plan` authorizes the stored session profile, requested domain, jurisdiction and fixed aggregate-planning purpose on the server. It accepts only the listed domain, jurisdiction, year and optional fixed purpose parameters; no individual, household, arbitrary filter or record-write operation is supported. Other portal sessions, unrelated jurisdictions/domains, expired/logout sessions and cross-owner tokens are denied. The existing citizen, organization and admin workflows remain separate. Government access is logged with a scope label and no citizen subject.

## Synthetic inputs and outputs

- Four fictional district fixture series, two derived state scopes, one derived national scope (seven jurisdictions total).
- Ten years of 2017–2026 historical annual observations for each domain; 12 monthly health encounter values per district for 2026. There are 324 supplied numeric district fixture cells: 60 annual cells (births, entry-grade pupils, population, business registrations, welfare cases, asset registrations), nine prior annual health cells and 12 monthly health cells per district. 2026 annual health and state/national values are derived from these district aggregates.
- The fixed scenario includes both growth and contraction, variable entry-grade attendance, a service-volume health signal and sparse asset activity. Reports project 2027–2031 using declared assumptions. No identities, families, addresses or individual medical records are fabricated for this dataset.
- Education aligns births to the first entry-grade cohort five years later, estimates participation from past fictional cohort ratios and reports held-out error. It estimates school-site equivalents (60 first-entry pupils), classrooms (30 pupils) and teacher posts (25 pupils). These ratios are illustrative, not actual standards or the number of new schools required.
- Population, business-registration, welfare-case and asset-registration workloads use simple linear trends with a 2017–2024 training / 2025–2026 holdout mean absolute error, then refit the full series. Low/high sensitivity ranges are not calibrated confidence intervals. Population includes illustrative public-service-point equivalents at 10,000 residents per point. These do not determine construction, taxation, benefits, household wealth or eligibility.
- Health encounter counts compare December 2026 against the previous six months using a robust median/MAD-based review threshold; an elevated service-volume flag calls for qualified human review. It is not disease detection, diagnosis, a patient count or an automatic emergency action.
- A read-only responsive dashboard displays explicitly labeled historical trends, numerical tables, scenario ranges, methods and suppression. Count cells below ten are withheld; complementary suppression hides sibling district asset series that would otherwise allow subtraction from their state total. This is not formal differential privacy.

Example from the fictional national education scenario: 3,732 births in 2022 lead to an estimated 3,483 first-entry pupils in 2027, 117 classrooms, 140 teacher posts and 59 school-site equivalents. All are synthetic assumptions, not real demand.

## Separate current workspace activity

Only the national planner viewing the national aggregate scope can request actual current workspace counts: SQL aggregates over this private synthetic workspace's registered identities or verified domain records (not over the fictional planning inputs). Domain contributors and record events are withheld below ten distinct contributors, otherwise shown as 10-wide bands. Superseded/revoked domain records are excluded. No record identifiers, raw values, financial balances, names or individual lookup are returned.

Existing registry records have no verified structured planning jurisdiction key; their free-text place/address is not used to assign geography. Regional current registry counts are therefore **unavailable**, not inferred or represented as zero. No observed records are mixed with historical fiction or used to train forecasts. A real deployment requires legally authorized geographic aggregation, stronger privacy protection, refresh accounting and independent statistical validation. A registry cannot replace census or population enumeration.

The synthetic scenario is deterministic source code, with no destructive reset or database migration. Existing citizen/institution examples and newly entered workspace data are preserved. Refreshing re-runs the model for the selected fixed scope and computes eligible current workspace aggregates at request time.

## Verification

```bash
npm run build
npm run validate
npm test
```

The model tests cover all 7 × 6 × 5 = 210 jurisdiction/domain/year combinations, strict selectors, reproducibility, backtest metadata, scenario ordering, capacity and anomaly boundaries, sparse/complementary suppression and aggregate shape. The government API tests enforce negative role/domain/jurisdiction/cross-tenant access, logout, current-workspace count suppression, exclusion of revoked records and no fixture overwrite. The Playwright government scenario exercises distinct sign-in, scope, report/year controls, chart/table, dark mode and desktop/mobile layout.

For actual run outcomes use [GitHub Actions](https://github.com/NarendraKadam1801/Avirat-Platform/actions). None of these local or synthetic tests certify national-scale performance, privacy, public-health efficacy or legal compliance.

## Connected planning additions

The Government report now includes a deterministic intelligence brief and a bounded hypothetical education capacity/cost simulator. The national scope also has a distinct current workspace trust/data-quality report with complementary suppression. Country-policy metadata is versioned; the second fictional example is configuration-only. A national planner can adjust a bounded, runtime sandbox draft and inspect fictional effects without rebuilding or modifying the active policy, which remains fixed. Citizen life tasks use the same default country review thresholds without changing authoritative records. See [the connected intelligence and lifecycle workflow](intelligence-lifecycle.md) for API boundaries, assumptions and tests.
