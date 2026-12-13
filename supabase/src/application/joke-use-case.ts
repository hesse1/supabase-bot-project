import { JOKE_NOT_FOUND, jokeApiClient } from '../adapters/joke-api-client.ts';
import { telegramApiClient } from '../adapters/telegram-bot-client.ts';
import { jokePresenter } from '../presentation/joke-presenter.ts';

export const jokeUseCase = {
  async execute({ chatId, category, type }: { chatId: number; category?: string; type?: string }) {
    const categoryName = category?.toLowerCase();
    const requestedType = type?.toLowerCase();
    const isHelp = categoryName === 'help';
    const isPunchlineOnly = categoryName === 'punchline';

    if (requestedType && (requestedType !== 'punchline' || isHelp || isPunchlineOnly)) {
      await telegramApiClient.sendMessage(chatId, jokePresenter.invalidFormat());
      return;
    }

    if (isHelp) {
      await telegramApiClient.sendMessage(chatId, jokePresenter.help());
      return;
    }

    const jokeCategory = isPunchlineOnly ? undefined : category;
    const jokeType = isPunchlineOnly || requestedType === 'punchline' ? 'twopart' : undefined;
    if (jokeCategory && !/^[a-z]{1,64}$/i.test(jokeCategory)) {
      await telegramApiClient.sendMessage(chatId, jokePresenter.categoryNotFound(jokeCategory));
      return;
    }

    let joke;
    try {
      joke = await jokeApiClient.getRandom(jokeCategory?.toLowerCase(), jokeType);
    } catch (error) {
      const reply = jokeCategory && (error as { code?: unknown }).code === JOKE_NOT_FOUND
        ? jokePresenter.categoryNotFound(jokeCategory)
        : jokePresenter.jokeUnavailable();
      await telegramApiClient.sendMessage(chatId, reply);
      return;
    }

    await telegramApiClient.sendMessage(chatId, jokePresenter.joke(joke));
  },
};
