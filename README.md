# Avirat

**One identity. A lifetime of trusted records. Better-informed public planning.**

Avirat (अविरत, continuous) is a runnable digital public infrastructure prototype built with Codex for the GeeksforGeeks Build with Codex challenge. It connects authoritative life-event records, purpose-limited institutional services and aggregate government planning in one coherent experience.

> **Fictional data only.** This is a research and decision-support demonstration, not an official identity system, government policy engine or production service.

## See Avirat in action

**[Screenshot gallery and unedited recordings](docs/media/README.md)** · **[Full judge walkthrough](docs/judge-demo.md)** · **[Download source ZIP](https://github.com/NarendraKadam1801/Avirat-Platform/archive/refs/heads/main.zip)**

| Government planning dashboard | Country policy sandbox |
| --- | --- |
| ![Authentic passing browser capture: government planning](docs/media/screenshots/government-planning.jpg) | ![Authentic passing browser capture: country policy sandbox](docs/media/screenshots/government-policy-sandbox.jpg) |

Earlier citizen portal captures:

| Digital identity card (dark mode) | Grade-wise academic records |
| --- | --- |
| ![Actual digital identity screenshot](docs/media/screenshots/desktop-04-identity-dark.jpg) | ![Actual subject-result screenshot](docs/media/screenshots/desktop-03-grade-results.jpg) |

[48-second captioned lifecycle walkthrough](docs/media/Avirat-Judge-Demo.mp4) · [Offline interactive lifecycle evidence](docs/judge-offline.html)

The dashboard and sandbox images are cropped authentic captures from passing CI browser tests. The gallery retains provenance, other captures and unedited recordings. [Earlier landing-page screenshot](docs/media/screenshots/desktop-01-landing.jpg). The earlier MP4 and offline evidence explorer demonstrate the lifecycle and modeled paperwork comparison; the live application includes the newer government planning tools.

## Why Avirat?

A child is registered before a name is chosen. Years later, the citizen applies to school, receives medical care or needs to establish service eligibility. Repeated collection and verification of the same information creates friction. Avirat explores an alternate workflow: record an event at its authoritative source, preserve its history, and disclose only information required for an authorized purpose.

Unlike a document wallet alone, it focuses on structured records, lifecycle actions and connected aggregate planning. It complements existing identity and exchange infrastructure rather than claiming to replace them. [Positioning and interoperability](docs/positioning.md).

## Three connected experiences

| Citizen | Institution | Government official |
| --- | --- | --- |
| Stable 16-digit identity and QR, structured education/health/civil/other records, corrections, nominee declarations, eligible service views and suggested life-event reviews | Purpose-limited citizen lookup, domain-specific birth, enrollment and other authoritative record issuance; approval, audit and revocation | Distinct planning appointment with district/state/national scope, historical aggregate trends, forecast ranges, capacity analysis and grounded investigation prompts |
| Own records only | Mandate-limited information | Aggregate reports only; no citizen lookup |

Eighteen institutional domains, newborn registration before naming, parent/guardian activation, duplicate handling, an administration portal, responsive navigation and light/dark themes are implemented. The QR encodes only the identifier. It is not proof of identity or an authorization token.

## Five connected intelligence and lifecycle capabilities

| Capability | What a judge can actually try |
| --- | --- |
| **Policy simulator** | Enter hypothetical existing/proposed first-entry school sites, classrooms, teachers and costs. Compare central/high capacity gaps and a fictional XCR budget. No building approval or spending. |
| **Intelligence brief** | Read a deterministic, report-grounded summary of published trends, uncertainty, methods and human investigation prompts. No external LLM or invented metrics. |
| **Life-event reviews** | Open citizen Life tasks for suggested birth/death-triggered record reviews. Correction or revocation changes the derived view; no notifications or automatic legal decisions. |
| **Trust and data quality** | Inspect authorized national, current-workspace aggregate review signals. Low counts and potentially revealing sibling cells are withheld. No names or fraud determination. |
| **Country configuration + runtime sandbox** | Inspect immutable versioned fictional policy, then edit and preview bounded locale, currency and review settings on fixed examples without rebuilding. The draft is ephemeral: it cannot activate live policy, change records, appointments, entitlement or permissions. Meridia is configuration-only. |

[Connected workflows and API boundaries](docs/intelligence-lifecycle.md) · [Government planning design and assumptions](docs/government-planning.md)

## Run locally (judge-friendly)

Install **Node.js 24** (includes npm). Choose either:

- [Download the public source ZIP](https://github.com/NarendraKadam1801/Avirat-Platform/archive/refs/heads/main.zip), extract it, and open a terminal in the project root.
- Clone (Git optional if using the ZIP):

```bash
git clone https://github.com/NarendraKadam1801/Avirat-Platform.git avirat
cd avirat
```

Run:

```bash
npm run dev
```

Open **http://127.0.0.1:5173**. No runtime npm packages, cloud accounts, external APIs or Bash are needed. The demo builds and starts a disposable, in-memory SQLite workspace. Stop with Ctrl+C; restarting resets synthetic records. Never expose this loopback-only preview publicly or enter real information.

### Three-minute judge path

1. **Citizen:** Access citizen portal → Enter demo citizen. Open the card, Education grade/subject results and **Life tasks**.
2. **Institution:** Sign out → Organization → Education institution → Enter demonstration. Open **Citizen lookup**, enter fictional ID `1000000000000008`, select **Admission prerequisite check** and **Bachelor's**. Inspect the permitted data rather than unrelated health or financial fields.
3. **Government:** Sign out → Government → National planning official → Enter government demonstration. Choose Education, national jurisdiction and forecast year 2027; View planning report. Review the intelligence brief and simulator. Set hypothetical existing and proposed resources, XCR unit costs and budget, then Run simulation.
4. **Policy and trust:** Open **Trust quality** to see current-workspace suppression. Open **Country configuration → Country policy sandbox**; preview changed fictional thresholds and discard the draft. Active policy is unchanged.

The [full walkthrough](docs/judge-demo.md) includes concrete inputs and how to reproduce the measurements.

**No installation?** Open the [offline evidence explorer](docs/judge-offline.html) using GitHub's raw-file download button. The standalone HTML replays the earlier lifecycle checks and a hypothetical identity-entry comparison without a network connection. Use the local application for current government functionality.

## What the government model actually measures

| Historical source | Scoped analysis |
| --- | --- |
| Four fictional districts, two states and one nation; annual 2017–2026 aggregate history, plus twelve monthly 2026 health encounters | Forecast years 2027–2031; school-entry workload and capacity, population, health service-volume review, economy, welfare and asset-registration workload |
| Birth cohort aligned to five-year-later first entry; holdout validation and illustrative ratios | Fictional national example: 3,732 births in 2022 → 3,483 estimated first-entry pupils in 2027; 117 classrooms, 140 teacher posts, 59 school-site equivalents |
| Explainable linear trends and robust service-volume threshold | Sensitivity bounds are not calibrated confidence intervals, and health flags request qualified investigation, not diagnosis or an emergency declaration |
| A separate current-workspace national aggregate query | Counts below 10 distinct contributors are withheld; displayed counts use 10-wide bands. Existing records lack verified regional mapping and are not fed into the fictional forecasts. |

The example is neither an official demand estimate nor a recommendation to build 59 new schools. Existing capacity, local standards, migration and other grades require independent review. A registry cannot replace population enumeration.

## Demonstrable impact

| Five-visit age/identity scenario | Hypothetical paper-assisted baseline | Tested scoped lookup |
| --- | ---: | ---: |
| Identity values entered | 15 | 5 |
| Identity proof copies for that task | 5 | 0 |

**66.7% fewer manually entered identity values** in this explicit modeled scenario, not field-measured nationwide savings. The benchmark exercised 100 scoped requests, measured local Worker/SQLite latency, and verified newborn registration before naming, activation, school result and expected rejection of duplicate/unauthorized writes.

```bash
npm run build
npm run demo:impact
```

[Impact methodology](docs/impact-methodology.md) · [Actual benchmark JSON](docs/demo-impact-results.json)

## Verified engineering evidence

Source commit [`af6f61f`](https://github.com/NarendraKadam1801/Avirat-Platform/commit/af6f61f2cf0a3ddcf8e4f0cb91586d14133ac057) passed:

| Automated evidence | Verified result |
| --- | --- |
| Core lifecycle | 125 regression + 893 assurance API/HTTP-equivalent requests, including expected failure cases; 36 render-model scenarios; QR decoding passed |
| Government and intelligence | 50 planning API + 51 connected-intelligence API requests; 210 deterministic planning report combinations; 210 scoped briefing combinations; simulator, life-event, quality/configuration and runtime-preview suites |
| Actual UI | 10/10 desktop/mobile Chromium browser tests (full lifecycle, offline evidence, government planning, connected tools and country sandbox) |
| Local safety and release | 9 live HTTP checks; reproducible build; Linux, Windows and macOS core validation; source archive checksum and fresh extraction tested |

**[Core CI](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52939216326)** · **[Browser CI](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52939216239)** · **[Runnable release and checksum](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52939216326/artifacts/18319816685)** · **[Actual browser evidence artifact](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52939216239/artifacts/18318008596)**

GitHub artifact download links require authenticated access and expire under retention. The source ZIP and repository media links above provide no-login alternatives. The evidence is tied to the tested source commit, not a promise about every future commit. [All Actions runs](https://github.com/NarendraKadam1801/Avirat-Platform/actions).

Reproduce:

```bash
npm run build
npm run validate
npm test
node scripts/test-local-http.mjs
node scripts/test-reproducible-build.mjs
```

[CI workflow](.github/workflows/ci.yml) · [Browser workflow](.github/workflows/browser.yml) · [Assurance report](docs/assurance-report.md)

## Architecture

```text
Citizen / institution / administration / government browser
                       |
                 HTTP + session
                       v
         JavaScript Worker API + server validation
     subject / institution role / planning appointment + purpose
              |                          |
      D1-compatible SQLite        Fictional regional model
   structured events + audit      reports / brief / simulation
              |                          |
    current workspace aggregates       read-only policy preview
```

The hosted prototype uses its platform's authenticated owner boundary; the portable local harness simulates it. No external LLM, notification provider or real government integration is used.

[Worker and UI](worker/) · [SQL migrations](drizzle/) · [Build and tests](scripts/) · [Documentation](docs/) · [Coding-agent guidance](AGENTS.md)

## Hackathon evaluation

[Judging evidence index](docs/judging-index.md) maps the five criteria in the [official Build with Codex rules](https://www.geeksforgeeks.org/build-with-codex-access-code) to observable source and results. It is not a self-awarded score.

[Eight-stage Codex evidence](docs/codex-evidence.md) · [Review trace and model/effort limitations](docs/review-trace.md) · [Lifecycle design](docs/lifecycle.md)

## Safety and remaining work

Use invented data only. Identity numbers are not authorization, and receipts are content digests, not independent digital signatures. No real assets, taxes, benefits, legal entitlements, clinical judgments, emergency actions, procurement, policy activation, or notification delivery occur. Population-scale operations, independent privacy/security testing and jurisdiction-specific legal assurance remain unverified. [Security and data boundaries](SECURITY.md).

Third-party QR code notices and license remain in [worker/vendor/qrcode](worker/vendor/qrcode/NOTICE.md). No new open-source license is granted for the rest of this submission.
