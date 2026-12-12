import { telegramApiClient } from '../adapters/telegram-bot-client.mjs';
import { startGreetingPresenter } from '../presentation/start-greeting-presenter.mjs';

export const startGreetingUseCase = {
  async execute({ chatId, firstName }) {
    await telegramApiClient.sendMessage(chatId, startGreetingPresenter.greeting(firstName));
  },
};
