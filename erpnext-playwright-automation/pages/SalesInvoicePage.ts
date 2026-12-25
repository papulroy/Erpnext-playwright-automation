import { expect, type Page } from '@playwright/test';

export class SalesInvoicePage {
  constructor(private readonly page: Page) {}

  async gotoList(): Promise<void> {
    // Open the Sales Invoice list page.
    await this.page.goto('/app/sales-invoice');
    // Confirm that the desk shell loaded.
    await expect(this.page.locator('header.navbar, .navbar').first()).toBeVisible();
  }

  async expectListLoaded(): Promise<void> {
    // Navigate to the Sales Invoice list.
    await this.gotoList();
    // Confirm that the Sales Invoice page content is visible.
    await expect(this.page.getByText(/sales invoice/i).first()).toBeVisible();
  }

  /** Payment status pill on an invoice form, e.g. Paid / Unpaid / Overdue. */
  async paymentStatusText(): Promise<string> {
    // Locate the payment status indicator.
    const pill = this.page.locator('.indicator-pill, .page-head .indicator').first();
    // Wait for the status indicator to appear.
    await expect(pill).toBeVisible({ timeout: 20_000 });
    // Return the normalized status text.
    return (await pill.innerText()).trim();
  }
}
