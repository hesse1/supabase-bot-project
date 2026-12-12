import { config } from "../../src/config.mjs";
import { routeTelegramUpdate } from "../../src/presentation/telegram-routes.mjs";

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") {
      return Response.json({ message: "Method not allowed" }, {
        status: 405,
        headers: { Allow: "POST" },
      });
    }

    const secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
    if (!config.webhookSecret || secret !== config.webhookSecret) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const update = await request.json().catch(() => null);
    try {
      await routeTelegramUpdate(update);
    } catch {
      console.error("Failed to route Telegram update");
      return Response.json({ message: "Service unavailable" }, { status: 503 });
    }

    return Response.json({ ok: true });
  },
};
