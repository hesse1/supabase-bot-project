import { dogApiClient } from '../adapters/dog-api-client.ts';
import { dogPresenter } from '../presentation/dog-presenter.ts';
import { sendRecordedReply } from './send-recorded-reply.ts';

export const dogUseCase = {
  async execute({ chatId }: { chatId: number }) {
    let photoUrl;
    try {
      photoUrl = await dogApiClient.getRandomPhotoUrl();
    } catch {
      await sendRecordedReply.sendMessage(chatId, dogPresenter.photoUnavailable());
      return;
    }

    try {
      await sendRecordedReply.sendPhoto(chatId, photoUrl);
    } catch {
      await sendRecordedReply.sendMessage(chatId, dogPresenter.photoSendFailed());
    }
  },
};
