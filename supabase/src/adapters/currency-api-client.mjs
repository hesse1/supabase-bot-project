import { fetchWithTimeout } from './fetch-with-timeout.mjs';

export const UNKNOWN_CURRENCY = 'UNKNOWN_CURRENCY';

export const currencyApiClient = {
  async getRate(from, to) {
    const sameCurrency = from === to;
    const path = sameCurrency ? `currency/${from}` : `rate/${from}/${to}`;
    const response = await fetchWithTimeout(`https://api.frankfurter.dev/v2/${path}`);
    if (sameCurrency && response.status === 404) {
      const error = new Error(`Unknown currency: ${from}`);
      error.code = UNKNOWN_CURRENCY;
      error.currency = from;
      throw error;
    }
    const data = await response.json();

    if (response.status === 422) {
      const error = new Error(data?.message ?? 'Invalid currency');
      error.code = UNKNOWN_CURRENCY;
      const currency = /^invalid currency:\s*([a-z]{3})$/i.exec(data?.message)?.[1]?.toUpperCase();
      if (currency === from || currency === to) {
        error.currency = currency;
      }
      throw error;
    }

    if (!response.ok) {
      throw new Error('Frankfurter request failed');
    }
    if (sameCurrency) {
      return { rate: 1 };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data?.date) ||
        !Number.isFinite(data?.rate) || data.rate <= 0) {
      throw new Error('Frankfurter rate unavailable');
    }

    return { rate: data.rate, date: data.date };
  },
};
