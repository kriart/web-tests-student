import { BasePage } from './basePage.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
    this.favoritesLink = page.locator('[data-marker="favorites-link-guest"]');
  }

  cardByTitle(title) {
    return this.cards.filter({ has: this.page.getByRole('heading', { name: title, exact: true }) });
  }

  cardById(id) {
    return this.cards.filter({ has: this.page.locator(`a[href="/advertisements/${id}"]`) });
  }

  title(id) {
    return this.cardById(id).locator('[data-marker="ad-card-title"]');
  }

  link(id) {
    return this.cardById(id).locator(`a[href="/advertisements/${id}"]`);
  }

  heart(id) {
    return this.cardById(id).locator('[data-marker="favorite-button"]');
  }

  async search(title) {
    await Promise.all([
      this.page.waitForResponse(response => {
        const url = new URL(response.url());
        return url.pathname === '/api/v1/advertisements'
          && url.searchParams.get('search') === title;
      }),
      this.searchInput.fill(title),
    ]);
  }

  async toggleFavorite(id) {
    await this.heart(id).click();
  }

  async openFavorites() {
    await this.favoritesLink.click();
    await this.page.waitForURL('**/favorites', { waitUntil: 'domcontentloaded' });
  }

  async openAdvertisement(id) {
    await this.title(id).click();
  }
}
