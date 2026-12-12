interface CurrencyConversion {
  amount: number;
  from: string;
  to: string;
  result: number;
  rate: number;
  date?: string;
}

export const convertCurrencyPresenter = {
  formatHint: 'Формат: /convert <сумма> <из валюты> <в валюту>\n' +
    'Например: /convert 100 USD EUR',

  conversion({ amount, from, to, result, rate, date }: CurrencyConversion) {
    const formattedAmount = amount.toLocaleString('en-US', { maximumSignificantDigits: 21 });
    const formattedResult = result.toLocaleString('en-US', { maximumFractionDigits: 4 });
    const rateLabel = date ? `Курс на ${date}` : 'Курс';

    return [
      `💱 ${formattedAmount} ${from} = ${formattedResult} ${to}`,
      `${rateLabel}: 1 ${from} = ${rate} ${to}`,
    ].join('\n');
  },

  invalidRequest() {
    return `🤔 Не понял запрос.\n${this.formatHint}`;
  },

  unknownCurrency(currency?: string) {
    const currencyLabel = currency ? ` (${currency})` : '';
    return `❌ Не знаю такую валюту${currencyLabel}.\n${this.formatHint}`;
  },

  rateUnavailable() {
    return '⚠️ Сервис курсов сейчас недоступен, попробуй позже.';
  },
};
