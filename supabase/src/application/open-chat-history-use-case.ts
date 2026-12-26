import { messageLogRepository } from '../adapters/message-log-repository.ts';

export const openChatHistoryUseCase = {
  async execute() {
    let rows;
    try {
      rows = await messageLogRepository.listDialogs();
    } catch (cause) {
      return { ok: false, code: 'DATA_UNAVAILABLE', cause } as const;
    }

    const dialogs = rows.map((row) => {
      const name = [row.author_first_name, row.author_last_name]
        .filter(Boolean)
        .join(' ');

      return {
        chatId: String(row.chat_id),
        name: name || `Чат ${row.chat_id}`,
        username: row.author_username,
        lastMessage: {
          preview: Array.from(row.text).slice(0, 120).join(''),
          sentAt: new Date(row.sent_at).toISOString(),
          role: row.role,
        },
      };
    });

    return { ok: true, data: { dialogs } } as const;
  },
};