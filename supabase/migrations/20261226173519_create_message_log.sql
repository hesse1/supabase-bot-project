create table public.message_log (
  id bigint generated always as identity primary key,
  chat_id bigint not null,
  telegram_message_id bigint not null,
  role text not null,
  text text not null,
  sent_at timestamptz not null,
  author_first_name text,
  author_last_name text,
  author_username text,

  constraint message_log_role_check
    check (role in ('user', 'assistant')),
  constraint message_log_user_name_check
    check (role <> 'user' or author_first_name is not null),
  constraint message_log_chat_message_key
    unique (chat_id, telegram_message_id)
);

revoke all on table public.message_log
  from public, anon, authenticated, service_role;

grant select, insert on table public.message_log to service_role;