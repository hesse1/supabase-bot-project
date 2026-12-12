interface FrankfurterResponse {
  message?: string;
  date?: string;
  rate?: unknown;
}

export interface ExchangeRate {
  rate: number;
  date?: string;
}

interface CurrencyError extends Error {
  code: 'UNKNOWN_CURRENCY';
  currency?: string;
}

export const frankfurterApiClient = {
  async getRate(from: string, to: string): Promise<ExchangeRate> {
    const sameCurrency = from === to;
    const path = sameCurrency ? `currency/${from}` : `rate/${from}/${to}`;
    const response = await fetch(`https://api.frankfurter.dev/v2/${path}`);
    if (sameCurrency && response.status === 404) {
      throw Object.assign(new Error(`Unknown currency: ${from}`), {
        code: 'UNKNOWN_CURRENCY',
        currency: from,
      });
    }
    const data: FrankfurterResponse | null = await response.json();

    if (response.status === 422) {
      const error: CurrencyError = Object.assign(
        new Error(data?.message ?? 'Invalid currency'),
        { code: 'UNKNOWN_CURRENCY' as const },
      );
      const currency = /^invalid currency:\s*([a-z]{3})$/i.exec(String(data?.message))?.[1]
        ?.toUpperCase();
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
    const { date, rate } = data ?? {};
    if (
      date === undefined || !/^\d{4}-\d{2}-\d{2}$/.test(String(date)) ||
      typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0
    ) {
      throw new Error('Frankfurter rate unavailable');
    }

    return { rate, date };
  },
};
