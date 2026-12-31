# Codex evidence pack — Avirat

## Project and decision record

The project vision and requirements were supplied by Narendra Kadam. Codex-assisted implementation evolved from NationOS and Civeloop into Avirat, a synthetic-data prototype. The repository preserves the actual fourteen historical source snapshots from 29 December 2026, with private hosting metadata removed; commit hashes changed during sanitization. This evidence is retrospective and does not claim a specific model version or transcript not recorded in the repository.

## Build stages and evidence

| Stage | Work and decisions | Verifiable artifacts |
|---|---|---|
| Understand and plan | Citizen lifetime information, institutional authorities, no paper-document duplication; newborn naming separated from registration; one logical identity with scoped records. | Lifecycle design and early source commits |
| Implement | Worker API, relational migrations, citizen, institution and administrative portals, domain-specific workflows. | worker/, drizzle/, history |
| Iterate | Rename and redesign Avirat brand; domain navigation, detailed records, premium card, dark/light mode, removal of redundant badges. | worker/client.js, page.html, style.css, logo.svg |
| Diagnose and repair | Hosted demo seed referenced expanded institution types not present in older workspaces; migration and robust seeding. Add idempotency, 16-digit number/checksum and QR validation. | Migrations 0003–0006, docs/reliability.md and history |
| Verify | Functional API, synthetic isolation, concurrency, failure injection, schema and render-model tests; QR payload decode. | scripts/test*.mjs, docs/assurance-report.md, docs/test-results.txt |
| Package | Portable runnable release, repository-agent guidance, security boundaries, build/test commands and CI. | README.md, AGENTS.md, SECURITY.md, .github/workflows/ci.yml |

## Reproduce evidence

```bash
git log --oneline
npm run build
npm run validate
npm test
npm run dev
```

The local demo is the runnable release. The hosted owner-only prototype is not shared publicly in the repository. The test log describes actual local runs, not independent security certification. Detailed model names and per-stage historical prompts were not captured as part of the source repository; do not invent them. 
