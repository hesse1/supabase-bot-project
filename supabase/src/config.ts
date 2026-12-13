function requiredEnv(name: string, value = Deno.env.get(name)) {
  const normalizedValue = value?.trim();
  if (!normalizedValue) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return normalizedValue;
}

const publicUrl = requiredEnv(
  'PUBLIC_URL',
  Deno.env.get('PUBLIC_URL')?.trim() || Deno.env.get('RENDER_EXTERNAL_URL'),
);
const port = Number(Deno.env.get('PORT') ?? 3002);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535');
}

export const config = {
  telegramToken: requiredEnv('API_TELEGRAM_TOKEN'),
  webhookSecret: requiredEnv('WEBHOOK_SECRET'),
  weatherApiKey: requiredEnv('WEATHER_API_KEY'),
  publicUrl: publicUrl.replace(/\/$/, ''),
  port,
};
