import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { photoPath } from '../../helpers/advertisements.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';

test('публикация: объявление видно в профиле, поиске и карточке', async ({ authedPage, adData, advertisements }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const main = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const catalog = new CatalogPage(authedPage);
  const details = new AdvertisementPage(authedPage);
  const myAdvertisements = new MyAdvertisementsPage(authedPage);

  await form.open();
  await form.fill(adData, photoPath);
  await form.publish();

  await expect.poll(() => advertisements.created.length, 'После публикации сохранён ID объявления').toBe(1);
  const { id } = advertisements.created[0];
  await main.openProfile();
  await expect(profile.email).toBeVisible();
  await profile.openMyAdvertisements();
  await expect(myAdvertisements.cardByTitle(adData.title), `В «Моих объявлениях» есть точное название «${adData.title}»`).toBeVisible();
  await expect(myAdvertisements.title(id)).toHaveText(adData.title);

  await catalog.open();
  await catalog.search(adData.title);
  await expect(catalog.cardByTitle(adData.title), `Поиск по полному названию «${adData.title}» вернул объявление`).toBeVisible();
  await expect(catalog.title(id)).toHaveText(adData.title);
  await catalog.openAdvertisement(id);

  await expect(authedPage).toHaveURL(new RegExp(`/advertisements/${id}$`));
  await expect(details.title, 'Название в карточке совпадает с введённым').toHaveText(adData.title);
  await expect(details.description, 'Описание в карточке совпадает с введённым').toHaveText(adData.description);
  await expect(details.price, 'Цена в карточке равна 1 250 ₽').toHaveText('1 250 ₽');
  await expect(details.quantity, 'Количество в карточке равно 3').toHaveText(`В наличии ${adData.quantity} шт.`);
  await expect(details.photo, 'Фотография объявления видна в карточке').toBeVisible();
  await expect.poll(() => details.photo.evaluate(image => image.naturalWidth), 'Фотография объявления загрузилась').toBeGreaterThan(0);
});

test('пустая форма: три ошибки обязательных полей', async ({ authedPage }) => {
  const form = new CreateAdvertisementPage(authedPage);

  await form.open();
  await form.publish();

  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  await expect(form.form, 'После отправки пустая форма остаётся открытой').toBeVisible();
  await expect(form.titleError).toHaveText('Введите название объявления');
  await expect(form.descriptionError).toHaveText('Добавьте описание');
  await expect(form.photoError).toHaveText('Загрузите хотя бы одну фотографию');
});

test('цена 1000001: ошибка, данные сохранены, запрос не отправлен', async ({ authedPage, adData, creationRequests }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const data = { ...adData, price: 1_000_001 };

  await form.open();
  await form.fill(data, photoPath);
  await form.publish();

  await expect(form.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  await expect(form.form).toBeVisible();
  await expect(form.title, 'Название сохранилось после ошибки цены').toHaveValue(data.title);
  await expect(form.description, 'Описание сохранилось после ошибки цены').toHaveValue(data.description);
  await expect(form.price, 'В форме осталось значение цены 1000001').toHaveValue(String(data.price));
  await expect(form.quantity, 'Количество осталось равным 3').toHaveValue(String(data.quantity));
  await expect(form.photoPreview, 'Фотография осталась в форме').toBeVisible();
  expect(creationRequests, 'При недопустимой цене запрос создания не отправляется').toHaveLength(0);
});

test('количество 101: ошибка, данные сохранены, запрос не отправлен', async ({ authedPage, adData, creationRequests }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const data = { ...adData, quantity: 101 };

  await form.open();
  await form.fill(data, photoPath);
  await form.publish();

  await expect(form.quantityError).toHaveText('Количество не должно превышать 100');
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  await expect(form.form).toBeVisible();
  await expect(form.title, 'Название сохранилось после ошибки количества').toHaveValue(data.title);
  await expect(form.description, 'Описание сохранилось после ошибки количества').toHaveValue(data.description);
  await expect(form.price, 'Цена осталась равной 1250').toHaveValue(String(data.price));
  await expect(form.quantity, 'В форме осталось значение количества 101').toHaveValue(String(data.quantity));
  await expect(form.photoPreview, 'Фотография осталась в форме').toBeVisible();
  expect(creationRequests, 'При недопустимом количестве запрос создания не отправляется').toHaveLength(0);
});

test('гость: создание объявления перенаправляет на вход', async ({ page }) => {
  const form = new CreateAdvertisementPage(page);
  const login = new LoginPopupPage(page);

  await form.open();

  await expect(page, 'Гость перенаправлен с создания объявления на /auth/login').toHaveURL(/\/auth\/login(?:\?.*)?$/);
  await expect(login.heading).toBeVisible();
});
