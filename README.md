# Civeloop (formerly NationOS) — private synthetic-data reference prototype

A deployed proof of concept for document-free citizen lifecycle records. It implements a public-facing landing page within a private Site, citizen and institution sign-in, newborn registration with one-time activation, organization approval/suspension, domain-scoped verification and structured record updates, versioned supersession, correction requests, and audit activity, expanded domain records, service requests, record integrity receipts and safe revocation. All data used in the public demo must be fictional.

## Run

- `npm run build` builds the single Cloudflare Worker ESM bundle and D1 schema migrations.
- `npm run validate` checks the built artifact exports a fetch handler.
- `npm test` exercises the Worker against in-memory SQLite through a D1-like adapter. It is not a production D1 integration test.
- `npm run dev` runs a local-only synthetic identity and in-memory database QA harness. Never use it in production.

The hosted Site depends on the platform's authenticated owner boundary, and the application separates synthetic in-app roles within that workspace. The browser demo entry points are intentional test controls, never production identity onboarding. Parent email/mobile are captured as fictional fields; no outbound delivery occurs. The actual deployment must use independently audited identity proofing and institutional trust onboarding; secure delivery and recovery; privacy and regulatory approval; audited crypto and keys; formal data retention and correction policies; hardened infrastructure; adversarial security tests and sovereign operational assurance before live enrollment.

## Source structure

- `worker/index.js`: HTTP API, authorization, validation, password hashing/session management and D1 operations.
- `worker/page.html`, `worker/style.css`, `worker/client.js`: responsive presentation and role-specific flows.
- `drizzle/0000_initial.sql`: schema migration.
- `scripts/test.mjs`: functional and permission test suite.
- `scripts/dev.mjs`: local-only QA server with synthetic authentication.
- `scripts/build.sh`: packages the deployable Worker and migrations.

Architecture reference: NationOS Global Mission-Critical Architecture and Canonical Data Model, version 0.1. The hosted application is not certified, secure for real citizen data, or a government system.

## Release 0.2 — Civeloop

The demo includes 18 institutional domains, expanded structured fields (including education grade/subject/term and marks, civil events, income, assets, pension, restricted health attestation and optional genetic-screening status/reference without raw DNA), guardian invitation issuance, hashed one-use activation codes and expiry/reissue, human-reviewed service requests, per-record SHA-256 content receipts, versioning/revocation, and aggregate operational metrics. SHA-256 receipts detect mismatches against stored digests but do not protect against an administrator who changes both content and digest; they are not independent signatures. Eligibility rules are illustrative; no rights are automatically granted. All outbound email and SMS remain simulated. Real data and raw genetic profiles are out of scope.
