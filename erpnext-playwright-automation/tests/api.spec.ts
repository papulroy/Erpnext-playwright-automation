import { test, expect } from '../fixtures/pages.fixture';

/**
 * Frappe REST API checks.
 *
 * Auth comes from fixtures/api.fixture.ts: because REST is stateless, a
 * fresh token/session is created before EACH test method (apiContext /
 * apiToken fixtures) and disposed in teardown — no auth is shared between
 * tests, and there is no beforeEach login boilerplate in the spec.
 */
test.describe('Frappe REST API (read-only)', () => {
  test('fixture provides a fresh auth token for this test', async ({ apiToken, apiHeaders }) => {
    // Confirm that authentication produced a token.
    expect(apiToken.length).toBeGreaterThan(0);
    // Confirm that authentication produced request headers.
    expect(Object.keys(apiHeaders).length).toBeGreaterThan(0);
  });

  test('get_logged_user returns the demo user', async ({ apiContext }) => {
    // Request the currently logged-in user.
    const res = await apiContext.get('/api/method/frappe.auth.get_logged_user', { timeout: 60_000 });
    // Confirm that the API request succeeded.
    expect(res.ok()).toBeTruthy();
    // Read the JSON response.
    const body = await res.json();
    // Confirm that a non-empty, non-Guest username was returned.
    expect(typeof body.message).toBe('string');
    expect(body.message.length).toBeGreaterThan(0);
    expect(body.message).not.toBe('Guest');
  });

  test('Customer resource list returns data array', async ({ apiContext }) => {
    // Request one Customer resource.
    const res = await apiContext.get('/api/resource/Customer?limit=1', { timeout: 60_000 });
    // Confirm that the API request succeeded.
    expect(res.ok()).toBeTruthy();
    // Read the JSON response.
    const body = await res.json();
    // Confirm that the response contains a data array.
    expect(Array.isArray(body.data)).toBeTruthy();
    // Verify the first resource has a name when data exists.
    if (body.data.length > 0) {
      expect(body.data[0]).toHaveProperty('name');
    }
  });

  test('Sales Order resource is queryable with fields', async ({ apiContext }) => {
    // Request selected Sales Order fields.
    const res = await apiContext.get(
      '/api/resource/Sales Order?limit=1&fields=["name","status","grand_total"]',
      { timeout: 60_000 },
    );
    // Confirm that the API request succeeded.
    expect(res.ok()).toBeTruthy();
    // Read the JSON response.
    const body = await res.json();
    // Confirm that the response contains a data array.
    expect(Array.isArray(body.data)).toBeTruthy();
    // Verify status and grand_total fields when data exists.
    if (body.data.length > 0) {
      expect(body.data[0]).toHaveProperty('status');
      expect(typeof body.data[0].grand_total).toBe('number');
    }
  });
});
