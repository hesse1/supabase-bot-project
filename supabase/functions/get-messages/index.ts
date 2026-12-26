import { browseMessagePagesUseCase } from '../../src/application/browse-message-pages-use-case.ts';
import { handleAdminHistoryRequest } from '../../src/presentation/admin-history-http.ts';

export default {
  fetch(request: Request): Promise<Response> {
    return handleAdminHistoryRequest(request, async (params) => {
      for (const name of params.keys()) {
        if (name !== 'page' && name !== 'chatId') {
          return {
            ok: false,
            code: 'INVALID_QUERY',
            message: `Неизвестный параметр: ${name}.`,
          };
        }

        if (params.getAll(name).length > 1) {
          return {
            ok: false,
            code: 'INVALID_QUERY',
            message: `Параметр ${name} можно указать только один раз.`,
          };
        }
      }

      return browseMessagePagesUseCase.execute({
        page: params.get('page') ?? undefined,
        chatId: params.get('chatId') ?? undefined,
      });
    });
  },
};