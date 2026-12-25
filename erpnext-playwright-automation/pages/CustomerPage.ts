import { expect, type Page } from '@playwright/test'

export class CustomerPage {
  constructor(private readonly page: Page) {}

  /** Open the Customer list and verify that the page loaded. */
  async gotoList(): Promise<void> {
    await this.page.goto('/app/customer');
    await expect(this.page.getByRole('button', { name: /add customer/i }).first()).toBeVisible();
  }

  /** Create a customer through the quick-entry dialog and verify it appears. */
  async createCustomer(name: string): Promise<void> {
    await this.gotoList();
    await this.page.getByRole('button', { name: /add customer/i }).first().click();
   
    const dialog = this.page.locator('.modal-dialog, [role="dialog"]').last();
    await dialog.getByLabel(/customer name/i).fill(name);
    await dialog.getByRole('button', { name: /^save$/i }).click();
    
    await expect(this.page.getByText(name).first()).toBeVisible({ timeout: 20_000 });
  }

  /** Search for a customer and verify that it appears in the list. */
  async expectCustomerInList(name: string): Promise<void> {
    await this.page.goto('/app/customer');
    const filter = this.page.getByPlaceholder(/search|filter/i).first();
    if (await filter.isVisible().catch(() => false)) {
      await filter.fill(name);
      await filter.press('Enter');
    }
    await expect(this.page.getByText(name).first()).toBeVisible({ timeout: 20_000 });
  }
}
