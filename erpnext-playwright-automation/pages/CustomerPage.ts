import { expect, type Page } from '@playwright/test'

export class CustomerPage {
  constructor(private readonly page: Page) {}

  async gotoList(): Promise<void> {
    // Open the Customer list page.
    await this.page.goto('/app/customer');
    // Confirm that the page loaded by checking for the Add Customer button.
    await expect(this.page.getByRole('button', { name: /add customer/i }).first()).toBeVisible();
  }

  async createCustomer(name: string): Promise<void> {
    // Navigate to the Customer list page.
    await this.gotoList();
    // Open the quick-entry dialog.
    await this.page.getByRole('button', { name: /add customer/i }).first().click();
   
    // Select the most recently opened dialog.
    const dialog = this.page.locator('.modal-dialog, [role="dialog"]').last();
    // Enter the customer name in the mandatory field.
    await dialog.getByLabel(/customer name/i).fill(name);
    // Save the new customer.
    await dialog.getByRole('button', { name: /^save$/i }).click();
    
    // Confirm that the new customer appears after saving.
    await expect(
      this.page.getByText(name).first(),
    ).toBeVisible({ timeout: 20_000 });
  }

  async expectCustomerInList(name: string): Promise<void> {
    // Open the Customer list page.
    await this.page.goto('/app/customer');
    // Locate the list search or filter input.
    const filter = this.page.getByPlaceholder(/search|filter/i).first();
    // Filter the list when the search input is available.
    if (await filter.isVisible().catch(() => false)) {
      await filter.fill(name);
      await filter.press('Enter');
    }
    // Confirm that the customer appears in the list.
    await expect(this.page.getByText(name).first()).toBeVisible({ timeout: 20_000 });
  }
}
