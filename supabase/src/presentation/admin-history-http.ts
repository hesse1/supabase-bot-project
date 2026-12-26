const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Accept',
};

type HistoryResult =
  | { ok: true; data: unknown }
  | { ok: false; code: 'INVALID_QUERY'; message: string }
  | { ok: false; code: 'DATA_UNAVAILABLE'; cause: unknown };

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return Response.json(body, {
    status,
    headers: { ...corsHeaders, 'Cache-Control': 'no-store', ...headers },
  });
}

export async function handleAdminHistoryRequest(
  request: Request,
  execute: (params: URLSearchParams) => Promise<HistoryResult>,
): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (request.method !== 'GET') {
    return json(
      { error: { code: 'METHOD_NOT_ALLOWED', message: 'Допустимы GET и OPTIONS.' } },
      405,
      { Allow: 'GET, OPTIONS' },
    );
  }

  try {
    const result = await execute(new URL(request.url).searchParams);

    if (result.ok) return json(result.data, 200);

    if (result.code === 'INVALID_QUERY') {
      return json({ error: { code: result.code, message: result.message } }, 400);
    }

    console.error('Failed to read chat history', result.cause);
    return json({
      error: { code: 'DATA_UNAVAILABLE', message: 'Не удалось загрузить данные, попробуйте позже' },
    }, 503);
  } catch (error) {
    console.error('Unexpected admin history error', error);
    return json({
      error: { code: 'INTERNAL_ERROR', message: 'Внутренняя ошибка сервера.' },
    }, 500);
  }
}