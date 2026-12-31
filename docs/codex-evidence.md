# Codex evidence pack — Avirat

## Project and scope

The project vision, requirements and iterative feedback were supplied by Narendra Kadam. Codex-assisted implementation evolved from NationOS and Civeloop into Avirat, a synthetic-data prototype of document-free digital public infrastructure. The goal is to replace redundant document collection with purpose-limited, structured records from authoritative institutions. It is not a claim that this idea is the first of its kind, or that the prototype is ready for government production.

The source history contains fourteen historical development snapshots from 29 December 2026, followed by the packaged release on 31 December. Private hosting identifiers were removed in a sanitized copy, and the snapshots were imported into GitHub with original source hashes and timestamps recorded in the commit messages. Their tree contents were verified against the sanitized source before advancing the main branch. GitHub import timestamps are not the original development dates.

## Eight lifecycle stages

| Stage | Problem addressed and Codex-assisted work | Human decision, evidence and result |
|---|---|---|
| 1. Understand | Identify duplicated paperwork, unreliable cross-institution verification and fragmented life-event data. | Owner clarified that Avirat must be a structured, document-free lifecycle system, not a scanned-document wallet. [Lifecycle requirements](lifecycle.md). |
| 2. Plan | Design a citizen and institution flow; define authority, identity, corrections, data access boundaries, and database migrations. | Owner requested newborn registration before naming, parent activation, 16-digit IDs, minimal-card data, role-scoped disclosures and no unnecessary fields. [Lifecycle design](lifecycle.md), [disclosure policy](../worker/disclosure-notes.md), [migrations](../drizzle/). |
| 3. Build | Implement Worker API, D1 schema, responsive portals, domain-specific record screens, enrollment, authentication and QR generation. Iterate based on owner review. | Owner rejected the boxed A logo and redundant verified badges; approved the standalone continuity symbol and requested actual sector-level fields and grade selection. [UI and API](../worker/), [README](../README.md), [history](https://github.com/NarendraKadam1801/avirat-platform/commits/main/). |
| 4. Test | Run disposable database-backed API checks, permission and input validation, concurrency, QR decoding, render-model and failure-injection tests. | 125 regression API requests + 893 assurance requests, 36 UI scenarios; expected rejected calls and deliberate failures are not unexpected errors. [Test log](test-results.txt), [suite](../scripts/). |
| 5. Review | Investigate failures and examine security boundaries. Correct old workspace seed/type mismatch, malformed input handling, idempotency and stale updates; review public source for private identifiers. | Local simulation is not national-scale load testing. Authentication, legal eligibility, external integrations and production safety remain separate gates. [Reliability](reliability.md), [assurance report](assurance-report.md), [security boundaries](../SECURITY.md). |
| 6. Document | Explain architecture, data model, developer workflow, testing, limitations and project history. | Owner required a functional government-oriented design that is understandable and reproducible. [README](../README.md), [AGENTS.md](../AGENTS.md), this evidence pack. |
| 7. Ship | Package portable Node.js runnable prototype, import historical source snapshots to owner-controlled GitHub, and verify the main branch. | Published verified private repository on 31 December; owner's later instruction authorizes public competition release. [Repository](https://github.com/NarendraKadam1801/avirat-platform), [verified initial CI run](https://github.com/NarendraKadam1801/avirat-platform/actions/runs/52904226222). |
| 8. Automate | Add repeatable build scripts, schema migration loading, artifact checks, QR verification, API assertions, coverage scenarios and automatic GitHub CI on push/PR. | GitHub Actions build, validation and tests passed on the imported release. [CI definition](../.github/workflows/ci.yml), [Actions runs](https://github.com/NarendraKadam1801/avirat-platform/actions). |

## Model use and reasoning-effort discipline

The recorded implementation and Git history identify **OpenAI Codex** as the coding agent; the specific underlying model IDs and reasoning-effort settings used at each historical stage were not captured. No model switch, token count, benchmark, or inference-time setting is invented here.

The verifiable usage record is task-based:

| Task class | Codex capability applied | Verification / decision boundary |
|---|---|---|
| Exploratory problem analysis and architecture | Interpret requirements, design workflow and schema, surface edge cases | User defines product intent and approves UX/identity decisions; legal policies are illustrative. |
| Implementation and refactoring | Generate and modify Worker, SQL migrations, browser UI and styles | Check source diffs and schema; no unsupported integration claims. |
| Debugging and security review | Reproduce failures locally, inspect cross-domain access, patch concurrency and state inconsistencies | Verify with tests rather than rely on model assurances; retain important limitations. |
| Documentation and release | Write repository instructions, evidence, operational boundaries; import actual snapshots | Verify source-tree hashes and remote commit; CI run links substantiate results. |
| Deterministic validation | Execute build, Node tests, QR decoder and UI render assertions | Commands and logs provide independent checks of outputs; not model-generated claims. |

If the contest form requires a precise historical model ID or reasoning setting, the entrant should supply a value only if it is visible in their actual Codex session history. "Not recorded" is the accurate value otherwise. The evidence pack is retrospective; it is not a verbatim transcript.

## Engineering evidence

- **1,018 API requests:** 125 standard regressions and 893 expanded requests, including expected 4xx and deliberate injected failures.
- **36 UI render-model scenarios:** domain pages, organization screens, sidebar, theme, grade selection and safety escaping.
- **100 simultaneous distinct births, 25 duplicate birth attempts:** local adapter concurrency and duplicate enforcement exercised.
- **QR:** bitstream checks confirm exact 16-digit, prior and 128-bit identifier encoding. The card reveals only an identifier, not proof of identity.
- **Seven schema migrations:** scratch initialization and migration from older institutional catalog.
- **Remote CI:** [GitHub Actions run 52904226222](https://github.com/NarendraKadam1801/avirat-platform/actions/runs/52904226222) completed with success.

Limitations: real-device visual/accessibility testing, independent security review, legal and privacy assurance, regional deployment and production-scale tests are not complete. The supplied runtime is a local-only synthetic demonstration with in-memory data.

## Reproduce

```bash
git clone https://github.com/NarendraKadam1801/avirat-platform.git avirat
cd avirat
git log --oneline
npm run build
npm run validate
npm test
npm run dev
```

Open http://127.0.0.1:5173 and select the demo citizen or institution. No real data, credentials, SMS or external API access is necessary. The runnable source archive is the contest release. The hosted private prototype is not needed for judging.

Official contest requirements: https://www.geeksforgeeks.org/build-with-codex-access-code
