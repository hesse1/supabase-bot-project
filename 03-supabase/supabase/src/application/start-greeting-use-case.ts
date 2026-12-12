import { telegramApiClient } from '../adapters/telegram-bot-client.ts';
import { startGreetingPresenter } from '../presentation/start-greeting-presenter.ts';

export const startGreetingUseCase = {
  async execute({ chatId, firstName }: { chatId: number; firstName?: unknown }) {
    await telegramApiClient.sendMessage(chatId, startGreetingPresenter.greeting(firstName));
  },
};
