import { geocodingApiClient } from '../adapters/geocoding-api-client.ts';
import { telegramApiClient } from '../adapters/telegram-bot-client.ts';
import { timePresenter } from '../presentation/time-presenter.ts';

export const timeUseCase = {
  async execute({ chatId, city }: { chatId: number; city: string }) {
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
