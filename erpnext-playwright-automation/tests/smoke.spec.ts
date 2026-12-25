import { test, expect } from '../fixtures/pages.fixture';

test.describe('ERPNext desk smoke (read-only)', () => {
  test('app loads and desk shell is visible', async ({ loggedInDesk, page }) => {
    await loggedInDesk.gotoHome();
    await expect(page).toHaveURL(/\/app/);
    await expect(page.locator('header.navbar, .navbar').first()).toBeVisible();
  });

  test('global search finds Customer', async ({ loggedInDesk }) => {
    await loggedInDesk.gotoHome();
    const results = await loggedInDesk.search('Customer');
    await expect(results.getByText(/customer/i).first()).toBeVisible();
  });

  test('global search finds Sales Order', async ({ loggedInDesk }) => {
    await loggedInDesk.gotoHome();
    const results = await loggedInDesk.search('Sales Order');
    await expect(results.getByText(/sales order/i).first()).toBeVisible();
  });

  test('sales order and sales invoice lists load', async ({
    loggedInDesk,
    salesOrderPage,
    salesInvoicePage,
  }) => {
    await salesOrderPage.expectListLoaded();
    await salesInvoicePage.expectListLoaded();
    expect(loggedInDesk).toBeTruthy();
  });
});
