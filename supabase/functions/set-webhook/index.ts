import { telegramApiClient } from "../../src/adapters/telegram-bot-client.mjs";
import { config } from "../../src/config.mjs";

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") {
      return new Response(null, { status: 405, headers: { Allow: "POST" } });
    }

    try {
      const webhookUrl = new URL(
        "/functions/v1/telegram-webhook",
        config.publicUrl,
      );
      await telegramApiClient.setWebhook(webhookUrl.href);
      return Response.json({ ok: true });
    } catch {
      return Response.json({ message: "Failed to register webhook" }, {
        status: 502,
      });
    }
  },
};
