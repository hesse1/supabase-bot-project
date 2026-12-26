import { messageLogRepository } from '../adapters/message-log-repository.ts';

export type ConversationMessage = {
  chatId: number;
  telegramMessageId: number;
  sentAtSeconds: number;
  role: 'user' | 'assistant';
  text: string;
  firstName?: string;
  lastName?: string;
  username?: string;
};

export const recordConversationUseCase = {
  async execute(message: ConversationMessage): Promise<void> {
    try {
      await messageLogRepository.save({
        chat_id: message.chatId,
        telegram_message_id: message.telegramMessageId,
        sent_at: new Date(message.sentAtSeconds * 1000).toISOString(),
        role: message.role,
        text: message.text,
        author_first_name: message.firstName,
        author_last_name: message.lastName,
        author_username: message.username,
      });
    } catch (error) {
      console.error('Failed to record Telegram message', error);
    }
  },
};
