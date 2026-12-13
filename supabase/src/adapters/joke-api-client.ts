import { fetchWithTimeout } from './fetch-with-timeout.ts';

export const JOKE_NOT_FOUND = 'JOKE_NOT_FOUND';

const JOKE_API_NO_MATCH = 106;

export type Joke =
  | { type: 'single'; joke: string; setup?: never; delivery?: never }
  | { type: 'twopart'; joke?: never; setup: string; delivery: string };

type JokeResponse = {
  error?: boolean;
  code?: number;
  safe?: boolean;
  type?: string;
  joke?: unknown;
  setup?: unknown;
  delivery?: unknown;
};

function isNonEmptyText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export const jokeApiClient = {
  async getRandom(category = 'Any', type?: Joke['type']): Promise<Joke> {
    const typeFilter = type ? `&type=${encodeURIComponent(type)}` : '';
    const url = `https://v2.jokeapi.dev/joke/${encodeURIComponent(category)}?safe-mode${typeFilter}`;
    const response = await fetchWithTimeout(url);
    const data: JokeResponse | null = await response.json();

    if (response.status === 400 && data?.error === true && data.code === JOKE_API_NO_MATCH) {
      const error = new Error('JokeAPI found no matching joke') as Error & { code?: typeof JOKE_NOT_FOUND };
      error.code = JOKE_NOT_FOUND;
      throw error;
    }

    if (!response.ok || data?.error !== false || data.safe === false || (type && data.type !== type)) {
      throw new Error('JokeAPI joke unavailable');
    }

    if (data.type === 'single' && isNonEmptyText(data.joke)) {
      return { type: 'single', joke: data.joke };
    }
    if (data.type === 'twopart' && isNonEmptyText(data.setup) && isNonEmptyText(data.delivery)) {
      return { type: 'twopart', setup: data.setup, delivery: data.delivery };
    }

    throw new Error('JokeAPI returned an invalid joke');
  },
};
