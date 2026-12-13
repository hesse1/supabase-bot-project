import { fetchWithTimeout } from './fetch-with-timeout.mjs';

export const JOKE_NOT_FOUND = 'JOKE_NOT_FOUND';

const JOKE_API_NO_MATCH = 106;

function isNonEmptyText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export const jokeApiClient = {
  async getRandom(category = 'Any', type) {
    const typeFilter = type ? `&type=${encodeURIComponent(type)}` : '';
    const url = `https://v2.jokeapi.dev/joke/${encodeURIComponent(category)}?safe-mode${typeFilter}`;
    const response = await fetchWithTimeout(url);
    const data = await response.json();

    if (response.status === 400 && data?.error === true && data.code === JOKE_API_NO_MATCH) {
      const error = new Error('JokeAPI found no matching joke');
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
