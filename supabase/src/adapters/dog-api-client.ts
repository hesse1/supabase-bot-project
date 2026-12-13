import { fetchWithTimeout } from './fetch-with-timeout.ts';

export const dogApiClient = {
  async getRandomPhotoUrl() {
    const response = await fetchWithTimeout('https://dog.ceo/api/breeds/image/random');
    const data: { status?: string; message?: unknown } | null = await response.json();

    if (!response.ok || data?.status !== 'success' || typeof data.message !== 'string') {
      throw new Error('Dog CEO photo unavailable');
    }

    const photoUrl = URL.parse(data.message);
    if (!photoUrl || !['http:', 'https:'].includes(photoUrl.protocol)) {
      throw new Error('Dog CEO returned an invalid photo URL');
    }

    return photoUrl.href;
  },
};
