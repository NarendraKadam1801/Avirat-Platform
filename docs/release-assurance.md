# Release assurance: browser and local trust boundary

- Local demo startup rejects external binding, invalid Host and request target; cross-origin requests are denied rather than allowing the supplied Origin to define the expected origin.
- Body buffering is bounded before passing to the Worker. Both fixed-length and chunked oversize requests return 413. Request and header timeouts are limited; a local-only synthetic owner is inserted server-side.
- The earlier local preview's Origin and forwarding-header handling was an actual source issue discovered during review. Nine live HTTP checks now pass, including rejecting a nonliteral loopback hostname.
- UI navigation preserves focus when the content is re-rendered, identifies the selected section for assistive technology, distinguishes error announcements, and respects reduced-motion preferences.
- The prior full API suite and render-model suite passed again, as did the 100-request impact benchmark and fictional birth-to-school journey.
- A separate real-browser CI workflow captures screenshots and video of synthetic records. Only a completed successful Actions run establishes its result.

## Reproduce

```bash
npm run build
npm run validate
npm test
npm run demo:impact
node scripts/test-local-http.mjs
# Optional test-only dependencies, separate from application runtime:
npm install --no-save --package-lock=false @playwright/test@1.66.0
npx playwright install chromium
npx playwright test
```

Local browser automation was unavailable before; this suite runs in the GitHub-hosted environment on an isolated local server. The two initial runs exposed incorrect test locators/fixture expectations, which were corrected. Consult the current observed workflow outcome. Neither browser emulation nor automated checks are equivalent to physical-device testing, a screen-reader audit, independent penetration testing, production load validation, or a legal audit. All data used by the browser suite is fictional. The product remains a prototype.
