import { baseURL } from '../configs/environment.js';

export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', { data: credentials });
  if (!response.ok()) {
    throw new Error('Ошибка входа через API: ' + response.status());
  }
  return response.json();
}

export async function applyAuthToLocalStorage(page, auth) {
  await page.addInitScript(({ auth, origin }) => {
    if (location.origin !== origin) {
      return;
    }
    localStorage.setItem('auth_token', auth.token);
    localStorage.setItem('auth_user', JSON.stringify(auth.user));
    localStorage.setItem('auth-storage', JSON.stringify({
      state: { user: auth.user, token: auth.token },
      version: 0,
    }));
  }, { auth, origin: new URL(baseURL).origin });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
}
