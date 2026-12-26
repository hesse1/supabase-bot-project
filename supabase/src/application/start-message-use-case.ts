import { startMessagePresenter } from '../presentation/start-message-presenter.ts';
import { sendRecordedReply } from './send-recorded-reply.ts';

export const startMessageUseCase = {
  async execute({ chatId, firstName }: { chatId: number; firstName?: unknown }) {
    await sendRecordedReply.sendMessage(chatId, startMessagePresenter.greeting(firstName));
  },
};
