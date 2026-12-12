import { telegramApiClient } from '../adapters/telegram-bot-client.ts';
import { unrecognizedMessagePresenter } from '../presentation/unrecognized-message-presenter.ts';

export const unrecognizedMessageUseCase = {
  async execute({ chatId }: { chatId: number }) {
    await telegramApiClient.sendMessage(chatId, unrecognizedMessagePresenter.availableCommands());
  },
};
