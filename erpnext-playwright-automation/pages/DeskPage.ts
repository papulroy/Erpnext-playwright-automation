import { expect, type Locator, type Page } from '@playwright/test';

/** Frappe "desk" shell: global search (Awesomebar) + module navigation. */
export class DeskPage {
  readonly searchInput: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByPlaceholder(/search/i).or(page.locator('#navbar-search, input[placeholder*="Search" i]')).first();
  }

  /** Open the desk home page and verify that the navigation shell is visible. */
  async gotoHome(): Promise<void> {
    await this.page.goto('/app/home');
    await expect(this.page.locator('header.navbar, .navbar').first()).toBeVisible();
  }

  /** Type into the Awesomebar and return the visible result list. */
  async search(term: string): Promise<Locator> {
    await this.searchInput.click();
    await this.searchInput.fill(term);
    const results = this.page.locator('.awesomplete ul, .search-results, [role="listbox"]').first();
    await expect(results).toBeVisible();
    return results;
  }

  /** Search for an option and open it from the visible result list. */
  async openFromSearch(term: string, optionText: string | RegExp): Promise<void> {
    const results = await this.search(term);
    await results.getByText(optionText).first().click();
    await this.page.waitForURL(/\/app\//);
  }

  /** Direct desk route, e.g. gotoRoute('customer') -> /app/customer */
  async gotoRoute(route: string): Promise<void> {
    await this.page.goto(`/app/${route}`);
    await expect(this.page.locator('header.navbar, .navbar').first()).toBeVisible();
  }
}
