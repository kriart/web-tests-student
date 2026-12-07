import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test('первое открытие: избранное гостя пусто', async ({ page }) => {
  const favorites = new FavoritesPage(page);

  await favorites.open();

  await expect(favorites.heading).toHaveText('Избранное');
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards, 'В новой гостевой сессии нет избранных объявлений').toHaveCount(0);
});

test('добавление: сердечко выбрано, название и ID совпадают', async ({ page, adData, advertisements }) => {
  const advertisement = await advertisements.create(adData);
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await catalog.search(adData.title);
  await expect(catalog.title(advertisement.id)).toHaveText(adData.title);
  await catalog.toggleFavorite(advertisement.id);
  await expect(catalog.heart(advertisement.id), 'В каталоге сердечко стало выбранным').toHaveAttribute('aria-pressed', 'true');
  await catalog.openFavorites();

  await expect(favorites.heading).toBeVisible();
  await expect(favorites.cards).toHaveCount(1);
  await expect(favorites.title(advertisement.id), 'В избранном точное название созданного объявления').toHaveText(adData.title);
  await expect(favorites.link(advertisement.id), 'ID в ссылке совпадает с ID из API').toHaveAttribute('href', `/advertisements/${advertisement.id}`);
  await expect(favorites.heart(advertisement.id)).toHaveAttribute('aria-pressed', 'true');
});

test('обновление: карточка и выбранное сердечко сохраняются', async ({ page, adData, advertisements }) => {
  const advertisement = await advertisements.create(adData);
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await catalog.search(adData.title);
  await catalog.toggleFavorite(advertisement.id);
  await expect(catalog.heart(advertisement.id)).toHaveAttribute('aria-pressed', 'true');
  await catalog.openFavorites();
  await expect(favorites.title(advertisement.id)).toHaveText(adData.title);
  await favorites.reload();

  await expect(favorites.cards, 'После обновления остаётся одна избранная карточка').toHaveCount(1);
  await expect(favorites.title(advertisement.id)).toHaveText(adData.title);
  await expect(favorites.heart(advertisement.id), 'После обновления сердечко по-прежнему выбрано').toHaveAttribute('aria-pressed', 'true');
});

test('удаление: избранное пусто, сердечко в каталоге снято', async ({ page, adData, advertisements }) => {
  const advertisement = await advertisements.create(adData);
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await catalog.search(adData.title);
  await catalog.toggleFavorite(advertisement.id);
  await expect(catalog.heart(advertisement.id)).toHaveAttribute('aria-pressed', 'true');
  await catalog.openFavorites();
  await expect(favorites.title(advertisement.id)).toHaveText(adData.title);
  await favorites.toggleFavorite(advertisement.id);

  await expect(favorites.cardById(advertisement.id), 'Удалённая карточка исчезла из избранного').toHaveCount(0);
  await expect(favorites.cards).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await catalog.open();
  await catalog.search(adData.title);
  await expect(catalog.title(advertisement.id)).toHaveText(adData.title);
  await expect(catalog.heart(advertisement.id), 'После удаления в каталоге сердечко не выбрано').toHaveAttribute('aria-pressed', 'false');
});

test('поиск без совпадений: после очистки возвращаются две карточки', async ({ page, adData, advertisements }) => {
  const first = await advertisements.create(adData);
  const secondData = { ...adData, title: `${adData.title} 2` };
  const second = await advertisements.create(secondData);
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await catalog.search(adData.title);
  await catalog.toggleFavorite(first.id);
  await expect(catalog.heart(first.id)).toHaveAttribute('aria-pressed', 'true');
  await catalog.toggleFavorite(second.id);
  await expect(catalog.heart(second.id)).toHaveAttribute('aria-pressed', 'true');
  await catalog.openFavorites();
  await expect(favorites.cards).toHaveCount(2);
  await favorites.search('несуществующееслово');

  await expect(favorites.cards, 'Поиск без совпадений скрывает обе карточки').toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await favorites.search('');

  await expect(favorites.cards, 'Очистка поиска возвращает обе карточки').toHaveCount(2);
  await expect(favorites.title(first.id)).toHaveText(adData.title);
  await expect(favorites.title(second.id)).toHaveText(secondData.title);
  await expect(favorites.heart(first.id), 'У первой карточки сохранилось выбранное сердечко').toHaveAttribute('aria-pressed', 'true');
  await expect(favorites.heart(second.id), 'У второй карточки сохранилось выбранное сердечко').toHaveAttribute('aria-pressed', 'true');
});
