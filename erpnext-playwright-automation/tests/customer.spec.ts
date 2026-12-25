import { test, expect } from '../fixtures/pages.fixture';
import { readOnly, uniqueName } from '../fixtures/test-data';

// Creates data — skipped when READ_ONLY=1 (CI / shared-demo etiquette).
test.describe('Customer CRUD @crud', () => {
  test.skip(readOnly, 'READ_ONLY=1: skipping data-creating tests on the shared demo');

  test('create customer with unique name and find it in the list', async ({
    loggedInDesk,
    customerPage,
  }) => {
    // Generate a unique customer name.
    const name = uniqueName('Test Customer');
    // Create the customer through the page object.
    await test.step('create customer', async () => {
      await customerPage.createCustomer(name);
    });
    // Verify that the customer is visible in the list.
    await test.step('verify customer appears in list/search', async () => {
      await customerPage.expectCustomerInList(name);
    });
    // Confirm that the authenticated desk fixture is available.
    expect(loggedInDesk).toBeTruthy();
  });
});
