import { config } from '../config.ts';

interface WeatherApiResponse {
  error?: { code?: unknown };
  location?: {
    name?: unknown;
    country?: unknown;
    localtime?: unknown;
  };
  current?: {
    condition?: { text?: unknown };
    temp_c?: unknown;
    feelslike_c?: unknown;
    wind_kph?: unknown;
    humidity?: unknown;
  };
}

export interface WeatherConditions {
  name: string;
  country: string;
  localTime: string;
  condition: string;
  temperature: number;
  feelsLike: number;
  wind: number;
  humidity: number;
}

export const weatherApiClient = {
  async getCurrent(city: string): Promise<WeatherConditions> {
    if (!config.weatherApiKey) {
      throw new Error('WeatherAPI key missing');
    }

    const url = new URL('https://api.weatherapi.com/v1/current.json');
    url.search = new URLSearchParams({
      key: config.weatherApiKey,
      q: city,
      lang: 'ru',
    }).toString();

    const response = await fetch(url);
    const data: WeatherApiResponse | null = await response.json();

    if (response.status === 400 && data?.error?.code === 1006) {
      throw Object.assign(new Error('WeatherAPI city not found'), { code: 'CITY_NOT_FOUND' });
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
      !labels.every((label): label is string => typeof label === 'string' && !!label.trim()) ||
      !readings.every((reading): reading is number => Number.isFinite(reading))
    ) {
      throw new Error('WeatherAPI conditions unavailable');
    }

    const [name, country, localTime, condition] = labels;
    const [temperature, feelsLike, wind, humidity] = readings;
    return { name, country, localTime, condition, temperature, feelsLike, wind, humidity };
  },
};
