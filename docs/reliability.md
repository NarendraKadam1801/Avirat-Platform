# Avirat reliability and scale readiness

## Incident record: existing demo installations
Observed: hosted citizen sign-in and records GET returned HTTP 500 after the richer demonstration data was released. The deployment succeeded, fresh local tests passed, and the hosted D1 schema existed, but the existing tenant contained only the 12 original issuer organizations. Expanded fixtures referred to 18. Foreign-key validation therefore rejected the atomic batch. This is a backward-compatibility defect, not a user authentication error.

Repair:
- Provision missing synthetic issuer rows before inserting expanded synthetic records in the same transaction; preserve existing rows and corrections.
- Bulk fixture inserts are bounded to 100 SQL bind variables per statement and fewer than 50 statements per batch. Use stable fixture IDs and payloads so migration retries do not duplicate data.
- If optional enrichment fails, allow the existing citizen session and records to remain accessible, and report a partial demo state rather than hiding the whole workspace.
- Regression tests reconstruct the old 12-domain tenant, perform the upgrade, verify all 18 domains and confirm that fresh accounts still work. Tests emulate provider statement and parameter limits. Verify hosted telemetry and real browser user flows before declaring resolution.

## Current transactional invariants
- Person ID and birth event reference are unique within the sovereign tenant; birth event, registration account, invitation, initial record and audit update commit together or none do.
- Concurrent duplicate birth notifications produce a single registration. Reissue of a one-time invite invalidates the prior code.
- Initial naming is a one-time unique database write.
- Each new authoritative record, integrity receipt, issuer and replay key commit together. Record retry keys are based on normalized content or a typed academic event identity. An identical employment submission returns the existing record; a duplicate enrollment or subject attempt is rejected and must be corrected through the versioned path.
- One successor per corrected record prevents concurrent edits from branching silently; failed transactions roll back without partial history. Account and issuer scope checked server-side. Bound, purpose-limited queries avoid universal data access.
- The owner-private demonstration uses fictional records. Its D1 database and test harness are not sized or certified for national operations. Measured local API checks are functional and concurrency-invariant tests, not a throughput claim.

## Sovereign scale design and capacity
Do not build a worldwide database of identifiable citizens. Each participating jurisdiction owns its own encrypted, independently governed installation. One logical national identity index can coexist with normalized, partitioned domain services, open interfaces and independently scoped keys. Enforce policy at every service boundary. A country must be able to export data and replace the operator.

Set availability, recovery and throughput requirements per service and per country. Example only: a country with 100 million people and 10 state-facing interactions/person/day averages about 11,575 requests/second. A 20× peak would be ~231,500 requests/second. No claim that this prototype handles either number. An illustrative billion simultaneous clicks spread over one minute would mean 16.7 million requests/second; this needs demand shaping, caching approved public data, geographic partitioning and horizontally scalable isolation rather than a monolithic synchronous insert endpoint.

Use:
- Regional edge gateways, verified workload and institution identities, per-service and institution quotas, admission control/backpressure and bounded queues; reject overload predictably, do not drop acknowledged writes.
- A sharded authoritative identity index and local domain write partitions; multi-zone replication, quorum writes where required, clear consistency models; transactions or sagas with compensating actions for legal multi-domain workflows.
- Stable client idempotency keys plus unique business-event constraints; transactional outbox, signed institution attestations, durable message broker, bounded retries with jitter, dead-letter review, deduplication and reconciliation.
- Read models only from authoritative data with explicit source/effective times. Do not cache personalized sensitive responses across users. Allow safe read-only alternative mode and essential offline/manual service delivery during outage.
- Schema registry, backward-compatible migrations (expand/backfill/contract), migration canary across legacy tenant versions, synthetic production smoke tests, feature flags and reversible release process, audited access and no secrets or personal payloads in logs.
- Database query budgets, connection pools, query profiling and pagination. Batch sizes bounded by measured platform constraints. Use direct indexed key lookups, partition-specific joins and restricted aggregates rather than scanning entire national records.
- Per-service health checks, metrics and traces, service-level budgets for latency/error rate, saturation, replication lag and queue age. Runbooks with scoped alerts and failover/recovery decision ownership; isolation and service degradation prevent cascading outages.

## Test ladder before a government pilot
1. Functional, property-based and negative authorization tests; lifecycle events across birth to estate, date/age/relationship exceptions, disability or digital exclusion, correction and appeals.
2. Database integration tests against the real chosen provider, including upgrade from every supported schema, retry after partial failure, 100+ concurrent identical and conflicting requests, cancellation and replay, timeout after commit and exactly-once business outcome.
3. Load tests in authorized synthetic staging: fixed request mix at 1×/2×/5× expected peak, ramp, flash crowd, sustained soak (including memory, storage, and queues), throttling and fair handling. Capture throughput, p50/p95/p99 latency, errors, saturation and cost. No unapproved production load tests.
4. Controlled failure injection: process crash before/after commit, queue redelivery, lost network, slow and unavailable dependencies, zone or region loss, replica lag, credential rotation, expired certificates, backup restore, reprocessing under revised statutes. Validate actual data invariants and restore times.
5. Independent penetration testing and risk assessment, threat and privacy assessment, accessibility review, legal country-specific policy review, pilot evaluation and documented operational responsibility. Security certification or a guarantee of zero failures is not implied.

## Commercial product gate
Sell/support a jurisdiction-owned modular service orchestration and canonical event schema that works with existing national identity and interoperability platforms. Start with a hospital-to-civil-registration or education prerequisite pilot with measured error rates, paperwork reduction, time saved, interoperability, accessibility and security evidence. Avoid proposing a single worldwide store of medical, financial or genetic information.
