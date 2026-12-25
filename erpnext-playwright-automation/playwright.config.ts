import { defineConfig, devices } from '@playwright/test';

// Use the environment URL or the shared demo URL by default.
const baseURL = process.env.BASE_URL ?? 'https://erpnext-demo.frappe.cloud';

// Honour a corporate/CI proxy when present (no-op on a normal network).
const proxyUrl = process.env.HTTPS_PROXY ? new URL(process.env.HTTPS_PROXY) : undefined;
const proxy = proxyUrl
  ? {
      server: `${proxyUrl.protocol}//${proxyUrl.host}`,
      username: decodeURIComponent(proxyUrl.username) || undefined,
      password: decodeURIComponent(proxyUrl.password) || undefined,
    }
  : undefined;

// Configure the Playwright test runner and browser behavior.
export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // shared demo: keep runs gentle and deterministic
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    // Apply the selected ERPNext base URL.
    baseURL,
    // Apply proxy settings only when a proxy URL is configured.
    ...(proxy ? { proxy } : {}),
    // Use a custom Chromium executable when provided.
    ...(process.env.PW_CHROMIUM_PATH ? { launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH } } : {}),
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
  },
  // Run tests in the Chromium desktop browser project.
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
