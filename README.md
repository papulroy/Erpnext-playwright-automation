# ERPNext Playwright Automation

End-to-end and API test automation for ERPNext, built with Playwright + TypeScript.

Author: Vimal Roy, Senior QA Engineer (Pune)

## What this proves
- ERP workflow testing: Customer → Sales Order → Sales Invoice → payment status
- Page Object Model, robust locators, no hard waits
- Fixtures for page objects, auth, and per-test API token
- API + UI hybrid tests
- GitHub Actions CI, read-only suite

## Run
npm install
npx playwright install chromium
npm run test:readonly
