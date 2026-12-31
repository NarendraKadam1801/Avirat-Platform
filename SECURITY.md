# Security and data boundaries

This is a synthetic-data research prototype. It is not certified for government, financial, health or legal use, and is not intended for unrestricted public hosting.

- Use only invented information in development and demonstrations.
- Keep the test harness on loopback. It inserts a synthetic identity header.
- Do not treat an ID or a QR code as proof of identity or permission.
- Authenticate institutions, enforce narrowly scoped policy, validate server-side and retain a reviewable correction history.
- Never add real secrets, government credentials, raw DNA or other identifying production data to this repository.
- Review docs/assurance-report.md for confirmed coverage and remaining security gates.

If a vulnerability is discovered, notify the repository owner privately instead of publishing an exploit or sensitive information. No real-world service is authorized for testing by this repository.

## Government planning prototype

Demo appointments create distinct owner-bound government sessions; this is not staff-identity verification. Scope, domain and aggregate-planning purpose are enforced server-side. No individual, household, financial balance or patient lookup is exposed. Only national-scope current workspace counts are computed; counts under ten distinct contributors are suppressed, and disclosed counts are 10-wide bands. Fictional regional aggregates and forecasts remain separate. Complementary suppression reduces trivial subtraction; none of these safeguards constitutes a formal differential-privacy or production authorization guarantee. Do not use for real policy, emergency operations, legal entitlements or medical decisions. See [planning scope and limitations](docs/government-planning.md).
