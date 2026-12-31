# Avirat | 3-minute judge demonstration

## 0:00–0:25 — Problem, one person, one lifetime

Imagine a citizen starting school, visiting a hospital, applying for driving privileges and requesting social assistance. Each office often independently collects identity information and documents. Avirat explores a different workflow: an institution records its own authoritative events once; other institutions receive only the information needed for their mandate. No universal password, no unrestricted database search, and no real data in this demonstration.

## 0:25–0:55 — Show the product

Before starting the timed walkthrough, clone the repository and verify Node.js is version 24 or later. From the repository root:
```bash
node --version
npm run build
npm run dev
```
Open http://127.0.0.1:5173. Enter **Citizen sign in → Enter demo citizen**. Show the 16-digit identity number and QR. Open Records → Education; select a grade and show individual subject marks. Open Health or Civil to show detailed records, not just scanned PDFs.

## 0:55–1:35 — Demonstrate actual authorization

Sign out → Organization → Choose an institution role: Education institution → Enter demonstration → Citizen lookup. Copy the fictional citizen number from the card if necessary; test **1000000000000008**. Choose purpose Admission prerequisite check and target Bachelor’s; click Open permitted information. Point out that the school receives age and allowed academic context, but not date of birth, health, finances or guardian contact. Explain that a unique ID identifies a record; it does not grant access.

## 1:35–2:20 — Demonstrate a complete lifecycle, with real assertions

In a second terminal (repo root):
```bash
npm run demo:impact
```

The script actually invokes the Worker and disposable database. It registers a historical synthetic birth without a name, activates the guardian, registers the chosen name once, issues an enrollment and a subject result (Mathematics 92/100), verifies citizen visibility, and rejects the duplicate result and out-of-domain health write. It also executes 100 scoped lookups across five institution roles and reports local latency percentiles.

**Judge takeaway:** this is a runnable application with real request/response checks, not a UX-only concept.

## 2:20–2:45 — Impact with explicit assumptions

A hypothetical paper-assisted identity and age check collects three values (identity number, legal name and date of birth), plus one proof copy, for each of five visits. The tested Avirat lookup accepts one identity number and returns only the scoped claims. Comparing these specific workflows gives 15 → 5 manually entered values (66.7% fewer) and five → zero proof copies for the identity and age check. The machine-measured local Worker p50 and p95 are output by the benchmark. These are not observed nationwide savings or real administrative processing times.

## 2:45–3:00 — Trust and what comes next

Show GitHub Actions completed successfully; explain the 1,018 existing functional/assurance requests, 36 render-model scenarios, QR checks and new 100-request impact benchmark. State the limits clearly: synthetic, local database, purpose-test policies are illustrative, not a production national identity service. A real pilot needs interoperability, independent security/privacy review, jurisdiction-specific law, inclusive access and load testing. The open engineering evidence is the reason a judge can reproduce the claims.

## Reproduce the presentation

- [Impact results JSON](demo-impact-results.json)
- [Codex evidence pack](codex-evidence.md)
- [Assurance report](assurance-report.md)
- [CI](https://github.com/NarendraKadam1801/Avirat-Platform/actions)
- [Official GFG rules](https://www.geeksforgeeks.org/build-with-codex-access-code)

This walkthrough is scripted for a live run. A separate GitHub-hosted browser workflow executes the same application on desktop and mobile Chromium and publishes screenshots and video artifacts; see [Actions](https://github.com/NarendraKadam1801/Avirat-Platform/actions) for actual results. A judge can open the locally running app in their own browser.

### Verified browser and offline evidence

On [source commit efbefa7](https://github.com/NarendraKadam1801/Avirat-Platform/commit/efbefa756b256e884ce55d9ed17778cbe4b25721), [core validation](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52913081829) passed on Linux, Windows and macOS, including packaging and fresh extraction. The [real browser workflow](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52913081838) passed all four scenarios: the full application and offline evidence explorer on desktop and mobile Chromium.

- [Download the runnable release and checksum](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52913081829/artifacts/18308950796)
- [Download the latest browser screenshots, recordings and report](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52913081838/artifacts/18309045714)
- [Browse the actual screenshot gallery and unedited recordings](media/README.md)
- [Watch the 48-second captioned walkthrough](media/Avirat-Judge-Demo.mp4), edited from earlier actual passing screenshots
- [Download the offline evidence explorer](judge-offline.html) (GitHub raw-file download; open locally)

GitHub Actions artifacts may require sign-in and are subject to retention. The offline file is evidence replay and a modeled comparison, not a live authorization service.
