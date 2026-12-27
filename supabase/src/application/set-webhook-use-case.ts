import { telegramApiClient } from '../adapters/telegram-bot-client.ts';

export const setWebhookUseCase = {
  async execute({ webhookUrl }: { webhookUrl: string }): Promise<void> {
    await telegramApiClient.setWebhook(webhookUrl);
  },
};
