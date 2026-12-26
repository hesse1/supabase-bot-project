import { openChatHistoryUseCase } from '../../src/application/open-chat-history-use-case.ts';
import { handleAdminHistoryRequest } from '../../src/presentation/admin-history-http.ts';

export default {
  fetch(request: Request): Promise<Response> {
    return handleAdminHistoryRequest(request, async (params) => {
      if (params.size > 0) {
        return {
          ok: false,
          code: 'INVALID_QUERY',
          message: 'get-dialogs не принимает параметры запроса.',
        };
      }

      return openChatHistoryUseCase.execute();
    });
  },
};