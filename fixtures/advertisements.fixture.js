import { randomUUID } from 'node:crypto';
import { test as base, expect } from './auth.fixture.js';
import { createAdvertisement, deleteTestAdvertisement, isCreationRequest } from '../helpers/advertisements.js';

export const test = base.extend({
  adData: async ({}, use) => {
    await use({
      title: `Лаба ${randomUUID()}`,
      description: 'Настольная лампа в хорошем состоянии. Проверка публикации объявления.',
      price: 1250,
      quantity: 3,
    });
  },
  advertisements: async ({ request, authSession, page }, use) => {
    const created = [];
    const pending = [];
    const errors = [];

    function rememberCreation(response) {
      if (isCreationRequest(response.request()) && response.status() === 201) {
        pending.push(response.json().then(advertisement => {
          if (!advertisement.id) {
            throw new Error('В ответе публикации через UI отсутствует ID');
          }
          created.push(advertisement);
        }).catch(error => errors.push(error)));
      }
    }

    page.on('response', rememberCreation);
    try {
      await use({
        created,
        async create(data) {
          const advertisement = await createAdvertisement(request, authSession, data);
          created.push(advertisement);
          return advertisement;
        },
      });
    } finally {
      page.off('response', rememberCreation);
      await Promise.all(pending);
      for (const advertisement of created) {
        try {
          await deleteTestAdvertisement(request, authSession, advertisement.id);
        } catch (error) {
          errors.push(error);
        }
      }
      if (errors.length > 0) {
        throw new AggregateError(errors, 'Не удалось сохранить ID или очистить тестовые объявления');
      }
    }
  },
  creationRequests: async ({ page, advertisements }, use) => {
    const requests = [];
    function rememberRequest(request) {
      if (isCreationRequest(request)) {
        requests.push(request);
      }
    }
    page.on('request', rememberRequest);
    try {
      await use(requests);
    } finally {
      page.off('request', rememberRequest);
    }
  },
});

export { expect };
