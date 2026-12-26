import { type ConvertCurrencyArgs, convertCurrencyUseCase } from '../application/convert-currency-use-case.ts';
import { dogUseCase } from '../application/dog-use-case.ts';
import { jokeUseCase } from '../application/joke-use-case.ts';
import { populationUseCase } from '../application/population-use-case.ts';
import type { ConversationMessage } from '../application/record-conversation-use-case.ts';
import { startMessageUseCase } from '../application/start-message-use-case.ts';
import { timeUseCase } from '../application/time-use-case.ts';
import { unknownCommandUseCase } from '../application/unknown-command-use-case.ts';
import { weatherUseCase } from '../application/weather-use-case.ts';

export type TelegramUpdate = {
  message?: {
    chat?: { id?: unknown };
    message_id?: unknown;
    date?: unknown;
    text?: unknown;
    from?: {
      first_name?: unknown;
      last_name?: unknown;
      username?: unknown;
    };
  };
};

type ParsedTelegramUpdate = {
  chatId: number;
  firstName?: unknown;
  command: string;
  args: string[];
  addressedUsername?: string;
  incomingMessage?: Omit<ConversationMessage, 'chatId' | 'role'>;
};

export function parseTelegramUpdate(update: TelegramUpdate | null): ParsedTelegramUpdate | undefined {
  const message = update?.message;
  const chatId = message?.chat?.id;

  if (!message || typeof chatId !== 'number' || !Number.isSafeInteger(chatId)) {
    return;
  }

  const { message_id: messageId, date, text: originalText, from } = message;
  const incomingMessage =
    typeof originalText === 'string' &&
      typeof messageId === 'number' && Number.isSafeInteger(messageId) &&
      typeof date === 'number' && Number.isSafeInteger(date)
      ? {
        telegramMessageId: messageId,
        sentAtSeconds: date,
        text: originalText,
        firstName: typeof from?.first_name === 'string' ? from.first_name : 'Неизвестный отправитель',
        lastName: typeof from?.last_name === 'string' ? from.last_name : undefined,
        username: typeof from?.username === 'string' ? from.username : undefined,
      }
      : undefined;

  const text = typeof originalText === 'string' ? originalText.trim() : '';
  const [firstWord, ...args] = text.split(/\s+/);
  const commandWord = firstWord.toLowerCase();
  const addressedCommand = /^(\/[a-z0-9_]+)@([a-z0-9_]+)$/.exec(commandWord);
  return {
    chatId,
    firstName: from?.first_name,
    command: addressedCommand?.[1] ?? commandWord,
    args,
    addressedUsername: addressedCommand?.[2],
    incomingMessage,
  };
}

export async function routeTelegramUpdate(
  { chatId, firstName, command, args, addressedUsername }: ParsedTelegramUpdate,
  botUsername?: string,
) {
  if (addressedUsername && addressedUsername !== botUsername) {
    return;
  }

  switch (command) {
    case '/start':
      await startMessageUseCase.execute({ chatId, firstName });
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

function parseConvertArgs(args: string[]): ConvertCurrencyArgs {
  if (args.length !== 3) {
    return {};
  }

  const [amountText, from, to] = args;
  const currencyCode = /^[a-z]{3}$/i;
  const input: ConvertCurrencyArgs = {};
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
