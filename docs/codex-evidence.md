# Codex evidence pack — Avirat

## Project and scope

The project vision, requirements and iterative feedback were supplied by Narendra Kadam. Codex-assisted implementation evolved from NationOS and Civeloop into Avirat, a synthetic-data prototype of document-free digital public infrastructure. The goal is to replace redundant document collection with purpose-limited, structured records from authoritative institutions. It is not a claim that this idea is the first of its kind, or that the prototype is ready for government production.

The source history contains fourteen historical development snapshots from 29 December 2026, followed by the packaged release on 31 December. Private hosting identifiers were removed in a sanitized copy, and the snapshots were imported into GitHub with original source hashes and timestamps recorded in the commit messages. Their tree contents were verified against the sanitized source before advancing the main branch. GitHub import timestamps are not the original development dates.

## Eight lifecycle stages

| Stage | Problem addressed and Codex-assisted work | Human decision, evidence and result |
|---|---|---|
| 1. Understand | Identify duplicated paperwork, unreliable cross-institution verification and fragmented life-event data. | Owner clarified that Avirat must be a structured, document-free lifecycle system, not a scanned-document wallet. [Lifecycle requirements](lifecycle.md). |
| 2. Plan | Design a citizen and institution flow; define authority, identity, corrections, data access boundaries, and database migrations. | Owner requested newborn registration before naming, parent activation, 16-digit IDs, minimal-card data, role-scoped disclosures and no unnecessary fields. [Lifecycle design](lifecycle.md), [disclosure policy](../worker/disclosure-notes.md), [migrations](../drizzle/). |
| 3. Build | Implement Worker API, D1 schema, responsive portals, domain-specific record screens, enrollment, authentication and QR generation. Iterate based on owner review. | Owner rejected the boxed A logo and redundant verified badges; approved the standalone continuity symbol and requested actual sector-level fields and grade selection. [UI and API](../worker/), [README](../README.md), [history](https://github.com/NarendraKadam1801/Avirat-Platform/commits/main/). |
| 4. Test | Run disposable database-backed API checks, permission and input validation, concurrency, QR decoding, render-model and failure-injection tests. | 125 regression API requests + 893 assurance requests, 36 UI scenarios; expected rejected calls and deliberate failures are not unexpected errors. [Test log](test-results.txt), [suite](../scripts/). |
| 5. Review | Investigate failures and examine security boundaries. Correct old workspace seed/type mismatch, malformed input handling, idempotency and stale updates; review public source for private identifiers. | Local simulation is not national-scale load testing. Authentication, legal eligibility, external integrations and production safety remain separate gates. [Reliability](reliability.md), [assurance report](assurance-report.md), [security boundaries](../SECURITY.md). |
| 6. Document | Explain architecture, data model, developer workflow, testing, limitations and project history. | Owner required a functional government-oriented design that is understandable and reproducible. [README](../README.md), [AGENTS.md](../AGENTS.md), this evidence pack. |
| 7. Ship | Package portable Node.js runnable prototype, import historical source snapshots to owner-controlled GitHub, and verify the main branch. | Published verified private repository on 31 December; owner subsequently made the renamed repository public. [Repository](https://github.com/NarendraKadam1801/Avirat-Platform), [verified initial CI run](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52904226222). |
| 8. Automate | Add repeatable build scripts, schema migration loading, artifact checks, QR verification, API assertions, coverage scenarios and automatic GitHub CI on push/PR. | GitHub Actions build, validation and tests passed on the imported release. [CI definition](../.github/workflows/ci.yml), [Actions runs](https://github.com/NarendraKadam1801/Avirat-Platform/actions). |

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
- **Remote CI:** [GitHub Actions run 52904226222](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52904226222) completed with success.

Limitations: real-device visual/accessibility testing, independent security review, legal and privacy assurance, regional deployment and production-scale tests are not complete. The supplied runtime is a local-only synthetic demonstration with in-memory data.

## Reproduce

```bash
git clone https://github.com/NarendraKadam1801/Avirat-Platform.git avirat
cd avirat
git log --oneline
npm run build
npm run validate
npm test
npm run dev
```

Open http://127.0.0.1:5173 and select the demo citizen or institution. No real data, credentials, SMS or external API access is necessary. The runnable source archive is the contest release. The hosted private prototype is not needed for judging.

Official contest requirements: https://www.geeksforgeeks.org/build-with-codex-access-code

## Impact and reviewer demonstration iteration (31 December 2026)

**Owner request:** strengthen the first-prize case by improving the live demonstration, measuring paperwork and processing impacts, and increasing evidence of Codex usage. The owner also explicitly approved public repository visibility and renamed it to Avirat-Platform.

**Approach and discipline:** Reused the existing deterministic Worker/SQLite harness rather than introducing additional frameworks. Defined a hypothetical five-visit comparator before calculating impact; verified actual scoped claims via the API. Chose measured local request latency and did not fabricate a real-world time-saving estimate. The local automation browser could not reach the local server, so the user-facing walkthrough is honestly described as a live, reproducible script rather than fabricated footage. The underlying model version or effort level was not surfaced; documented task-specific prompt, decisions, commands and observed outputs instead of claiming an unverified model switch.

**Artifacts:** [Judge walkthrough](judge-demo.md), [impact method](impact-methodology.md), [actual output](demo-impact-results.json), [benchmark source](../scripts/demo-impact.mjs). The new benchmark verifies 100 scoped lookups and the newborn-to-school sequence; tested twice with p50/p95 latency of 1.69/5.54 ms and 1.16/2.91 ms locally. Both passed. The benchmark is now included in GitHub CI. All existing tests and artifact validation also passed on the repeat run. Latency is environment-dependent; the modeled manual-entry reduction is 66.7% and is not field research.

**Reproduction:** npm run build; npm run validate; npm test; npm run demo:impact. The new proof is actual execution output and versioned code, not a generated score or hypothetical successful test.

## Independent browser and local boundary iteration (31 December 2026)

**Prompt and objective:** owner requested freedom to improve the project against the first-prize rubric. Focus on actual browser proof, safer synthetic demonstration, accessible navigation, and verified results rather than more speculative features.

**Confirmed defect and correction:** inspection of the local preview server revealed its request URL was constructed from the incoming Origin / forwarding header. That creates an incorrect trust boundary and risks accepting a cross-origin POST in a synthetic server. The preview now binds only to loopback, validates Host and the request target, ignores forwarding headers, denies mismatched Origin and caps buffered request bodies at 18,000 bytes. Nothing was changed to expose the local synthetic server publicly.

**Observed results:** all eight real HTTP checks passed (valid request, untrusted Host, origin mismatch, spoofed forwarding headers, legitimate demo login, fixed-length and chunked over-limit bodies, forbidden public-interface bind). Existing 1,018 API requests, QR checks, 36 render-model checks and the reproducible impact benchmark passed after the changes. Source: [HTTP harness tests](../scripts/test-local-http.mjs).

**Accessibility:** preserved keyboard focus over re-renders, added a named workspace navigation landmark and aria-current, error announcements, stronger keyboard focus contrast and global reduced-motion preference. No claim of complete accessibility compliance.

**Browser proof:** separate [desktop/mobile Chromium test](../tests/browser/judge.spec.mjs) and [CI workflow](../.github/workflows/browser.yml) added to capture actual rendered synthetic screens and recorded browser video. The tests verify selected fields and permission behavior. Refer to the actual CI run status; test source alone is not evidence of a passing run.

**Model and effort evidence:** Codex CLI 0.172.0-alpha.2 was available and reported signed-in status. Two explicit read-only ephemeral reviews were attempted: high reasoning effort for a security review, low reasoning effort for a narrow editorial review. Both stopped at initialization with `Read-only file system (os error 30)` before a model response; an approved retry of the high review encountered the same initialization error. No underlying model selection or actual completed inference was observed for these attempts. The resulting fixes and tests were performed through the working Codex-assisted workflow above. This is a documented failed tool attempt, not a fabricated model-switch result. Exact historical model IDs remain unavailable.

### Browser CI iteration 1

[First real-browser run](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52907083723) launched Chromium on desktop and mobile, successfully entered the citizen portal, then failed both tests because a selector matched both the sidebar "All records" and "View all" button. The actual error was a Playwright strict-mode violation. Kept the assertions and scoped test locators to the named navigation landmark; adjusted click handling to retain focus while a busy action is in progress. The 36 render-model checks passed again. The revised real-browser run must be checked before claiming it passes.

### Browser CI iteration 2 and two completed review passes

[Second browser run](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52907276144) progressed through sector navigation and the Grade 10 filter, but failed because the test expected 92/100 (the Grade 12 Mathematics fixture) rather than the actual Grade 10 Mathematics mark of 94/100. Corrected the fixture assertion without weakening the grade check; added a negative Grade 12 assertion and validation of the real admission API response, not just the rendered labels. The unchanged core validation run succeeded.

Two independent read-only reviews were completed with deliberately distinct configured reasoning efforts: high for security and low for editorial review. See [recorded review trace and fixes](review-trace.md). Security review prompted enforcement of literal loopback bind addresses and ninth HTTP test; local all nine passed. Editorial review prompted clearer standalone demo steps and directions to actual CI artifacts. Model identifiers were not exposed, so they are not invented.

### Browser CI iteration 3 and visual review

The corrected [browser run](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52907533837) passed 2/2 tests, desktop and mobile Chromium, with actual screenshots and recordings uploaded. [Core validation](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52907533839) also passed after the ninth HTTP check. The [artifact](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52907533837/artifacts/18306054119) was opened and the captured screenshots examined. Visual review identified low contrast on the dark-mode main heading, corrected with explicit theme foreground tokens; added a real browser computed-color assertion. The existing local render-model tests passed. Further CI must confirm the updated color check.

The originality case is grounded in existing solutions rather than claiming a first-ever system: [positioning and interoperability](positioning.md) compares actual stated roles of MOSIP, DigiLocker, X-Road and OpenCRVS, with a proposed bounded pilot and concrete metrics.

### Final browser proof and competition video

- [Validated source commit](https://github.com/NarendraKadam1801/Avirat-Platform/commit/9d466f09ba6a8f832e20d062d82a70069ef00654): core build, validation, all regression and assurance tests, impact walkthrough and nine live HTTP boundary checks passed ([core run](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52908043005)).
- [Desktop and mobile Chromium](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52908043036): two real browser scenarios passed, including the new dark-mode heading color assertion. The final dark-mode screenshot was visually inspected; the heading is now legible.
- [Original CI screenshot, video and HTML report artifact](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52908043036/artifacts/18305298864) (GitHub artifact retention applies).
- [48-second judge walkthrough video](media/Avirat-Judge-Demo.mp4) is an edited silent still-frame presentation built from the actual passing CI screenshots, with explanatory captions. The unedited automated screen recordings are in the CI artifact. It is not a live deployment or simulated footage masquerading as a browser run.

The final presentation was rendered from the passing screenshots and decoded successfully. The video is silent by design. It is additional visual evidence, not a replacement for the runnable repository.


## Portable runnable release iteration (31 December 2026)

**Owner request:** improve the remaining competition evidence and make judging frictionless. The original local launcher depended on Bash, which could block a Windows judge. The build and demo launcher now use Node's native filesystem and process APIs, while preserving the original Bash entry point as a compatibility wrapper. The bundler sorts inputs deterministically.

**Observed local result:** existing 1,018 API requests, 36 render scenarios, QR verification, 100 scoped lookups and nine HTTP checks passed again on Linux (Node 24.24.0). A new test performed two builds and compared SHA-256 digests of all nine output files; all matched. This confirms repeated builds on the tested environment, not cross-OS binary equality.

**Automation:** [CI](../.github/workflows/ci.yml) now requests Linux, Windows and macOS validation and, conditional on successful validation, packages only committed source with a SHA-256 checksum and source commit. It extracts that ZIP into a fresh directory and actually starts the application through the HTTP tests and impact walkthrough before uploading. Cross-platform and packaged-release outcomes must be checked in the actual run, not inferred from workflow source.

**Judge navigation:** [official criteria evidence index](judging-index.md). This is evidence mapping, not a self-awarded score. The historical model ID gap remains and is disclosed above.

**First portability run:** [Linux and macOS tests passed, Windows failed](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52908753293) in the QR test's LF-only string boundary. Build and artifact validation on Windows had passed. Diagnosed the CRLF checkout variance, made the QR extraction explicitly support both line endings, asserted the boundary must exist and tested both LF and CRLF representations; preserved the original QR assertions. Added Git attributes to retain consistent text line endings without modifying binary assets. Local QR and repeated-build checks passed. The next CI run must establish Windows and packaging success.

## Government planning, connected intelligence and runtime policy-preview iteration (31 December 2026)

**Owner direction:** extend Avirat beyond individual records to a distinct Government official workspace with meaningful fictional history, explainable forecasts, school capacity policy scenarios, a grounded briefing, life-event reviews, data-quality checks and configurable country policy.

**Implementation decisions and boundaries:** kept the citizen and institution sessions separate; Government appointments enforce server-side jurisdiction, domain, purpose and owner scope. Added 2017–2026 fictional district aggregate fixtures, holdout-evaluated trends, enrollment cohort capacity, robust health service-volume signals, suppressed low cells and a separate national-only current-workspace aggregate. No existing records are assigned to geography from free-text addresses or used to train the fictional model. The five connected tools use the same scoped report and authoritative event sources. The runtime policy editor accepts bounded fictional draft settings, compares fixed-example outputs immediately, and never persists or activates live policy. A separate fictional country demonstrates configuration only. See [government planning design](government-planning.md), [connected tools](intelligence-lifecycle.md) and [current screenshots/recordings](media/README.md).

**Codex workflow and evidence:** independent workstreams covered the pure statistical planning/report module, browser experience, decision-support tools, trust-quality and configuration boundaries; changes were integrated with strict expected-head protection, then checked using automated API and browser workflows. No exact underlying historical model IDs or token settings are invented. The intelligence brief is deterministic code copying published metrics and human-investigation prompts, not an LLM or autonomous policymaker.

**Observed results:** source [af6f61f](https://github.com/NarendraKadam1801/Avirat-Platform/commit/af6f61f2cf0a3ddcf8e4f0cb91586d14133ac057) completed [core validation](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52939216326) on Linux, Windows and macOS with release packaging and [browser CI](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52939216239) with 10/10 desktop/mobile Chromium tests. Logs include the 125 + 893 existing lifecycle/assurance requests, 36 render-model tests, 50 government and 51 connected-intelligence API requests, 210 scoped planning reports, 210 scoped briefs, simulator arithmetic and suppression, citizen-only tasks, quality boundaries, immutable configuration and runtime preview validation. Nine live HTTP checks, reproducible build and the 100-lookup benchmark remain passing. Counts are test requests/scenarios, not proof of real-world efficiency or independent certification. The [release ZIP/checksum](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52939216326/artifacts/18319816685) and [browser evidence artifact](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52939216239/artifacts/18318008596) are tied to this tested source; public repository media and source ZIP remain alternative no-login entry points.

**What remains unverified:** physical-device/accessibility compliance, independent penetration/privacy testing, regionally accurate lawful data, real population forecasts, government service integrations, real policy or financial authorization, procurement, and production-scale usage. The prototype is synthetic decision support only.
