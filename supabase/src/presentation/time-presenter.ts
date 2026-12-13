import type { CityLocation } from '../adapters/geocoding-api-client.ts';

export const timePresenter = {
  localTime({ name, admin1, country, timezone }: CityLocation, date: Date) {
    const time = new Intl.DateTimeFormat('ru-RU', {
      timeZone: timezone,
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(date);
    const place = [name, admin1, country].filter(Boolean).join(', ');
    return `🕒 Местное время — ${place}: ${time} (${timezone}).`;
  },

  cityMissing() {
    return '🤔 Укажите город: /time Токио';
  },

  cityNotFound() {
    return '❌ Город не найден. Проверьте название и попробуйте ещё раз.';
  },

  timeUnavailable() {
    return '⚠️ Не удалось получить время. Попробуйте ещё раз позже.';
  },
};
