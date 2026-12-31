# Avirat assurance report — 29 December 2026

## Scope and result
Testing executes the built Worker against a disposable SQLite database using a D1-compatible test adapter, never real citizen information or production load. All seven existing migrations were applied from scratch; a legacy 12-institution workspace was also upgraded. No network workload was sent to the live production database.

| Suite | Result |
|---|---|
| Existing lifecycle regression suite | 125 API requests passed |
| Expanded assurance suite | 893 HTTP-equivalent requests passed |
| Domain/organization render scenarios | 36 passed |
| QR payload decoding | 16-digit, legacy and 128-bit identifiers passed |
| Database integrity and foreign-key checks | Passed |
| Worker artifact validation | Passed |
| Actual browser and mobile-device visual QA | Incomplete: managed preview opened, browser automation timed out |

The request count is a count of executed endpoint calls, not an exhaustive count of independent security properties. The 893 requests include expected 4xx and one deliberate 500 injection. These counts are reproducible via `npm run build && npm test`.

## Tested cases
- Authentication: unauthenticated access, cross-tenant session isolation, expired and revoked sessions, password update races, forced password change, concurrent login rate limits, approval/suspension; malformed JSON, media type, oversized body and cross-origin submissions.
- All 18 institution types: scoped claims, age versus DOB, foreign domain issuance rejection, access purpose checks, forbidden fields, missing mandatory fields, invalid field types, dates, numeric range and length boundaries. Successfully issued and verified records for all 17 non-hospital record domains; hospital birth exercised separately.
- Newborn: historical and unnamed birth, twins, missing multiple-birth order, invalid leap day, malformed names, unknown parent reference, activation expiry and reissue, repeat activation, duplicate registrations, one-time naming, checksum and collision handling.
- Education: enrollment prerequisites, subject/grade records, age and chronology, impossible marks, duplicate enrollment and concurrent subject writes.
- Service eligibility, correction, health and property: age checks, forbidden raw genetic data, version history, scoped proof verification, service decisions, stale or duplicate requests, nominee share oversubscription, prior transferred ownership, property summaries and withdrawal. Prototype does not grant legal rights or inherit assets.
- Load and concurrency (local simulation): 100 unique simultaneous births, 25 submissions of one birth (exactly one creation), 65 scoped lookups (60 allowed, five limited), 50 concurrent record reads, simultaneous activation, service creation and decisions, registration and password updates. Timing is environment-dependent, not a production capacity benchmark.
- Failure injection: mid-transaction proof insert failure rolls back the entire record; retry succeeds; tampered payload fails the stored integrity receipt; seeded workspace recovers after enrichment fault. Database integrity and foreign keys checked.
- UI render model: public/authorization pages, every citizen sector and institution overview/lookup, identity card and QR, dark/light themes, sidebar, grade filtering, phone input and HTML escaping. A real-device interaction test and screen-reader audit remain required.

## Fixes in this release
1. Malformed non-string identifiers/names and oversized/malformed request bodies rejected before they reach database operations.
2. Atomic login attempt update prevents concurrent attempts from slipping past throttling.
3. Conditional password rotation and session creation prevent concurrent credential overwrites and stale successful login; forced password change protects all private data endpoints.
4. Activation/reissue checks prevent post-activation reissue and duplicate successful activation audit entries.
5. Duplicate institution/service requests and nominee conflicts return controlled conflict responses, not internal errors. Nominee declarations require current (not transferred) ownership.
6. Conditional audit entries and affected-row checks ensure stale concurrent correction, service outcome, revocation and withdrawal actions cannot report two successes.
7. Local preview database transactions execute without yielding mid-transaction.

## Remaining test gates for actual government use
- Independent penetration test and privacy assessment; deployment-layer trusted-header verification, key management, strong authentication, formal digital signatures and physical credential security.
- Full browser matrix (Android/iOS, desktop), keyboard/screen reader, low-bandwidth/offline and multilingual/accessibility testing; physical QR scan and print quality.
- Staging tests with actual D1/provider quotas, realistic datasets, distributed load at target national volumes, latency percentiles, fault injection at infrastructure level, multi-region failover and restore drills.
- Country-specific legal eligibility, taxation, inheritance, credential proofing, lawful corrections, emergency access and institutional onboarding; real government integration, notifications and disaster plans. Many of these capabilities are not implemented.
- Operational readiness and exit criteria defined with a pilot partner. Passing this suite is not proof of 100% security or government-production certification.

## Commands
```bash
npm run build
npm run validate
npm test
```
