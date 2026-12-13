import { dogApiClient } from '../adapters/dog-api-client.ts';
import { telegramApiClient } from '../adapters/telegram-bot-client.ts';
import { dogPresenter } from '../presentation/dog-presenter.ts';

export const dogUseCase = {
  async execute({ chatId }: { chatId: number }) {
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
