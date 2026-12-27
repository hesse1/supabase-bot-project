import { setWebhookUseCase } from "../../src/application/set-webhook-use-case.ts";
import { config } from "../../src/config.ts";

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
      await setWebhookUseCase.execute({ webhookUrl: webhookUrl.href });
      return Response.json({ ok: true });
    } catch {
      return Response.json({ message: "Failed to register webhook" }, {
        status: 502,
      });
    }
  },
};
