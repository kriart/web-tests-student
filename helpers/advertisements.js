import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function isCreationRequest(request) {
  return request.method() === 'POST'
    && new URL(request.url()).pathname === '/api/v1/advertisement';
}

export async function createAdvertisement(request, auth, data) {
  const response = await request.post('/api/v1/advertisement', {
    headers: { Authorization: `Bearer ${auth.token}` },
    multipart: {
      title: data.title,
      description: data.description,
      price: String(data.price),
      quantity: String(data.quantity),
      photos: {
        name: 'test-photo.png',
        mimeType: 'image/png',
        buffer: await readFile(photoPath),
      },
    },
  });
  if (response.status() !== 201) {
    throw new Error(`Создание объявления: ожидался HTTP 201, получен ${response.status()}`);
  }
  const advertisement = await response.json();
  if (!advertisement.id) {
    throw new Error('В ответе создания объявления отсутствует ID');
  }
  return advertisement;
}

export async function deleteTestAdvertisement(request, auth, id) {
  const options = {
    params: { id },
    headers: { Authorization: `Bearer ${auth.token}` },
  };
  const response = await request.get('/api/v1/advertisement', options);
  if (response.status() === 404) {
    return;
  }
  if (response.status() !== 200) {
    throw new Error(`Проверка владельца ${id}: ожидался HTTP 200, получен ${response.status()}`);
  }
  const advertisement = await response.json();
  if (advertisement.user_id !== auth.user.id) {
    throw new Error(`Удаление ${id} отменено: владелец ${advertisement.user_id}, ожидался ${auth.user.id}`);
  }
  const deletion = await request.delete('/api/v1/advertisement', options);
  if (deletion.status() !== 204) {
    throw new Error(`Удаление ${id}: ожидался HTTP 204, получен ${deletion.status()}`);
  }
  const check = await request.get('/api/v1/advertisement', options);
  if (check.status() !== 404) {
    throw new Error(`После удаления ${id} ожидался HTTP 404, получен ${check.status()}`);
  }
}
