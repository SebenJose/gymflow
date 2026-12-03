import { z } from 'zod';
import { API_BASE_URL } from '@/lib/api-base-url';
import { ApiError } from '@/lib/api-error';
import { endSessionIfCurrent, useSessionStore } from '@/stores/session-store';

const NETWORK_ERROR_MESSAGE = 'Não foi possível conectar ao servidor';
const UNEXPECTED_RESPONSE_MESSAGE = 'Resposta inesperada do servidor.';
// Sem limite, uma API que aceita a conexão e não responde deixaria a tela carregando para sempre.
const REQUEST_TIMEOUT_MS = 15_000;
// Nestes caminhos o 401 é de credenciais (senha errada), não de sessão expirada: não encerra sessão.
const PUBLIC_PATHS: ReadonlySet<string> = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/logout',
]);

type QueryValue = string | boolean | undefined;
type Query = Record<string, QueryValue>;
type RequestOptions = {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  query?: Query | undefined;
  body?: unknown;
};

const errorEnvelopeSchema = z.object({
  success: z.literal(false),
  error: z.object({
    message: z.string(),
    details: z.array(z.string()).optional(),
  }),
});

function successEnvelopeSchema<T>(dataSchema: z.ZodType<T>): z.ZodType<T> {
  return z
    .object({ success: z.literal(true), data: dataSchema })
    .transform((envelope) => envelope.data);
}

function buildUrl(path: string, query: Query | undefined): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) search.set(key, String(value));
  }
  const queryString = search.toString();
  return `${API_BASE_URL}${path}${queryString ? `?${queryString}` : ''}`;
}

async function sendRequest(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new ApiError(0, NETWORK_ERROR_MESSAGE);
  }
}

// Se o sinal estourou durante a leitura do corpo, é falha de rede (não resposta inválida).
async function readJsonBody(response: Response, signal: AbortSignal): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    if (signal.aborted) throw new ApiError(0, NETWORK_ERROR_MESSAGE);
    return undefined;
  }
}

async function readErrorResponse(response: Response, signal: AbortSignal): Promise<ApiError> {
  const body = await readJsonBody(response, signal);
  const parsed = errorEnvelopeSchema.safeParse(body);
  if (!parsed.success) return new ApiError(response.status, UNEXPECTED_RESPONSE_MESSAGE);
  return new ApiError(response.status, parsed.data.error.message, parsed.data.error.details ?? []);
}

async function request<T>(
  schema: z.ZodType<T>,
  path: string,
  { method, query, body }: RequestOptions,
): Promise<T> {
  const { sessionVersion } = useSessionStore.getState();
  // FormData (upload) leva o próprio Content-Type, com o boundary: o navegador monta.
  const isForm = body instanceof FormData;
  const headers: Record<string, string> = {};
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  // O cookie de sessão (httpOnly) só vai junto com credentials: 'include'.
  const response = await sendRequest(buildUrl(path, query), {
    method,
    headers,
    credentials: 'include',
    body: isForm ? body : body === undefined ? null : JSON.stringify(body),
    signal,
  });

  // Vale só para a versão da sessão em que a requisição saiu (ver endSessionIfCurrent).
  if (response.status === 401 && !PUBLIC_PATHS.has(path)) endSessionIfCurrent(sessionVersion);
  if (!response.ok) throw await readErrorResponse(response, signal);

  // 204 não tem corpo: só é válido se o schema aceitar undefined (ex.: z.undefined()).
  if (response.status === 204) {
    const empty = schema.safeParse(undefined);
    if (!empty.success) throw new ApiError(response.status, UNEXPECTED_RESPONSE_MESSAGE);
    return empty.data;
  }

  const json = await readJsonBody(response, signal);
  const parsed = successEnvelopeSchema(schema).safeParse(json);
  if (!parsed.success) throw new ApiError(response.status, UNEXPECTED_RESPONSE_MESSAGE);
  return parsed.data;
}

export const api = {
  get<T>(path: string, schema: z.ZodType<T>, query?: Query): Promise<T> {
    return request(schema, path, { method: 'GET', query });
  },
  post<T>(path: string, schema: z.ZodType<T>, body?: unknown): Promise<T> {
    return request(schema, path, { method: 'POST', body });
  },
  put<T>(path: string, schema: z.ZodType<T>, body?: unknown): Promise<T> {
    return request(schema, path, { method: 'PUT', body });
  },
  patch<T>(path: string, schema: z.ZodType<T>, body?: unknown): Promise<T> {
    return request(schema, path, { method: 'PATCH', body });
  },
  async delete(path: string): Promise<void> {
    await request(z.undefined(), path, { method: 'DELETE' });
  },
};
