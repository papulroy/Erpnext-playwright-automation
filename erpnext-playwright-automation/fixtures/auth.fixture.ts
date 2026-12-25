import { test as base, type Fixtures, type Page, type PlaywrightTestArgs } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DeskPage } from '../pages/DeskPage';

/**
 * Auth fixtures — login in setup, logout in teardown.
 *
 * Lifecycle per test (test-scoped, never shared between tests):
 *   setup    -> LoginPage.gotoDesk()   (demo auto-login, or form login when
 *                                       ERP_USER / ERP_PASS are set)
 *   test     -> runs against an authenticated desk
 *   teardown -> LoginPage.logout()     (GET /api/method/logout, then clear
 *                                       cookies + local/session storage)
 *
 * Teardown is best-effort: if logout errors (demo reset, network blip,
 * page already closed) we annotate + log it, but we never fail the test
 * because of teardown. The browser context is discarded after the test
 * anyway, so no session can leak into the next test.
 */
export type AuthFixtures = {
  /** Page that is already logged in; logged out automatically after the test. */
  authenticatedPage: Page;
  /** DeskPage object on an authenticated page; logout runs in teardown. */
  loggedInDesk: DeskPage;
};

export const authFixtures: Fixtures<AuthFixtures, {}, PlaywrightTestArgs> = {
  authenticatedPage: async ({ page }, use, testInfo) => {
    const loginPage = new LoginPage(page);
    await loginPage.gotoDesk();
    await loginPage.expectLoggedIn();

    await use(page);

    try {
      await loginPage.logout();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      testInfo.annotations.push({ type: 'teardown-warning', description: `logout failed: ${message}` });
      console.warn(`[auth fixture] logout teardown failed (ignored): ${message}`);
    }
  },

  loggedInDesk: async ({ authenticatedPage }, use) => {
    await use(new DeskPage(authenticatedPage));
  },
};

/** Standalone test with only the auth fixtures (composed further in pages.fixture.ts). */
export const test = base.extend<AuthFixtures>(authFixtures);
export { expect } from '@playwright/test';
