# Avirat connected intelligence and lifecycle tools

These five additions are working **synthetic decision-support workflows**, not automated government, medical, financial, legal or procurement decisions. No external model, message service, payment or government connection is used. No new migrations or destructive changes to existing records are required.

## Try the connected experience

1. Run `npm run dev` locally with Node.js 24 and open the local application.
2. Choose **Government → National planning official** (a fictional appointment). Select Education, jurisdiction and forecast year. The report now includes an automatically generated **Intelligence brief** summarizing published source metrics, assumptions and suggested human investigations.
3. Enter hypothetical existing and proposed education resources, indicative unit costs and (optionally) a fictional budget in **Education capacity simulator**. Run the simulation, compare initial/remaining gaps and cost arithmetic, and change inputs. These are private scenario assumptions only; they are not recorded as budgets or building approvals.
4. Open **Trust quality** to see authorized current workspace aggregate checks. If the dataset is too small, cells are withheld. State/district profiles cannot obtain live unallocated national workspace counts.
5. Open **Country configuration** to inspect the active fictional policy and a second config-only fictional example. Comparing another configuration does not move data or change your appointment.
6. Sign out and enter the citizen demo. Open **Life tasks** to see deterministically derived record-review reminders from that exact citizen's verified authoritative birth/death events. No external notifications, approvals, transfers or clinical actions occur.

## What is genuinely implemented

| Feature | Connected operation |
|---|---|
| Policy simulator | Authenticated education planning report + validated scenario inputs; derives modelled need and central/high scenario gaps for school-site equivalents, classrooms and teacher posts; quantity × unit cost totals, fictional XCR budget gap. No hidden suppressed values are inferred. |
| Intelligence brief | Rule-based summary of the **same** published scoped report, including historical observations, scenarios, holdout uncertainty and health service-volume signal; cites actual fixture metrics, not an invented explanation or LLM. |
| Life-event reviews | Derivation from one authenticated citizen/guardian subject's verified civil/hospital event labels and dates. Birth → vaccination-record and school-entry reviews; verified death → pension/estate and succession reviews. Version/revocation changes alter the derived view on the next request. Deterministic task IDs per subject and no task duplication; no independent write or legal decision. |
| Trust and data quality | National planning scope only, actual owner-scoped SQL aggregate dataset: pending names, missing current verified birth, duplicate-like record patterns, issuer mismatch, absent proof, old pending corrections, and domain coverage. Distinct-subject minimum cell size 10 and complement suppression; displayed values are 10-wide bands or unavailable. This is not a proof of actual accuracy or fraud. |
| Country configuration | Immutable versioned fictional policies, country metadata/locale/currency, administrative hierarchy, institution permission rules, illustrative age/review thresholds and planning assumptions. Active Avirat version drives current voter/driving checks, institution issuance/birth permission, government scope, review dates and simulation currency; Meridia is configuration-only and has no dataset or operational authority. |

Government reports and simulations use the existing owner-bound government session and fixed server-authorized domain, jurisdiction and planning purpose. The simulator does not accept an alternate country or an arbitrary record filter. Quality/configuration routes reject client selectors. Life tasks accept no alternate subject, and read only event labels and dates for the authenticated citizen; they do not grant relatives or institutions new access to a person. A future real system would require lawful guardian/estate authority, workflow review and access controls before notifications or post-death account access.

## Synthetic inputs versus observed workspace

- Regional planning and briefs are based on the original fictional 2017–2026 district aggregates and scenario projections to 2031, not real local population or health statistics.
- Simulator existing/proposed counts and costs are hypothetical user inputs with explicitly bounded integer validation. XCR is a fictional unit; no conversion, market rate, fiscal recommendation or spending is inferred.
- Quality observations come from the current owner-only workspace. Regional mapping is not verified, so quality is not assigned to a location using a free-text address. Potential duplicates are *duplicate-like* criteria only, pending names can be legitimate, missing proof and old corrections are review signals; existing unique constraints do not measure all rejected duplicate attempts.
- The original birth/death records remain authoritative. Invalid or contradictory triggering records withhold task derivation and request human review; revocation/correction changes the next view. Date targets are not actual vaccine schedules, compulsory school ages or pension eligibility.
- The second fictional country demonstrates different configuration parameters but has no data, user accounts or live forecasts; selecting or viewing it cannot change your active country or authorize cross-country access. The default data and models are retained exactly.

## Verification

Use `npm run build`, `npm run validate`, and `npm test`. New component suites cover the simulator and all 210 scoped briefs, life-event derivation/correction and policy thresholds, immutable country scope and legacy institution parity, and real SQLite trust-quality suppression across multiple synthetic owners. The integrated Worker tests cover role/domain/jurisdiction/country denial, simulator arithmetic, cross-owner access, current quality scope, citizen-only tasks and revocation. Browser scenarios exercise the connected interfaces on desktop and mobile. See actual run outcomes in [GitHub Actions](https://github.com/NarendraKadam1801/Avirat-Platform/actions). Tests are not national-scale load, real legal compliance, clinical effectiveness or security certification.
