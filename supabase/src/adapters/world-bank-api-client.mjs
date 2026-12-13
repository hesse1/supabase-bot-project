import { fetchWithTimeout } from './fetch-with-timeout.mjs';

export const UNKNOWN_COUNTRY = 'UNKNOWN_COUNTRY';

const INVALID_VALUE = '120';

export const worldBankApiClient = {
  async getPopulation(codes, year) {
    const url = new URL(`https://api.worldbank.org/v2/country/${codes.join(';')}/indicator/SP.POP.TOTL`);
    url.search = new URLSearchParams({ date: year, format: 'json' });
    const response = await fetchWithTimeout(url);
    const data = await response.json();
    const [metadata, rows] = Array.isArray(data) ? data : [];

    // With the indicator, format and year validated, World Bank code 120 signals an invalid country.
    if ((response.ok || response.status === 404) && Array.isArray(metadata?.message) &&
        metadata.message.some((message) => String(message?.id) === INVALID_VALUE)) {
      const error = new Error('World Bank country code is unknown');
      error.code = UNKNOWN_COUNTRY;
      throw error;
    }

    if (!response.ok || !metadata || typeof metadata !== 'object' || Array.isArray(metadata) ||
        metadata.message !== undefined || data.length !== 2 || (rows !== null && !Array.isArray(rows))) {
      throw new Error('Unexpected World Bank population response');
    }

    return (rows ?? []).map((row) => {
      const code = row?.country?.id;
      const date = row?.date;
      const value = row?.value;
      if (typeof code !== 'string' || !/^[a-z]{2}$/i.test(code) ||
          typeof date !== 'string' || !/^\d{1,4}$/.test(date) ||
          (value !== null && (!Number.isSafeInteger(value) || value < 0))) {
        throw new Error('Invalid World Bank population record');
      }

      return { code: code.toUpperCase(), year: date.padStart(4, '0'), value };
    });
  },
};
