import { BasePage } from './basePage.js';

export class MyAdvertisementsPage extends BasePage {
  constructor(page) {
    super(page);
    this.cards = page.locator('[data-marker="my-ad-card"]');
  }

  cardByTitle(title) {
    return this.cards.filter({ has: this.page.getByRole('heading', { name: title, exact: true }) });
  }

  title(id) {
    return this.cards.filter({ has: this.page.locator(`a[href="/advertisements/${id}"]`) })
      .locator('[data-marker="my-ad-card-title"]');
  }
}
