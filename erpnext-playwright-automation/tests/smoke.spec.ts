import { test, expect } from '../fixtures/pages.fixture';

test.describe('ERPNext desk smoke (read-only)', () => {
  test('app loads and desk shell is visible', async ({ loggedInDesk, page }) => {
    // Open the ERPNext desk home page.
    await loggedInDesk.gotoHome();
    // Confirm that the browser is on an ERPNext app route.
    await expect(page).toHaveURL(/\/app/);
    // Confirm that the desk navigation bar is visible.
    await expect(page.locator('header.navbar, .navbar').first()).toBeVisible();
  });

  test('global search finds Customer', async ({ loggedInDesk }) => {
    // Open the ERPNext desk home page.
    await loggedInDesk.gotoHome();
    // Search for the Customer doctype.
    const results = await loggedInDesk.search('Customer');
    // Confirm that a Customer result is visible.
    await expect(results.getByText(/customer/i).first()).toBeVisible();
  });

  test('global search finds Sales Order', async ({ loggedInDesk }) => {
    // Open the ERPNext desk home page.
    await loggedInDesk.gotoHome();
    // Search for the Sales Order doctype.
    const results = await loggedInDesk.search('Sales Order');
    // Confirm that a Sales Order result is visible.
    await expect(results.getByText(/sales order/i).first()).toBeVisible();
  });

  test('sales order and sales invoice lists load', async ({
    loggedInDesk,
    salesOrderPage,
    salesInvoicePage,
  }) => {
    // Verify that the Sales Order list loads.
    await salesOrderPage.expectListLoaded();
    // Verify that the Sales Invoice list loads.
    await salesInvoicePage.expectListLoaded();
    // Confirm that the authenticated desk fixture is available.
    expect(loggedInDesk).toBeTruthy();
  });
});
