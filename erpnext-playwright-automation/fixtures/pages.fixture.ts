import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DeskPage } from '../pages/DeskPage';
import { CustomerPage } from '../pages/CustomerPage';
import { SalesOrderPage } from '../pages/SalesOrderPage';
import { SalesInvoicePage } from '../pages/SalesInvoicePage';
import { authFixtures, type AuthFixtures } from './auth.fixture';
import { apiFixtures, type ApiInternalFixtures } from './api.fixture';

/**
 * Page-object fixtures: objects of each page class are created HERE, in the
 * fixture, and injected into tests — test bodies never call
 * `new CustomerPage(page)` themselves. That keeps construction (and any
 * future setup, e.g. waiting for the desk shell) in one place.
 *
 * This file is also the composition root: it merges
 *   - page-object fixtures (below),
 *   - auth fixtures  (auth.fixture.ts — login setup / logout teardown),
 *   - API fixtures   (api.fixture.ts — fresh token/context per API test),
 * so every spec imports one `test` and destructures what it needs:
 *   test('...', async ({ loggedInDesk, customerPage, apiContext }) => { ... })
 */
type PageFixtures = {
  loginPage: LoginPage;
  deskPage: DeskPage;
  customerPage: CustomerPage;
  salesOrderPage: SalesOrderPage;
  salesInvoicePage: SalesInvoicePage;
};

export type TestFixtures = PageFixtures & AuthFixtures & ApiInternalFixtures;

export const test = base.extend<TestFixtures>({
  // Page objects — one fresh object per test, bound to that test's page.
  // Create a login page object for this test.
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  // Create a desk page object for this test.
  deskPage: async ({ page }, use) => use(new DeskPage(page)),
  // Create a customer page object for this test.
  customerPage: async ({ page }, use) => use(new CustomerPage(page)),
  // Create a sales order page object for this test.
  salesOrderPage: async ({ page }, use) => use(new SalesOrderPage(page)),
  // Create a sales invoice page object for this test.
  salesInvoicePage: async ({ page }, use) => use(new SalesInvoicePage(page)),

  // Auth (authenticatedPage / loggedInDesk) and API (apiContext / apiToken /
  // apiHeaders) fixtures — see their files for lifecycle details.
  ...authFixtures,
  ...apiFixtures,
});

export { expect } from '@playwright/test';
