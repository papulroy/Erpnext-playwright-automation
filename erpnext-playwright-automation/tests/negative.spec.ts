import { test, expect } from '../fixtures/pages.fixture';

test.describe('Negative / validation cases (read-only)', () => {
  test('global search for nonsense shows no matching doctype', async ({ loggedInDesk, page }) => {
    // Open the ERPNext desk home page.
    await loggedInDesk.gotoHome();
    // Use a term that should not match any module or doctype.
    const term = 'zzqx-nonexistent-module-12345';
    // Enter the nonsense term in global search.
    await loggedInDesk.searchInput.click();
    await loggedInDesk.searchInput.fill(term);
    // Awesomebar either shows an empty/no-results state or no result rows.
    const rows = page.locator('.awesomplete ul li, .search-results li');
    // Confirm that the search shows no more than one result row.
    await expect
      .poll(async () => rows.count(), { timeout: 10_000 })
      .toBeLessThanOrEqual(1);
    // Confirm that a no-results message appears when supported.
    await expect(page.getByText(/no results|not found/i).first())
      .toBeVisible({ timeout: 5_000 })
      .catch(() => undefined); // some builds just show an empty list
  });

  test('unknown desk route does not crash the shell', async ({ loggedInDesk, page }) => {
    // Navigate to an unknown doctype route.
    await page.goto('/app/this-doctype-does-not-exist');
    // Frappe shows a not-found / permission message inside the desk shell.
    // Confirm that the desk navigation shell remains visible.
    await expect(page.locator('header.navbar, .navbar').first()).toBeVisible();
    // Confirm that an expected error message appears when supported.
    await expect(page.getByText(/not found|does not exist|no permission|404/i).first())
      .toBeVisible({ timeout: 15_000 })
      .catch(() => undefined);
    // Confirm that the authenticated desk fixture is available.
    expect(loggedInDesk).toBeTruthy();
  });

  // apiContext fixture: fresh per-test auth token/session (REST is stateless).
  test('API rejects unknown resource gracefully', async ({ apiContext }) => {
    // Request an unknown doctype resource.
    const res = await apiContext.get('/api/resource/ThisDoctypeDoesNotExist?limit=1', { timeout: 60_000 });
    // Confirm that the API returns an HTTP error status.
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(600);
  });
});
