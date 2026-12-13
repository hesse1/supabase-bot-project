import type { weatherApiClient } from '../adapters/weather-api-client.ts';

type Weather = Awaited<ReturnType<typeof weatherApiClient.getCurrent>>;

const MAX_CITY_LABEL_LENGTH = 256;

export const weatherPresenter = {
  formatHint: 'Формат: /weather <город>\nНапример: /weather Минск',

  weather({ name, country, localTime, condition, temperature, feelsLike, wind, humidity }: Weather) {
    return [
      `🌤 ${name}, ${country} (${localTime})`,
      `${condition}, ${temperature}°C (ощущается как ${feelsLike}°C)`,
      `Ветер ${wind} км/ч, влажность ${humidity}%`,
    ].join('\n');
  },

  cityMissing() {
    return `🤔 Не указан город.\n${this.formatHint}`;
  },

  cityNotFound(city: string) {
    const characters = Array.from(city);
    const cityLabel = characters.length > MAX_CITY_LABEL_LENGTH
      ? `${characters.slice(0, MAX_CITY_LABEL_LENGTH).join('')}…`
      : city;
    return `❌ Не нашёл город «${cityLabel}».\n${this.formatHint}`;
  },

  weatherUnavailable() {
    return '⚠️ Сервис погоды сейчас недоступен, попробуй позже.';
  },
};
