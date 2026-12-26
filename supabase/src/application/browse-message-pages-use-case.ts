import { messageLogRepository } from '../adapters/message-log-repository.ts';

const pageSize = 5;
const maxPage = 429496729;

type BrowseMessagePagesInput = {
  page?: string;
  chatId?: string;
};

export const browseMessagePagesUseCase = {
  async execute({ page: rawPage = '1', chatId: rawChatId }: BrowseMessagePagesInput) {
    const page = Number(rawPage);
    if (!Number.isSafeInteger(page) || page < 1 || page > maxPage || String(page) !== rawPage) {
      return {
        ok: false,
        code: 'INVALID_QUERY',
        message: `Параметр page должен быть целым числом от 1 до ${maxPage}.`,
      } as const;
    }

    const chatId = rawChatId === undefined ? undefined : Number(rawChatId);
    if (chatId !== undefined &&
        (!Number.isSafeInteger(chatId) || chatId === 0 || String(chatId) !== rawChatId)) {
      return {
        ok: false,
        code: 'INVALID_QUERY',
        message: 'Параметр chatId должен быть ненулевым безопасным целым числом.',
      } as const;
    }

    let result;
    try {
      result = await messageLogRepository.listMessagePage({
        chatId,
        offset: (page - 1) * pageSize,
        limit: pageSize,
      });
    } catch (cause) {
      return { ok: false, code: 'DATA_UNAVAILABLE', cause } as const;
    }

    const messages = result.messages.map((row) => {
      const isAssistant = row.role === 'assistant';
      const userName = [row.author_first_name, row.author_last_name]
        .filter(Boolean)
        .join(' ');

      return {
        chatId: String(row.chat_id),
        telegramMessageId: String(row.telegram_message_id),
        role: row.role,
        author: {
          name: isAssistant ? 'Бот' : userName,
          username: isAssistant ? null : row.author_username,
        },
        text: row.text,
        sentAt: new Date(row.sent_at).toISOString(),
      };
    }).reverse();

    return {
      ok: true,
      data: {
        messages,
        pagination: {
          page,
          pageSize,
          totalItems: result.totalItems,
          totalPages: Math.ceil(result.totalItems / pageSize),
        },
      },
    } as const;
  },
};