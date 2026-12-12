const deno = globalThis.Deno;
const getEnv = (name) => deno ? deno.env.get(name) : process.env[name];

export const config = {
  telegramToken: getEnv('API_TELEGRAM_TOKEN') || getEnv('TELEGRAM_BOT_TOKEN'),
  webhookSecret: getEnv('WEBHOOK_SECRET'),
  weatherApiKey: getEnv('WEATHER_API_KEY'),
  publicUrl: getEnv('PUBLIC_URL'),
};

for (const [field, value] of Object.entries(config)) {
  if (deno && field === 'publicUrl') {
    continue;
  }
  if (!value?.trim()) {
    throw new Error(`Missing configuration value for "${field}"`);
  }
}
