import { dogApiClient } from '../adapters/dog-api-client.mjs';
import { telegramApiClient } from '../adapters/telegram-bot-client.mjs';
import { dogPresenter } from '../presentation/dog-presenter.mjs';

export const dogUseCase = {
  async execute({ chatId }) {
    let photoUrl;
    try {
      photoUrl = await dogApiClient.getRandomPhotoUrl();
    } catch {
      await telegramApiClient.sendMessage(chatId, dogPresenter.photoUnavailable());
      return;
    }

    try {
      await telegramApiClient.sendPhoto(chatId, photoUrl);
    } catch {
      await telegramApiClient.sendMessage(chatId, dogPresenter.photoSendFailed());
    }
  },
};
