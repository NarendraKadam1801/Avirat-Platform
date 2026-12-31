# Avirat | One identity, a lifetime of trusted records

**A functional, synthetic-data prototype of document-free digital public infrastructure.**
Built with Codex for GeeksforGeeks' Build with Codex challenge.

Avirat means continuous (अविरत). Its goal is to let authorized institutions record life events once, rather than ask citizens to carry the same documents from office to office. This is a research and demonstration prototype, not an official identity system.

## See Avirat in action

**[Watch the 48-second demo video](docs/media/Avirat-Judge-Demo.mp4)** · **[Browse all screenshots and raw browser recordings](docs/media/README.md)** · **[Download the offline judge explorer](docs/judge-offline.html)**

These are real captures from the passing automated Chromium tests, using fictional records. Desktop and mobile views, the digital identity card, educational results and purpose-limited institutional lookup are shown.

![Avirat landing page from the passing browser test](docs/media/screenshots/desktop-01-landing.jpg)

| Digital identity card | Subject-wise academic results |
| --- | --- |
| ![Dark-mode identity card](docs/media/screenshots/desktop-04-identity-dark.jpg) | ![Grade selector and marks](docs/media/screenshots/desktop-03-grade-results.jpg) |

**[See the offline explorer screenshot](docs/media/screenshots/desktop-offline-judge.jpg)** · [Full browser testing evidence](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52911747106) · [Verified runnable release](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52911747115/artifacts/18308530807).

## Try the evidence without installation

**[Download the self-contained offline judge HTML](docs/judge-offline.html)** (on the GitHub file page, choose the download raw file button, then open the downloaded HTML in a browser). No server, account, or personal data is needed. It replays the recorded lifecycle assertions and lets judges vary the assumptions of the transparent identity-entry comparison. The page has no network dependencies; it is explicitly an evidence viewer, not a substitute for running the live Worker or a legal authorization system.

## The problem

Birth registration, school admissions, eligibility checks and changes to civil records often involve duplicated forms, manual document validation and repeated data entry. Existing digital identity and document wallets solve parts of this problem. Avirat explores how structured lifecycle events, scoped access, traceable corrections and a stable identifier can work together.

## What is implemented

- Citizen and institution portals with light and dark themes, a sector-based dashboard and detailed structured records across 18 institutional domains.
- Newborn registration before naming, synthetic guardian activation and one-time naming, including twins and duplicate checks.
- 16-digit citizen/organization numbers with check digits and a QR representation containing only the number.
- Institution approval, purpose-limited lookups and domain-specific record issuance; educators receive age and relevant academic information, not unrelated sensitive data.
- Grade- and subject-wise results, civil and health events, employment, finance and property records, nominee declarations, eligibility and correction requests.
- Audit activity, record supersession/revocation, integrity receipts, input validation and local concurrency/failure recovery tests.

All demonstration information is fictional. Email/SMS delivery, government integrations, statutory entitlements and real asset transfers are **not** implemented.

## Run locally (judge-friendly)

Requirements: Node.js 24 and npm; Git is optional if you download the source ZIP. The prototype has no runtime npm package dependencies. Optional browser QA uses pinned Playwright in CI. The build and local server use Node.js directly, without requiring Bash. Run in a local terminal:

```bash
git clone https://github.com/NarendraKadam1801/Avirat-Platform.git avirat
cd avirat
npm run build
npm run validate
npm test
npm run dev
```

Open **http://127.0.0.1:5173**. The default local server uses a disposable, in-memory SQLite database and synthetic identity headers. Do not expose it to the public internet or use it for real information. Restarting the server resets the workspace. Stop with Ctrl+C.

### Three-minute demo

1. From the landing page, enter the citizen portal and choose **Enter demo citizen**.
2. View the identity card and QR number, then open records and select Education. Choose a grade and inspect subject-level results.
3. Sign out. Open the organization portal and choose a demo institution. Use the synthetic citizen number, inspect the scoped information and try the relevant record workflow.
4. Explore the hospital birth registration workflow and civil naming; use invented values only. Sign out and try the administration demo to review institution approval.

## Architecture

```text
Citizen / institution / administrator browser
    |  HTTP + session, validation and role checks
    v
Worker API (JavaScript ES modules)
    |  tenant-scoped queries, transactions and audit events
    v
D1-compatible SQLite schema and seven migrations
```

The hosted prototype relies on its hosting platform's authenticated owner boundary. The portable local harness deliberately simulates this boundary and is for demonstration/testing only. The included generic hosting manifest is a template, not a deployment credential.

## Demonstrate and measure impact

Start with the [three-minute judge walkthrough](docs/judge-demo.md). To run the verified lifecycle and impact demonstration without a browser, execute:

```bash
npm run build
npm run demo:impact
```

In a declared simulated identity-and-age workflow across five institutions, manually entered identity values decrease from 15 to 5 (66.7% fewer) and required copies from 5 to 0. The script verifies 100 scoped lookups and measures local request latency; it also creates a synthetic birth, activates and names the citizen, issues school records and rejects duplicate and out-of-domain writes. See [methodology](docs/impact-methodology.md) and [actual results](docs/demo-impact-results.json). These are not measured nationwide savings.

## Browser and local security verification

The [real browser workflow](.github/workflows/browser.yml) runs the public landing page, citizen portal, all-sector navigation, grade selector, identity QR, keyboard focus, dark mode and purpose-limited organization lookup on desktop and mobile Chromium. It records test videos, screenshots and the report as GitHub Actions artifacts; see [Actions](https://github.com/NarendraKadam1801/Avirat-Platform/actions) for observed outcomes. The [local HTTP harness test](scripts/test-local-http.mjs) enforces loopback-only binding, denies untrusted Host and Origin, ignores forwarding headers, and rejects oversized bodies. These checks do not constitute independent security certification.


### Verified browser evidence

[Desktop and mobile Chromium both passed](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52907533837) (2/2 scenarios). [Download the actual screenshot, browser recording and report artifact](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52907533837/artifacts/18306054119), generated by the isolated GitHub runner. [Core validation also passed](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52907533839) on [tested source commit a5f82f4](https://github.com/NarendraKadam1801/Avirat-Platform/commit/a5f82f46d37ce8ecc9b716dd56fb238891951ec5). The artifact may require a GitHub login and expires under GitHub's retention policy; the repository includes repeatable browser tests.

## Repository

| Path | Purpose |
|---|---|
| worker/ | Worker API, UI, styles and QR support |
| drizzle/ | Seven ordered SQL schema migrations |
| scripts/ | Build, development harness, artifact validation and tests |
| docs/ | Lifecycle design, reliability, assurance and Codex evidence |
| .github/workflows/ci.yml | Automated build, validation and regression checks |
| AGENTS.md | Repository-specific guidance for coding agents |

[Positioning and interoperability](docs/positioning.md) compares Avirat with existing public-infrastructure foundations and describes a realistic pilot path.

## Hackathon submission

- [Official Build with Codex challenge rules](https://www.geeksforgeeks.org/build-with-codex-access-code)
- [Eight-stage Codex evidence and model-use record](docs/codex-evidence.md)
- [GitHub Actions validation](https://github.com/NarendraKadam1801/Avirat-Platform/actions)
- Runnable release: clone or [download the current source ZIP](https://github.com/NarendraKadam1801/Avirat-Platform/archive/refs/heads/main.zip), extract it, then follow the local run instructions above. No external service or account is required for the synthetic demo.
- [Judging evidence index](docs/judging-index.md): quick links organized by the five official criteria.
- [Automated release and checksum workflow](.github/workflows/ci.yml): runs validation on Linux, Windows and macOS; when successful it uploads a source ZIP, SHA-256 checksum and source commit and runs the demo from the extracted archive. Check actual run status before relying on the artifact.

## Tests and evidence

Run `npm run build && npm run validate && npm test`. See the [assurance report](docs/assurance-report.md), [fresh test output](docs/test-results.txt) and [Codex evidence pack](docs/codex-evidence.md). Tests run against synthetic data and a local D1-compatible adapter, not production infrastructure.

## Safety and limitations

A stable ID is not authorization. Do not expose personal data in the QR code, enroll real citizens, collect raw genetic data or deploy the local test server publicly. Receipts are content digests, not independent digital signatures. Legal, security, privacy, accessibility and national-scale operational assurance remain prerequisites for real deployment. See [security boundaries](SECURITY.md).

Third-party QR code notices and terms are retained in `worker/vendor/qrcode/`. No new open-source license is granted for the remaining project by this submission.

### Final browser proof and competition video

- [Validated source commit](https://github.com/NarendraKadam1801/Avirat-Platform/commit/9d466f09ba6a8f832e20d062d82a70069ef00654): core build, validation, all regression and assurance tests, impact walkthrough and nine live HTTP boundary checks passed ([core run](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52908043005)).
- [Desktop and mobile Chromium](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52908043036): two real browser scenarios passed, including the new dark-mode heading color assertion. The final dark-mode screenshot was visually inspected; the heading is now legible.
- [Original CI screenshot, video and HTML report artifact](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52908043036/artifacts/18305298864) (GitHub artifact retention applies).
- [48-second judge walkthrough video](docs/media/Avirat-Judge-Demo.mp4) is an edited silent still-frame presentation built from the actual passing CI screenshots, with explanatory captions. The unedited automated screen recordings are in the CI artifact. It is not a live deployment or simulated footage masquerading as a browser run.
