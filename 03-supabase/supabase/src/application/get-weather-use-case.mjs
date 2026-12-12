import { telegramApiClient } from '../adapters/telegram-bot-client.mjs';
import { weatherApiClient } from '../adapters/weather-api-client.mjs';
import { getWeatherPresenter } from '../presentation/get-weather-presenter.mjs';

export const getWeatherUseCase = {
  async execute({ chatId, city }) {
    if (!city) {
      await telegramApiClient.sendMessage(chatId, getWeatherPresenter.cityMissing());
      return;
    }

    let weather;
    try {
      weather = await weatherApiClient.getCurrent(city);
    } catch (error) {
      const reply = error.code === 'CITY_NOT_FOUND'
        ? getWeatherPresenter.cityNotFound(city)
        : getWeatherPresenter.weatherUnavailable();
      await telegramApiClient.sendMessage(chatId, reply);
      return;
    }

    await telegramApiClient.sendMessage(chatId, getWeatherPresenter.weather(weather));
  },
};
