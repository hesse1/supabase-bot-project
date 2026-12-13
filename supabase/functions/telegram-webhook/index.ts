import { config } from "../../src/config.ts";
import {
  routeTelegramUpdate,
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

    const update: TelegramUpdate | null = await request.json().catch(() => null);
    try {
      await routeTelegramUpdate(update);
    } catch {
      console.error("Failed to handle Telegram update");
    }

    return Response.json({ ok: true });
  },
};
