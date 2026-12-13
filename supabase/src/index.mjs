import { serve } from '@hono/node-server';
import { Hono } from 'hono';

import { telegramApiClient } from './adapters/telegram-bot-client.mjs';
import { config } from './config.mjs';
import { BOT_USERNAME_CONTEXT_KEY, telegramRoutes } from './presentation/telegram-routes.mjs';

const botUsername = await telegramApiClient.getUsername().catch(() => {
  throw new Error('Failed to get the Telegram bot username');
});
const app = new Hono();

app.get('/health', (context) => context.json({ status: 'ok' }));

app.use('/telegram/webhook', async (context, next) => {
  context.set(BOT_USERNAME_CONTEXT_KEY, botUsername.toLowerCase());
  await next();
});

app.route('/telegram', telegramRoutes);
app.notFound((context) => context.json({ message: 'Not found' }, 404));

const server = serve({ fetch: app.fetch, hostname: '0.0.0.0', port: config.port }, async (info) => {
  try {
    await telegramApiClient.setWebhook(`${config.publicUrl}/telegram/webhook`);
    console.log(`Server is running on port ${info.port}`);
  } catch {
    console.error('Failed to register the Telegram webhook');
    process.exitCode = 1;
    server.close();
  }
});
