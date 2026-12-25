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
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  deskPage: async ({ page }, use) => use(new DeskPage(page)),
  customerPage: async ({ page }, use) => use(new CustomerPage(page)),
  salesOrderPage: async ({ page }, use) => use(new SalesOrderPage(page)),
  salesInvoicePage: async ({ page }, use) => use(new SalesInvoicePage(page)),

  ...authFixtures,
  ...apiFixtures,
});

export { expect } from '@playwright/test';
