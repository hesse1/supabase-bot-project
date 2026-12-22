function requiredEnv(name: string) {
  const normalizedValue = Deno.env.get(name)?.trim();
  if (!normalizedValue) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return normalizedValue;
}

const publicUrl = requiredEnv('PUBLIC_URL');

export const config = {
  telegramToken: requiredEnv('API_TELEGRAM_TOKEN'),
  webhookSecret: requiredEnv('WEBHOOK_SECRET'),
  weatherApiKey: requiredEnv('WEATHER_API_KEY'),
  publicUrl: publicUrl.replace(/\/$/, ''),
};
