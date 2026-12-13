import { currencyApiClient, UNKNOWN_CURRENCY } from '../adapters/currency-api-client.mjs';
import { telegramApiClient } from '../adapters/telegram-bot-client.mjs';
import { convertCurrencyPresenter } from '../presentation/convert-currency-presenter.mjs';

export const convertCurrencyUseCase = {
  async execute({ chatId, amount, from, to }) {
    if (!Number.isFinite(amount) || amount <= 0 || !from || !to) {
      await telegramApiClient.sendMessage(chatId, convertCurrencyPresenter.invalidRequest());
      return;
    }

    const base = from.toUpperCase();
    const quote = to.toUpperCase();
    let exchange;
    try {
      exchange = await currencyApiClient.getRate(base, quote);
    } catch (error) {
      const reply = error.code === UNKNOWN_CURRENCY
        ? convertCurrencyPresenter.unknownCurrency(error.currency)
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
