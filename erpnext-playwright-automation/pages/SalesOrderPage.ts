import { expect, type Page } from '@playwright/test';

export class SalesOrderPage {
  constructor(private readonly page: Page) {}

  async gotoList(): Promise<void> {
    // Open the Sales Order list page.
    await this.page.goto('/app/sales-order');
    // Confirm that the desk shell loaded.
    await expect(this.page.locator('header.navbar, .navbar').first()).toBeVisible();
  }

  async expectListLoaded(): Promise<void> {
    // Navigate to the Sales Order list.
    await this.gotoList();
    // Confirm that the Sales Order page content is visible.
    await expect(this.page.getByText(/sales order/i).first()).toBeVisible();
  }

  /** Open the first existing sales order (read-only; safe on shared demo). */
  async openFirstOrder(): Promise<string> {
    // Navigate to the Sales Order list.
    await this.gotoList();
    // Locate the first sales order link.
    const firstRowLink = this.page.locator('.list-row a, .result a').first();
    // Wait for the first order to appear.
    await expect(firstRowLink).toBeVisible({ timeout: 20_000 });
    // Capture the order label before opening it.
    const label = (await firstRowLink.innerText()).trim();
    // Open the first order.
    await firstRowLink.click();
    // Wait for the order form route.
    await this.page.waitForURL(/\/app\/sales-order\/.+/);
    return label;
  }

  async statusText(): Promise<string> {
    // Locate the workflow status indicator.
    const status = this.page.locator('.indicator-pill, .page-head .indicator').first();
    // Wait for the status indicator to appear.
    await expect(status).toBeVisible({ timeout: 20_000 });
    // Return the normalized status text.
    return (await status.innerText()).trim();
  }
}
