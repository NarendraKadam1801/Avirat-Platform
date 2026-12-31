# Judge's evidence index

Avirat is an independently reviewable, synthetic demonstration of a structured citizen lifecycle. To evaluate the result quickly, begin with the [48-second walkthrough](media/Avirat-Judge-Demo.mp4), browse [the screenshot gallery and recordings](media/README.md), then download and open [the standalone offline evidence explorer](judge-offline.html) (GitHub's raw-file download). It visualizes the recorded lifecycle outcomes and lets you calculate the explicitly hypothetical field-entry comparison without installation. Run [the three-minute scenario](judge-demo.md) for actual live Worker authorization.

The [official GFG challenge rules](https://www.geeksforgeeks.org/build-with-codex-access-code) publish five weighted judging criteria. The links below map implementation work and observable results to them. They are not an awarded score.

| Criterion | Weight | Evidence and what to verify |
|---|---:|---|
| Lifecycle coverage | 30 | [Eight stage evidence pack](codex-evidence.md), [design](lifecycle.md), [actual source history](https://github.com/NarendraKadam1801/Avirat-Platform/commits/main/). Follow decisions from birth before naming through schema, build, tests, review, documentation, release and automation. |
| Codex capability fit | 25 | [Agent repository guidance](../AGENTS.md), [evidence pack](codex-evidence.md), [review trace](review-trace.md). Inspect the actual implementation, specific defects, corrections and deterministic checks. |
| Model and reasoning-effort discipline | 20 | [Distinct high/low-effort review trace](review-trace.md) documents completed reviews and resulting changes. Exact underlying historical model IDs are not recorded; failed CLI attempts are explicitly distinguished from completed reviews. |
| Working result and engineering craft | 15 | [Runnable app](../README.md#run-locally-judge-friendly), [core validation](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52913081829), [desktop/mobile browser evidence](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52913081838), [fresh release workflow](../.github/workflows/ci.yml), [assurance](assurance-report.md). |
| Problem and originality | 10 | [Positioning](positioning.md), [impact methodology](impact-methodology.md), [measured test output](demo-impact-results.json). The defined five-visit comparator models a 66.7% reduction in manual identity field entry, not observed national savings. Avirat is complementary to established digital identity and exchange systems; no first-in-world claim is made. |

## Quick start (Linux, Windows, macOS)

Install Node.js 24, download or clone the repository, open a terminal in the extracted project directory and run:

```text
npm run dev
```

Open http://127.0.0.1:5173. No runtime npm packages, cloud account, real identity, Bash, or external service are required. The preview remains loopback-only and uses disposable synthetic information. Stop with Ctrl+C. Download the [tested runnable release and checksum](https://github.com/NarendraKadam1801/Avirat-Platform/actions/runs/52913081829/artifacts/18308950796) or visit [Actions](https://github.com/NarendraKadam1801/Avirat-Platform/actions) for newer validation runs. Its checksum and commit are included. A source ZIP is also available from GitHub's Code menu.

## What not to infer

This project is not a deployed national service, security certification, actual load test of population-scale usage, or a legal implementation. GitHub makes the prototype source inspectable; no new license is granted. Historical model IDs are not invented. Actual judging depends on the submitted entry, the organizers' assessment and competing entries.
