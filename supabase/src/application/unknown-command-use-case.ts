import { telegramApiClient } from '../adapters/telegram-bot-client.ts';
import { unknownCommandPresenter } from '../presentation/unknown-command-presenter.ts';

export const unknownCommandUseCase = {
  async execute({ chatId }: { chatId: number }) {
    await telegramApiClient.sendMessage(chatId, unknownCommandPresenter.availableCommands());
  },
};
