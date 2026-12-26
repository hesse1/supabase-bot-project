import { CITY_NOT_FOUND, weatherApiClient } from '../adapters/weather-api-client.ts';
import { weatherPresenter } from '../presentation/weather-presenter.ts';
import { sendRecordedReply } from './send-recorded-reply.ts';

export const weatherUseCase = {
  async execute({ chatId, city }: { chatId: number; city: string }) {
    if (!city) {
      await sendRecordedReply.sendMessage(chatId, weatherPresenter.cityMissing());
      return;
    }

    let weather;
    try {
      weather = await weatherApiClient.getCurrent(city);
    } catch (error) {
      const reply = (error as { code?: unknown }).code === CITY_NOT_FOUND
        ? weatherPresenter.cityNotFound(city)
        : weatherPresenter.weatherUnavailable();
      await sendRecordedReply.sendMessage(chatId, reply);
      return;
    }

    await sendRecordedReply.sendMessage(chatId, weatherPresenter.weather(weather));
  },
};
