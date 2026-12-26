import { unknownCommandPresenter } from '../presentation/unknown-command-presenter.ts';
import { sendRecordedReply } from './send-recorded-reply.ts';

export const unknownCommandUseCase = {
  async execute({ chatId }: { chatId: number }) {
    await sendRecordedReply.sendMessage(chatId, unknownCommandPresenter.availableCommands());
  },
};
