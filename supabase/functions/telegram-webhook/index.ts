import { telegramApiClient } from "../../src/adapters/telegram-bot-client.ts";
import { recordConversationUseCase } from "../../src/application/record-conversation-use-case.ts";
import { config } from "../../src/config.ts";
import {
  parseTelegramUpdate,
  routeTelegramUpdate,
  type TelegramUpdate,
} from "../../src/presentation/telegram-routes.ts";

let botUsernamePromise: Promise<string> | undefined;

function getBotUsername() {
  botUsernamePromise ??= telegramApiClient.getUsername()
    .then((username) => username.toLowerCase())
    .catch((error) => {
      botUsernamePromise = undefined;
      throw error;
    });
  return botUsernamePromise;
}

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
        if (parsed.incomingMessage) {
          await recordConversationUseCase.execute({
            ...parsed.incomingMessage,
            chatId: parsed.chatId,
            role: "user",
          });
        }

        const botUsername = parsed.addressedUsername
          ? await getBotUsername()
          : undefined;
        await routeTelegramUpdate(parsed, botUsername);
      }
    } catch {
      console.error("Failed to handle Telegram update");
    }

    return Response.json({ ok: true });
  },
};
