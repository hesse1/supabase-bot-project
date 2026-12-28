import { createClient } from 'npm:@supabase/supabase-js@2';
import type { Database, TablesInsert, Tables } from '../../functions/database.types.ts';

const messageLogWriteTimeoutMs = 2_000;

function createMessageLogClient() {
  const url = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!url || !serviceRoleKey) {
    throw new Error('Missing Supabase connection settings');
  }

  return createClient<Database>(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}


export const messageLogRepository = {
  async save(message: TablesInsert<'message_log'>): Promise<void> {
    const client = createMessageLogClient();
    const signal = AbortSignal.timeout(messageLogWriteTimeoutMs);
    const { error } = await client
      .from('message_log')
      .upsert(message, {
        onConflict: 'chat_id,telegram_message_id',
        ignoreDuplicates: true,
      })
      .abortSignal(signal);

    if (error) {
      if (signal.aborted) {
        throw new Error(`message_log write timed out after ${messageLogWriteTimeoutMs} ms`);
      }
      throw new Error(`Failed to save message_log record (${error.code})`);
    }
  },

  async listDialogs(): Promise<Tables<'message_log_dialogs'>[]> {
    const client = createMessageLogClient();
    const dialogs: Tables<'message_log_dialogs'>[] = [];
    const batchSize = 100;

    while (true) {
      const offset = dialogs.length;
      const { data, count, error } = await client
        .from('message_log_dialogs')
        .select('*', { count: 'exact' })
        .order('sent_at', { ascending: false })
        .order('id', { ascending: false })
        .range(offset, offset + batchSize - 1);

      if (error || count === null) {
        throw new Error(`Failed to read dialogs (${error?.code ?? 'NO_COUNT'})`);
      }

      dialogs.push(...data);
      if (data.length === 0 || dialogs.length >= count) {
        return dialogs;
      }
    }
  },

  async listMessagePage({ chatId, offset, limit }: {
    chatId?: number;
    offset: number;
    limit: number;
  }) {
    const client = createMessageLogClient();
    let query = client
      .from('message_log')
      .select('*', { count: 'exact' });

    if (chatId !== undefined) {
      query = query.eq('chat_id', chatId);
    }

    const { data, count, error } = await query
      .order('sent_at', { ascending: false })
      .order('id', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error?.code === 'PGRST103' && offset > 0) {
      let countQuery = client
        .from('message_log')
        .select('id', { count: 'exact', head: true });

      if (chatId !== undefined) {
        countQuery = countQuery.eq('chat_id', chatId);
      }

      const { count: totalItems, error: countError } = await countQuery;
      if (!countError && totalItems !== null && offset >= totalItems) {
        return { messages: [], totalItems };
      }
    }

    if (error || count === null) {
      throw new Error(`Failed to read messages (${error?.code ?? 'NO_COUNT'})`);
    }

    return { messages: data, totalItems: count };
  },
};
