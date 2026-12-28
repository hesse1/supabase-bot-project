import type { CityLocation } from '../types/command-results.ts';
import { fetchWithTimeout } from './fetch-with-timeout.ts';

export const geocodingApiClient = {
  baseUrl: 'https://geocoding-api.open-meteo.com/v1',

  async findCity(city: string): Promise<CityLocation | null> {
    const url = new URL(`${this.baseUrl}/search`);
    url.searchParams.set('name', city);
    url.searchParams.set('count', '1');
    url.searchParams.set('language', 'ru');

    const response = await fetchWithTimeout(url);

    if (!response.ok) {
      throw new Error('Geocoding API request failed');
    }

    const data: { results?: CityLocation[] } = await response.json();
    return data.results?.[0] ?? null;
  },
};
