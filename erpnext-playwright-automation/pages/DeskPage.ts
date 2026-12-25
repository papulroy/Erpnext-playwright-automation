import { expect, type Locator, type Page } from '@playwright/test';

/** Frappe "desk" shell: global search (Awesomebar) + module navigation. */
export class DeskPage {
  readonly searchInput: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByPlaceholder(/search/i).or(page.locator('#navbar-search, input[placeholder*="Search" i]')).first();
  }

  async gotoHome(): Promise<void> {
    // Open the ERPNext desk home page.
    await this.page.goto('/app/home');
    // Confirm that the desk navigation bar is visible.
    await expect(this.page.locator('header.navbar, .navbar').first()).toBeVisible();
  }

  /** Type into the Awesomebar and return the visible result list. */
  async search(term: string): Promise<Locator> {
    // Focus the global search field.
    await this.searchInput.click();
    // Enter the search term.
    await this.searchInput.fill(term);
    // Locate the visible search results list.
    const results = this.page.locator('.awesomplete ul, .search-results, [role="listbox"]').first();
    // Wait until search results are displayed.
    await expect(results).toBeVisible();
    return results;
  }

  async openFromSearch(term: string, optionText: string | RegExp): Promise<void> {
    // Search for the requested ERPNext record or page.
    const results = await this.search(term);
    // Open the matching result.
    await results.getByText(optionText).first().click();
    // Wait for navigation to an ERPNext app route.
    await this.page.waitForURL(/\/app\//);
  }

  /** Direct desk route, e.g. gotoRoute('customer') -> /app/customer */
  async gotoRoute(route: string): Promise<void> {
    // Navigate directly to the requested ERPNext route.
    await this.page.goto(`/app/${route}`);
    // Confirm that the desk shell loaded.
    await expect(this.page.locator('header.navbar, .navbar').first()).toBeVisible();
  }
}
