import {
  type ConversationMessage,
  recordConversationUseCase,
} from './record-conversation-use-case.ts';
import { resolveBotUsernameUseCase } from './resolve-bot-username-use-case.ts';

export type IncomingTelegramMessage = Partial<Omit<ConversationMessage, 'chatId' | 'role'>>;

type ProcessTelegramUpdateInput = {
  chatId: number;
  incomingMessage: IncomingTelegramMessage;
  addressedUsername?: string;
  executeCommand: () => Promise<void>;
};

export const processTelegramUpdateUseCase = {
  async execute({
    chatId,
    incomingMessage,
    addressedUsername,
    executeCommand,
  }: ProcessTelegramUpdateInput): Promise<void> {
    const { telegramMessageId, sentAtSeconds, text, firstName, lastName, username } =
      incomingMessage;

    if (text !== undefined && telegramMessageId !== undefined && sentAtSeconds !== undefined) {
      await recordConversationUseCase.execute({
        chatId,
        telegramMessageId,
        sentAtSeconds,
        text,
        role: 'user',
        firstName: firstName ?? 'Неизвестный отправитель',
        lastName,
        username,
      });
    }

    const botUsername = await resolveBotUsernameUseCase.execute({ addressedUsername });
    if (addressedUsername && addressedUsername !== botUsername) return;

    await executeCommand();
  },
};
