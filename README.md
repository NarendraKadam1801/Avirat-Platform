# Avirat

**One identity. A lifetime of trusted records.**

A functional digital public infrastructure prototype built with Codex for GeeksforGeeks' Build with Codex challenge. Avirat (अविरत) means continuous: authorized institutions record life events once, and citizens access the resulting structured records through one stable identity.

> **Fictional data only.** Avirat is a working research prototype, not an official identity system or a production government service.

## See Avirat in action

**[48-second walkthrough](docs/media/Avirat-Judge-Demo.mp4)** · **[Screenshot gallery and unedited browser recordings](docs/media/README.md)** · **[Offline interactive evidence explorer](docs/judge-offline.html)**

![Avirat landing page, captured during a passing desktop browser test](docs/media/screenshots/desktop-01-landing.jpg)

| Digital identity card (dark mode) | Grade-wise academic records |
| --- | --- |
| ![Actual digital identity card screenshot](docs/media/screenshots/desktop-04-identity-dark.jpg) | ![Actual grade selector and subject result screenshot](docs/media/screenshots/desktop-03-grade-results.jpg) |

All previews are actual synthetic-data browser captures. The captioned MP4 is an edited walkthrough of earlier passing screenshots; the gallery includes the unedited browser recordings and original capture provenance.

## Why this matters

A child is born without a name. Years later, that citizen applies to school, receives medical care or proves eligibility for a public service. Each institution may demand the same identity details again. Avirat explores a different model: capture an event at its authoritative source, preserve its history, and disclose only what a requesting institution needs for its authorized purpose.

Unlike a document wallet alone, Avirat focuses on structured, domain-specific lifecycle records and permission-bound workflows. It complements existing identity and data exchange systems instead of claiming to replace them. [Positioning and interoperability](docs/positioning.md).

## Try it in under three minutes

**No installation:** Download [the offline judge HTML](docs/judge-offline.html) using GitHub's raw-file download button. Open the file in your browser. It replays recorded lifecycle assertions and lets you adjust the explicitly hypothetical identity-entry comparison, with no network dependencies. [See the actual offline explorer screenshot](docs/media/screenshots/desktop-offline-judge.jpg). This is evidence, not a live authorization system.

**Full application:** [Run the actual prototype](#run-locally-judge-friendly). You can use the [tested release ZIP](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52913081829/artifacts/18308950796) or clone the source. The local demo needs Node.js 24 and npm, no external accounts or runtime npm packages.

## What works today

| Lifecycle and record workflows | Privacy and engineering |
| --- | --- |
| Newborn identity before naming, guardian activation, one-time naming, twins and duplicate checks | 16-digit citizen/organization numbers with check digits; QR contains only the identifier |
| Citizen dashboard with detailed education, health, civil, employment, finance, property and other records across 18 institutional domains | Purpose-limited and role-scoped institution lookup; school sees age and relevant academic information rather than unrelated sensitive details |
| Grade- and subject-wise academic results, eligibility, nominee declarations and correction requests | Institution approval, input validation, traceable record corrections, revocation, integrity receipts and audit activity |
| Citizen, institution and administration portals; responsive navigation, light and dark themes | Local concurrency, failure recovery, browser automation, reproducible builds and cross-platform packaging |

## Run locally (judge-friendly)

Install **Node.js 24** (which includes npm). Choose either:

- [Download the current source ZIP](https://github.com/NarendraKadam1801/Avirat-Platform/archive/refs/heads/main.zip) and extract it.
- Clone the repository (Git is only required for this option):

```bash
git clone https://github.com/NarendraKadam1801/Avirat-Platform.git avirat
cd avirat
```

In a terminal at the extracted or cloned project's root:

```bash
npm run dev
```

The dev command builds and starts the synthetic, loopback-only application. Open **http://127.0.0.1:5173**. Stop with Ctrl+C; restarting resets the disposable SQLite data. Do not expose this server publicly or enter real information.

### Demonstrate the lifecycle

1. Choose **Access citizen portal → Enter demo citizen**. View the identity card and QR; open **All records → Education** and select a grade.
2. Sign out. Choose **Organization → Education institution → Enter demonstration**.
3. Open **Citizen lookup**, enter the fictional ID `1000000000000008`, choose **Admission prerequisite check** and target **Bachelor's**. Inspect the scoped information.
4. Explore birth registration and institutional record workflows with invented values. See the complete [three-minute judge walkthrough](docs/judge-demo.md).

## Government planning (synthetic demonstration)

Open **Government planning portal** and choose a fictional district collector, state education official or national planner. The separate owner-bound government session permits only approved aggregate domains and jurisdictions. Ten years of fictional district history support 2027–2031 enrollment/capacity (school-site equivalents, classrooms and teachers), population, health service-volume review, economy, welfare and asset-registration scenarios. Charts, numeric tables, assumptions, small-cell suppression and holdout uncertainty are displayed. No automatic diagnoses, emergency activation, taxes, benefits or individual decisions occur.

A separately labeled current-workspace count is available only to the national planning scope, with small counts suppressed and larger counts given in ten-wide bands. There is no verified regional mapping of existing registry records, and those records are not used in the synthetic forecast. Existing citizen fixtures are preserved.

[Government planning design, sample coverage and tests](docs/government-planning.md) · [Current automated runs](https://github.com/NarendraKadam1801/Avirat-Platform/actions)

## Connected intelligence and life-event workflows

The Government portal now connects its scoped aggregate reports to a grounded **intelligence brief**, a hypothetical **education capacity simulator**, an actual owner-scoped **trust/data-quality review**, and a versioned fictional **country-policy configuration with a runtime sandbox preview**. Citizen accounts have read-only **life tasks** derived from their own verified authoritative birth/death events and configured review dates. No real spending, automatic approvals, real notifications, diagnosis, asset transfer or broad personal disclosure occurs. National demo planners can preview bounded fictional policy settings immediately, without rebuilding, but drafts are not saved or applied to active rules. The original registry and synthetic regional model remain separate.

[Explore the five connected workflows and their safety boundaries](docs/intelligence-lifecycle.md).

## Demonstrable impact

| Measure | Hypothetical paper-assisted baseline | Tested Avirat lookup |
| --- | ---: | ---: |
| Identity values entered across five visits | 15 | 5 |
| Identity proof copies for that task | 5 | 0 |

**66.7% fewer manually entered identity values** in this declared five-visit scenario. This is count-based arithmetic, not observed government or nationwide savings. The benchmark also executed **100 scoped lookup requests**, measured local Worker/SQLite request latency, and verified an unnamed birth, activation, naming, school enrollment/result, duplicate rejection (409) and an unauthorized health write rejection (403).

```bash
npm run build
npm run demo:impact
```

[Comparison methodology](docs/impact-methodology.md) · [Recorded benchmark JSON](docs/demo-impact-results.json)

## Verified engineering evidence

The most recent completed validation of the gallery-bearing source, commit [`efbefa7`](https://github.com/NarendraKadam1801/Avirat-Platform/commit/efbefa756b256e884ce55d9ed17778cbe4b25721), produced:

| Automated evidence | Verified result |
| --- | --- |
| Core regression and assurance | 125 + 893 = 1,018 API/HTTP-equivalent requests, including expected failure cases |
| Render-model tests and QR decoding | 36 render scenarios; QR payload decoding passed |
| Actual Chromium browser tests | 4/4 passed: full app and offline explorer on desktop and mobile |
| Local HTTP boundary and build tests | 9 live HTTP checks; reproducible build passed |
| Cross-platform validation and packaging | Linux, Windows and macOS passed; extracted archive builds and runs; SHA-256 checksum supplied |

**[Core CI run](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52913081829)** · **[Browser CI run](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52913081838)** · **[Runnable release and checksum](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52913081829/artifacts/18308950796)** · **[Browser screenshots, recordings and HTML report](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52913081838/artifacts/18309045714)**

CI evidence is tied to the tested source commit; artifacts may require GitHub sign-in and expire under its retention policy. Repository media and [current source ZIP](https://github.com/NarendraKadam1801/Avirat-Platform/archive/refs/heads/main.zip) remain alternative entry points. [All GitHub Actions runs](https://github.com/NarendraKadam1801/Avirat-Platform/actions).

Reproduce the checks locally:

```bash
npm run build
npm run validate
npm test
node scripts/test-local-http.mjs
node scripts/test-reproducible-build.mjs
```

The [core CI workflow](.github/workflows/ci.yml) also tests the release archive. [Browser workflow](.github/workflows/browser.yml) installs pinned test-only Playwright and records evidence. [Assurance report](docs/assurance-report.md) documents the regression scope. These are synthetic tests, not certification or national-scale load measurements.

## Architecture

```text
Citizen / institution / administrator browser
                   |
             HTTP + session
                   v
      JavaScript Worker API
       validation / role / scope
                   |
      D1-compatible SQLite schema
      transactions / audit history
```

Seven ordered database migrations are included. The hosted prototype uses its hosting platform's authenticated owner boundary; the portable local harness deliberately simulates that boundary and must remain local.

| Source | Purpose |
| --- | --- |
| [worker](worker/) | API, UI, styles and QR |
| [drizzle](drizzle/) | SQL schema migrations |
| [scripts](scripts/) | Build, local server, validation and tests |
| [docs](docs/) | Lifecycle design, assurance and evidence |
| [AGENTS.md](AGENTS.md) | Repository-specific coding guidance |

## Hackathon judging evidence

The [judging index](docs/judging-index.md) maps observable work and evidence to the five weighted criteria in the [official Build with Codex challenge rules](https://www.geeksforgeeks.org/build-with-codex-access-code). It is not a self-awarded score.

- [Eight-stage Codex evidence pack](docs/codex-evidence.md)
- [Review trace and model/effort evidence](docs/review-trace.md), including explicit gaps in historical model identification
- [Lifecycle design](docs/lifecycle.md)

## Safety and limitations

A stable ID is not authorization; QR carries an identifier only. Do not enroll real citizens or collect raw genetic data. Receipts are content digests, not independent digital signatures.

Real government integrations, SMS/email delivery, legal entitlement decisions, real asset transfers, independent security/privacy audits, jurisdiction-specific policy, inclusive access and population-scale operational validation are **not implemented or certified**. [Security and data boundaries](SECURITY.md) and [path to a responsible pilot](docs/positioning.md) describe the remaining work.

Third-party QR code notices and license are retained in [worker/vendor/qrcode](worker/vendor/qrcode/NOTICE.md). No new open-source license is granted for the rest of this project in this submission.
