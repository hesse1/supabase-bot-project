import { frankfurterApiClient } from '../adapters/frankfurter-api-client.ts';
import { telegramApiClient } from '../adapters/telegram-bot-client.ts';
import { convertCurrencyPresenter } from '../presentation/convert-currency-presenter.ts';

export interface ConvertCurrencyArgs {
  amount?: number;
  from?: string;
  to?: string;
}

interface ConvertCurrencyInput extends ConvertCurrencyArgs {
  chatId: number;
}

export const convertCurrencyUseCase = {
  async execute({ chatId, amount, from, to }: ConvertCurrencyInput) {
    if (amount === undefined || !Number.isFinite(amount) || amount <= 0 || !from || !to) {
      await telegramApiClient.sendMessage(chatId, convertCurrencyPresenter.invalidRequest());
      return;
    }

    const base = from.toUpperCase();
    const quote = to.toUpperCase();
    let exchange;
    try {
      exchange = await frankfurterApiClient.getRate(base, quote);
    } catch (error) {
      const reply = typeof error === 'object' && error !== null &&
          'code' in error && error.code === 'UNKNOWN_CURRENCY'
        ? convertCurrencyPresenter.unknownCurrency(
          'currency' in error && typeof error.currency === 'string' ? error.currency : undefined,
        )
        : convertCurrencyPresenter.rateUnavailable();
      await telegramApiClient.sendMessage(chatId, reply);
      return;
    }

    const { rate, date } = exchange;
    const result = amount * rate;
    if (!Number.isFinite(result)) {
      await telegramApiClient.sendMessage(chatId, convertCurrencyPresenter.invalidRequest());
      return;
    }

    await telegramApiClient.sendMessage(
      chatId,
      convertCurrencyPresenter.conversion({ amount, from: base, to: quote, result, rate, date }),
    );
  },
};
