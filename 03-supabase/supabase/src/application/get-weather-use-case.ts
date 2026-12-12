import { telegramApiClient } from '../adapters/telegram-bot-client.ts';
import { weatherApiClient } from '../adapters/weather-api-client.ts';
import { getWeatherPresenter } from '../presentation/get-weather-presenter.ts';

export const getWeatherUseCase = {
  async execute({ chatId, city }: { chatId: number; city?: string }) {
    if (!city) {
      await telegramApiClient.sendMessage(chatId, getWeatherPresenter.cityMissing());
      return;
    }

    let weather;
    try {
      weather = await weatherApiClient.getCurrent(city);
    } catch (error) {
      const reply = typeof error === 'object' && error !== null &&
          'code' in error && error.code === 'CITY_NOT_FOUND'
        ? getWeatherPresenter.cityNotFound(city)
        : getWeatherPresenter.weatherUnavailable();
      await telegramApiClient.sendMessage(chatId, reply);
      return;
    }

    await telegramApiClient.sendMessage(chatId, getWeatherPresenter.weather(weather));
  },
};
