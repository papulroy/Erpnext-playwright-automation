import { expect, type Page } from '@playwright/test';

export class SalesOrderPage {
  constructor(private readonly page: Page) {}

  /** Open the Sales Order list and verify that the desk shell loaded. */
  async gotoList(): Promise<void> {
    await this.page.goto('/app/sales-order');
    await expect(this.page.locator('header.navbar, .navbar').first()).toBeVisible();
  }

  /** Open the Sales Order list and verify that its page content is visible. */
  async expectListLoaded(): Promise<void> {
    await this.gotoList();
    await expect(this.page.getByText(/sales order/i).first()).toBeVisible();
  }

  /** Open the first existing sales order (read-only; safe on shared demo). */
  async openFirstOrder(): Promise<string> {
    await this.gotoList();
    const firstRowLink = this.page.locator('.list-row a, .result a').first();
    await expect(firstRowLink).toBeVisible({ timeout: 20_000 });
    const label = (await firstRowLink.innerText()).trim();
    await firstRowLink.click();
    await this.page.waitForURL(/\/app\/sales-order\/.+/);
    return label;
  }

  /** Read the current workflow status from the order form. */
  async statusText(): Promise<string> {
    const status = this.page.locator('.indicator-pill, .page-head .indicator').first();
    await expect(status).toBeVisible({ timeout: 20_000 });
    return (await status.innerText()).trim();
  }
}
