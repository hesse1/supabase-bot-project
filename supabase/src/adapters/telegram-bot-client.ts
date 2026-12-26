import { config } from '../config.ts';
import { fetchWithTimeout } from './fetch-with-timeout.ts';

const baseUrl = `https://api.telegram.org/bot${config.telegramToken}`;

export type SentTelegramMessage = {
  message_id: number;
  date: number;
};

async function request<Result = unknown>(method: string, body: Record<string, string | number>): Promise<Result> {
  const response = await fetchWithTimeout(`${baseUrl}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data: { ok?: boolean; result: Result } | null = await response.json();

  if (!response.ok || data?.ok !== true) {
    throw new Error(`Telegram ${method} failed`);
  }
  return data.result;
}

export const telegramApiClient = {
  async getUsername() {
    const bot = await request<{ username?: string }>('getMe', {});
    const username = bot?.username;
    if (typeof username !== 'string' || !username) {
      throw new Error('Telegram getMe failed');
    }
    return username;
  },

  sendMessage(chatId: number, text: string) {
    return request<SentTelegramMessage>('sendMessage', { chat_id: chatId, text });
  },

  sendPhoto(chatId: number, photoUrl: string) {
    return request<SentTelegramMessage>('sendPhoto', { chat_id: chatId, photo: photoUrl });
  },

  setWebhook(webhookUrl: string) {
    return request('setWebhook', {
      url: webhookUrl,
      secret_token: config.webhookSecret,
    });
  },
};
