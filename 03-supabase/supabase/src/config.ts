interface Config {
  telegramToken: string;
  webhookSecret: string;
  weatherApiKey: string;
  publicUrl: string | undefined;
}

const deno = globalThis.Deno;
const getEnv = (name: string): string | undefined => deno ? deno.env.get(name) : process.env[name];

const values = {
  telegramToken: getEnv('API_TELEGRAM_TOKEN') || getEnv('TELEGRAM_BOT_TOKEN'),
  webhookSecret: getEnv('WEBHOOK_SECRET'),
  weatherApiKey: getEnv('WEATHER_API_KEY'),
  publicUrl: getEnv('PUBLIC_URL'),
};

function validateConfig(
  values: { [Field in keyof Config]: string | undefined },
): asserts values is Config {
  for (const [field, value] of Object.entries(values)) {
    if (deno && field === 'publicUrl') {
      continue;
    }
    if (!value?.trim()) {
      throw new Error(`Missing configuration value for "${field}"`);
    }
  }
}

validateConfig(values);
export const config: Config = values;
