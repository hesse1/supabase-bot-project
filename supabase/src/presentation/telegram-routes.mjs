import { telegramApiClient } from '../adapters/telegram-bot-client.mjs';
import { convertCurrencyUseCase } from '../application/convert-currency-use-case.mjs';
import { dogUseCase } from '../application/dog-use-case.mjs';
import { jokeUseCase } from '../application/joke-use-case.mjs';
import { populationUseCase } from '../application/population-use-case.mjs';
import { startMessageUseCase } from '../application/start-message-use-case.mjs';
import { timeUseCase } from '../application/time-use-case.mjs';
import { unknownCommandUseCase } from '../application/unknown-command-use-case.mjs';
import { weatherUseCase } from '../application/weather-use-case.mjs';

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

  switch (command) {
    case '/start':
      await startMessageUseCase.execute({ chatId, firstName: message.from?.first_name });
      break;
    case '/weather':
      await weatherUseCase.execute({ chatId, city: args.join(' ') });
      break;
    case '/time':
      await timeUseCase.execute({ chatId, city: args.join(' ') });
      break;
    case '/convert':
      await convertCurrencyUseCase.execute({ chatId, ...parseConvertArgs(args) });
      break;
    case '/joke': {
      const [category, ...typeWords] = args;
      const type = typeWords.join(' ') || undefined;
      await jokeUseCase.execute({ chatId, category, type });
      break;
    }
    case '/dog':
      await dogUseCase.execute({ chatId });
      break;
    case '/population': {
      const name = args.join(' ').normalize('NFC');
      if (/^\p{Script=Cyrillic}[\p{Script=Cyrillic}\p{Pd} .,'’()]*$/u.test(name)) {
        await populationUseCase.execute({ chatId, name });
      } else {
        await populationUseCase.execute({ chatId, codes: args.slice(0, -1), year: args.at(-1) });
      }
      break;
    }
    default:
      await unknownCommandUseCase.execute({ chatId });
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
