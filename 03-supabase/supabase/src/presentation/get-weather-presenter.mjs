export const getWeatherPresenter = {
  formatHint: 'Формат: /weather <город>\nНапример: /weather Минск',

  weather({ name, country, localTime, condition, temperature, feelsLike, wind, humidity }) {
    return [
      `🌤 ${name}, ${country} (${localTime})`,
      `${condition}, ${temperature}°C (ощущается как ${feelsLike}°C)`,
      `Ветер ${wind} км/ч, влажность ${humidity}%`,
    ].join('\n');
  },

  cityMissing() {
    return `🤔 Не указан город.\n${this.formatHint}`;
  },

  cityNotFound(city) {
    const characters = Array.from(city);
    const cityLabel = characters.length > 256 ? `${characters.slice(0, 256).join('')}…` : city;
    return `❌ Не нашёл город «${cityLabel}».\n${this.formatHint}`;
  },

  weatherUnavailable() {
    return '⚠️ Сервис погоды сейчас недоступен, попробуй позже.';
  },
};
