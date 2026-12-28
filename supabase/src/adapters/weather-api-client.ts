import { config } from '../config.ts';
import type { Weather } from '../types/command-results.ts';
import { fetchWithTimeout } from './fetch-with-timeout.ts';

export const CITY_NOT_FOUND = 'CITY_NOT_FOUND';

const WEATHER_API_CITY_NOT_FOUND = 1006;

type WeatherResponse = {
  error?: { code?: number };
  location?: { name: string; country: string; localtime: string };
  current?: {
    condition: { text: string };
    temp_c: number;
    feelslike_c: number;
    wind_kph: number;
    humidity: number;
  };
};

export const weatherApiClient = {
  async getCurrent(city: string): Promise<Weather> {
    if (!config.weatherApiKey) {
      throw new Error('WeatherAPI key missing');
    }

    const url = new URL('https://api.weatherapi.com/v1/current.json');
    url.search = new URLSearchParams({
      key: config.weatherApiKey,
      q: city,
      lang: 'ru',
    }).toString();

    const response = await fetchWithTimeout(url);
    const data: WeatherResponse | null = await response.json();

    if (response.status === 400 && data?.error?.code === WEATHER_API_CITY_NOT_FOUND) {
      const error = new Error('WeatherAPI city not found') as Error & { code?: typeof CITY_NOT_FOUND };
      error.code = CITY_NOT_FOUND;
      throw error;
    }

    const location = data?.location;
    const current = data?.current;
    const labels = [
      location?.name,
      location?.country,
      location?.localtime,
      current?.condition?.text,
    ];
    const readings = [
      current?.temp_c,
      current?.feelslike_c,
      current?.wind_kph,
      current?.humidity,
    ];
    if (
      !response.ok ||
      !labels.every((label) => typeof label === 'string' && label.trim()) ||
      !readings.every(Number.isFinite)
    ) {
      throw new Error('WeatherAPI conditions unavailable');
    }

    return {
      name: location!.name,
      country: location!.country,
      localTime: location!.localtime,
      condition: current!.condition.text,
      temperature: current!.temp_c,
      feelsLike: current!.feelslike_c,
      wind: current!.wind_kph,
      humidity: current!.humidity,
    };
  },
};
