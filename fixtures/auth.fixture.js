import { test as base, expect } from '@playwright/test';
import { login, applyAuthToLocalStorage } from '../helpers/auth.js';
import { loadCredentials } from '../configs/environment.js';

export const test = base.extend({
  authSession: async ({ request }, use) => {
    await use(await login(request, loadCredentials()));
  },
  authedPage: async ({ authSession, page }, use) => {
    await applyAuthToLocalStorage(page, authSession);
    await use(page);
  },
});

export { expect };
