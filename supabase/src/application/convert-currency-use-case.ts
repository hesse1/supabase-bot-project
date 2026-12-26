import { currencyApiClient, UNKNOWN_CURRENCY, type UnknownCurrencyError } from '../adapters/currency-api-client.ts';
import { convertCurrencyPresenter } from '../presentation/convert-currency-presenter.ts';
import { sendRecordedReply } from './send-recorded-reply.ts';

export type ConvertCurrencyArgs = {
  amount?: number;
  from?: string;
  to?: string;
};

export const convertCurrencyUseCase = {
  async execute({ chatId, amount, from, to }: { chatId: number } & ConvertCurrencyArgs) {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0 || !from || !to) {
      await sendRecordedReply.sendMessage(chatId, convertCurrencyPresenter.invalidRequest());
      return;
    }

    const base = from.toUpperCase();
    const quote = to.toUpperCase();
    let exchange;
    try {
      exchange = await currencyApiClient.getRate(base, quote);
    } catch (error) {
      const currencyError = error as UnknownCurrencyError;
      const reply = currencyError.code === UNKNOWN_CURRENCY
        ? convertCurrencyPresenter.unknownCurrency(currencyError.currency)
        : convertCurrencyPresenter.rateUnavailable();
      await sendRecordedReply.sendMessage(chatId, reply);
      return;
    }

    const { rate, date } = exchange;
    const result = amount * rate;
    if (!Number.isFinite(result)) {
      await sendRecordedReply.sendMessage(chatId, convertCurrencyPresenter.invalidRequest());
      return;
    }

    await sendRecordedReply.sendMessage(
      chatId,
      convertCurrencyPresenter.conversion({ amount, from: base, to: quote, result, rate, date }),
    );
  },
};
