# Test Strategy — ERPNext Automation

**Author:** Vimal Roy, Senior QA Engineer
**Approach:** manual-first, risk-based. Automation protects stable, high-value regression paths; exploratory testing covers new behaviour, permissions and edge cases where a human finds more per hour.

## Scope

In scope: desk navigation/global search, Customer master data, Sales Order → Sales Invoice → payment-status flow, Frappe REST API contracts, negative/validation behaviour.

Out of scope (for now): manufacturing, HR/payroll, custom apps, performance/load, mobile. Roadmap items are listed in the README.

## Key risks

| Risk | Impact | Mitigation |
|---|---|---|
| Wrong totals/tax on order or invoice | Financial misstatement | Assert grand total presence and API `grand_total` type; full amount assertions on local site |
| Broken status transitions (Draft → To Bill → Paid) | Revenue leakage, stuck orders | Status-pill assertions in sales-flow spec |
| Shared demo mutated/reset by other visitors | Flaky CI | Read-only suite in CI; `@crud` skipped with `READ_ONLY=1`; unique test-data names |
| Frappe desk DOM changes between versions | Locator breakage | Role/label locators first; desk selectors isolated in page objects |
| API contract drift | Integrations break silently | API specs assert status + response shape |

## Coverage map

| Module / flow | Type | Spec | Read-only? |
|---|---|---|---|
| Desk loads, shell visible | UI smoke | `smoke.spec.ts` | Yes |
| Global search: Customer, Sales Order | UI smoke | `smoke.spec.ts` | Yes |
| Sales Order / Sales Invoice lists | UI smoke | `smoke.spec.ts` | Yes |
| Logged user, Customer & Sales Order resources | API | `api.spec.ts` | Yes |
| Nonsense search, unknown route, unknown resource | Negative UI/API | `negative.spec.ts` | Yes |
| Create customer, verify in list | UI CRUD `@crud` | `customer.spec.ts` | No — local site |
| Order status + grand total, invoice payment status | UI workflow | `sales-flow.spec.ts` | Yes (existing docs) |
| Create order → invoice → payment → Paid | UI workflow | `sales-flow.spec.ts` (`fixme` on demo) | No — local site |

Exploratory charters (manual, not automated): permission boundaries per role, partial payments/credit notes, multi-currency and tax-template combinations, print formats, data import errors.

## Entry / exit criteria

**Entry:** site reachable at `BASE_URL`; demo auto-login or local credentials working; `npm run typecheck` clean.

**Exit (CI gate):** read-only suite green (smoke + API + negative); HTML report published; no new `@crud` test runs against the shared demo.

**Exit (local full run):** all specs green including `@crud`; failures triaged as product defect vs test defect vs environment, with trace attached.
