# Originality, interoperability and pathway to a pilot

Avirat is not the first digital ID, digital wallet, civil registry, or once-only data exchange. Its proposed contribution is a **citizen lifecycle workflow layer** that combines structured institutional event records, stable identity, purpose-limited claims, verifiable change history and a citizen-facing experience. The competition prototype demonstrates those workflows in one application with fictional data.

| Existing foundation | What it does, as documented by its owner | Avirat's proposed complement |
|---|---|---|
| [MOSIP](https://www.mosip.io/) | Open standards-oriented foundation for governments implementing national digital identity. | Consume an existing identity assertion rather than require residents to obtain a new national ID. |
| [DigiLocker](https://www.digilocker.gov.in/web/about/about-digilocker) | Access and exchange authentic digital documents from issuing organizations. | Store or reference structured life-event claims, grade-level results and correction state so an institution need not ask for a whole document merely to verify one fact. |
| [X-Road](https://x-road.global/x-road-technology-overview) and its [once-only approach](https://x-road.global/once-only-principle) | Secure standardized distributed data exchange across organizations. | Build role-specific lifecycle service workflows and citizen review interfaces over data-exchange infrastructure, rather than replace it. |
| [OpenCRVS](https://www.opencrvs.org/product/faqs) | Configurable civil registration and vital statistics platform that can integrate with health and identity systems. | Treat civil registration as an authoritative input to the wider citizen service journey, not recreate an existing registry when one is available. |

The table compares their stated emphases, not a comprehensive feature audit or a claim existing systems cannot implement comparable workflows. Avirat has no verified official integration today.

## Specific, demonstrable differentiation

The prototype runs an end-to-end birth-before-naming flow, guardian activation, one-time name recording, school enrollment and subject result, role-limited lookup and refusal of unauthorized or duplicate writes. The judge can reproduce these actual checks without uploading personal records. [Impact methodology](impact-methodology.md) compares a declared five-visit workflow rather than asserting an unsupported real-world financial saving.

## Commercial / government deployment hypothesis

A government, university or public service agency could pilot a single non-sensitive eligibility workflow rather than replace all systems at once. A country-specific deployment would map authoritative identifiers, schemas, lawful claims and policy versions; integrate via existing secure data exchange; retain departmental responsibility for the resulting records; provide assisted service for people without a phone, digital literacy, connectivity, documents or fixed contact details. Fine-grained authorization, legal basis, appeal/correction and privacy review should precede any real-data trial.

Success would be measured by manual re-entry per visit, repeat proof requests, completion rate, waiting/processing time, false rejection and accessibility, with an appropriate baseline and independent evaluation. If measured benefit is small or exclusion increases, change the workflow or stop the pilot. Secure system integration, availability, operational support and legal approval are commercial prerequisites, not a claim of procurement readiness.

A proprietary business model or licensing terms would require a later owner decision; publication of the code for review is not an independent certification or permission to process real citizens' information.
