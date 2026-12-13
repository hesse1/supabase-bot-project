import { geocodingApiClient } from '../adapters/geocoding-api-client.mjs';
import { telegramApiClient } from '../adapters/telegram-bot-client.mjs';
import { timePresenter } from '../presentation/time-presenter.mjs';

export const timeUseCase = {
  async execute({ chatId, city }) {
    if (!city) {
      await telegramApiClient.sendMessage(chatId, timePresenter.cityMissing());
      return;
    }

    let text;
    try {
      const location = await geocodingApiClient.findCity(city);
      if (location && !location.timezone) {
        throw new Error('City timezone is missing');
      }
      text = location ? timePresenter.localTime(location, new Date()) : timePresenter.cityNotFound();
    } catch {
      text = timePresenter.timeUnavailable();
    }

    await telegramApiClient.sendMessage(chatId, text);
  },
};
