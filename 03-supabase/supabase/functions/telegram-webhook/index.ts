// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";
console.info("server started");
 
addEventListener("beforeunload", (ev) => {
  // @ts-ignore detail is a Supabase runtime extension
  console.log("worker shutting down, reason:", ev.detail?.reason);
});
 
const BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN");
const DELAYED_REPLY_MS = 15_000;
 
async function sendMessage(chatId: number, text: string) {
  const res = await fetch(
    `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    },
  );
  if (!res.ok) {
    console.error("sendMessage failed", res.status, await res.text());
  }
}
 
export default {
  fetch: withSupabase({ auth: "none" }, async (req) => {
    // No secret_token validation on purpose: any POST is treated as a Telegram update
    const update = await req.json().catch(() => null);
    const message = update?.message;
    if (!message?.chat?.id) {
      return Response.json({ ok: true });
    }
 
    const chatId = message.chat.id;
    const text = `🏓 pong: ${message.text ?? ""}`;
    await sendMessage(chatId, text);
 
    // Plain setTimeout: it will NOT reliably fire in an Edge Function
    setTimeout(async () => {
      await sendMessage(chatId, text).catch((e) => console.error(e));
    }, DELAYED_REPLY_MS);
 
    return Response.json({ ok: true });
  }),
};