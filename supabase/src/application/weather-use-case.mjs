import { telegramApiClient } from '../adapters/telegram-bot-client.mjs';
import { CITY_NOT_FOUND, weatherApiClient } from '../adapters/weather-api-client.mjs';
import { weatherPresenter } from '../presentation/weather-presenter.mjs';

export const weatherUseCase = {
  async execute({ chatId, city }) {
    if (!city) {
      await telegramApiClient.sendMessage(chatId, weatherPresenter.cityMissing());
      return;
    }

    let weather;
    try {
      weather = await weatherApiClient.getCurrent(city);
    } catch (error) {
      const reply = error.code === CITY_NOT_FOUND
        ? weatherPresenter.cityNotFound(city)
        : weatherPresenter.weatherUnavailable();
      await telegramApiClient.sendMessage(chatId, reply);
      return;
    }

    await telegramApiClient.sendMessage(chatId, weatherPresenter.weather(weather));
  },
};
