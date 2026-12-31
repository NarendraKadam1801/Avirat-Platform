# Avirat | Judge demonstration

Run the current application on Node.js 24 and open the local preview:

```bash
npm run dev
```

Open http://127.0.0.1:5173. The following three-minute path covers the lifecycle, organization authorization and government decision-support. Spend extra time on the optional detailed checks if the judges ask.

## 0:00–0:40 — One citizen, one lifecycle

From landing, choose **Access citizen portal → Enter demo citizen**. Show the 16-digit number and QR on the identity card; explain that the QR contains an identifier, not authorization. Open Education and select a grade to see subject-level results. Open **Life tasks** for suggested record-review actions derived from the authenticated fictional citizen's authoritative event history. These are not notifications or legal decisions.

## 0:40–1:05 — Institution scope, not universal disclosure

Sign out → **Organization → Education institution → Enter demonstration → Citizen lookup**. Enter fictional ID **1000000000000008**. Choose **Admission prerequisite check** and target Bachelor's. Open permitted information. Point out that the school receives relevant age/academic context but not unrelated financial, health or guardian information. A stable ID is not permission.

## 1:05–2:20 — Government reports, grounded brief and simulation

Sign out → **Government → National planning official → Enter government demonstration**. Select Education, national scope and forecast year 2027, then **View planning report**.

- Historical fictional birth cohort: 3,732 births in 2022 → 3,483 modelled first-entry pupils in 2027.
- Illustrative capacity: 117 classrooms at 30 pupils/room, 140 teacher posts at 25 pupils/post and 59 school-site equivalents at 60 pupils/site.
- Show the **Automatic intelligence brief**, historical series and low/high sensitivity bounds. These are scenario estimates and holdout context, not calibrated confidence intervals or real census data.

Under **Education capacity simulator**, enter hypothetical numbers:

| Field | Demonstration input |
|---|---:|
| Existing schools / classrooms / teachers | 25 / 100 / 100 |
| Proposed schools / classrooms / teachers | 3 / 20 / 25 |
| School / classroom / teacher unit cost (fictional XCR) | 250000 / 50000 / 10000 |
| Optional budget (XCR) | 1500000 |

Choose **Run simulation**. The proposed-resource arithmetic totals 2,000,000 XCR, exceeding the fictional budget by 500,000 XCR. Compare the remaining gaps and sensitivity rows. These inputs are entered scenarios, not recorded infrastructure, market rates or a funding approval. School-site equivalents are not a requirement to construct new schools; classrooms and teachers are separate inputs.

## 2:20–3:00 — Trust, country preview, and what is not automated

- In the national appointment, open **Trust quality**. A small demo workspace may have no publishable metrics because the minimum contributor count is 10. This is intentional; absence is not zero or confirmation of accuracy. No individual rows are exposed.
- Open **Country configuration → Country policy sandbox**. Modify one bounded review threshold or choose a fictional locale/currency preview and inspect example before/after effects. Discard the draft. It is a runtime preview only: there is no policy activation, conversion of money, new authority or change to the underlying records.
- Explain that the second fictional country is configuration-only. The active policy is immutable during the preview and regional 2017–2026 aggregate history is not live government data.

## Optional: deeper verification in a second terminal

```bash
npm run build
npm run demo:impact
```

The script invokes the actual Worker and disposable database. It registers a historical synthetic birth before naming, activates the guardian, registers the chosen name, issues enrollment and a subject result (Mathematics 92/100), verifies citizen visibility, rejects the duplicate result and out-of-domain health write, and measures 100 scoped lookups.

In an explicitly hypothetical five-visit age/identity check, manual identity values change from 15 to 5 (66.7% fewer) and required proof copies from five to zero for this specific task. Local Worker/SQLite timings are measured; these are not government processing times, national savings or field research.

```bash
npm run validate
npm test
node scripts/test-local-http.mjs
```

The tests exercise role/domain/owner boundaries, 210 report combinations and 210 grounded briefs, education cost/low-count behavior, citizen-only tasks, immutable country config, preview validation, trust-quality suppression and existing lifecycle regression. Actual desktop/mobile browser tests run through the same entry points.

## Verified source and artifacts

- [Public source ZIP](https://github.com/NarendraKadam1801/Avirat-Platform/archive/refs/heads/main.zip) and [actual gallery](media/README.md) are no-login entry points.
- [Core CI](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52939216326) passed on Linux, Windows and macOS, including fresh extraction and release checksum verification.
- [Browser CI](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52939216239) passed **10/10** desktop/mobile Chromium tests from [tested source af6f61f](https://github.com/NarendraKadam1801/Avirat-Platform/commit/af6f61f2cf0a3ddcf8e4f0cb91586d14133ac057).
- [Runnable release and checksum](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52939216326/artifacts/18319816685) and [browser screenshots/recordings/report](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52939216239/artifacts/18318008596) require GitHub sign-in and are subject to retention.
- [Offline evidence explorer](judge-offline.html) and [48-second video](media/Avirat-Judge-Demo.mp4) document the earlier lifecycle scenario, not a live government forecast. Download the HTML and open locally.

[Government planning method](government-planning.md) · [Connected workflows](intelligence-lifecycle.md) · [Impact method](impact-methodology.md) · [Impact results JSON](demo-impact-results.json) · [Eight-stage Codex evidence](codex-evidence.md) · [Official rules](https://www.geeksforgeeks.org/build-with-codex-access-code)

No actual government institution, clinical decision, policy rollout, real spending or national-scale performance is verified. The demonstration uses fictional history and explicitly labeled, role-scoped current synthetic workspace statistics.
