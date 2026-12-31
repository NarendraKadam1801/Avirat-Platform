# Avirat repository guidance

- Scope: synthetic citizen lifecycle demonstration. Never use real citizen data.
- Prefer small, auditable changes; preserve separation of citizen, organizational and administrative authority.
- Treat the 16-digit ID and QR payload as identifiers, never authentication credentials.
- Keep the browser UI and Worker API consistent. Validate inputs and permissions server-side; preserve existing migration ordering and tenant isolation.
- Keep local development bound to loopback; never expose synthetic authentication headers as production trust.
- Before finishing a change, run `npm run build`, `npm run validate` and `npm test`. Report exact observed results and limitations.
- Do not commit secrets, live hosting project identifiers, real identity records, private links, or generated databases.
- Keep documentation accurate, especially test coverage and government-readiness limitations.
