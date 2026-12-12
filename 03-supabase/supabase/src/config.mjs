export const config = {
  telegramToken: process.env.API_TELEGRAM_TOKEN,
  webhookSecret: process.env.WEBHOOK_SECRET,
  weatherApiKey: process.env.WEATHER_API_KEY,
  publicUrl: process.env.PUBLIC_URL,
};

for (const [field, value] of Object.entries(config)) {
  if (!value?.trim()) {
    throw new Error(`Missing configuration value for "${field}"`);
  }
}
