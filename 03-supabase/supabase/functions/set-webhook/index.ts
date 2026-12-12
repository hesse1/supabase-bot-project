import { telegramApiClient } from '../../src/adapters/telegram-bot-client.ts';

export default {
  async fetch(request: Request): Promise<Response> {
    const publicUrl = Deno.env.get('PUBLIC_URL')?.trim();
    if (!publicUrl) {
      return Response.json({ message: 'Missing webhook base URL' }, {
        status: 500,
      });
    }

    try {
      const webhookUrl = new URL('/functions/v1/telegram-webhook', publicUrl);
      await telegramApiClient.setWebhook(webhookUrl.href);
      return Response.json({ ok: true });
    } catch {
      return Response.json({
        message: 'Failed to register the Telegram webhook',
      }, { status: 502 });
    }
  },
};
