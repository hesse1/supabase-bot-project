import { type SentTelegramMessage, telegramApiClient } from '../adapters/telegram-bot-client.ts';
import { recordConversationUseCase } from './record-conversation-use-case.ts';

async function recordReply(chatId: number, sent: SentTelegramMessage, text: string): Promise<void> {
  if (sent.message_id === 0) {
    return;
  }

  await recordConversationUseCase.execute({
    chatId,
    telegramMessageId: sent.message_id,
    sentAtSeconds: sent.date,
    role: 'assistant',
    text,
  });
}

export const sendRecordedReply = {
  async sendMessage(chatId: number, text: string): Promise<void> {
    const sent = await telegramApiClient.sendMessage(chatId, text);
    await recordReply(chatId, sent, text);
  },

  async sendPhoto(chatId: number, photoUrl: string): Promise<void> {
    const sent = await telegramApiClient.sendPhoto(chatId, photoUrl);
    await recordReply(chatId, sent, `[фото] ${photoUrl}`);
  },
};
