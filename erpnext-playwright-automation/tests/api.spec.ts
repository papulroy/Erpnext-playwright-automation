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
    expect(apiToken.length).toBeGreaterThan(0);
    expect(Object.keys(apiHeaders).length).toBeGreaterThan(0);
  });

  test('get_logged_user returns the demo user', async ({ apiContext }) => {
    const res = await apiContext.get('/api/method/frappe.auth.get_logged_user', { timeout: 60_000 });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(typeof body.message).toBe('string');
    expect(body.message.length).toBeGreaterThan(0);
    expect(body.message).not.toBe('Guest');
  });

  test('Customer resource list returns data array', async ({ apiContext }) => {
    const res = await apiContext.get('/api/resource/Customer?limit=1', { timeout: 60_000 });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(Array.isArray(body.data)).toBeTruthy();
    if (body.data.length > 0) {
      expect(body.data[0]).toHaveProperty('name');
    }
  });

  test('Sales Order resource is queryable with fields', async ({ apiContext }) => {
    const res = await apiContext.get(
      '/api/resource/Sales Order?limit=1&fields=["name","status","grand_total"]',
      { timeout: 60_000 },
    );
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(Array.isArray(body.data)).toBeTruthy();
    if (body.data.length > 0) {
      expect(body.data[0]).toHaveProperty('status');
      expect(typeof body.data[0].grand_total).toBe('number');
    }
  });
});
