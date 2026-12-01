# UI тесты Testboard

UI-тесты сайта [Testboard](https://testboard.avito.com/) на JavaScript и Playwright Test.

## Подготовка

Требуются Node.js версии 22.15 или новее и Git.

```bash
git clone https://github.com/kriart/web-tests-student.git
cd web-tests-student
npm ci
npx playwright install chromium
cp .env.example .env
```

В `.env` заполните `E2E_USER_EMAIL` и `E2E_USER_PASSWORD` существующего аккаунта Testboard. Адрес задаётся через `BASE_URL`, по умолчанию — `https://testboard.avito.com`. `.env` исключён из Git.

## Запуск и отладка

Все тесты:

```bash
npm test
```

С видимым браузером — `npm test -- --headed`, пошаговая отладка — `npm test -- --debug`, интерактивный режим — `npm test -- --ui`.

Отдельные сценарии:

```bash
npm test -- tests/practice -g "пустая форма"
npm test -- tests/practice -g "профиль после входа через API"
```

HTML-отчёт последнего запуска:

```bash
npm run report
```

При падении screenshot и trace сохраняются в `test-results`. Trace можно открыть в HTML-отчёте или через `npx playwright show-trace <путь к trace.zip>`. Результаты запусков исключены из Git.

## Структура

- `pages/` — локаторы и действия страниц.
- `helpers/auth.js` — вход через API и установка сессии в localStorage.
- `fixtures/auth.fixture.js` — авторизованная страница `authedPage`.
- `configs/environment.js` — загрузка `.env` и чтение настроек.
- `tests/practice/login.spec.js` — сценарии и проверки результатов.
