# Read-only AI review trace — 31 December 2026

Two narrowly scoped independent reviews were actually completed after first local validation and the browser test implementation. Both were configured to inherit the current agent model; the actual underlying model identifier was not exposed to the reviewers. The reasoning-effort settings below are the settings selected for these reviews, not estimated inference-time values. No raw chain-of-thought or sensitive credentials are included.

| Review | Assigned effort | Scope | Why this setting |
|---|---|---|---|
| Security and behavior | High | Local preview HTTP trust boundary, source request handling, browser authorization assertions | Cross-boundary review requires careful inspection of interacting controls and negative cases. |
| Submission editorial | Low | README, impact methodology, judge walkthrough and evidence | A small, bounded clarity review does not require the same effort as security reasoning. |

## Observed review outputs and responses

**High-effort reviewer:** Read the local dev server, HTTP tests, browser tests and relevant Worker source. Found no new critical defect in the inspected controls, but noted that allowing the literal hostname localhost as a bind target lets OS name resolution decide the address. Also recommended stronger checks for excluded health/finance and grade data. The reviewer did not execute browser tests or report a model ID.

**Action taken:** allow only literal 127.0.0.1 and ::1 binds, add a ninth real HTTP negative test for the rejected hostname, and expand the browser assertions to inspect the actual education lookup response as well as rendered fields. Reject wrong-domain records and sensitive fields. Local nine-check suite passed. Browser assurance depends on completed CI.

**Low-effort reviewer:** Inspected the four public submission documents. Found the impact methodology honestly distinguishes modeled field counts from measured local latencies. Recommended exact passing browser CI artifact links, standalone judge instructions with a Node version prerequisite, and transparent recording of the high/low effort review choices.

**Action taken:** link actual observed CI runs and artifacts after verification; clarify setup and scope of the three-minute walkthrough and record these separate reviews.

## Earlier failed CLI attempts

Separate ephemeral Codex CLI low/high review attempts stopped at initialization due to a read-only filesystem error. No completed inference or observed model ID was claimed. These unsuccessful attempts are retained in the main evidence pack so the submission does not imply unsupported model-specific claims.
