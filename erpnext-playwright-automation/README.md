# ERPNext Playwright Automation

End-to-end and API test automation for [ERPNext](https://erpnext.com) — an open-source ERP — built with **Playwright + TypeScript**.

**Author:** Vimal Roy, Senior QA Engineer (Pune) — manual-testing primary, Playwright automation and AI testing secondary; 7+ years in enterprise ERP/SaaS Financials and purchasing.

## What this project proves

- **ERP workflow testing** — the sales flow (Customer → Sales Order → Sales Invoice → payment status), asserting workflow status and totals, not just clicking screens.
- **Page Object Model** — one class per desk screen, robust locators (`getByRole` / `getByLabel` / `getByPlaceholder`, Frappe desk selectors only where needed), no hard waits.
- **Fixtures & test data** — custom Playwright fixtures inject page objects, a logged-in desk (login setup / logout teardown) and a fresh API token per test; unique-name generator keeps data collision-free.
- **API + UI hybrid** — Frappe REST API checks (`frappe.auth.get_logged_user`, `/api/resource/Customer`, Sales Order fields) alongside UI specs, authenticated per test by the API fixture (REST is stateless — see Fixtures below).
- **CI** — GitHub Actions runs the read-only suite on every push/PR and uploads the HTML report as an artifact.
- **Manual-first thinking** — automation covers stable, high-risk regression paths; exploratory testing stays manual where it finds more (see [test strategy](docs/test-strategy.md)).

## Architecture

```
erpnext-playwright-automation/
├── pages/                  # Page objects
│   ├── LoginPage.ts        # demo auto-login + local form login
│   ├── DeskPage.ts         # Frappe desk shell, Awesomebar global search
│   ├── CustomerPage.ts
│   ├── SalesOrderPage.ts
│   └── SalesInvoicePage.ts
├── fixtures/
│   ├── pages.fixture.ts    # composition root: page objects + auth + API
│   ├── auth.fixture.ts     # login setup / logout teardown
│   ├── api.fixture.ts      # fresh API token + context per test
│   └── test-data.ts        # unique names, READ_ONLY flag
├── tests/
│   ├── smoke.spec.ts       # desk loads, global search, list pages (read-only)
│   ├── api.spec.ts         # Frappe REST API (read-only)
│   ├── negative.spec.ts    # nonsense search, unknown route/resource (read-only)
│   ├── customer.spec.ts    # create customer @crud (skipped when READ_ONLY=1)
│   └── sales-flow.spec.ts  # order → invoice → payment status
├── docs/test-strategy.md
├── .github/workflows/playwright.yml
└── playwright.config.ts
```

## Fixtures

All specs import one composed `test` from `fixtures/pages.fixture.ts` and destructure what they need — no setup boilerplate, no `new CustomerPage(page)` in test bodies.

**Page-object injection** (`pages.fixture.ts`) — objects of each page class (`loginPage`, `deskPage`, `customerPage`, `salesOrderPage`, `salesInvoicePage`) are created inside the fixture, bound to that test's page, and injected. Construction lives in one place; tests just use the objects.

**Auth lifecycle** (`auth.fixture.ts`) — `authenticatedPage` / `loggedInDesk` log in before the test (demo auto-login, or form login when `ERP_USER`/`ERP_PASS` are set) and log out in teardown: `GET /api/method/logout`, then cookies and local/session storage are cleared. Teardown is best-effort — a logout failure is annotated/logged but never fails the test, and the context is discarded afterwards so no session leaks between tests.

**Per-test API token** (`api.fixture.ts`) — REST is stateless: the server keeps no session between calls, so every request must carry its own authentication. The `apiContext` / `apiToken` / `apiHeaders` fixtures therefore create a **fresh authenticated context before each API test method** (test-scoped, deliberately not worker-scoped/shared) and dispose it in teardown. Auth mode by env: `ERP_API_KEY` + `ERP_API_SECRET` → `Authorization: token <key>:<secret>` header; else `ERP_USER` + `ERP_PASS` → `POST /api/method/login` session cookie; else demo auto-login. Result: no token sharing, no order dependence, one test's logout/expiry can't break the next.

## Test strategy (summary)

Risk-based, manual-first: automate the regression paths that protect money and status transitions (order/invoice totals, workflow status, search/navigation, API contracts); keep exploratory charters for new modules, permissions and edge-case validation. Full scope, risks and coverage map: [docs/test-strategy.md](docs/test-strategy.md).

**Shared-demo etiquette:** the live demo is a shared sample company. Tests that create data are tagged `@crud` and skipped when `READ_ONLY=1` (the CI default). Never enter real data on the demo. The full create-order → invoice → payment leg is marked `test.fixme` for the shared demo and is meant to run against a local site where the data is yours — the reason is documented in the spec rather than faked as a pass.

## How to run

Prerequisites: Node.js 20+.

```bash
npm install
npx playwright install chromium

# Read-only suite against the live demo (default BASE_URL)
npm run test:readonly

# Everything (customer creation needs READ_ONLY=0 — use a local site)
READ_ONLY=0 npm test

# Headed / UI mode / report
npm run test:headed
npm run test:ui
npm run report
npm run typecheck
```

### Option A — Live demo (default)

`BASE_URL=https://erpnext-demo.frappe.cloud` — one-click auto-login into a sample company, no sign-up. The login page object uses the demo auto-login endpoint; no credentials needed.

### Option B — Local Docker demo (your own data)

```bash
git clone https://github.com/frappe/frappe_docker
cd frappe_docker
docker compose -f pwd.yml up -d
# wait a few minutes, then open http://localhost:8080
# username: Administrator, password: admin
```

Then:

```bash
BASE_URL=http://localhost:8080 ERP_USER=Administrator ERP_PASS=admin READ_ONLY=0 npm test
```

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `BASE_URL` | `https://erpnext-demo.frappe.cloud` | Site under test |
| `ERP_USER` / `ERP_PASS` | _(blank)_ | UI form login + API login for local/self-hosted sites; blank = demo auto-login (`ERP_USERNAME`/`ERP_PASSWORD` accepted as aliases) |
| `ERP_API_KEY` / `ERP_API_SECRET` | _(blank)_ | Frappe API token auth for API tests (`Authorization: token key:secret`); takes priority over login |
| `READ_ONLY` | _(unset)_ | `1` skips data-creating tests (`@crud`) |
| `CI` | set by GitHub Actions | Enables retries |

Copy `.env.example` to `.env` for local runs (never commit `.env`).

## Reports & debugging

- HTML report: `npm run report` (also uploaded as a CI artifact).
- On failure: trace, screenshot and video are retained (`test-results/`); open a trace with `npx playwright show-trace <trace.zip>`.

## Roadmap

- Visual regression on key desk screens (`toHaveScreenshot` with masking for dynamic data)
- Accessibility checks with `@axe-core/playwright`
- AI-assisted test generation: draft specs from exploratory charters, human-reviewed before merge
- Self-healing locators: fallback locator chains with healing events logged for review
- Purchase flow (Supplier → Purchase Order → Purchase Receipt → Purchase Invoice) mirroring the sales flow
- Role/permission matrix tests (Sales User vs Accounts User vs System Manager)

## Licence

MIT — portfolio project; ERPNext itself is GPL-3.0 by Frappe.
