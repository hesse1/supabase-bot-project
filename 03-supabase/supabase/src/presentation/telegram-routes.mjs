import { telegramApiClient } from '../adapters/telegram-bot-client.mjs';
import { convertCurrencyUseCase } from '../application/convert-currency-use-case.mjs';
import { getWeatherUseCase } from '../application/get-weather-use-case.mjs';
import { startGreetingUseCase } from '../application/start-greeting-use-case.mjs';
import { unrecognizedMessageUseCase } from '../application/unrecognized-message-use-case.mjs';

let botUsernamePromise;

function getBotUsername() {
  botUsernamePromise ??= telegramApiClient.getUsername()
    .then((username) => username.toLowerCase())
    .catch((error) => {
      botUsernamePromise = undefined;
      throw error;
    });
  return botUsernamePromise;
}

export async function routeTelegramUpdate(update) {
  const message = update?.message;
  const chatId = message?.chat?.id;
  if (!Number.isSafeInteger(chatId)) {
    return;
  }

  const text = typeof message.text === 'string' ? message.text.trim() : '';
  const [firstWord, ...args] = text.split(/\s+/);
  const commandWord = firstWord.toLowerCase();
  const addressedCommand = /^(\/[a-z0-9_]+)@([a-z0-9_]+)$/.exec(commandWord);
  if (addressedCommand && addressedCommand[2] !== await getBotUsername()) {
    return;
  }
  const command = addressedCommand?.[1] ?? commandWord;

  try {
    switch (command) {
      case '/start':
        await startGreetingUseCase.execute({
          chatId,
          firstName: message.from?.first_name,
        });
        break;
      case '/convert':
        await convertCurrencyUseCase.execute({
          chatId,
          ...parseConvertArgs(args),
        });
        break;
      case '/weather':
        await getWeatherUseCase.execute({ chatId, city: args.join(' ') });
        break;
      default:
        await unrecognizedMessageUseCase.execute({ chatId });
    }
  } catch {
    console.error('Failed to process Telegram message');
  }
}

function parseConvertArgs(args) {
  if (args.length !== 3) {
    return {};
  }

  const [amountText, from, to] = args;
  const currencyCode = /^[a-z]{3}$/i;
  const input = {};
  if (/^\d+([.,]\d+)?$/.test(amountText)) {
    input.amount = Number(amountText.replace(',', '.'));
  }
  if (currencyCode.test(from)) {
    input.from = from;
  }
  if (currencyCode.test(to)) {
    input.to = to;
  }
  return input;
}
