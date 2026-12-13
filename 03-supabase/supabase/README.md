# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

## Register the Telegram webhook

After deploying `telegram-webhook` and `set-webhook`, set `API_TELEGRAM_TOKEN` (or `TELEGRAM_BOT_TOKEN`), `WEBHOOK_SECRET`, and `PUBLIC_URL` in the Edge Function environment. Use the public base URL of the deployment or the HTTPS tunnel for `PUBLIC_URL`. Then send a POST request to register the webhook.

```sh
curl --fail-with-body -X POST 'https://<project-ref>.supabase.co/functions/v1/set-webhook'
```

The function registers `/functions/v1/telegram-webhook` at the base address configured in `PUBLIC_URL`.
