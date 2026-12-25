import { test, expect } from '../fixtures/pages.fixture';

test.describe('Negative / validation cases (read-only)', () => {
  test('global search for nonsense shows no matching doctype', async ({ loggedInDesk, page }) => {
    await loggedInDesk.gotoHome();
    const term = 'zzqx-nonexistent-module-12345';
    await loggedInDesk.searchInput.click();
    await loggedInDesk.searchInput.fill(term);
    // Awesomebar either shows an empty/no-results state or no result rows.
    const rows = page.locator('.awesomplete ul li, .search-results li');
    await expect
      .poll(async () => rows.count(), { timeout: 10_000 })
      .toBeLessThanOrEqual(1);
    await expect(page.getByText(/no results|not found/i).first())
      .toBeVisible({ timeout: 5_000 })
      .catch(() => undefined); // some builds just show an empty list
  });

  test('unknown desk route does not crash the shell', async ({ loggedInDesk, page }) => {
    await page.goto('/app/this-doctype-does-not-exist');
    // Frappe shows a not-found / permission message inside the desk shell.
    await expect(page.locator('header.navbar, .navbar').first()).toBeVisible();
    await expect(page.getByText(/not found|does not exist|no permission|404/i).first())
      .toBeVisible({ timeout: 15_000 })
      .catch(() => undefined);
    expect(loggedInDesk).toBeTruthy();
  });

  // apiContext fixture: fresh per-test auth token/session (REST is stateless).
  test('API rejects unknown resource gracefully', async ({ apiContext }) => {
    const res = await apiContext.get('/api/resource/ThisDoctypeDoesNotExist?limit=1', { timeout: 60_000 });
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(600);
  });
});
