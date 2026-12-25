import {
  test as base,
  request as playwrightRequest,
  type APIRequestContext,
  type Fixtures,
} from '@playwright/test';

/**
 * API fixtures — a FRESH authenticated context + token for EVERY test.
 *
 * Why per-test? REST is stateless: the server keeps no session between
 * calls, so every request must carry its own authentication (token header
 * or session cookie). Creating the auth inside the fixture, once per test
 * method, mirrors that contract and guarantees isolation:
 *   - no token/cookie is shared or leaked between tests,
 *   - one test logging out / expiring cannot break the next test,
 *   - tests stay order-independent and safe to parallelise.
 * (Deliberately test-scoped, NOT worker-scoped — a worker-scoped token
 * would be shared state, which is exactly what stateless testing avoids.)
 *
 * Auth modes, in priority order:
 *   1. Token auth   — ERP_API_KEY + ERP_API_SECRET set:
 *                     `Authorization: token <key>:<secret>` on every call
 *                     (Frappe API key/secret from the user's profile).
 *   2. Login API    — ERP_USER + ERP_PASS set (aliases ERP_USERNAME /
 *                     ERP_PASSWORD): POST /api/method/login, session cookie
 *                     (`sid`) captured in this test's own request context.
 *   3. Demo default — neither set: GET the demo auto-login endpoint so the
 *                     shared sample company session cookie is established.
 *
 * Teardown: session modes call /api/method/logout, then the request
 * context is disposed. Token mode has nothing to revoke server-side.
 * Teardown errors are logged, never fail the test.
 */
export type ApiFixtures = {
  /** Authenticated APIRequestContext, created fresh for this test only. */
  apiContext: APIRequestContext;
  /**
   * The credential this test authenticated with:
   * `token <key>:<secret>` in token mode, `sid=<session id>` in login/demo
   * mode. Exposed for assertions/debugging — never log it.
   */
  apiToken: string;
  /** Headers carrying the auth, for tests that build their own requests. */
  apiHeaders: Record<string, string>;
};

/** Internal bundle so apiContext/apiToken/apiHeaders share ONE auth per test. */
type ApiAuth = {
  context: APIRequestContext;
  token: string;
  headers: Record<string, string>;
  sessionBased: boolean;
};

/** ApiFixtures plus the internal bundle fixture they derive from. */
export type ApiInternalFixtures = ApiFixtures & { apiAuth: ApiAuth };

const baseURL = process.env.BASE_URL ?? 'https://erpnext-demo.frappe.cloud';

async function authenticate(): Promise<ApiAuth> {
  // Read API key and user credentials from the environment.
  const apiKey = process.env.ERP_API_KEY;
  const apiSecret = process.env.ERP_API_SECRET;
  const user = process.env.ERP_USER ?? process.env.ERP_USERNAME;
  const pass = process.env.ERP_PASS ?? process.env.ERP_PASSWORD;

  // 1) Token auth — stateless header on every request, no login call needed.
  if (apiKey && apiSecret) {
    // Build a token-authenticated request context.
    const token = `token ${apiKey}:${apiSecret}`;
    const headers = { Authorization: token };
    const context = await playwrightRequest.newContext({ baseURL, extraHTTPHeaders: headers });
    return { context, token, headers, sessionBased: false };
  }

  const context = await playwrightRequest.newContext({ baseURL });
  try {
    if (user && pass) {
      // 2) Login API — fresh session cookie for this test only.
      // Submit the login API request with form credentials.
      const res = await context.post('/api/method/login', {
        form: { usr: user, pwd: pass },
        timeout: 60_000,
      });
      if (!res.ok()) {
        throw new Error(`Frappe login API failed for ERP_USER: HTTP ${res.status()}`);
      }
    } else {
      // 3) Demo auto-login — establishes the sample-company session cookie.
      // Use the demo auto-login endpoint for a fresh session.
      await context.get('/api/method/erpnext_demo.erpnext_demo.auth.login_demo', {
        timeout: 60_000,
        maxRedirects: 0,
      });
    }
  } catch (error) {
    await context.dispose().catch(() => undefined);
    throw error;
  }

  // Read the session cookie and expose it as a reusable auth token.
  const { cookies } = await context.storageState();
  const sid = cookies.find((cookie) => cookie.name === 'sid')?.value;
  const token = sid ? `sid=${sid}` : 'session-cookie';
  return { context, token, headers: sid ? { Cookie: token } : {}, sessionBased: true };
}

export const apiFixtures: Fixtures<ApiInternalFixtures> = {
  apiAuth: async ({}, use, testInfo) => {
    // ---- setup: brand-new auth for THIS test method -------------------
    // Authenticate a fresh API context for this test.
    const auth = await authenticate();

    // ---- test runs here ----------------------------------------------
    await use(auth);

    // ---- teardown: logout (session modes) + dispose (never fails) -----
    try {
      if (auth.sessionBased) {
        // End the server-side session when session authentication was used.
        await auth.context.get('/api/method/logout', { timeout: 15_000 }).catch(() => undefined);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      testInfo.annotations.push({ type: 'teardown-warning', description: `api logout failed: ${message}` });
      console.warn(`[api fixture] logout teardown failed (ignored): ${message}`);
    } finally {
      // Always dispose the request context.
      await auth.context.dispose().catch(() => undefined);
    }
  },

  // Expose the authenticated request context.
  apiContext: async ({ apiAuth }, use) => use(apiAuth.context),
  // Expose the auth token for assertions.
  apiToken: async ({ apiAuth }, use) => use(apiAuth.token),
  // Expose a copy of the authentication headers.
  apiHeaders: async ({ apiAuth }, use) => use({ ...apiAuth.headers }),
};

/** Standalone test with only the API fixtures (composed further in pages.fixture.ts). */
export const test = base.extend<ApiInternalFixtures>(apiFixtures);
export { expect } from '@playwright/test';
