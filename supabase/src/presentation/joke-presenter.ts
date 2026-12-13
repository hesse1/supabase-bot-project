import type { Joke } from '../adapters/joke-api-client.ts';

const FORMAT_HINT = [
  'Формат: /joke [категория] [punchline]',
  'Категории: misc, programming, dark, pun, spooky, christmas. Любая категория — any.',
  'Например: /joke programming',
  'Шутка из двух частей: /joke punchline или /joke programming punchline',
].join('\n');
const MAX_CATEGORY_LABEL_LENGTH = 256;

export const jokePresenter = {
  help() {
    return FORMAT_HINT;
  },

  joke({ type, joke, setup, delivery }: Joke) {
    return type === 'single' ? joke : `😄 ${setup}\n\n${delivery}`;
  },

  invalidFormat() {
    return `🤔 Не понял запрос.\n${FORMAT_HINT}`;
  },

  categoryNotFound(category: string) {
    const characters = Array.from(category);
    const label = characters.length > MAX_CATEGORY_LABEL_LENGTH
      ? `${characters.slice(0, MAX_CATEGORY_LABEL_LENGTH).join('')}…`
      : category;
    return `❌ Не нашёл шуток в категории «${label}».\n${FORMAT_HINT}`;
  },

  jokeUnavailable() {
    return '⚠️ Сервис шуток сейчас недоступен, попробуй позже.';
  },
};
