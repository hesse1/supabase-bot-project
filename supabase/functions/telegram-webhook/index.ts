import { processTelegramUpdateUseCase } from "../../src/application/process-telegram-update-use-case.ts";
import { config } from "../../src/config.ts";
import {
  parseTelegramUpdate,
  prepareTelegramCommand,
  type TelegramUpdate,
} from "../../src/presentation/telegram-routes.ts";

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") {
      return new Response(null, { status: 405, headers: { Allow: "POST" } });
    }

    const secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
    if (secret !== config.webhookSecret) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const update: TelegramUpdate | null = await request.json().catch(() =>
      null
    );
    try {
      const parsed = parseTelegramUpdate(update);
      if (parsed) {
        await processTelegramUpdateUseCase.execute({
          chatId: parsed.chatId,
          incomingMessage: parsed.incomingMessage,
          addressedUsername: parsed.addressedUsername,
          executeCommand: prepareTelegramCommand(parsed),
        });
      }
    } catch {
      console.error("Failed to handle Telegram update");
    }

    return Response.json({ ok: true });
  },
};
