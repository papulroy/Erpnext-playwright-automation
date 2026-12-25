import { expect, type Page } from '@playwright/test';

export class SalesInvoicePage {
  constructor(private readonly page: Page) {}

  /** Open the Sales Invoice list and verify that the desk shell loaded. */
  async gotoList(): Promise<void> {
    await this.page.goto('/app/sales-invoice');
    await expect(this.page.locator('header.navbar, .navbar').first()).toBeVisible();
  }

  /** Open the Sales Invoice list and verify that its page content is visible. */
  async expectListLoaded(): Promise<void> {
    await this.gotoList();
    await expect(this.page.getByText(/sales invoice/i).first()).toBeVisible();
  }

  /** Payment status pill on an invoice form, e.g. Paid / Unpaid / Overdue. */
  async paymentStatusText(): Promise<string> {
    const pill = this.page.locator('.indicator-pill, .page-head .indicator').first();
    await expect(pill).toBeVisible({ timeout: 20_000 });
    return (await pill.innerText()).trim();
  }
}
