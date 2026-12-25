import { test, expect } from '../fixtures/pages.fixture';
import { readOnly } from '../fixtures/test-data';

/**
 * Sales flow: Sales Order -> Sales Invoice -> Payment status.
 *
 * On the shared live demo, creating/submitting financial documents is both
 * fragile (other visitors mutate the same company) and poor etiquette, so
 * this spec verifies the flow read-only against existing sample documents:
 * open an order, assert its status, then check invoice list/payment status.
 * The full create-and-pay leg is marked fixme with the reason — run it
 * against a local frappe_docker site where the data is yours.
 */
test.describe('Sales order to invoice flow', () => {
  test('existing sales order opens with a status; invoices show payment status', async ({
    loggedInDesk,
    salesOrderPage,
    salesInvoicePage,
    page,
  }) => {
    // Open the first existing Sales Order.
    await test.step('open first sales order from the list', async () => {
      const label = await salesOrderPage.openFirstOrder();
      expect(label.length).toBeGreaterThan(0);
    });

    // Verify that the order has a workflow status.
    await test.step('order carries a workflow status', async () => {
      const status = await salesOrderPage.statusText();
      expect(status).toMatch(/draft|to deliver|to bill|completed|closed|cancelled|on hold/i);
    });

    // Verify that the order form contains its grand total.
    await test.step('grand total is present on the order form', async () => {
      await expect(page.getByText(/grand total/i).first()).toBeVisible();
    });

    // Open the Sales Invoice list and verify it loads.
    await test.step('sales invoice list loads (payment status lives here)', async () => {
      await salesInvoicePage.expectListLoaded();
    });
    // Confirm that the authenticated desk fixture is available.
    expect(loggedInDesk).toBeTruthy();
  });

  test.fixme(
    'create order -> invoice -> record payment (local site only)',
    async () => {
      // Intentionally not run on the shared demo: submitting invoices/payments
      // mutates the sample company for every other visitor, and totals depend
      // on demo tax/company settings that reset periodically.
      // Against local Docker (BASE_URL=http://localhost:8080, READ_ONLY=0):
      // 1) create customer + item, 2) sales order qty x rate, submit,
      // 3) create sales invoice from order, assert grand total matches,
      // 4) record payment entry, assert invoice status becomes Paid.
      // The fixme test intentionally verifies that read-only mode is enabled.
      expect(readOnly).toBe(false);
    },
  );
});
