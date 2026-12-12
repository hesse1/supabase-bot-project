import { serve } from '@hono/node-server';
import { Hono } from 'hono';

import { telegramRoutes } from './src/presentation/telegram-routes.mjs';
import { telegramApiClient } from './src/adapters/telegram-bot-client.mjs';
import { config } from './src/config.mjs';

const webhookUrl = `${config.publicUrl}/telegram/webhook`;

const botUsername = await telegramApiClient.getUsername().catch(() => {
  throw new Error('Failed to get the Telegram bot username');
});
const app = new Hono();

app.use('/telegram/webhook', async (context, next) => {
  context.set('botUsername', botUsername.toLowerCase());
  await next();
});
app.route('/telegram', telegramRoutes);

app.notFound((context) => context.json({ message: 'Not found' }, 404));

const server = serve({ fetch: app.fetch, port: 3002 }, async (info) => {
  try {
    await telegramApiClient.setWebhook(webhookUrl);
    console.log('Server is running on http://localhost:' + info.port);
  } catch {
    console.error('Failed to register the Telegram webhook');
    process.exitCode = 1;
    server.close();
  }
});
