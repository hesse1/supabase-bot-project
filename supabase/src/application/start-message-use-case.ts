import { telegramApiClient } from '../adapters/telegram-bot-client.ts';
import { startMessagePresenter } from '../presentation/start-message-presenter.ts';

export const startMessageUseCase = {
  async execute({ chatId, firstName }: { chatId: number; firstName?: unknown }) {
    await telegramApiClient.sendMessage(chatId, startMessagePresenter.greeting(firstName));
  },
};
