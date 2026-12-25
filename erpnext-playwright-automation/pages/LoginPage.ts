import { expect, type Page } from '@playwright/test';

/**
 * ERPNext has two entry paths:
 *  - Live demo (erpnext-demo.frappe.cloud): one-click auto-login endpoint
 *    /api/method/erpnext_demo.erpnext_demo.auth.login_demo signs in a sample user.
 *  - Local frappe_docker demo: classic login form (Administrator / admin).
 * If ERP_USER/ERP_PASS (aliases ERP_USERNAME/ERP_PASSWORD) are set we use
 * the form; otherwise we try the
 * demo auto-login, then fall back to asserting we are already on the desk.
 */
export class LoginPage {
  constructor(private readonly page: Page) {}

  async gotoDesk(): Promise<void> {
    // Attempt to open the ERPNext desk.
    await this.page.goto('/app/home');
    // Return immediately when an existing session is already authenticated.
    if (!this.page.url().includes('/login')) return; // already logged in

    // Read form-login credentials from supported environment variables.
    const user = process.env.ERP_USER ?? process.env.ERP_USERNAME;
    const pass = process.env.ERP_PASS ?? process.env.ERP_PASSWORD;
    if (user && pass) {
      // Enter credentials into the classic login form.
      await this.page.locator('#login_email').fill(user);
      await this.page.locator('#login_password').fill(pass);
      // Submit the login form.
      await this.page.getByRole('button', { name: /^login$/i }).click();
    } else {
      // Use the demo auto-login endpoint when credentials are not set.
      await this.page.goto('/api/method/erpnext_demo.erpnext_demo.auth.login_demo');
    }
    // Wait for navigation to the authenticated desk.
    await this.page.waitForURL(/\/app(\/|$)/, { timeout: 45_000 });
  }

  /**
   * Log out server-side and clear all client-side session state.
   * Best-effort by design: the auth fixture calls this in teardown and
   * a logout failure must never fail an otherwise-passing test.
   */
  async logout(): Promise<void> {
    // End the server-side session.
    await this.page.request.get('/api/method/logout', { timeout: 15_000 }).catch(() => undefined);
    // Clear browser-side session state.
    await this.page
      .evaluate(() => {
        window.localStorage.clear();
        window.sessionStorage.clear();
      })
      .catch(() => undefined); // page may already be on about:blank / closed
    // Remove authentication cookies from the browser context.
    await this.page.context().clearCookies();
  }

  async expectLoggedIn(): Promise<void> {
    // Confirm that the browser is on an ERPNext app route.
    await expect(this.page).toHaveURL(/\/app(\/|$)/);
    // Frappe desk shell: top navbar is present on every desk page.
    // Confirm that the desk navigation bar is visible.
    await expect(this.page.locator('header.navbar, .navbar').first()).toBeVisible();
  }
}
