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

  /** Open the desk, reusing an existing session or authenticating with credentials/demo login. */
  async gotoDesk(): Promise<void> {
    await this.page.goto('/app/home');
    // An existing authenticated session can open the desk without another login.
    if (!this.page.url().includes('/login')) return;

    const user = process.env.ERP_USER ?? process.env.ERP_USERNAME;
    const pass = process.env.ERP_PASS ?? process.env.ERP_PASSWORD;
    // Prefer the classic login form when both credentials are available.
    if (user && pass) {
      await this.page.locator('#login_email').fill(user);
      await this.page.locator('#login_password').fill(pass);
      await this.page.getByRole('button', { name: /^login$/i }).click();
    } else {
      // Without credentials, use the demo site's auto-login endpoint.
      await this.page.goto('/api/method/erpnext_demo.erpnext_demo.auth.login_demo');
    }
    await this.page.waitForURL(/\/app(\/|$)/, { timeout: 45_000 });
  }

  /**
   * Log out server-side and clear all client-side session state.
   * Best-effort by design: the auth fixture calls this in teardown and
   * a logout failure must never fail an otherwise-passing test.
   */
  async logout(): Promise<void> {
    await this.page.request.get('/api/method/logout', { timeout: 15_000 }).catch(() => undefined);
    await this.page.evaluate(() => {
        window.localStorage.clear();
        window.sessionStorage.clear();
      }).catch(() => undefined); // page may already be on about:blank / closed
    await this.page.context().clearCookies();
  }

  /** Verify that the browser is on an authenticated ERPNext desk route. */
  async expectLoggedIn(): Promise<void> {
    await expect(this.page).toHaveURL(/\/app(\/|$)/);
    await expect(this.page.locator('header.navbar, .navbar').first()).toBeVisible();
  }
}
