import { BasePage } from './basePage.js';

export class LoginPopupPage extends BasePage {
  constructor(page) {
    super(page);
    this.popup = page.locator('[data-marker="login-modal-content"]');
    this.heading = page.getByRole('heading', { name: 'Вход в аккаунт', exact: true });
    this.submitButton = this.popup.locator('[data-marker="login-submit-button"]');
    this.emailError = this.popup.locator('[data-marker="email-error"]');
    this.passwordError = this.popup.locator('[data-marker="password-error"]');
  }

  async submit() {
    await this.submitButton.click();
  }
}
