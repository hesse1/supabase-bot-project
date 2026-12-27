import { telegramApiClient } from '../adapters/telegram-bot-client.ts';

let botUsernamePromise: Promise<string> | undefined;

export const resolveBotUsernameUseCase = {
  async execute({ addressedUsername }: {
    addressedUsername?: string;
  }): Promise<string | undefined> {
    if (!addressedUsername) return undefined;

    botUsernamePromise ??= telegramApiClient.getUsername()
      .then((username) => username.toLowerCase())
      .catch((error) => {
        botUsernamePromise = undefined;
        throw error;
      });

    return botUsernamePromise;
  },
};
