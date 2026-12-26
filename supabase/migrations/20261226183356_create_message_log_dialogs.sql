create view public.message_log_dialogs as
select distinct on (message.chat_id)
  message.chat_id,
  message.id,
  message.role,
  message.text,
  message.sent_at,
  author.author_first_name,
  author.author_last_name,
  author.author_username
from public.message_log message
left join (
  select distinct on (chat_id)
    chat_id, author_first_name, author_last_name, author_username
  from public.message_log
  where role = 'user'
  order by chat_id, sent_at desc, id desc
) author on author.chat_id = message.chat_id
order by message.chat_id, message.sent_at desc, message.id desc;

revoke all on table public.message_log_dialogs
  from public, anon, authenticated, service_role;

grant select on table public.message_log_dialogs to service_role;