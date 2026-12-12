import { config } from '../config.ts';

interface TelegramResponse<Result = unknown> {
  ok?: unknown;
  result?: Result;
}

interface TelegramBotProfile {
  username?: unknown;
}

export const telegramApiClient = {
  baseUrl: `https://api.telegram.org/bot${config.telegramToken}`,

  async getUsername() {
    const response = await fetch(`${this.baseUrl}/getMe`);
    const data: TelegramResponse<TelegramBotProfile> | null = await response.json();
    const username = data?.result?.username;

    if (
      !response.ok ||
      data?.ok !== true ||
      typeof username !== 'string' ||
      !username
    ) {
      throw new Error('Telegram getMe failed');
    }

    return username;
  },

  async sendMessage(chatId: number | string, text: string) {
    const response = await fetch(`${this.baseUrl}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    const data: TelegramResponse | null = await response.json();

    if (!response.ok || data?.ok !== true) {
      throw new Error('Telegram sendMessage failed');
    }

    return data.result;
  },

  async setWebhook(webhookUrl: string) {
    const response = await fetch(`${this.baseUrl}/setWebhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: webhookUrl,
        secret_token: config.webhookSecret,
      }),
    });
    const data: TelegramResponse | null = await response.json();

    if (!response.ok || data?.ok !== true) {
      throw new Error('Telegram setWebhook failed');
    }

    return data.result;
  },
};
