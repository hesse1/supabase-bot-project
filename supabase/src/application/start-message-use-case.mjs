import { telegramApiClient } from '../adapters/telegram-bot-client.mjs';
import { startMessagePresenter } from '../presentation/start-message-presenter.mjs';

export const startMessageUseCase = {
  async execute({ chatId, firstName }) {
    await telegramApiClient.sendMessage(chatId, startMessagePresenter.greeting(firstName));
  },
};
