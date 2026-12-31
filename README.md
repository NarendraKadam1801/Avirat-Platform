# NationOS — private synthetic-data reference prototype

A deployed proof of concept for document-free citizen lifecycle records. It implements a public-facing landing page within a private Site, citizen and institution sign-in, newborn registration with password rotation, organization approval/suspension, domain-scoped verification and structured record updates, versioned supersession, correction requests, and audit activity. All data used in the public demo must be fictional.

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
