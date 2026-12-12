// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";
console.info("server started");
export default {
  fetch: withSupabase({
    auth: "none"
  }, async (req)=>{
    // GET /ping-pong?message=hello -> { "message": "hello" }
    const message = new URL(req.url).searchParams.get("message");
    return Response.json({
      message
    });
  })
};