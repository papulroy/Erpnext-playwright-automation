import { test } from '../fixtures/pages.fixture';
import { readOnly, uniqueName } from '../fixtures/test-data';

// Creates data — skipped when READ_ONLY=1 (CI / shared-demo etiquette).
test.describe('Customer CRUD @crud', () => {
  test.skip(readOnly, 'READ_ONLY=1: skipping data-creating tests on the shared demo');

  test('create customer with unique name and find it in the list', async ({
    loggedInDesk,
    customerPage,
  }) => {
    await test.step('open authenticated desk', async () => {
      await loggedInDesk.gotoHome();
    });

    const name = uniqueName('Test Customer');
    await test.step('create customer', async () => {
      await customerPage.createCustomer(name);
    });
    await test.step('verify customer appears in list/search', async () => {
      await customerPage.expectCustomerInList(name);
    });
  });
});
