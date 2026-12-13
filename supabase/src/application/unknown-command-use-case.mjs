import { telegramApiClient } from '../adapters/telegram-bot-client.mjs';
import { unknownCommandPresenter } from '../presentation/unknown-command-presenter.mjs';

export const unknownCommandUseCase = {
  async execute({ chatId }) {
    await telegramApiClient.sendMessage(chatId, unknownCommandPresenter.availableCommands());
  },
};
